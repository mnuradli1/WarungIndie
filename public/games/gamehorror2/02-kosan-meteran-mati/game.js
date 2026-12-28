/* ============================================================================
   KOSAN 02:00: METERAN MATI — 10x Loop Artisanal First-Person Corridor Engine
   Loop 1: 1-point perspective damp Indonesian kosan corridor, doors 01..06,
           bovenlicht louvers, hanging jemuran laundry, PLN meter box, dust
   Loop 2: 2-frame 6 FPS uncanny pocong/kuntilanak/shadow portraits + door fingers
   Loop 3: Dual-cone flashlight, fluorescent ballast flicker, dark adaptation,
           emissive crimson PLN LED, Bayer 4x4 dither & RGB chromatic aberration
   Loop 4: Zero-emoji tactile mobile thumb deck + physical 4-MCB breaker panel
   Loop 5: Spatial 3D HRTF audio via KosanAudio + HorrorAudioPro
   Loop 6: Stealth tension (torch ON vs OFF + crouch), breath gasp, behind-you
           stalking during breaker repair, peripheral shadow fake-outs
   Loop 7: Lowercase Indonesian lore scraps + 3 unlockable endings (kosan02_memory_v1)
   Loop 8: 0.35s vacuum dread-beat + camera-snap 3-frame lunging jumpscare & Dawn
   ============================================================================ */
(function () {
  'use strict';

  var HA = window.HorrorArtisanal;
  var Audio = window.KosanAudio;
  var STORAGE_KEY = 'kosan02_memory_v1';

  var VW = 240;
  var VH = 380;

  function clamp(v, lo, hi) { return v < lo ? lo : v > hi ? hi : v; }
  function lerp(a, b, t) { return a + (b - a) * t; }

  // ==========================================================================
  // DOM REFERENCES
  // ==========================================================================
  var $ = function (id) { return document.getElementById(id); };
  var elShell         = $('phone-shell');
  var canvas          = $('game-canvas');
  var ctx             = canvas.getContext('2d', { alpha: false });

  var elEdgeLeft      = $('edge-left');
  var elEdgeRight     = $('edge-right');
  var elEdgeTop       = $('edge-top');
  var elEdgeBottom    = $('edge-bottom');

  var elHudTop        = $('hud-top');
  var elHudClock      = $('hud-clock');
  var elHudZone       = $('hud-zone');
  var elHudMicDot     = $('hud-mic-dot');
  var elHudKwh        = $('hud-kwh');
  var elHudKwhVal     = $('hud-kwh-val');
  var elHudBpm        = $('hud-bpm');
  var btnMute         = $('btn-mute');
  var icoSoundOn      = $('ico-sound-on');
  var icoSoundOff     = $('ico-sound-off');
  var btnNotes        = $('btn-notes');
  var elNotesBadge    = $('notes-count-badge');

  var elCorridorStrip = $('corridor-strip');
  var elStripDir      = $('strip-dir');
  var elStripPos      = $('strip-pos');
  var elStripTrip     = $('strip-trip');

  var elBreathStrip   = $('breath-strip');
  var elBreathFill    = $('breath-fill');
  var btnGyroCenter   = $('btn-gyro-recenter');
  var elRoomCaption   = $('room-caption');
  var elCrouchCaption = $('crouch-caption');

  var btnContext      = $('btn-context');
  var elCtxLabel      = $('ctx-label');

  var elCorridorDeck  = $('corridor-deck');
  var btnStep         = $('btn-step');
  var elStepMain      = $('step-main');
  var elStepSub       = $('step-sub');
  var btnTurn         = $('btn-turn');
  var elTurnSub       = $('turn-sub');
  var btnTorch        = $('btn-torch');
  var elTorchSub      = $('torch-sub');
  var btnCrouch       = $('btn-crouch');
  var elCrouchSub     = $('crouch-sub');

  // Meter Box Panel
  var elPanelMeter    = $('panel-meter');
  var elMeterLedDot   = $('meter-led-dot');
  var elMeterStatus   = $('meter-lcd-status');
  var elMeterNum      = $('meter-lcd-num');
  var elMeterHint     = $('meter-lcd-hint');
  var mcbButtons      = document.querySelectorAll('.mcb-unit');
  var btnTokenHold    = $('btn-token-hold');
  var elTokenHoldFill = $('token-hold-fill');
  var elTokenHoldLbl  = $('token-hold-lbl');
  var elBehindWarn    = $('meter-behind-warn');
  var elBehindText    = $('meter-behind-text');
  var btnMeterClose   = $('btn-meter-close');
  var btnMeterPeek    = $('btn-meter-peek');

  // Start / Modals / Endings
  var elStartScreen   = $('screen-start');
  var btnNightmare    = $('btn-nightmare-toggle');
  var elNightmareLbl  = $('nightmare-chip-lbl');
  var btnMicToggle    = $('btn-mic-toggle');
  var elMicLbl        = $('mic-chip-lbl');
  var btnGyroToggle   = $('btn-gyro-toggle');
  var elGyroLbl       = $('gyro-chip-lbl');
  var elRealClock     = $('real-clock-label');
  var elRetMemory     = $('returning-memory');
  var btnStart        = $('btn-start');

  var elModalNotes    = $('modal-notes');
  var btnCloseNotes   = $('btn-close-notes');
  var elLoreArchive   = $('lore-archive-list');

  var elModalLore     = $('modal-lore');
  var elLoreTag       = $('lore-modal-tag');
  var elLoreTitle     = $('lore-modal-title');
  var elLoreBody      = $('lore-modal-body');
  var elLoreSign      = $('lore-modal-sign');
  var btnCloseLore    = $('btn-close-lore');

  var elGameOver      = $('screen-gameover');
  var elGoTime        = $('gameover-time');
  var elGoCause       = $('gameover-cause');
  var elGoTip         = $('gameover-tip');
  var elGoStats       = $('gameover-stats');
  var btnRetry        = $('btn-retry');

  var elVictory       = $('screen-victory');
  var elVicBadge      = $('victory-badge');
  var elVicTitle      = $('victory-title');
  var elVicEpilogue   = $('victory-epilogue');
  var elVicNoteHead   = $('victory-note-head');
  var elVicNoteBody   = $('victory-note-body');
  var elVicEndings    = $('victory-endings-bar');
  var elVicStats      = $('victory-stats');
  var btnPlayAgain    = $('btn-play-again');

  // ==========================================================================
  // PERSISTENT MEMORY (PRESERVES kosan02_memory_v1 FOR HUB MEDALS & EPILOGUE)
  // ==========================================================================
  function loadMeta() {
    try {
      var raw = localStorage.getItem(STORAGE_KEY);
      if (raw) {
        var p = JSON.parse(raw);
        if (!Array.isArray(p.endings)) p.endings = [];
        if (!Array.isArray(p.loreFound)) p.loreFound = [];
        return p;
      }
    } catch (e) {}
    return { wins: 0, nightmareWins: 0, deaths: 0, runs: 0, lastCause: '', endings: [], loreFound: [] };
  }

  function saveMeta(m) {
    try { localStorage.setItem(STORAGE_KEY, JSON.stringify(m)); } catch (e) {}
  }

  var meta = loadMeta();
  var micSensor = window.HorrorMic ? window.HorrorMic.create() : null;
  var gyroSensor = window.HorrorGyro ? window.HorrorGyro.create({ maxDeg: 28, smooth: 0.22 }) : null;

  // ==========================================================================
  // PROCEDURAL TEXTURES & MULTI-FRAME PORTRAITS (LOOPS 1 & 2)
  // ==========================================================================
  var sceneCanvas = document.createElement('canvas');
  sceneCanvas.width = VW;
  sceneCanvas.height = VH;
  var sceneCtx = sceneCanvas.getContext('2d', { willReadFrequently: true });
  var outImg = ctx.createImageData(VW, VH);
  window.HorrorArtisanal?.fitCamera?.(sceneCtx,ctx,outImg);

  var texPlaster = HA.bakeSurface(128, 128, 'plaster', 17);
  var texTile    = HA.bakeSurface(128, 128, 'hospital_tile', 41);
  var texWood    = HA.bakeSurface(96, 128, 'wood', 73);
  var texSteel   = HA.bakeSurface(96, 96, 'morgue_steel', 99);
  // Recessed porcelain rail, leaky gland and folded sheet metal. The LCD,
  // wire seal and four lever positions are composited in perspective later.
  var meterCase=(function(){
    var c=document.createElement('canvas');c.width=144;c.height=180;
    var g=c.getContext('2d');g.scale(2,2);g.translate(2,8);
    function rect(x,y,w,h,color){g.fillStyle=color;g.fillRect(x,y,w,h)}
    function ramp(x,y,w,h,a,b,vertical){
      var q=g.createLinearGradient(x,y,x+(vertical?0:w),y+(vertical?h:0));
      q.addColorStop(0,a);q.addColorStop(1,b);rect(x,y,w,h,q);
    }
    for(var pipe of [20,44]){
      ramp(pipe-2.5,-8,5,9,'#948f7e','#323538');
      rect(pipe-4,-3,8,3.5,'#55514a');rect(pipe-3,-3,4,1,'#b6ab91');
      rect(pipe-4,-1,8,.8,'#898678');
    }
    rect(2,2,66,77,'#151315');rect(64,2,2,74,'#343334');
    g.drawImage(texSteel,0,0,64,76);
    ramp(0,0,64,76,'#25323345','#2c170fc4',true);
    rect(0,0,64,1,'#b1aaa0');rect(0,1,1,74,'#827d72');
    rect(1,75,62,1,'#271e1d');rect(2,2,60,72,'#18120e44');
    ramp(3,3,58,69,'#7a7771','#474443',true);
    for(var n=0;n<175;n++){
      var x=(n*113%61)+1,y=(n*119%71)+3;
      rect(x,y,.5+n%3*.5,.5,n%2?'#130c0c3b':'#c2bab334');
      if(n%4===0){
        var stain=1+Math.sin(n*7.1);
        rect(x,74-5*stain,.6+stain*.4,5*stain,'#532b1a6b');
        rect(x-1,73-stain,2+stain,stain,'#91482577');
      }
    }
    for(var slot=0;slot<8;slot++){
      rect(13+slot*5,6,3.6,2,'#a7a49a');rect(13+slot*5,6,3.6,1.4,'#211f1d');
    }
    rect(7,10,50,21,'#ada696');rect(7,10,50,20,'#161718');
    rect(9,11,46,18,'#433f38');rect(9,32,45,7,'#352d28');
    rect(6,41,51,22,'#322622');rect(7,41,49,21,'#c8bda6');
    for(var i=0;i<4;i++){
      var sx=7+i*12.16;
      ramp(sx,41,11.7,21,'#bcb6a7','#766859',true);
      rect(sx,41,.8,21,'#ded5bc');rect(sx+11,41,.7,21,'#483c30');
      rect(sx+1,42,9,17,'#302621');rect(sx+4,60,4,1,'#332b23');
    }
    rect(2,64,60,.7,'#2c221a');rect(2,65,60,.5,'#897762');
    for(var k=0;k<2;k++){
      rect(-1,15+k*38,3,9,'#171719');ramp(-1,15+k*38,3,7,'#938f82','#282728');
      rect(49+10*k,65,2,3,'#31251e');
    }
    return c;
  })();
  var texCeil    = HA.bakeSurface(128, 96, 'bunker_concrete', 131);

  var portraits = {
    pocong:     [HA.bakePortrait('pocong', 0), HA.bakePortrait('pocong', 1), HA.bakePortrait('pocong', 2)],
    kuntilanak: [HA.bakePortrait('kuntilanak', 0), HA.bakePortrait('kuntilanak', 1), HA.bakePortrait('kuntilanak', 2)],
    shadow:     [HA.bakePortrait('shadow', 0), HA.bakePortrait('shadow', 1)]
  };

  var dustMotes = HA.createDustMotes(26, VW, VH);

  // ==========================================================================
  // CORRIDOR ARCHITECTURE & LORE DATA (LOOPS 1 & 7)
  // depth: 0.0 (Kamar 04) -> 5.0 (Panel PLN dead end)
  // ==========================================================================
  var DOORS = [
    { side: -1, z: 0.35, num: '04', color: '#465448', owned: true },
    { side:  1, z: 1.05, num: '03', color: '#54473c', sandals: true },
    { side: -1, z: 2.15, num: '05', color: '#423c38', cursed: true },
    { side:  1, z: 2.65, num: '02', color: '#4f463d' },
    { side: -1, z: 3.65, num: '06', color: '#4b443b' },
    { side:  1, z: 4.05, num: '01', color: '#49423a' },
    { side: -1, z: 4.55, num: 'KM', color: '#394a52', wet: true }
  ];

  var LORE_SCRAPS = [
    {
      id: 'note1',
      z: 0.65,
      side: -1,
      tag: 'SOBEKAN 1/3 • DEPAN PINTU 04',
      title: 'kertas terselip di kusen 04',
      body: 'kalau jam dua meteran bunyi tit.. tit.. jangan nunggu sampai padam total.\n\njalannya pelan saja. kalau dengar bunyi telapak basah di belakangmu, langsung matikan senter lalu jongkok. dia cuma mengejar yang menyorot mukanya.',
      sign: '— raka, penghuni kamar 04 (okt)'
    },
    {
      id: 'note2',
      z: 2.35,
      side: -1,
      tag: 'SOBEKAN 2/3 • DEKAT JEMURAN 05',
      title: 'nota laundri basah dekat kamar 05',
      body: 'kamar 05 digembok dari luar sejak nadia tidak pernah pulang dua tahun lalu.\n\ntapi tiap malam jam 02:00 pintunya selalu celah sedikit, dan bajuku di jemuran sering bergeser sendiri seperti ada yang berdiri di baliknya.',
      sign: '— catatan tanpa nama'
    },
    {
      id: 'note3',
      z: 4.25,
      side: 1,
      tag: 'SOBEKAN 3/3 • BAWAH PIPA PANEL PLN',
      title: 'kwitansi token yang diremas',
      body: 'ibu kos bilang kabel kamar 05 masih nyambung ke panel utama kita.\n\nmcb paling kanan itu (c04 • km 05) selalu naik sendiri tiap malam. kalau kau berani menurunkan sakelar kamar 05 di padam terakhir sebelum lari pulang... mungkin besok malam meterannya takkan bunyi lagi.',
      sign: '— raka (malam terakhir sebelum pindah)'
    }
  ];

  // ==========================================================================
  // GAME STATE
  // ==========================================================================
  var state = {
    phase: 'start', // 'start' | 'playing' | 'paused' | 'dread' | 'scare' | 'gameover' | 'victory'
    time: 0,
    nightTime: 0,        // 0..150 in-game minutes (02:00 -> 04:30)
    nightmare: false,

    // Player corridor kinematics
    depth: 0.15,         // 0.0 (Kamar 04) .. 5.0 (PLN Panel)
    facing: 1,           // +1 toward PLN (depth 5), -1 toward Kamar 04 (depth 0)
    turnAnim: 0,         // 0..1 whip-pan transition
    walkPhase: 0,
    stepTimer: 0,
    crouched: false,
    crouchAmt: 0,        // 0..1 visual smooth camera drop
    breath: 100,
    breathExhausted: false,

    // Aiming & Lighting
    torchOn: true,
    aimX: 0.5,           // 0..1 normalized screen aim
    aimY: 0.48,
    targetAimX: 0.5,
    targetAimY: 0.48,
    darkBlind: 0,        // dark adaptation temporary blindness
    fluoPower: 0.7,      // overhead fluorescent tube glow
    fluoFlicker: 0,
    lightning: 0,
    nextLightningAt: 16,
    nextFakeoutAt: 14,

    // Power & Trip Progression (3 trips across the night)
    tripStage: 1,        // 1, 2, 3
    tripNeedReturn: false, // true after fixing panel -> walk back to Kamar 04!
    kwh: 38,             // 0..100%
    powerOut: false,
    meterOpen: false,
    mcb: [false, false, false, true], // 0:Utama, 1:Lorong, 2:KM04, 3:KM05 (cursed)
    tokenHoldProg: 0,
    tokenHoldStep: 0,
    meterBeepTimer: 0.4,
    cutKamar05Final: false,

    // Lore & Stats
    loreFound: { note1: false, note2: false, note3: false },
    tripsFixed: 0,
    stealthEscapes: 0,

    // Stalker AI ("Penghuni Kamar 05")
    stalker: {
      state: 'dormant', // 'dormant' | 'door_peek' | 'stalking' | 'passing' | 'retreating' | 'lunge'
      archetype: 'pocong', // 'pocong' | 'kuntilanak'
      depth: 2.15,
      sideOffset: 0,     // -0.32 left door .. 0 center .. +0.32 right
      timer: 9,
      stepTimer: 0.6,
      glareTime: 0,
      behindWarned: false,
      door05Crack: 0.05  // 0..1 how wide door 05 is ajar
    },

    // Peripheral shadow fakeout
    fakeout: {
      active: false,
      depth: 3.4,
      xOff: 0,
      life: 0
    },

    // Dread / Scare / Dawn choreography
    bpm: 68,
    panic: 0,
    dreadTimer: 0,
    scareTimer: 0,
    scareArchetype: 'pocong',
    deathCause: '',
    deathTip: '',
    captionText: '',
    captionTimer: 0,
    captionDanger: false,
    dawnAmt: 0
  };

  // Controls held
  var holdStep = false;
  var holdCrouch = false;
  var holdToken = false;
  var tokenKey = '';
  var keys = {};
  var dragAim = { active: false, pointerId: null, lastX: 0, lastY: 0 };
  var parentPaused = false;
  var lastFrameDt = 0.016;

  // ==========================================================================
  // HELPERS: CLOCK, SHAKE, CAPTIONS, ENDINGS
  // ==========================================================================
  function formatClock(mins) {
    var total = 120 + Math.floor(clamp(mins, 0, 150));
    var h = Math.floor(total / 60);
    var m = total % 60;
    return (h < 10 ? '0' : '') + h + ':' + (m < 10 ? '0' : '') + m;
  }

  function triggerShake(kind) {
    var cls = kind === 'hard' ? 'shake-hard' : 'shake-mild';
    elShell.classList.remove('shake-mild', 'shake-hard');
    void elShell.offsetWidth;
    elShell.classList.add(cls);
  }
  if (Audio && Audio.setShakeCallback) Audio.setShakeCallback(triggerShake);

  function showCaption(text, dur, isDanger) {
    state.captionText = text;
    state.captionTimer = dur || 3.4;
    state.captionDanger = !!isDanger;
    elRoomCaption.textContent = text;
    elRoomCaption.classList.toggle('danger', !!isDanger);
    elRoomCaption.hidden = false;
  }

  function loreCount() {
    var n = 0;
    if (state.loreFound.note1) n++;
    if (state.loreFound.note2) n++;
    if (state.loreFound.note3) n++;
    return n;
  }

  function getZoneLabel() {
    if (state.meterOpen) return 'PANEL PLN';
    if (state.depth < 0.85) return 'DEPAN KM 04';
    if (state.depth < 1.85) return 'LORONG KM 03';
    if (state.depth < 2.95) return 'DEPAN KM 05';
    if (state.depth < 3.95) return 'JEMURAN KM 06';
    if (state.depth < 4.65) return 'KAMAR MANDI';
    return 'UJUNG PANEL PLN';
  }

  // ==========================================================================
  // START SCREEN REAL-TIME CLOCK & RETURNING PLAYER MEMORY
  // ==========================================================================
  function refreshStartMeta() {
    var now = new Date();
    var hh = String(now.getHours()).padStart(2, '0');
    var mm = String(now.getMinutes()).padStart(2, '0');
    elRealClock.textContent = hh + ':' + mm + ' WIB • LORONG LT. 2';

    if (meta.deaths > 0 || meta.wins > 0) {
      elRetMemory.hidden = false;
      if (meta.wins > 0 && meta.endings.length >= 2) {
        elRetMemory.textContent = 'meteran itu masih berbunyi di ujung lorong, meski kau sudah tahu soal kamar 05.';
      } else if (meta.deaths > 0) {
        elRetMemory.textContent = 'sentermu pernah padam di lorong ini (' + meta.deaths + 'x). pintu 05 masih sedikit terbuka.';
      } else {
        elRetMemory.textContent = 'subuh kemarin kau lolos. tapi malam ini tokennya turun lebih cepat.';
      }
    } else {
      elRetMemory.hidden = true;
    }
  }
  refreshStartMeta();

  // ==========================================================================
  // MUTE & SENSOR CONTROLS
  // ==========================================================================
  function syncMuteUI() {
    var isM = Audio.isMuted();
    icoSoundOn.hidden = isM;
    icoSoundOff.hidden = !isM;
  }
  syncMuteUI();

  btnMute.addEventListener('click', function () {
    Audio.ensure();
    Audio.toggleMute();
    syncMuteUI();
  });

  if (window.WarungIndieSDK && window.WarungIndieSDK.onParentCommand) {
    window.WarungIndieSDK.onParentCommand('mute', function (isMuted) {
      Audio.setMuted(!!isMuted);
      syncMuteUI();
    });
    window.WarungIndieSDK.onParentCommand('pause', function (isPaused) {
      if (parentPaused === isPaused) return;
      parentPaused = isPaused;
      if (isPaused) {
        if (state.phase === 'playing') {
          state.phase = 'paused';
          releaseInputs();
          Audio.setPaused(true);
        }
      } else resumeCorridor();
    });
  }

  btnNightmare.addEventListener('click', function () {
    state.nightmare = !state.nightmare;
    btnNightmare.setAttribute('aria-pressed', state.nightmare ? 'true' : 'false');
    btnNightmare.classList.toggle('hard-on', state.nightmare);
    elNightmareLbl.textContent = state.nightmare ? 'Malam Ke-2' : 'Normal';
  });

  btnMicToggle.addEventListener('click', function () {
    if (!micSensor) return;
    if (micSensor.isEnabled()) {
      micSensor.disable();
      btnMicToggle.classList.remove('active');
      btnMicToggle.setAttribute('aria-pressed', 'false');
      elMicLbl.textContent = 'Mic';
      elHudMicDot.hidden = true;
      return;
    }
    elMicLbl.textContent = '...';
    micSensor.enable().then(function (res) {
      if (res && res.ok) {
        btnMicToggle.classList.add('active');
        btnMicToggle.setAttribute('aria-pressed', 'true');
        elMicLbl.textContent = 'Mic ON';
      } else {
        btnMicToggle.classList.remove('active');
        elMicLbl.textContent = 'Mic Off';
      }
    });
  });

  btnGyroToggle.addEventListener('click', function () {
    if (!gyroSensor) return;
    if (gyroSensor.isEnabled()) {
      gyroSensor.disable();
      btnGyroToggle.classList.remove('active');
      btnGyroToggle.setAttribute('aria-pressed', 'false');
      elGyroLbl.textContent = 'Gyro';
      btnGyroCenter.hidden = true;
      return;
    }
    gyroSensor.enable().then(function (res) {
      if (res && res.ok) {
        btnGyroToggle.classList.add('active');
        btnGyroToggle.setAttribute('aria-pressed', 'true');
        elGyroLbl.textContent = 'Gyro ON';
      } else {
        btnGyroToggle.classList.remove('active');
        elGyroLbl.textContent = 'Gyro Off';
      }
    });
  });

  btnGyroCenter.addEventListener('click', function () {
    if (gyroSensor && gyroSensor.recenter) gyroSensor.recenter();
  });

  // ==========================================================================
  // TRIP CONFIGURATION & MCB BREAKER PANEL LOGIC (LOOPS 4 & 6)
  // ==========================================================================
  function setupTrip(stageNum) {
    state.tripStage = stageNum;
    Object.assign(state.pursuit,{noise:null,rack:false,feint:false,flank:0,returning:false});
    if (state.coins) state.coins.remaining = 0;
    var ai=state.pursuit;
    ai.decoy=null;
    ai.surge=0;
    ai.lureUsed=false;
    ai.rattle=0;
    // The labels on the return visit are replaced by a maintenance slip.
    ai.sequence=stageNum===2?[0,1,2]:[0,2,1];
    if(ai.plus){
      var orders=[[2,0,1],[1,0,2],[2,1,0],[1,2,0]];
      ai.sequence=orders[(stageNum+Math.floor(Math.random()*2))%orders.length];
    }
    state.breakerErrorUntil = 0;
    state.tripNeedReturn = false;
    state.tokenHoldProg = 0;
    state.tokenHoldStep = 0;

    if (stageNum === 1) {
      state.kwh = state.nightmare ? 24 : 36;
      state.mcb = [false, true, false, true]; // Utama & KM 04 tripped, KM 05 glowing ON
      state.fluoPower = state.nightmare ? 0.25 : 0.65;
    } else if (stageNum === 2) {
      state.kwh = state.nightmare ? 20 : 28;
      state.mcb = [false, false, false, true]; // All 3 tripped, KM 05 drawing power!
      state.fluoPower = 0.12;
      Audio.playPowerTrip();
    } else {
      state.kwh = state.nightmare ? 16 : 22;
      state.mcb = [false, false, false, true]; // Final blackout trip!
      state.fluoPower = 0.0;
      Audio.playPowerTrip();
    }
    state.powerOut = false;
    syncMeterPanelUI();
  }

  // Follow the faded restoration order. The last blackout reverses the branch lines.
  function nextBreaker() {
    if (state.tripStage === 1 && !state.pursuit?.plus) return -1;
    var order = state.pursuit?.sequence || [0,1,2];
    for (var i = 0; i < order.length; i++) if (!state.mcb[order[i]]) return order[i];
    return -1;
  }

  function mainBreakersUp() {
    return state.mcb[0] && state.mcb[1] && state.mcb[2];
  }

  const emberCanvas=document.createElement('canvas');
  emberCanvas.width=230;emberCanvas.height=310;emberCanvas.hidden=true;
  emberCanvas.style.cssText='position:absolute;inset:0;width:100%;height:100%;pointer-events:none;z-index:6';
  elPanelMeter.append(emberCanvas);
  function reroute(){
    const f=state.theft;
    const old=f.wire;
    do{f.wire=Math.floor(Math.random()*4);}while(f.wire===old);
    f.base=1+Math.floor(Math.random()*5);
    f.readings=[0,1,2,3].map(i=>f.base+(i===f.wire?7:0)+Math.floor(Math.random()*2));
  }
  function sealWire(i){
    const f=state.theft;
    f.last=i;f.correct=i===f.wire;f.until=state.time+1.15;
    if(i===f.wire){
      f.round++;Audio.playMcbFlip(false,true);
      f.heat=Math.max(0,f.heat-7);
      if(f.round===(state.pursuit.plus?4:3)){
        f.done=true;f.active=false;emberCanvas.hidden=true;
        showCaption(f.crossed?'arus putus. di balik segel, bon setrika nadia dicoret. gantinya nomor kamarku.':
          'arus putus. ada bon setrika nadia di dalam meter. tarifnya per jam tidur.',4.1,false);
        mcbButtons.forEach(b=>b.style.removeProperty('box-shadow'));
        state.stalker.stepTimer=Math.max(state.stalker.stepTimer,1.3);
      }else reroute();
    }else{
      f.crossed=(f.crossed||0)+1;
      f.heat+=22;Audio.playDoorKnock(.7,2,.65);reroute();
      if(f.heat>=100){heatTick(0);return;}
    }
    syncMeterPanelUI();
  }
  function heatTick(dt){
    const f=state.theft;
    if(!f?.active||!state.meterOpen)return false;
    f.heat+=dt*(state.pursuit.plus?5.4:4.25);
    if(f.heat>=100){
      f.active=false;emberCanvas.hidden=true;
      triggerDreadAndScare('kuntilanak','api dari kamar kosong menjalar ke lorong. ada wajah di dalam asap.','cari angka terbesar tiap kali arus curian berpindah.');return true;
    }
    if(f.displayHeat!==Math.floor(f.heat)||(f.last!=null&&state.time>=f.until)){
      if(state.time>=f.until)f.last=null;
      f.displayHeat=Math.floor(f.heat);syncMeterPanelUI();
    }
    const g=emberCanvas.getContext('2d'),h=f.heat*.01,t=state.time;
    g.clearRect(0,0,230,310);
    const light=g.createRadialGradient(118,310,1,118,310,130+140*h);
    light.addColorStop(0,'#ff723495');light.addColorStop(1,'#8a120000');
    g.fillStyle=light;g.fillRect(0,0,230,310);
    if(h>.35||f.rare){
      g.save();g.globalAlpha=.35+.24*h;g.translate(117+Math.sin(t*2)*9,64+Math.sin(t*3)*8);g.rotate(.17*Math.sin(t*4));
      g.drawImage(portraits.kuntilanak[Math.floor(t*4)%2],-59,-48,118,99);
      for(let j=0;j<11;j++){
        g.beginPath();g.moveTo(-34+j*7,25);g.quadraticCurveTo(15+j*3,60,Math.sin(t*2+j)*25,102);
        g.strokeStyle='#38241e';g.lineWidth=2;g.stroke();
      }
      g.restore();
    }
    for(let n=0;n<56;n++){
      let phase=(n*.343+t*.68)%1,x=(n*53)%230,y=310-phase*(31+96*h);
      g.fillStyle='rgba(255,'+(100+n%5*20)+',45,'+(.65*(1-phase))+')';
      g.beginPath();g.moveTo(x-6,310);g.quadraticCurveTo(x+Math.sin(t*9+n)*24,y+8,x+2,y);
      g.lineTo(x+6,310);g.fill();
      g.fillRect(x+Math.sin(t*6+n)*12,y-phase*93,1.5,2.5);
    }
    return true;
  }

  function syncMeterReading(){
    var kwhDisp = (state.kwh * 0.12).toFixed(1);
    readout(elMeterNum,(state.powerOut ? '00.0' : (kwhDisp.length < 4 ? '0' + kwhDisp : kwhDisp)) + ' kWh');
  }

  function syncMeterPanelUI() {
    var allMain = mainBreakersUp();
    if(!state.theft?.active)syncMeterReading();

    var restored = state.tripNeedReturn;
    elMeterLedDot.classList.toggle('ok', restored);
    elMeterStatus.classList.toggle('ok', restored);
    elMeterNum.classList.toggle('haunted', state.tripStage === 3 && state.mcb[3] && !restored);
    elMeterNum.classList.toggle('ok', restored);

    if (restored) {
      elMeterStatus.textContent = 'TOKEN TERISI';
      elMeterHint.textContent = 'listrik kembali stabil. segera kembali ke kamar 04.';
      btnTokenHold.disabled = true;
      elTokenHoldLbl.textContent = 'TOKEN SUDAH TERISI';
    } else if (!allMain) {
      elMeterStatus.textContent = state.time < state.breakerErrorUntil ? 'SALAH URUTAN'
        : state.powerOut ? 'PADAM TOTAL' : 'MCB TURUN';
      elMeterHint.textContent = state.tripStage === 1 ? 'naikkan sakelar yang turun. km 05 menyedot arus.'
        : state.tripStage === 2 ? 'urutan • utama → lorong → km 04'
        : 'tulisan terbalik • utama → km 04 → lorong';
      if(state.pursuit?.plus)elMeterHint.textContent='nota baru • '+state.pursuit.sequence
        .filter(function(id){return !state.mcb[id];}).map(function(id){return ['utama','lorong','km 04'][id];}).join(' → ');
      btnTokenHold.disabled = true;
      elTokenHoldLbl.textContent = 'NAIKKAN MCB DULU';
    } else {
      elMeterStatus.textContent = state.powerOut ? 'DARURAT 0 kWh' : 'KREDIT KRITIS';
      elMeterHint.textContent = !state.mcb[3]
        ? 'km 05 terputus • pengisian lebih cepat 35%'
        : 'tahan tombol token sambil dengarkan suara di belakangmu.';
      btnTokenHold.disabled = false;
      elTokenHoldLbl.textContent = 'TAHAN UNTUK ISI TOKEN [T]';
    }

    elPanelMeter.classList.toggle('overload',!!state.theft?.active);
    elTokenHoldFill.style.width = Math.round(state.tokenHoldProg * 100) + '%';

    for (var i = 0; i < mcbButtons.length; i++) {
      var btn = mcbButtons[i];
      var idx = parseInt(btn.getAttribute('data-mcb'), 10);
      var isOn = !!state.mcb[idx];
      btn.classList.toggle('on', isOn);
      btn.classList.toggle('next-breaker', !state.pursuit?.plus && idx === nextBreaker());
      btn.setAttribute('aria-pressed', isOn ? 'true' : 'false');
      var stEl = btn.querySelector('.mcb-state');
      if (stEl) stEl.textContent = isOn ? 'ON' : 'OFF';
      var theft=state.theft;
      if(theft?.active){
        if(stEl){
          stEl.textContent=theft.readings[idx]+' A';
          stEl.style.cssText='color:#ffebc0;font-size:13px;text-shadow:0 1px 4px #160c08';
        }
        btn.classList.remove('next-breaker');
        btn.style.boxShadow=theft.last===idx?'inset 0 0 0 2px '+(theft.correct?'#a6e5c4':'#ff8159'):'inset 0 0 10px #cd492949';
      }else{
        if(stEl)stEl.style.cssText='';
        btn.style.removeProperty('box-shadow');
      }
    }
    if(state.theft?.active){
      const f=state.theft;
      elMeterNum.textContent='API '+Math.floor(f.heat)+'%';
      elMeterStatus.textContent=f.last!=null?(f.correct?'TERSEGEL • PANAS TURUN':'SALAH • PANAS +22%'):f.heat>=75?'BAHAYA • HAMPIR TERBAKAR':'ARUS CURIAN';
      elMeterHint.textContent='Ketuk angka terbesar. Arus pindah tiap kali disentuh.';
      elTokenHoldFill.style.width=Math.floor(f.heat)+'%';
      btnTokenHold.disabled=true;
      elTokenHoldLbl.textContent='SEGEL • '+state.theft.round+' / '+(state.pursuit.plus?4:3);
    }
    if(btnTokenHold.disabled)cancelTokenInput();
  }

  function openMeterPanel() {
    if (state.phase !== 'playing' || state.meterOpen) return;
    state.meterOpen = true;
    if(state.tripStage===3&&!state.theft.done&&!state.tripNeedReturn){
      if(!state.theft.active){
        state.theft.active=true;state.theft.heat=12;reroute();
        Audio.playDoorKnock(-.7,3,.75);
      }
      emberCanvas.hidden=false;
    }
    coinPanel.hidden=true;
    holdStep = false;
    holdCrouch = false;
    state.crouched = false;
    Audio.setCrouched(false);
    elPanelMeter.hidden = false;
    elCorridorDeck.hidden = true;
    btnContext.hidden = true;
    Audio.playMcbFlip(false, false);
    hearAt(4.8,6,'panel');
    syncMeterPanelUI();

    // Opening the panel makes noise — stalker may begin creeping behind you!
    if (state.stalker.state === 'dormant' && !state.tripNeedReturn) {
      state.stalker.state = 'stalking';
      state.stalker.archetype = state.tripStage === 2 ? 'kuntilanak' : 'pocong';
      state.stalker.depth = state.tripStage === 1 ? 0.95 : 1.45;
      state.stalker.sideOffset = 0;
      state.stalker.timer = state.nightmare ? 12 : 10;
      state.stalker.stepTimer = 0.85;
      state.stalker.behindWarned = false;
    }
    reflectStalker(state.stalker,Math.abs(state.stalker.depth-state.depth));
  }

  // Only the smoked glass sees the corridor while the breaker panel is open.
  // Reuse the baked portrait; a retreat no longer masquerades as an approach.
  var meterGlass,glassStep=-1,glassPose;
  function reflectStalker(st,dist){
    var approaching=st.state==='stalking';
    var waiting=st.state==='retreating' && st.waitForHandle;
    var visible=dist<2.4 && (approaching||waiting||st.state==='passing');
    elBehindWarn.toggleAttribute('hidden',!visible);
    if(!visible){
      if(meterGlass&&!meterGlass.hidden)meterGlass.hidden=true;
      return;
    }
    readout(elBehindText,!approaching?'Gagang belum lepas. Tutup dan sembunyi.':
      dist<1.35?(state.torchOn?'Di tengkukmu! Tutup, matikan senter, sembunyi.':'Di tengkukmu! Tutup dan tahan SEMBUNYI.'):
      dist<1.85?'Bahu di kaca makin besar. Tutup panel!':'Ada wajah di pantulan meteran.');
    if(!meterGlass){
      meterGlass=document.createElement('canvas');
      meterGlass.width=88;meterGlass.height=96;
      meterGlass.className='meter-reflection';meterGlass.setAttribute('aria-hidden','true');
      elMeterNum.parentNode.appendChild(meterGlass);
    }
    if(meterGlass.hidden)meterGlass.hidden=false;
    var steady=calmStride.matches||window.NightOptions?.still;
    var size=steady?(dist<1.35?16:5):Math.floor(clamp((2.4-dist)*10,0,18));
    var portrait=portraits[st.archetype]||portraits.shadow;
    var pose=portrait[steady?0:Math.floor(state.time*4)%2];
    if(glassStep===size&&glassPose===pose)return;
    glassPose=pose;glassStep=size;
    var glass=meterGlass.getContext('2d'),h=52+size*3.4,w=h*pose.width/pose.height;
    glass.clearRect(0,0,88,96);glass.save();
    glass.translate(48,40);glass.scale(-1,1);glass.rotate(-.17);
    glass.drawImage(pose,-w*.5,-h*.45,w,h);
    glass.restore();
    glass.fillStyle='#070b0b69';
    for(var y=0;y<96;y+=4)glass.fillRect(0,y,88,1);
  }

  function closeMeterPanel(turnBack) {
    if (!state.meterOpen) return;
    state.meterOpen = false;
    elBehindWarn.hidden=true;
    if(meterGlass)meterGlass.hidden=true;
    cancelTokenInput();
    elPanelMeter.hidden = true;
    elCorridorDeck.hidden = false;
    if (turnBack) {
      doTurnAround();
    }
  }

  for (var mi = 0; mi < mcbButtons.length; mi++) {
    mcbButtons[mi].addEventListener('click', function () {
      if (state.phase !== 'playing' || !state.meterOpen) return;
      var idx = parseInt(this.getAttribute('data-mcb'), 10);
      if(state.theft?.active){sealWire(idx);return;}
      // Once token is filled, lock main MCBs UP so UI stays consistent (still allow cutting KM 05 on Trip 3)
      if (state.tripNeedReturn && idx < 3) return;
      var next = nextBreaker();
      if (idx < 3 && !state.mcb[idx] && next !== -1 && idx !== next) {
        Audio.playDoorKnock(-0.6, 2, 0.68);
        state.kwh = Math.max(0, state.kwh - 1);
        state.breakerErrorUntil = state.time + 1.4;
        syncMeterPanelUI();
        return;
      }
      state.breakerErrorUntil = 0;
      state.mcb[idx] = !state.mcb[idx];
      if (idx === 3 && state.mcb[idx]) state.cutKamar05Final = false;
      Audio.playMcbFlip(state.mcb[idx], idx === 3);
      hearAt(4.8,6,'panel');

      // Flipping cursed Kamar 05 breaker OFF causes an eerie reaction in corridor!
      if (idx === 3 && !state.mcb[3]) {
        window.Malam?.reply?.(1,-.6);
        if (state.tripStage < 3) {
          showCaption('sakelar kamar 05 baru kuturunkan... terdengar ketukan dari arah belakang.', 3.2, true);
          Audio.playDoorKnock(-0.6, 3, 0.72);
          // On Trip 1-2, it stubbornly snaps back ON later unless done at Trip 3
        } else {
          state.cutKamar05Final = true;
          showCaption('jalur kamar 05 terputus. seluruh lorong mendadak senyap...', 3.4, false);
          Audio.triggerVacuumSilence(2.2);
        }
      }
      syncMeterPanelUI();
    });
  }

  btnTokenHold.addEventListener('pointerdown', function (e) {
    if (btnTokenHold.disabled || state.phase !== 'playing' || !state.meterOpen) return;
    e.preventDefault();
    holdToken = true;
    if (btnTokenHold.setPointerCapture) {
      try { btnTokenHold.setPointerCapture(e.pointerId); } catch (err) {}
    }
  });
  function releaseTokenHold() { holdToken = false; }
  function cancelTokenInput() { holdToken=false;tokenKey=''; }
  btnTokenHold.addEventListener('blur',function(){
    if(tokenKey!=='KeyT')tokenKey='';
  });
  btnTokenHold.addEventListener('pointerup', releaseTokenHold);
  btnTokenHold.addEventListener('pointercancel', releaseTokenHold);
  btnTokenHold.addEventListener('lostpointercapture', releaseTokenHold);

  btnMeterClose.addEventListener('click', function () { closeMeterPanel(false); });
  btnMeterPeek.addEventListener('click', function () { closeMeterPanel(true); });

  // ==========================================================================
  // NOTES & LORE MODALS
  // ==========================================================================
  function renderLoreArchive() {
    elLoreArchive.innerHTML = '';
    var foundAny = false;
    for (var i = 0; i < LORE_SCRAPS.length; i++) {
      var sc = LORE_SCRAPS[i];
      if (!state.loreFound[sc.id]) continue;
      foundAny = true;
      var div = document.createElement('div');
      div.className = 'lore-entry';
      div.innerHTML = '<strong>' + sc.tag + '</strong>' + sc.body.replace(/\n\n/g, ' ');
      elLoreArchive.appendChild(div);
    }
    if (!foundAny) {
      var empty = document.createElement('div');
      empty.className = 'lore-entry';
      empty.textContent = 'belum ada sobekan catatan ditemukan di lorong (0/3).';
      elLoreArchive.appendChild(empty);
    }
  }

  function openNotesModal() {
    if (state.phase !== 'playing') return;
    state.phase = 'paused';
    Audio.setPaused(true);
    releaseInputs();
    renderLoreArchive();
    elModalNotes.hidden = false;
  }

  function resumeCorridor() {
    if (state.phase !== 'paused' || parentPaused || document.hidden ||
        !elModalNotes.hidden || !elModalLore.hidden) return;
    lastTs = performance.now();
    state.phase = 'playing';
    Audio.setPaused(false);
  }

  function closeNotesModal() {
    if (state.phase !== 'paused') return;
    elModalNotes.hidden = true;
    resumeCorridor();
  }

  function openLoreScrap(scrap) {
    state.loreFound[scrap.id] = true;
    if (meta.loreFound.indexOf(scrap.id) === -1) {
      meta.loreFound.push(scrap.id);
      saveMeta(meta);
    }
    Audio.playPaperRustle();
    var c = loreCount();
    elNotesBadge.textContent = String(c);
    elNotesBadge.hidden = false;

    state.phase = 'paused';
    Audio.setPaused(true);
    releaseInputs();

    elLoreTag.textContent = scrap.tag;
    elLoreTitle.textContent = scrap.title;
    elLoreBody.textContent = scrap.body;
    elLoreSign.textContent = scrap.sign;
    elModalLore.hidden = false;
  }

  function closeLoreScrap() {
    if (state.phase !== 'paused') return;
    elModalLore.hidden = true;
    resumeCorridor();
  }

  btnNotes.addEventListener('click', openNotesModal);
  btnCloseNotes.addEventListener('click', closeNotesModal);
  btnCloseLore.addEventListener('click', closeLoreScrap);

  // ==========================================================================
  // CORRIDOR CONTROLS (MOBILE THUMB + POINTER CAPTURE + DESKTOP KEYBOARD)
  // ==========================================================================
  function doTurnAround() {
    if (state.phase !== 'playing' || state.meterOpen) return;
    state.facing = state.facing === 1 ? -1 : 1;
    state.turnAnim = 1.0;
    Audio.playTurnRustle();
    btnTurn.classList.toggle('back', state.facing === -1);
    elStepMain.textContent = state.facing === 1 ? 'MAJU' : 'PULANG';
    elTurnSub.textContent = state.facing === 1 ? 'cek belakang' : 'hadap pln';
  }

  function toggleTorch() {
    if (state.phase !== 'playing' || state.meterOpen) return;
    state.torchOn = !state.torchOn;
    if(!state.torchOn&&state.chapter?.remember('blackout')===3)showCaption('begitu senter kupadamkan, dia langsung meraba sakelar.',2.5,true);
    Audio.playFlashClick(state.torchOn);
    if (!state.torchOn) {
      state.darkBlind = 0.85; // realistic dark adaptation!
    } else {
      state.darkBlind = 0;
    }
    syncTorchUI();
  }

  function syncTorchUI() {
    btnTorch.classList.toggle('active', state.torchOn);
    elTorchSub.textContent = state.torchOn ? 'nyala' : 'mati';
  }

  function setStepHeld(down, e) {
    if (e) e.preventDefault();
    if (state.phase !== 'playing' || state.meterOpen) return;
    Audio.ensure();
    holdStep = down;
    btnStep.classList.toggle('held', down);
    if (down && e && e.pointerId != null && btnStep.setPointerCapture) {
      try { btnStep.setPointerCapture(e.pointerId); } catch (err) {}
    }
  }
  btnStep.addEventListener('pointerdown', function (e) { setStepHeld(true, e); });
  btnStep.addEventListener('pointerup', function (e) { setStepHeld(false, e); });
  btnStep.addEventListener('pointercancel', function (e) { setStepHeld(false, e); });
  btnStep.addEventListener('lostpointercapture', function (e) { setStepHeld(false, e); });

  function setCrouchHeld(down, e) {
    if (e) e.preventDefault();
    if (state.phase !== 'playing' || state.meterOpen) return;
    Audio.ensure();
    holdCrouch = down;
    btnCrouch.classList.toggle('held', down);
    if (down && e && e.pointerId != null && btnCrouch.setPointerCapture) {
      try { btnCrouch.setPointerCapture(e.pointerId); } catch (err) {}
    }
  }
  btnCrouch.addEventListener('pointerdown', function (e) { setCrouchHeld(true, e); });
  btnCrouch.addEventListener('pointerup', function (e) { setCrouchHeld(false, e); });
  btnCrouch.addEventListener('pointercancel', function (e) { setCrouchHeld(false, e); });
  btnCrouch.addEventListener('lostpointercapture', function (e) { setCrouchHeld(false, e); });

  btnTurn.addEventListener('click', function () {
    Audio.ensure();
    doTurnAround();
  });

  btnTorch.addEventListener('click', function () {
    Audio.ensure();
    toggleTorch();
  });

  // Canvas drag aims flashlight smoothly
  canvas.addEventListener('pointerdown', function (e) {
    if (state.phase !== 'playing' || state.meterOpen) return;
    e.preventDefault();
    Audio.ensure();
    dragAim.active = true;
    dragAim.pointerId = e.pointerId;
    dragAim.lastX = e.clientX;
    dragAim.lastY = e.clientY;
    var rect = canvas.getBoundingClientRect();
    state.targetAimX = clamp((e.clientX - rect.left) / rect.width, 0.12, 0.88);
    state.targetAimY = clamp((e.clientY - rect.top) / rect.height, 0.15, 0.78);
    if (canvas.setPointerCapture) {
      try { canvas.setPointerCapture(e.pointerId); } catch (err) {}
    }
  });

  canvas.addEventListener('pointermove', function (e) {
    if (state.phase !== 'playing' || state.meterOpen) return;
    if (dragAim.active && e.pointerId === dragAim.pointerId) {
      e.preventDefault();
      var rect = canvas.getBoundingClientRect();
      state.targetAimX = clamp((e.clientX - rect.left) / rect.width, 0.10, 0.90);
      state.targetAimY = clamp((e.clientY - rect.top) / rect.height, 0.14, 0.80);
    } else if (e.pointerType === 'mouse') {
      var r = canvas.getBoundingClientRect();
      state.targetAimX = clamp((e.clientX - r.left) / r.width, 0.12, 0.88);
      state.targetAimY = clamp((e.clientY - r.top) / r.height, 0.15, 0.78);
    }
  });

  function endCanvasDrag(e) {
    if (dragAim.active && (e.pointerId == null || e.pointerId === dragAim.pointerId)) {
      dragAim.active = false;
      dragAim.pointerId = null;
    }
  }
  canvas.addEventListener('pointerup', endCanvasDrag);
  canvas.addEventListener('pointercancel', endCanvasDrag);
  canvas.addEventListener('lostpointercapture', endCanvasDrag);

  // Context action button
  var activeContext = null;
  // Replacing a text node even with its current value invalidates layout.
  // Compare the live value so resets and puzzle overrides still take effect.
  function readout(el,value){
    if(el.textContent!==value)el.textContent=value;
  }

  function setClass(el,value){
    if(el.className!==value)el.className=value;
  }

  function updateContextAction() {
    if (state.phase !== 'playing' || state.meterOpen || state.crouched) {
      activeContext = null;
      btnContext.toggleAttribute('hidden', true);
      return;
    }

    // 1. At PLN Meter Panel (depth >= 4.45 & facing forward)
    if (state.depth >= 4.42 && state.facing === 1) {
      activeContext = { kind: 'meter' };
      readout(elCtxLabel, state.tripNeedReturn ? 'CEK PANEL METERAN PLN' : 'BUKA PANEL METERAN PLN');
      setClass(btnContext, 'context-bar' + (!state.tripNeedReturn ? ' urgent' : ''));
      btnContext.toggleAttribute('hidden', false);
      return;
    }

    // 2. Back at Kamar 04 after repairing panel (depth <= 0.55)
    if (state.depth <= 0.55 && state.tripNeedReturn) {
      activeContext = { kind: 'room04' };
      readout(elCtxLabel, state.tripStage >= 3 ? 'MASUK KAMAR 04 — KUNCI PINTU' : 'MASUK KAMAR 04 & ISTIRAHAT');
      setClass(btnContext, 'context-bar safe');
      btnContext.toggleAttribute('hidden', false);
      return;
    }

    if(!state.pursuit.rack && Math.abs(state.depth-2.85)<.38){
      activeContext={kind:'rack'};
      readout(elCtxLabel, 'GESER JEMURAN • HADANG LORONG');
      setClass(btnContext, 'context-bar');
      btnContext.toggleAttribute('hidden', false);
      return;
    }
    // 3. Nearby unread lore scrap (when torch is ON)
    if (state.torchOn) {
      for (var i = 0; i < LORE_SCRAPS.length; i++) {
        var sc = LORE_SCRAPS[i];
        if (!state.loreFound[sc.id] && Math.abs(state.depth - sc.z) < 0.42) {
          activeContext = { kind: 'lore', scrap: sc };
          readout(elCtxLabel, 'AMBIL SOBEKAN CATATAN (' + (loreCount() + 1) + '/3)');
          setClass(btnContext, 'context-bar');
          btnContext.toggleAttribute('hidden', false);
          return;
        }
      }
    }

    activeContext = null;
    btnContext.toggleAttribute('hidden', true);
  }

  btnContext.addEventListener('click', function () {
    if (!activeContext || state.phase !== 'playing') return;
    Audio.ensure();
    if(activeContext.kind==='rack' && !state.pursuit.rack){
      state.pursuit.rack=true;
      hearAt(2.85,6,'jemuran');
      Audio.playDoorCreak(.65);
      showCaption('roda jemuran macet. aku bisa menyelinap. dia harus memutar lewat kamar mandi.',3.4,false);
      updateContextAction();
    } else if (activeContext.kind === 'meter') {
      openMeterPanel();
    } else if (activeContext.kind === 'lore') {
      openLoreScrap(activeContext.scrap);
    } else if (activeContext.kind === 'room04') {
      completeCurrentTripAtRoom04();
    }
  });

  // Returning early can skip over 03:00. Account for the jump as well as the clock.
  function checkTokenKeeper(previous) {
    if (previous < 60 && state.nightTime >= 60 && !state.hadBlackout && !state.powerOut && state.kwh > 0)
      window.WarungIndieSDK?.achieve?.('kosan-token-keeper');
  }

  function completeCurrentTripAtRoom04() {
    Audio.playMcbFlip(true, false);
    if (state.tripStage >= 3) {
      triggerVictory();
      return;
    }
    var nextStage = state.tripStage + 1;
    var previousTime = state.nightTime;
    state.nightTime = nextStage === 2 ? 48 : 102; // 02:48 / 03:42
    checkTokenKeeper(previousTime);
    state.facing = 1;
    btnTurn.classList.remove('back');
    elStepMain.textContent = 'MAJU';
    elTurnSub.textContent = 'cek belakang';

    setupTrip(nextStage);

    // Reset stalker for escalated round
    state.stalker.state = 'dormant';
    state.stalker.depth = 2.15;
    state.stalker.timer = state.nightmare ? 5.5 : window.Malam?.easy ? 12 : 8.5;
    state.stalker.door05Crack = nextStage === 2 ? 0.35 : 0.65;

    if (nextStage === 2) {
      window.Malam?.reply?.(2,.42);
      showCaption('02:48. di pintu 05 tertulis dengan kapur, “tolong matikan lampuku.”', 4.4, true);
      Audio.playDoorCreak(-0.7);
    } else {
      window.Malam?.reply?.(3,-.75);
      showCaption('03:42. urutan sakelar berubah. ada bekas jari basah di panel.', 4.6, true);
      Audio.playDoorKnock(-0.75, 3, 0.9);
    }
  }

  // Desktop keyboard convenience
  window.addEventListener('keydown', function (e) {
    if (state.phase === 'playing') {
      if(state.meterOpen && !e.altKey && !e.ctrlKey && !e.metaKey &&
          (e.code==='KeyT'||(e.target===btnTokenHold&&['Enter','NumpadEnter','Space'].includes(e.code)))){
        e.preventDefault();
        if(!e.repeat && !btnTokenHold.disabled && !tokenKey &&
           !document.querySelector('dialog[open],[role="dialog"][aria-modal="true"]:not([hidden])'))tokenKey=e.code;
        return;
      }
      keys[e.code] = true;
      if(state.meterOpen&&!e.repeat&&!e.altKey&&!e.metaKey&&!e.ctrlKey&&/^(Digit|Numpad)[1-4]$/.test(e.code)&&
         !document.querySelector('dialog[open],[role="dialog"][aria-modal="true"]:not([hidden])')){
        e.preventDefault();mcbButtons[Number(e.code.slice(-1))-1].click();return;
      }
      if (!e.repeat && e.code === 'KeyF') toggleTorch();
      if (e.code === 'KeyQ' || e.code === 'KeyS' || e.code === 'ArrowDown') {
        if (!e.repeat) doTurnAround();
      }
      if ((e.code === 'KeyE' || e.code === 'Space') && activeContext && !state.meterOpen) {
        e.preventDefault();
        btnContext.click();
      }
    }
    if (e.code === 'Escape') {
      if (!elModalNotes.hidden) closeNotesModal();
      else if (!elModalLore.hidden) closeLoreScrap();
      else if (state.phase === 'playing' && state.meterOpen) closeMeterPanel(false);
      else if (!e.repeat) openNotesModal();
    }
  });
  window.addEventListener('keyup', function (e) {
    keys[e.code] = false;
    if(tokenKey===e.code)tokenKey='';
  });

  function releaseInputs() {
    holdStep = false; holdCrouch = false; cancelTokenInput();
    keys = {};
    dragAim.active = false;
    dragAim.pointerId = null;
    btnStep.classList.remove('held');
    btnCrouch.classList.remove('held');
  }
  window.addEventListener('blur', releaseInputs);
  document.addEventListener('visibilitychange', function () {
    if (document.hidden) {
      releaseInputs();
      // Keep the panel and its wiring intact below the notebook. Returning
      // to a chase always requires a deliberate press of Lanjutkan.
      if (state.phase === 'playing') openNotesModal();
    } else {
      if (!elModalNotes.hidden) btnCloseNotes.focus({preventScroll:true});
      else resumeCorridor();
    }
  });

  // ==========================================================================
  // DREAD-BEAT -> LUNGING JUMPSCARE -> GAME OVER & VICTORY (LOOP 8)
  // ==========================================================================
  function triggerDreadAndScare(archetype, cause, tip) {
    if (state.phase !== 'playing') return;
    closeMeterPanel(false);
    holdStep = false; holdCrouch = false; holdToken = false;
    state.crouched = false;
    Audio.setCrouched(false);

    state.phase = 'dread';
    coinPanel.hidden=true;
    state.dreadTimer = 0.35; // Exact 0.35s vacuum dread-beat!
    state.scareTimer = 0;
    state.scareArchetype = archetype || 'pocong';
    state.deathCause = cause;
    state.deathTip = tip;

    // Camera snap toward threat!
    var relD = (state.stalker.depth - state.depth) * state.facing;
    if (relD < 0) {
      state.facing = -state.facing;
      state.turnAnim = 0.65;
    }
    // Pull entity into dread-beat focal range so 0.35s vacuum beat reveals it right in the beam
    if (Math.abs(state.stalker.depth - state.depth) > 1.15) {
      state.stalker.depth = clamp(state.depth + state.facing * 0.92, 0.25, 4.75);
    }
    state.stalker.sideOffset = 0;
    state.torchOn = true;
    state.darkBlind = 0;
    state.aimX = 0.5;
    state.aimY = 0.44;
    state.panic = 1.0;

    elHudTop.hidden = true;
    elCorridorStrip.hidden = true;
    elBreathStrip.hidden = true;
    elCorridorDeck.hidden = true;
    btnContext.hidden = true;
    btnGyroCenter.hidden = true;
    elRoomCaption.hidden = true;
    elCrouchCaption.hidden = true;
    elBehindWarn.hidden = true;
    elModalNotes.hidden = true;
    elModalLore.hidden = true;
    elEdgeLeft.classList.remove('active');
    elEdgeRight.classList.remove('active');
    elEdgeTop.classList.remove('active');
    elEdgeBottom.classList.remove('active');

    Audio.playDreadBeat();
  }

  function finishGameOver() {
    window.Malam?.end();
    state.phase = 'gameover';
    Audio.stopAmbience();
    meta.deaths = (meta.deaths || 0) + 1;
    meta.lastCause = state.deathCause;
    saveMeta(meta);

    elGoTime.textContent = formatClock(state.nightTime) + ' WIB — ' + getZoneLabel();
    elGoCause.textContent = state.deathCause;
    elGoTip.textContent = state.deathTip;
    elGoStats.textContent = 'panel diperbaiki: ' + state.tripsFixed + '/3  •  catatan: ' + loreCount() + '/3  •  lolos sembunyi: ' + state.stealthEscapes + 'x';
    elGameOver.hidden = false;
  }

  function triggerVictory() {
    window.Malam?.end();
    state.phase = 'victory';
    coinPanel.hidden=true;
    state.dawnAmt = 1.0;
    state.nightTime = 150; // 04:30
    closeMeterPanel(false);

    elHudTop.hidden = true;
    elCorridorStrip.hidden = true;
    elBreathStrip.hidden = true;
    elCorridorDeck.hidden = true;
    btnContext.hidden = true;
    btnGyroCenter.hidden = true;
    elRoomCaption.hidden = true;
    elCrouchCaption.hidden = true;
    elBehindWarn.hidden = true;
    elModalNotes.hidden = true;
    elModalLore.hidden = true;
    elEdgeLeft.classList.remove('active');
    elEdgeRight.classList.remove('active');
    elEdgeTop.classList.remove('active');
    elEdgeBottom.classList.remove('active');

    Audio.stopAmbience();
    Audio.playDawn();

    // Determine Ending A / B / C
    var endingId = 'normal';
    var endingTitle = 'LISTRIK MENYALA';
    var endingBadge = '04:30 WIB — ENDING A';
    var epilogue = 'pintu kamar 04 terkunci rapat. di balik bovenlicht, langit biru subuh perlahan merembes masuk. bunyi tit.. tit.. dari ujung lorong akhirnya berhenti.';
    var noteHead = 'ibu kos • 04:36';
    var noteBody = 'nak, tadi ibu cek lorong atas mau nyapu. kok gembok kamar 05 kebuka lagi ya? padahal kamarnya kan kosong... kamu nggak keluar malam-malam kan?';

    if (state.nightmare) {
      endingId = 'nightmare';
      endingTitle = 'MALAM KEDUA SELESAI';
      endingBadge = '04:30 WIB — ENDING C (MALAM KEDUA)';
      epilogue = 'dalam gelap tanpa lampu lorong, kau berhasil menipu penghuni kamar 05 hingga fajar pecah. ubin keramik di depan pintumu masih basah oleh jejak telapak kaki yang berhenti tepat di ambang.';
      noteHead = 'catatan di bawah pintu • 04:32';
      noteBody = 'selamat pagi. besok malam jangan matikan sentermu terlalu lama. aku suka melihatmu di depan panel.';
    } else if (loreCount() >= 3 && state.cutKamar05Final) {
      endingId = 'true';
      endingTitle = 'KABEL KAMAR 05';
      endingBadge = '04:30 WIB — ENDING B (RAHASIA)';
      epilogue = 'saat sakelar c04 kamar 05 kau turunkan di padam terakhir, udara dingin di lorong langsung lenyap. tak ada lagi tarikan arus dari kamar kosong itu — dan tak ada lagi ketukan dari balik pintunya.';
      noteHead = 'arsip catatan • nadia (km 05)';
      noteBody = 'terima kasih sudah mematikan lampunya. dua tahun ini tidak ada yang berani memutus jalur kamar 05. malam ini lorong akhirnya benar-benar sepi.';
    }

    if(state.pursuit.catches>=2 && state.cutKamar05Final){
      endingId='laundry';
      endingTitle='CUCIAN TERAKHIR';
      endingBadge='04:30 WIB — ENDING D';
      epilogue='Di antara seragam yang jatuh, ada satu baju dinas berlabel Nadia. Saku kirinya masih berat. Sebuah kunci, dililit nota penatu.';
      noteHead='nota penatu • sudah lunas';
      noteBody='Mas, titip kuncinya ke Ibu ya. Aku sudah pulang. Bilang aja jemuran yang rusak nanti kupotong dari uang jaminan.';
    }
    meta.wins = (meta.wins || 0) + 1;
    if(state.pursuit.decoded)noteBody+=' P.S. Kamu dengar dua pasang kaki juga? Ibu sudah angkat semua sandal dari depan kamar.';
    else if(state.pursuit.fooled)noteBody+=' P.S. Suara yang memanggil dari lorong tadi persis suaramu. Ibu hampir buka pintu.';
    if(state.pursuit.misled>0&&endingId!=='laundry')epilogue+=' Di lorong, semua jejak basah berhenti tepat di ubin terakhir yang berderit.';
    if (state.nightmare) meta.nightmareWins = (meta.nightmareWins || 0) + 1;
    if (meta.endings.indexOf(endingId) === -1) meta.endings.push(endingId);
    saveMeta(meta);

    elVicBadge.textContent = endingBadge;
    elVicTitle.textContent = endingTitle;
    if(state.procession.done)epilogue+=state.procession.spooked?
      ' Dari balik pintu terdengar seseorang mengulang langkahku, termasuk saat aku tersandung.':
      ' Di kaus yang kupakai tidur muncul angka 04, tepat di antara tulang belikat.';
    if(state.chapter?.done)epilogue+=state.chapter.saved?' Pagi-pagi Dimas datang membawa baju ganti. Katanya, dari tadi dia mengeringkan lorong sendirian.':' Di bawah pompa, ibu kos menemukan kartu mahasiswa Dimas. Tinggal fotonya yang luntur.';
    if(state.theft?.done)epilogue+=state.theft.crossed?
      ' Di bon itu tertulis “Kamar 04, lembur '+state.theft.crossed+' jam”. Tiap salah segel rupanya dihitung.':
      ' Di bawah bon Nadia tercetak “LUNAS”. Untuk pertama kalinya, kutemukan setrika di dapur dalam keadaan dingin.';
    elVicEpilogue.textContent = epilogue;
    elVicNoteHead.textContent = noteHead;
    elVicNoteBody.textContent = noteBody + (state.coins.saved ? ' p.s. ibu nemu ' + state.coins.saved +
      ' keping uang logam di bawah pintumu. semuanya masih basah.' : '');

    var allEndings = [
      { id: 'normal', lbl: 'A: Listrik Menyala' },
      { id: 'true', lbl: 'B: Kabel Kamar 05' },
      { id: 'nightmare', lbl: 'C: Malam Kedua' },
      { id:'laundry',lbl:'D: Cucian Terakhir' }
    ];
    elVicEndings.innerHTML = '';
    for (var i = 0; i < allEndings.length; i++) {
      var sp = document.createElement('span');
      sp.className = 'ending-pill' + (meta.endings.indexOf(allEndings[i].id) !== -1 ? ' unlocked' : '');
      sp.textContent = allEndings[i].lbl;
      elVicEndings.appendChild(sp);
    }

    elVicStats.textContent = 'panel pln: 3/3  •  catatan: ' + loreCount() + '/3  •  lolos sembunyi: ' + state.stealthEscapes + 'x';
    elVictory.hidden = false;
  }

  // ==========================================================================
  // START / RESET GAME
  // ==========================================================================
  function startGame() {
    window.Malam?.begin();
    state.chapter=window.Saksi.chapter();
    state.theft={active:false,done:false,heat:0,round:0,rare:Math.random()<.12||state.chapter.haunted};
    emberCanvas.hidden=true;
    window.Malam?.voice?.();
    state.procession={started:false,open:0,turn:0,dark:0,done:false,spooked:false};
    state.pursuit={extreme:!!window.Malam?.nightmare, plus:!!window.Malam?.plus,
      noise:null,catches:0,feints:0,misled:0,fooled:0,decoded:0,rattle:0,rhythm:0};
    Audio.ensure();
    Audio.stopAmbience();
    Audio.setPaused(false);
    Audio.setCrouched(false);
    Audio.startAmbience();
    Audio.playFlashClick(true);

    meta.runs = (meta.runs || 0) + 1;
    saveMeta(meta);

    parentPaused = false;
    activeContext = null;
    keys = {};
    dragAim.active = false;
    dragAim.pointerId = null;

    state.phase = 'playing';
    state.nightTime = 0;
    state.hadBlackout = false;
    state.coins = { left:3, last:0, remaining:0, target:0, learned:false, saved:0 };
    coinPanel.hidden = true;
    state.depth = 0.15;
    state.facing = 1;
    state.turnAnim = 0;
    state.walkPhase = 0;
    state.strideWeight=0;
    state.stepTimer = 0;
    state.crouched = false;
    state.crouchAmt = 0;
    state.breath = 100;
    state.breathExhausted = false;

    state.torchOn = true;
    state.aimX = 0.5;
    state.aimY = 0.48;
    state.targetAimX = 0.5;
    state.targetAimY = 0.48;
    state.darkBlind = 0;
    state.lightning = 0;
    state.nextLightningAt = state.time + 12 + Math.random() * 10;
    state.nextFakeoutAt = state.time + 11 + Math.random() * 8;

    state.meterOpen = false;
    state.meterBeepTimer = 0.8;
    state.cutKamar05Final = false;
    state.loreFound = { note1: false, note2: false, note3: false };
    state.tripsFixed = 0;
    state.stealthEscapes = 0;
    state.dawnAmt = 0;
    state.bpm = 68;
    state.panic = 0;
    state.dreadTimer = 0;
    state.scareTimer = 0;
    state.captionTimer = 0;
    state.captionText = '';

    state.stalker = {
      state: 'dormant',
      archetype: 'pocong',
      depth: 2.15,
      sideOffset: -0.28,
      timer: state.nightmare ? 7 : 11,
      stepTimer: 0.7,
      glareTime: 0,
      behindWarned: false,
      door05Crack: 0.10
    };

    state.fakeout.active = false;
    holdStep = false; holdCrouch = false; cancelTokenInput();

    setupTrip(1);

    elShell.classList.remove('shake-mild', 'shake-hard');
    elStartScreen.hidden = true;
    elGameOver.hidden = true;
    elVictory.hidden = true;
    elModalNotes.hidden = true;
    elModalLore.hidden = true;
    elPanelMeter.hidden = true;
    elBreathStrip.hidden = true;
    elCrouchCaption.hidden = true;
    btnContext.hidden = true;
    elBehindWarn.hidden = true;
    elEdgeLeft.classList.remove('active');
    elEdgeRight.classList.remove('active');
    elEdgeTop.classList.remove('active');
    elEdgeBottom.classList.remove('active');
    btnStep.classList.remove('held');
    btnCrouch.classList.remove('held', 'urgent');

    elHudTop.hidden = false;
    elCorridorStrip.hidden = false;
    elCorridorDeck.hidden = false;
    elNotesBadge.hidden = true;
    elHudMicDot.hidden = !(micSensor && micSensor.isEnabled());
    btnGyroCenter.hidden = !(gyroSensor && gyroSensor.isEnabled());

    btnTurn.classList.remove('back');
    elStepMain.textContent = 'MAJU';
    elTurnSub.textContent = 'cek belakang';
    syncTorchUI();

    showCaption(
      state.nightmare
        ? '02:00. malam kedua. lampu lorong mati total dan meteran sudah menjerit di ujung.'
        : '02:00. meteran pln di ujung lorong bunyi tit.. tit.. aku harus keluar memeriksa panelnya.',
      4.6,
      state.nightmare
    );
  }

  btnStart.addEventListener('click', startGame);
  btnRetry.addEventListener('click', startGame);
  btnPlayAgain.addEventListener('click', startGame);

  // ==========================================================================
  // UPDATE LOOP (GAMEPLAY, AI, AUDIO FOLEY, STEALTH, BREAKER PUZZLE)
  // ==========================================================================
  function update(dt) {
    state.time += dt;

    // Live start screen subtle corridor atmosphere
    if (state.phase === 'start') {
      state.aimX = 0.5 + Math.sin(state.time * 0.42) * 0.08;
      state.aimY = 0.48 + Math.cos(state.time * 0.31) * 0.04;
      state.fluoPower = 0.38;
      state.fluoFlicker = Math.random() < 0.03 ? 0.0 : (Math.random() < 0.08 ? 0.3 : 1.0);
      if (state.time > state.nextLightningAt) {
        state.lightning = 0.8;
        state.nextLightningAt = state.time + 14 + Math.random() * 12;
      }
      state.lightning = Math.max(0, state.lightning - dt * 2.2);
      return;
    }

    if (state.phase === 'paused' || state.phase === 'gameover' || state.phase === 'victory') {
      return;
    }

    // 0.35s Vacuum Dread-Beat before Jumpscare
    if (state.phase === 'dread') {
      state.dreadTimer -= dt;
      state.turnAnim = Math.max(0, state.turnAnim - dt * 4.0);
      if (state.dreadTimer <= 0) {
        state.phase = 'scare';
        state.scareTimer = 0.92;
        Audio.playJumpscare();
      }
      return;
    }

    // 3-Frame Lunging Jumpscare
    if (state.phase === 'scare') {
      state.scareTimer -= dt;
      if (state.scareTimer <= 0) {
        finishGameOver();
      }
      return;
    }

    // ---- PLAYING STATE ----
    if(window.Saksi.active||heatTick(dt))return;
    if(window.Malam?.cut&&!state.chapter.opened&&state.procession.done&&!state.meterOpen){
      pumpRoom();return;
    }
    // Gentle time progression within each trip segment
    var segMax = state.tripStage === 1 ? 46 : (state.tripStage === 2 ? 100 : 149);
    var previousTime = state.nightTime;
    if (state.nightTime < segMax) {
      state.nightTime = Math.min(segMax, state.nightTime + dt * 0.55);
    }

    // Smooth aim + optional gyro tilt
    if (gyroSensor && gyroSensor.hasSignal()) {
      var g = { x: gyroSensor.getNormX(), y: gyroSensor.getNormY() };
      state.targetAimX = clamp(0.5 + g.x * 0.38, 0.10, 0.90);
      state.targetAimY = clamp(0.46 + g.y * 0.28, 0.16, 0.78);
    }
    state.aimX = lerp(state.aimX, state.targetAimX, Math.min(1, dt * 10));
    state.aimY = lerp(state.aimY, state.targetAimY, Math.min(1, dt * 10));
    state.turnAnim = Math.max(0, state.turnAnim - dt * 4.5);

    // Dark adaptation recovery
    if (!state.torchOn && state.darkBlind > 0) {
      state.darkBlind = Math.max(0, state.darkBlind - dt * 0.36);
    }

    // Fluorescent ballast flicker
    if (state.fluoPower > 0.05 && !state.powerOut) {
      if (Math.random() < dt * (state.tripStage >= 2 ? 3.5 : 1.4)) {
        state.fluoFlicker = Math.random() < 0.45 ? 0.0 : 0.35;
        if (Math.random() < 0.35) Audio.playBallastBuzz();
      } else {
        state.fluoFlicker = lerp(state.fluoFlicker, 1.0, Math.min(1, dt * 8));
      }
      Audio.setFluorescentHum(state.fluoPower * state.fluoFlicker);
    } else {
      state.fluoFlicker = 0;
      Audio.setFluorescentHum(0);
    }

    // Lightning flashes through corridor end-window
    if (state.time > state.nextLightningAt) {
      state.lightning = 0.95;
      state.nextLightningAt = state.time + 18 + Math.random() * 18;
      Audio.playThunder();
    }
    state.lightning = Math.max(0, state.lightning - dt * 2.4);

    // Crouch & Breath mechanics
    var wantCrouch = (holdCrouch || keys.ShiftLeft || keys.ShiftRight || keys.KeyC) && !state.meterOpen;
    if (wantCrouch && !state.breathExhausted) {
      if (!state.crouched) {
        state.crouched = true;
        Audio.setCrouched(true);
      }
      state.breath = Math.max(0, state.breath - dt * (state.nightmare ? 14.5 : 11.5));
      if (state.breath <= 0) {
        state.breathExhausted = true;
        state.crouched = false;
        Audio.setCrouched(false);
        Audio.playGasp();
        showCaption('napasmu habis... suara tarikan napasmu bergema di lorong.', 2.8, true);
        // Gasp alerts stalker!
        if (state.stalker.state === 'stalking' || state.stalker.state === 'passing') {
          state.stalker.glareTime += 0.9;
        }
      }
    } else {
      if (state.crouched) {
        state.crouched = false;
        Audio.setCrouched(false);
      }
      state.breath = Math.min(100, state.breath + dt * 19);
      if (state.breathExhausted && state.breath >= 35) state.breathExhausted = false;
    }
    // Visual weight shift only. Stealth still takes effect on the input frame.
    state.crouchAmt = lerp(state.crouchAmt, state.crouched ? 1 : 0,1-Math.exp(-dt*(state.crouched?11:7.8)));
    elCrouchCaption.toggleAttribute('hidden', !state.crouched);
    elBreathStrip.toggleAttribute('hidden', !state.crouched && state.breath > 96);
    elBreathFill.style.width = Math.round(state.breath) + '%';
    elBreathFill.classList.toggle('low', state.breath < 32);

    // Optional Microphone noise check
    var micSpiked = false;
    if (micSensor && micSensor.isEnabled()) {
      var sample = micSensor.sample(dt);
      elHudMicDot.toggleAttribute('hidden', false);
      elHudMicDot.classList.toggle('hot', sample.level > 0.24);
      micSpiked = sample.spiked;
    }

    // Walking along the corridor
    var walking = (holdStep || keys.KeyW || keys.ArrowUp) && !state.crouched && !state.meterOpen;
    var displaced=false;
    if (walking) {
      var speed = state.torchOn ? 0.92 : 0.66;
      var nextD = clamp(state.depth + state.facing * speed * dt, 0.05, 4.95);
      if (Math.abs(nextD - state.depth) > 0.0005) {
        state.depth = nextD;
        displaced=true;
        state.walkPhase += dt*Math.PI/(state.torchOn?.44:.56);
        state.stepTimer -= dt;
        if (state.stepTimer <= 0) {
          state.stepTimer = state.torchOn ? 0.44 : 0.56;
          var wetFloor = state.depth > 3.9 && state.depth < 4.7;
          Audio.playPlayerStep(wetFloor);
          if(state.torchOn||wetFloor||state.pursuit.extreme) hearAt(state.depth,4,'tapak');
        }
      }
    } else {
      state.stepTimer = Math.min(state.stepTimer, 0.12);
    }

    state.strideWeight+=(Number(displaced)-state.strideWeight)*Math.min(1,dt*11);
    // PLN Token Drain & Beeping ("tit... tit...")
    if (!state.tripNeedReturn) {
      var drainBase = state.nightmare ? 1.35 : 0.88;
      var drainMul = state.mcb[3] ? 1.32 : 0.82; // Cursed Kamar 05 drains faster!
      state.kwh = Math.max(0, state.kwh - dt * drainBase * drainMul * (window.Malam?.easy ? .66 : 1));
      if (state.kwh <= 0 && !state.powerOut) {
        state.powerOut = true;
        state.hadBlackout = true;
        state.fluoPower = 0;
        if(state.meterOpen)syncMeterPanelUI();
        Audio.playPowerTrip();
        showCaption('listrik padam total! segera isi token di ujung lorong!', 3.6, true);
      }

      // Iconic distant PLN meter piezo beep!
      state.meterBeepTimer -= dt;
      if (state.meterBeepTimer <= 0) {
        var critical = state.kwh < 18 || state.powerOut;
        state.meterBeepTimer = critical ? 1.15 : 2.35;
        var distToMeter = clamp((5.0 - state.depth) / 5.0, 0, 1);
        var behind = state.facing === -1;
        Audio.playMeterBeep(distToMeter, behind, critical);
      }
    }

    checkTokenKeeper(previousTime);

    // Meter Panel Token Hold Progress
    if (state.meterOpen && (holdToken||tokenKey) && !btnTokenHold.disabled && !state.tripNeedReturn) {
      var fillSpeed = state.nightmare ? 0.25 : 0.30;
      if (!state.mcb[3]) fillSpeed *= 1.35;
      state.tokenHoldProg = clamp(state.tokenHoldProg + dt * fillSpeed, 0, 1);
      var stepNow = Math.floor(state.tokenHoldProg * 8);
      if (stepNow > state.tokenHoldStep) {
        state.tokenHoldStep = stepNow;
        Audio.playTokenKey(stepNow);
      }
      if (state.tokenHoldProg >= 1.0) {
        // Trip fixed!
        state.kwh = 88;
        state.powerOut = false;
        state.tripNeedReturn = true;
        state.tripsFixed++;
        state.fluoPower = state.tripStage === 1 ? 0.72 : (state.tripStage === 2 ? 0.38 : 0.22);
        cancelTokenInput();
        Audio.playPowerRestore();
        syncMeterPanelUI();
        showCaption('token masuk! sekarang balik dan masuk ke kamar 04!', 3.6, false);

        // Stalker shifts back toward Kamar 05 corridor ambush on your way home!
        if (state.stalker.state === 'stalking' && Math.abs(state.stalker.depth - state.depth) < 1.3) {
          state.stalker.state = 'retreating';
          state.stalker.timer = 2.6;
        }
      } else {
        elTokenHoldFill.style.width = Math.round(state.tokenHoldProg * 100) + '%';
      }
    } else if (state.tokenHoldProg > 0 && !state.tripNeedReturn) {
      state.tokenHoldProg = Math.max(0, state.tokenHoldProg - dt * 0.22);
      state.tokenHoldStep = Math.floor(state.tokenHoldProg * 8);
      if(state.meterOpen)elTokenHoldFill.style.width = Math.round(state.tokenHoldProg * 100) + '%';
    }

    // Peripheral shadow fake-outs (psychological dread)
    if (!state.fakeout.active && state.time > state.nextFakeoutAt && state.stalker.state === 'dormant') {
      state.nextFakeoutAt = state.time + 15 + Math.random() * 14;
      state.fakeout.active = true;
      state.fakeout.depth = clamp(state.depth + state.facing * 2.1, 0.8, 4.4);
      state.fakeout.xOff = (Math.random() > 0.5 ? 1 : -1) * 0.28;
      state.fakeout.life = 0.65;
      if (Math.random() < 0.6) Audio.playFalseCue('whisper');
      else Audio.playDoorCreak(-0.6);
    }
    if (state.fakeout.active) {
      state.fakeout.life -= dt;
      state.fakeout.xOff *= (1 - dt * 2.5);
      if (state.fakeout.life <= 0) state.fakeout.active = false;
    }

    // ---- STALKER AI (LOOP 6) ----
    if(micSpiked||state.breathExhausted) hearAt(state.depth,4,'napas');
    if(!wakeHall(dt,walking))updateStalker(dt, walking, micSpiked);
    if(state.stalker.state!=='stalking') state.coins.remaining=0;
    syncCoins();

    // ---- HUD, BPM, EDGE CUES & CAPTIONS ----
    var stDist = Math.abs(state.stalker.depth - state.depth);
    var stActive = state.stalker.state !== 'dormant';
    var threat01 = stActive ? clamp(1 - stDist / 3.4, 0, 1) : 0;
    if (state.powerOut) threat01 = Math.max(threat01, 0.45);
    state.panic = lerp(state.panic, threat01, Math.min(1, dt * 4));
    state.bpm = Math.round(68 + state.panic * 88 + (state.crouched ? 10 : 0));
    Audio.setBpm(state.bpm);

    // Edge cues & behind-you meter warning
    var relD = (state.stalker.depth - state.depth) * state.facing;
    var stalkerBehindClose = stActive && relD < 0 && stDist < 2.2;
    var stalkerAheadClose = stActive && relD >= 0 && stDist < 2.2;
    elEdgeBottom.classList.toggle('active', stalkerBehindClose);
    elEdgeTop.classList.toggle('active', stalkerAheadClose && !state.crouched);
    elEdgeLeft.classList.toggle('active', state.stalker.state === 'door_peek' && Math.abs(state.depth - 2.15) < 1.5);
    elEdgeRight.classList.toggle('active', state.fakeout.active && state.fakeout.xOff > 0);

    btnCrouch.classList.toggle('urgent', stActive && stDist < 1.75 && !state.crouched && state.torchOn);

    // Behind-you warning inside Meter Panel!
    if (state.meterOpen) {
      reflectStalker(state.stalker,stDist);
      if (state.breakerErrorUntil && state.time >= state.breakerErrorUntil) {
        state.breakerErrorUntil = 0;
        syncMeterPanelUI();
      } else if (!state.powerOut && !state.theft?.active && !state.tripNeedReturn) {
        // Switches, overheating and blackout already update the whole panel
        // on their transitions. Ongoing drain changes only the LCD reading.
        syncMeterReading();
      }
    }

    // Top HUD updates
    readout(elHudClock, formatClock(state.nightTime));
    readout(elHudZone, getZoneLabel());
    readout(elHudKwhVal, Math.round(state.kwh) + '%');
    window.Malam?.gauge?.(elHudKwhVal, state.kwh/100);
    elHudKwh.classList.toggle('low', state.kwh < 25 || state.powerOut);
    readout(elHudBpm, String(state.bpm));
    elHudBpm.classList.toggle('high', state.bpm > 116);

    readout(elStripDir, state.facing === 1 ? 'ARAH: PANEL PLN' : 'ARAH: KAMAR 04');
    elStripDir.classList.toggle('back', state.facing === -1);
    elStripPos.style.left = Math.round((state.depth / 5.0) * 100) + '%';
    readout(elStripTrip, state.tripNeedReturn
      ? 'KEMBALI KE KM 04'
      : 'PADAM ' + state.tripStage + '/3');

    if (state.captionTimer > 0) {
      state.captionTimer -= dt;
      if (state.captionTimer <= 0) elRoomCaption.hidden = true;
    }

    updateContextAction();
  }

  var coinPanel=$('coin-lure');
  var coinSense=$('coin-sense');
  var coinChoices=coinPanel.querySelectorAll('button');

  function syncCoins() {
    var c=state.coins;
    var st=state.stalker;
    coinPanel.toggleAttribute('hidden', state.phase!=='playing' || state.meterOpen || !c.left ||
      c.remaining>0 || st.state!=='stalking');
    if(coinPanel.hidden) return;
    var side = st.depth>state.depth ? 'panel' : 'km 04';
    var message = state.pursuit.decoy ? 'diam di gelap • '+Math.floor(100*state.pursuit.decoy.quiet/.7)+'%' :
      'langkah di sisi '+side+' • lempar koin ×'+c.left;
    if(c.mask>0)message='gema '+c.mask.toFixed(1)+' dtk • bebas arah ×'+c.left;
    else if(c.last&&!state.pursuit.decoy)message+=window.Malam?.carry==='pita patroli'?' • ulangi sisi pakai pita':' • ! ia ingat';
    if(coinSense.textContent!==message) coinSense.textContent=message;
    for(var i=0;i<coinChoices.length;i++){
      coinChoices[i].toggleAttribute('data-known', window.Malam?.carry!=='pita patroli'&&!(c.mask>0)&&Number(coinChoices[i].dataset.coin)===c.last);
    }
  }

  coinPanel.addEventListener('click',function(e){
    var side=Number(e.target.dataset.coin);
    var c=state.coins,st=state.stalker;
    if(!side || coinPanel.hidden || state.phase!=='playing' || state.meterOpen ||
       !c.left || c.remaining>0 || st.state!=='stalking') return;
    c.left--;
    c.learned = side===c.last && !(c.mask>0);
    const wrapped=c.learned && window.Malam?.carry==='pita patroli' && window.Malam.useCarry();
    c.wrapped=!!wrapped;
    if(wrapped)c.learned=false;
    c.mask=0;
    c.last=side;
    c.target=side<0 ? .25 : 4.75;
    c.castFrom=state.depth;
    c.castAt=state.time;
    c.remaining=c.learned ? 1.1 : 4.8;
    var across=(st.depth-state.depth)*side<0;
    if(!c.learned && !across) c.saved++;
    Audio.playMcbFlip(false,false);
    coinPanel.hidden=true;
    if(wrapped){
      Audio.playPaperRustle();
      showCaption(across?'Koin berbalut pita. Ia terkecoh, tapi lewat sini! Sembunyi!':
        'Pita meredam dentingnya. Ia mengejar bunyi seret itu. Pergi!',3.4,across);
      return;
    }
    showCaption(c.learned ? 'ia mengenali bunyinya. sembunyi sekarang!' :
      across ? 'jalurnya melewatimu! matikan senter dan sembunyi!' :
      'ia mengejar koin. menjauh sekarang. lain kali ganti arah.',3,across||c.learned);
  });

  // The corridor is linear. The shared bathroom links 05 to the far end.
  // A remembered sound has a position and expires even when the player moves.
  function hearAt(depth,life,source){
    state.pursuit.noise={depth:depth,life:life,source:source};
  }

  window.Malam?.dialogueWhen?.(()=>state.phase==='playing' && !state.meterOpen &&
    state.stalker.state==='dormant' && !state.crouched && !state.breathExhausted &&
    !state.fakeout.active && !state.powerOut && !state.theft?.active &&
    !(state.procession?.started && !state.procession.done) && !window.Saksi?.active);
  window.Malam?.incident?.(function(ev){
    if(state.phase!=='playing')return;
    var a=state.pursuit;
    a.rattle=ev.rare?4.5:2.4;
    a.rhythm=ev.index;
    if(ev.rare&&!state.meterOpen&&state.stalker.state==='dormant'){
      state.fakeout={active:true,depth:clamp(state.depth+state.facing*1.55,.55,4.7),xOff:ev.index%2 ? .23 : -.23,life:1.3};
      Audio.playDoorCreak(state.fakeout.xOff);
    }
  });

  // A second pair of footsteps comes from the safe side. Do not follow it.
  function decoyStep(dt,walking,quiet,st,gap){
    var a=state.pursuit;
    if(st.state!=='stalking'||state.coins.remaining>0){a.decoy=null;return;}
    if(!a.decoy&&!a.lureUsed&&!state.meterOpen&&gap>=1.2&&gap<3.7&&
       (state.tripStage>=2||state.coins.last||a.plus)){
      var direction=st.depth>state.depth?-1:1;
      a.decoy={side:direction,t:0,quiet:0,start:state.facing};
      a.lureUsed=true;
      a.rattle=2.8;
      Audio.playStalkerStep(direction*.85,.26,direction!==state.facing);
      var where=direction>0?'panel':'kamar 04';
      showCaption('dari arah '+where+' terdengar suaraku sendiri. matikan senter dan diam untuk mengenali langkah asli.',3.4,true);
    }
    var d=a.decoy;
    if(!d)return;
    d.t+=dt;
    d.quiet=quiet?d.quiet+dt:0;
    if(d.quiet>=.7){
      a.decoded++;
      a.decoy=null;
      st.timer=Math.max(0,st.timer-2.2);
      // Mask a repeated toss under the last false footfall.
      var mask=state.coins.left>0 && state.coins.last;
      if(mask)state.coins.mask=2.8;
      showCaption('yang asli di sisi '+(d.side>0?'kamar 04':'panel')+'.'+(mask?' lempar lagi sebelum gemanya hilang!':''),2.6,false);
    }else if(d.t>.42 && state.facing===d.side && (walking||d.start!==state.facing)){
      a.fooled++;
      a.decoy=null;
      a.surge=1.5;
      hearAt(state.depth,2,'balasan');
      showCaption('suara itu memancingku. dia menyusul dari sisi lain!',2.4,true);
    }else if(d.t>3)a.decoy=null;
  }
  // The entire building turns its back once. Footsteps only count with the light off.
  function pumpRoom(){
    const c=state.chapter;c.opened=true;holdStep=false;keys.KeyW=keys.ArrowUp=false;
    let level=state.plus?9:7,screen='door',filter=false,drain=false,bursts=0;
    const low=c.memory>=4||c.haunted?2:1;
    const s={tag:'BLOK B  /  BAK PENAMPUNG',tint:'#8dccd2',cracks:0,
      text:c.haunted?'Monitor pengawas memperlihatkan Pak Agus di dasar bak. Dimas berteriak dari balik pintu pompa.':'Ada air merembes dari kamar 03. “Mas, tolong. Saya di bawah sini. Airnya naik terus.”',
      view(){
        let actions;
        if(c.done)actions=[['resume','Naik ke lorong']];
        else if(screen==='door')actions=[['tank','Susuri pipa'],['pit','Buka lubang inspeksi'],['panel','Ke pompa']];
        else if(screen==='tank')actions=[['cloth','Robek kain penyaring'],['back','Kembali']];
        else if(screen==='pit')actions=[['clear','Tarik sumbatan'],['back','Kembali']];
        else if(screen==='panel')actions=[['out','Buang 3 ruas'],['in','Isi 2 ruas'],['latch','Lepas kait'],['back','Kembali']];
        else actions=[['save','Tarik Dimas • pompa jebol'],['leave','Amankan pompa']];
        return {place:({door:'Pintu servis',tank:'Tangki tua',pit:'Saringan bawah',panel:'Katup pelampung',choice:'Kait sudah longgar'})[screen],
          hint:'Air '+level+' / 10 • '+(drain?'Kait terbuka tepat di ruas '+low+'.':filter?'Gunakan kain untuk menarik sumbatan.':'Telusuri pipa. Cari pelindung tangan.'),actions};
      },
      act(id){
        if(id==='tank'){screen=id;s.text='Seragam Dimas tersangkut di kisi. Ada kain tebal di bawahnya.';}
        if(id==='pit'){screen=id;s.text='Di sela kisi berkarat ada seikat rambut. Rasanya bergerak sendiri.';}
        if(id==='panel'){screen=id;s.text='Tulisan di pipa bilang “KOSONGKAN”. Dimas menggeleng. “Kalau kering, pintunya ngunci.”';}
        if(id==='back'){screen='door';s.text=drain?'Aliran air sudah lancar. Sekarang atur pelampung di pompa.':'Ada yang ikut bergerak di dalam pipa setiap kali aku melangkah.';}
        if(id==='cloth'){filter=true;s.text='Kulilitkan kain ke tangan. Di sudut kain terjahit angka 05.';}
        if(id==='clear'){
          drain=filter;
          s.text=drain?'Rambutnya lepas. Pelampung punya tanda merah di ruas '+low+'.':'Ujung besinya tajam. Cari kain di tangki dulu.';
        }
        if(id==='out'||id==='in'){
          if(!drain){s.text='Pipa tersumbat. Periksa lubang inspeksi.';return;}
          level+=id==='out'?-3:2;
          if(level<=0||level>10){
            level=7;s.cracks++;bursts++;
            Audio.playDoorKnock(.6,2,.7);s.text='Sambungan pecah. Air balik ke tujuh ruas. “Mas, jangan sampai kosong!”';
          }else s.text=level===low?'Dimas berbisik, “Sekarang. Lepas kaitnya.”':'Pipa bergetar. Sesuatu dari bawah mengetuk '+level+' kali.';
        }
        if(id==='latch'){
          if(level===low&&drain){screen='choice';s.text='Dimas terjepit di bawah pompa. Pipa induk pasti patah kalau kutarik dia. Air bakal meluap ke lorong.';}
          else s.text='Kait tertahan. Cocokkan tinggi air dengan tanda merah.';
        }
        if(id==='save'||id==='leave'){
          c.finish(id==='save');c.damaged=c.saved||!!bursts;
          if(c.damaged){state.stalker.timer=Math.min(3,state.stalker.timer);s.cracks=4;Audio.playDoorCreak(-.7);}
          s.text=c.saved?'Pipa pecah. Dimas batuk, lalu tertawa kecil. “Yang di atas pasti dengar, Mas. Cepat pulang.”':'Kupasang kembali pengunci pompa. Ketukan Dimas makin pelan sampai kalah oleh dengung mesin.';
        }
      },
      paint({rect,line,label,glow,face},t){
        glow(111,23,180,'#85aaaa80');rect(14,18,126,140,'#273b3e');
        face(78,91+Math.cos(t)*5,89,c.saved?0:.74,'shadow');
        for(let i=0;i<10;i++){line('#0e1c20',3,16+i*14,18,16+i*14,160);rect(141,153-i*13,10,2,i+1===low?'#ffa27d':'#86a8ab');}
        for(let i=0;i<32;i++)rect(15+i*4,159-level*13+Math.sin(i+t*3)*2,4,level*13,'#3d7b8cab');
        for(let j=0;j<2;j++){
          let x=198+j*76;
          line('#5a696a',16,x,0,x,130,310,130);
          line('#abb6b0',2,x-5,0,x-5,126,310,126);
          for(let k=0;k<8;k++){
            let a=k*.785+level*.6;
            line('#ac4937',3,x,65,x+Math.cos(a)*24,65+Math.sin(a)*24);
          }
          label(j?'+2':'−3',x,102);
        }
        if(!filter){
          rect(179,38,36,98,'#8e7666');
          for(let k=0;k<8;k++)line('#291b195e',2,182+k*4,40,187+k*3,103,181+k*4,133-k%3*2);
        }
        for(let k=0;k<14;k++)line('#060a0b60',1,k*11,18,k*11,20+(k*13)%25);
        rect(49,4,54,17,'#403629');label('03',77,17);
        if(!drain)for(let k=0;k<14;k++)line('#1a1518',1,288,123,289+k*.7,143,270+k*3,174);
        if(c.damaged)for(let j=0;j<16;j++)line('#98d2e4',1,194,114,139+Math.sin(t*9+j)*47,176);
      }
    };window.Saksi.start(s);
  }

  function wakeHall(dt,walking){
    var crowd=state.procession;
    if(state.tripStage!==2||state.tripNeedReturn||crowd.done){
      crowd.open=Math.max(0,crowd.open-dt*1.5);
      return false;
    }
    if(!crowd.started && state.depth>=.4 && state.depth<1.6 && !state.meterOpen){
      crowd.started=true;
      Audio.playDoorCreak(-.6);
      showCaption('semua pintu terbuka. jangan biarkan mereka menoleh. padamkan senter dan jalan lewat.',5,true);
    }
    if(!crowd.started)return false;
    crowd.open=Math.min(1,crowd.open+dt*1.35);
    var lit=state.torchOn;
    crowd.turn=clamp(crowd.turn+dt*(lit?(state.pursuit.plus ? .24 : .175):-.2),0,1);
    if(crowd.turn>.5&&!crowd.spooked){
      crowd.spooked=true;
      Audio.playDoorKnock(.7,2,.65);
      showCaption('kepala mereka mulai berputar. matikan senter!',3.2,true);
    }
    if(crowd.turn>=1){
      triggerDreadAndScare('kuntilanak','semua penghuni menoleh bersamaan. wajahnya satu.','matikan senter begitu pintu terbuka. terus melangkah dalam gelap.');
      return true;
    }
    if(!lit&&walking&&state.facing===1)crowd.dark+=dt;
    if(crowd.dark>=2.2||state.depth>=3.5){
      crowd.done=true;
      if(crowd.dark<2.2)crowd.spooked=true;
      state.stalker.timer=crowd.spooked?2.5:6;
      showCaption(crowd.spooked?'satu kepala masih mengikutiku. ia hafal caraku berjalan.':'pintunya menutup. di belakang mata, aku masih melihat nomor di punggung mereka.',3,false);
      Audio.playDoorCreak(.5);
    }else if(!lit){
      showCaption('jalan tanpa senter • '+Math.floor(crowd.dark/2.2*100)+'%',.35,false);
    }
    return true;
  }

  function updateStalker(dt, playerWalking, micSpiked) {
    var ai=state.pursuit;
    ai.rattle=Math.max(0,ai.rattle-dt);
    ai.surge=Math.max(0,(ai.surge||0)-dt);
    if(ai.noise && (ai.noise.life-=dt)<=0)ai.noise=null;
    if(ai.flank>0){
      ai.flank=Math.max(0,ai.flank-dt);
      if(!ai.flank){
        // Emerge beyond the player when there is a safe gap, otherwise use the far door.
        var sideExit=(state.depth>=1.9 && state.depth<=3.25)
          ? (state.depth<2.85 ? .25 : 4.75)
          : (state.depth<2.65?4.15:.75);
        Object.assign(state.stalker,{state:'stalking',depth:sideExit,timer:8,stepTimer:.4,glareTime:0});
        ai.returning=true;
        showCaption('pintu kamar mandi terbuka di sisi '+(sideExit<state.depth?'kamar 04':'panel')+'. dia memutar!',3,true);
        Audio.playDoorCreak(sideExit<state.depth?-.7:.7);
      }
      return;
    }
    var st = state.stalker;
    // A halt at a thrown coin must not leave a suspended foot or shroud.
    state.coins.mask=Math.max(0,(state.coins.mask||0)-dt);
    if(st.state!=='stalking'){
      state.coins.mask=0;
      state.coins.remaining=0;
    }
    var advancing=(st.travel||0)>(st.lastTravel||0);
    st.lastTravel=st.travel||0;
    st.motion=lerp(st.motion||0,Number(advancing),1-Math.exp(-dt*(advancing?18:12)));
    var dist = Math.abs(st.depth - state.depth);
    var relD = (st.depth - state.depth) * state.facing; // >0 ahead, <0 behind
    var playerHidden = state.crouched && !state.torchOn && !micSpiked;
    decoyStep(dt,playerWalking,!state.torchOn&&!playerWalking&&!micSpiked,st,dist);

    if (st.state === 'dormant') {
      st.timer -= dt*(1+(state.chapter?.memory>=3&&!state.torchOn ? .16:0)+(state.chapter?.damaged&&playerWalking ? .22:0));
      st.door05Crack = lerp(st.door05Crack, state.tripStage >= 2 ? 0.35 : 0.12, dt * 1.5);
      if (st.timer <= 0) {
        // Choose between door_peek at Kamar 05 OR corridor stalking
        st.travel=0;
        if (Math.abs(state.depth - 2.15) > 0.7 && Math.random() < 0.45) {
          st.state = 'door_peek';
          st.archetype = 'kuntilanak';
          st.depth = 2.15;
          st.sideOffset = -0.30;
          st.timer = state.nightmare ? 9.5 : 12.0;
          st.glareTime = 0;
          Audio.playDoorCreak(-0.7);
          Audio.playDoorKnock(-0.7, 3, 0.78);
          showCaption('pintu kamar 05 berderit terbuka sedikit...', 3.2, true);
        } else {
          st.state = 'stalking';
          st.archetype = (state.tripStage === 2 && Math.random() < 0.4) ? 'kuntilanak' : 'pocong';
          // Spawn at opposite side of corridor from player
          st.depth = state.depth > 2.5 ? 0.75 : 4.15;
          st.sideOffset = 0;
          st.timer = state.nightmare ? 14 : 11;
          st.stepTimer = 0.55;
          st.glareTime = 0;
          Audio.triggerVacuumSilence(2.4);
          Audio.playVocal('whisper_close', (Math.random() - 0.5) * 0.8, 0, -0.8);
          showCaption('jangkrik mendadak berhenti... ada langkah basah di lorong.', 3.4, true);
        }
      }
      return;
    }

    if (st.state === 'door_peek') {
      st.door05Crack = lerp(st.door05Crack, 0.58, dt * 2.5);
      st.timer -= dt;

      // Check if player shines flashlight directly at Kamar 05 doorway peek
      var lookingAtDoor = relD > 0.2 && relD < 2.6 && state.torchOn && !state.crouched && state.aimX < 0.52;
      if (lookingAtDoor) {
        if (!st.glareTime) window.WarungIndieSDK?.achieve?.('kosan-met-shadow');
        st.glareTime += dt;
        if (st.glareTime > 1.55) {
          triggerDreadAndScare(
            'kuntilanak',
            'kau menyorot celah pintu kamar 05 terlalu lama. sosok di baliknya menarikmu masuk.',
            'tip: jika pintu kamar 05 terbuka sedikit, matikan senter dan lewati pelan.'
          );
          return;
        }
      } else {
        st.glareTime = Math.max(0, st.glareTime - dt * 0.8);
      }

      // If player walks right past door 05 with flashlight ON while it's peeking -> steps out!
      if (dist < 0.55 && state.torchOn && !state.crouched) {
        st.state = 'stalking';
        st.sideOffset = 0;
        st.timer = 9;
        st.emerging = window.Malam?.easy ? 1.55 : state.nightmare ? .8 : 1.15;
        st.glareTime = 0;
        Audio.playVocal('distant_sob', -0.6, 0, -0.3);
        showCaption('sesuatu keluar dari kamar 05! matikan senter & sembunyi!', 3.0, true);
        return;
      }

      if (st.timer <= 0) {
        st.state = 'dormant';
        st.timer = state.nightmare ? 7 : 12;
        Audio.playDoorCreak(-0.6);
      }
      return;
    }

    if (st.state === 'stalking') {
      st.timer -= dt;
      if (st.emerging > 0) {
        st.emerging = Math.max(0, st.emerging - dt);
        st.door05Crack = lerp(st.door05Crack, 1, dt * 5);
        return;
      }
      var dirToPlayer = state.depth > st.depth ? 1 : -1;
      var moveSpeed = state.nightmare ? 0.58 : 0.44;
      if (state.powerOut) moveSpeed *= 1.25;
      if (state.torchOn && !state.crouched) moveSpeed *= 1.18;
      if (playerHidden) moveSpeed *= 0.42;
      var c=state.coins;
      var previous=st.depth;
      if(ai.noise && !c.remaining && !state.torchOn && dist>.7){
        var delta=ai.noise.depth-st.depth;
        dirToPlayer=Math.sign(delta);
        moveSpeed=Math.min(ai.extreme ? .88 : .64,Math.abs(delta)/Math.max(.001,dt));
        if(Math.abs(delta)<.06 && !ai.noise.checked){
          ai.noise.checked=true;
          ai.misled++;
          showCaption('langkahnya berhenti di tempat bunyi tadi. jalan pelan, jangan injak genangan.',3,false);
        }
      }
      if(c.remaining>0){
        c.remaining=Math.max(0,c.remaining-dt);
        var gap=c.target-st.depth;
        dirToPlayer=Math.sign(gap);
        moveSpeed=Math.min(1.2,Math.abs(gap)/Math.max(.001,dt));
        // Contact and flashlight checks below still apply: a bad throw draws it into your path.
        if(c.remaining===0) {
          showCaption(c.learned ? 'koin itu dilempar balik. ia tahu posisimu.' : 'bunyi koin berhenti. langkahnya berbalik.',2.4,true);
          st.timer=Math.max(st.timer,3.5);
        }
      }

      if(ai.surge>0&&!c.remaining&&!playerHidden)moveSpeed*=1.33+.22*(window.Malam?.pressure||0);
      st.depth = clamp(st.depth + dirToPlayer * moveSpeed * dt, 0.25, 4.75);
      st.travel=(st.travel||0)+Math.abs(st.depth-previous);

      if(ai.rack && (previous-2.85)*(st.depth-2.85)<=0 && previous!==st.depth && dist>.62){
        ai.rack=false;
        state.fluoFlicker=0;
        ai.catches++;
        // It remembers the obstruction on subsequent trips.
        ai.flank=Math.max(1.6,(ai.extreme?3.2:5)-1.6*(ai.catches-1));
        ai.noise=null;
        st.state='dormant';
        st.timer=8;
        Audio.playDoorCreak(.4);
        showCaption(ai.catches>1?'dia ingat jalan pintas! matikan senter. siap sembunyi.':
          'jemurannya roboh! dia menghilang di pintu samping. ada waktu sebentar.',3.2,true);
        return;
      }

      // Spatial wet footsteps!
      st.stepTimer -= dt;
      if (st.stepTimer <= 0) {
        st.stepTimer = playerHidden ? 0.92 : (state.nightmare ? 0.58 : 0.72);
        var behind = relD < 0;
        var panX = st.sideOffset * 1.6 + (Math.random() - 0.5) * 0.22;
        Audio.playStalkerStep(panX, clamp(dist / 4.2, 0, 1), behind);
      }

      // Shining flashlight right at stalker's face provokes lunge!
      var beamOnEntity = relD > 0.15 && relD < 3.2 && state.torchOn && !state.crouched && Math.abs(state.aimX - 0.5) < 0.26;
      if (beamOnEntity) {
        if (!st.glareTime) window.WarungIndieSDK?.achieve?.('kosan-met-shadow');
        st.glareTime += dt;
        if (st.glareTime > 0.65 && st.glareTime - dt <= 0.65) {
          Audio.playVocal('guttural_groan', 0, 0, -0.4);
          showCaption('jangan sorot wajahnya! matikan senter!', 2.2, true);
        }
        if (st.glareTime > (state.nightmare ? 1.25 : 1.55)) {
          triggerDreadAndScare(
            st.archetype,
            'cahaya sentermu bertahan terlalu lama di wajahnya. dalam sekejap ia sudah di depanmu.',
            'tip: matikan senter lalu tahan SEMBUNYI saat sosoknya muncul di lorong.'
          );
          return;
        }
      } else {
        st.glareTime = Math.max(0, st.glareTime - dt * 0.9);
      }

      // Close proximity check!
      if (dist < 0.62) {
        window.WarungIndieSDK?.achieve?.('kosan-met-shadow');
        if (playerHidden) {
          // Terrifying close pass — player survives!
          st.state = 'passing';
          st.passFrom=st.depth;
          st.passTo=clamp(state.depth+(state.depth>=st.depth?1:-1)*.78,.25,4.75);
          st.passSide=state.aimX>.5?-.23:.23;
          st.timer = 2.6;
          Audio.playVocal('whisper_close', (Math.random() > 0.5 ? 0.7 : -0.7), 0.1, 0.35);
          showCaption('bau tanah basah melintas tepat di sebelahmu... tahan napas...', 2.6, false);
        } else {
          var causeTxt = state.meterOpen
            ? 'kau terlalu lama di panel meteran tanpa menoleh. tangan dingin mencengkeram bahumu dari belakang.'
            : (micSpiked
              ? 'suara napas dari mikrofonmu terdengar jelas di lorong yang sunyi.'
              : (state.torchOn
                ? 'sentermu menyala saat ia mendekat. ia langsung menerjang dari balik gelap.'
                : 'kau masih berdiri saat langkah basah itu tiba tepat di hadapanmu.'));
          triggerDreadAndScare(
            st.archetype,
            causeTxt,
            'tip: dengarkan langkah basah (termasuk saat membuka panel pln), matikan senter & tahan SEMBUNYI.'
          );
          return;
        }
      }

      // If player stayed stealthily hidden and timer expires -> retreats!
      if (st.timer <= 0 && playerHidden) {
        st.state = 'retreating';
        st.timer = 3.2;
        state.stealthEscapes++;
        showCaption('langkah basah itu perlahan menjauh ke arah kamar 05...', 2.8, false);
      }
      return;
    }

    if (st.state === 'passing') {
      st.timer -= dt;
      // Walk past the hiding place in world space, with a footfall on each side.
      var progress=clamp(1-st.timer/2.6,0,1);
      if(st.passFrom!==undefined){
        var lastPassDepth=st.depth;
        st.depth=lerp(st.passFrom,st.passTo,progress*progress*(3-2*progress));
        st.travel=(st.travel||0)+Math.abs(st.depth-lastPassDepth);
        st.sideOffset=st.passSide*Math.sin(Math.PI*progress);
        if(progress>=.6 && st.timer+dt>1.04)Audio.playStalkerStep(st.passSide*2,.13,(st.depth-state.depth)*state.facing<0);
      }
      // Breaking cover still gives the player away until the last foot clears.
      if (!playerHidden && dist < 0.85) {
        triggerDreadAndScare(
          st.archetype,
          'kau bergerak terlalu cepat sebelum ia benar-benar menjauh.',
          'tip: tetap tahan SEMBUNYI dengan senter mati sampai langkahnya pergi.'
        );
        return;
      }
      if (st.timer <= 0) {
        st.state = 'retreating';
        st.timer = 3.0;
        st.waitForHandle=true;
        state.stealthEscapes++;
        showCaption('tetap sembunyi. tunggu bunyi gagang pintu.', 2.4, false);
        ai.feint=!ai.returning && (state.tripStage>1||ai.extreme);
      }
      return;
    }

    if (st.state === 'retreating') {
      st.timer -= dt;
      if(ai.feint && st.timer<=1.45 && !ai.returning){
        ai.feint=false;
        st.waitForHandle=false;
        ai.feints++;
        if(!playerHidden || playerWalking){
          ai.returning=true;
          st.state='stalking';
          st.timer=7;
          hearAt(state.depth,3,'napas');
          showCaption('suara kakinya saja yang menjauh. badannya masih di sini!',2.6,true);
          return;
        }
        showCaption('klik. tadi dia cuma pura-pura pergi. sekarang boleh keluar.',2.4,false);
        Audio.playDoorCreak(-.3);
      }else if(st.waitForHandle && !ai.feint && st.timer<=2.45){
        st.waitForHandle=false;
        Audio.playDoorCreak(st.depth<state.depth?-.65:.65);
        showCaption('klik. pintu kamar 05 menutup. boleh keluar.',2.2,false);
      }
      var awayDir = Math.abs(st.depth - state.depth) < 0.35
        ? (state.depth > 2.5 ? -1 : 1)
        : (st.depth >= state.depth ? 1 : -1);
      var oldDepth=st.depth;
      st.depth = clamp(st.depth + awayDir * 0.65 * dt, 0.25, 4.75);
      st.travel=(st.travel||0)+Math.abs(st.depth-oldDepth);
      st.stepTimer -= dt;
      if (st.stepTimer <= 0) {
        st.stepTimer = 0.72;
        Audio.playStalkerStep(0, clamp(dist / 4.2, 0, 1), relD < 0);
      }
      if (st.timer <= 0) {
        st.state = 'dormant';
        st.timer = state.nightmare ? 7.5 : 11.5;
      }
    }
  }

  // ==========================================================================
  // LOOP 1-3: FIRST-PERSON PERSPECTIVE CORRIDOR RENDERER (240 x 380)
  // ==========================================================================
  function projectCorridorRect(relZ, vpX, vpY) {
    // Returns screen rectangle of corridor cross-section at distance relZ > 0
    var scale = 1.0 / (relZ * 0.68 + 0.42);
    var halfW = VW * 0.56 * scale;
    var topH  = VH * 0.46 * scale;
    var botH  = VH * 0.54 * scale;
    return {
      x1: vpX - halfW,
      x2: vpX + halfW,
      y1: vpY - topH,
      y2: vpY + botH,
      scale: scale
    };
  }

  var calmStride=window.matchMedia('(prefers-reduced-motion: reduce)');
  function renderCorridorScene(emissiveBoxes) {
    var g = sceneCtx;
    g.fillStyle = '#07080a';
    g.fillRect(0, 0, VW, VH);

    // Camera vanishing point with aim parallax, walk bob, crouch drop & turn whip
    var weight=calmStride.matches||window.NightOptions?.still?0:(state.strideWeight||0)*(1-state.crouchAmt);
    var bobX = Math.sin(state.walkPhase-.28) * 3.0 * weight;
    var bobY = (Math.cos(state.walkPhase*2)*1.8+Math.cos(state.walkPhase*4)*.46)*weight;
    var whipX = state.turnAnim > 0 ? Math.sin(state.turnAnim * Math.PI) * 44 * state.facing : 0;
    var vpX = VW * 0.5 + (0.5 - state.aimX) * 28 + bobX + whipX;
    var crouchEase=state.crouchAmt*state.crouchAmt*(3-2*state.crouchAmt);
    var vpY = VH * 0.45 + (0.48 - state.aimY) * 18 + bobY + crouchEase * 38;

    // Far end distance from player in current facing direction
    var farDepth = state.facing === 1 ? (5.45 - state.depth) : (state.depth + 0.75);
    farDepth = clamp(farDepth, 0.55, 6.2);

    var nearR = projectCorridorRect(0.02, vpX, vpY);
    var farR  = projectCorridorRect(farDepth, vpX, vpY);

    // 1. CEILING (stained asbestos with perspective panels)
    g.save();
    g.beginPath();
    g.moveTo(nearR.x1, nearR.y1);
    g.lineTo(nearR.x2, nearR.y1);
    g.lineTo(farR.x2, farR.y1);
    g.lineTo(farR.x1, farR.y1);
    g.closePath();
    g.clip();
    g.drawImage(texCeil, 0, 0, VW, Math.max(10, farR.y1 + 20));
    // Perspective depth shade
    var ceilGrad = g.createLinearGradient(0, 0, 0, farR.y1);
    ceilGrad.addColorStop(0, 'rgba(6, 7, 9, 0.25)');
    ceilGrad.addColorStop(1, 'rgba(2, 3, 4, 0.85)');
    g.fillStyle = ceilGrad;
    g.fillRect(0, 0, VW, farR.y1 + 4);
    g.restore();

    // Sagging bundles from the meter are tied to old beams. World coordinates keep the knots fixed.
    g.save();
    for (var bay = 5; bay >= 0; bay--) {
      var z = (bay + .34 - state.depth)*state.facing;
      if (z < .25 || z > farDepth) continue;
      var beam = projectCorridorRect(z,vpX,vpY);
      var next = projectCorridorRect(Math.min(z+1,farDepth),vpX,vpY);
      var sc = beam.scale;
      g.fillStyle = '#161b1c'; g.fillRect(beam.x1,beam.y1,beam.x2-beam.x1,11*sc);
      g.fillStyle = '#465051'; g.fillRect(beam.x1,beam.y1+10*sc,beam.x2-beam.x1,2*sc);
      for (var wire = 0; wire < 5; wire++) {
        var anchor = state.facing*(67+wire*3);
        g.strokeStyle = wire===2 ? '#68382e' : '#07090a';
        g.lineWidth = Math.max(.8,2*sc);
        g.beginPath();g.moveTo(vpX+anchor*sc,beam.y1+12*sc);
        var vibration=(state.pursuit?.rattle||0)*Math.sin(state.time*11+wire+(state.pursuit?.rhythm||0)+bay);
        g.quadraticCurveTo(vpX+anchor*(sc+next.scale)*.45+vibration,beam.y1+(70+wire*12+vibration)*sc,
          vpX+anchor*next.scale,next.y1+12*next.scale); g.stroke();
      }
    }
    g.restore();

    // 2. CERAMIC FLOOR (perspective tile grid + damp reflections)
    g.save();
    g.beginPath();
    g.moveTo(farR.x1, farR.y2);
    g.lineTo(farR.x2, farR.y2);
    g.lineTo(nearR.x2, nearR.y2);
    g.lineTo(nearR.x1, nearR.y2);
    g.closePath();
    g.clip();
    g.drawImage(texTile, 0, farR.y2 - 2, VW, VH - farR.y2 + 6);
    var floorGrad = g.createLinearGradient(0, farR.y2, 0, VH);
    floorGrad.addColorStop(0, 'rgba(2, 3, 4, 0.88)');
    floorGrad.addColorStop(0.55, 'rgba(10, 14, 15, 0.42)');
    floorGrad.addColorStop(1, 'rgba(8, 10, 12, 0.18)');
    g.fillStyle = floorGrad;
    g.fillRect(0, farR.y2 - 2, VW, VH - farR.y2 + 6);

    // Perspective ceramic tile grout lines
    g.strokeStyle = 'rgba(10, 12, 14, 0.58)';
    g.lineWidth = 1;
    for (var fi = -2; fi <= 2; fi++) {
      var frac = (fi + 2.5) / 5.0;
      g.beginPath();
      g.moveTo(lerp(farR.x1, farR.x2, frac), farR.y2);
      g.lineTo(lerp(nearR.x1, nearR.x2, frac), nearR.y2);
      g.stroke();
    }
    var startZ = Math.floor(state.depth * 2) * 0.5;
    for (var zi = 0; zi < 12; zi++) {
      var worldZ = state.facing === 1 ? (startZ + zi * 0.5) : (startZ - zi * 0.5);
      var rZ = (worldZ - state.depth) * state.facing;
      if (rZ <= 0.08 || rZ >= farDepth) continue;
      var rr = projectCorridorRect(rZ, vpX, vpY);
      g.beginPath();
      g.moveTo(rr.x1, rr.y2);
      g.lineTo(rr.x2, rr.y2);
      g.stroke();
    }

    // A leak travels along the grout beside Dimas' single rubber sandal.
    var leakDepth=(3.68-state.depth)*state.facing;
    if(leakDepth>.7&&leakDepth<farDepth){
      var puddle=projectCorridorRect(leakDepth,vpX,vpY);
      g.save();g.translate(vpX-55*state.facing*puddle.scale,puddle.y2);
      g.scale(puddle.scale*state.facing,puddle.scale*.48);
      g.fillStyle='rgba(8,18,22,.65)';
      g.beginPath();g.ellipse(-13,0,61,26,.1,0,Math.PI*2);g.fill();
      for(var drop=0;drop<3;drop++){
        var wave=(state.time*(state.chapter?.saved?2.5:1)+drop*.333)%1;
        g.strokeStyle='rgba(157,192,181,'+((1-wave)*.5)+')';
        g.beginPath();g.ellipse(-25,-4,29*wave,21*wave,0,0,Math.PI*2);g.stroke();
      }
      g.rotate(-.55);
      g.fillStyle='#0b0a0a';g.beginPath();g.ellipse(9,7,11,23,0,0,Math.PI*2);g.fill();
      g.fillStyle='#535848';g.beginPath();g.ellipse(9,3,10,22,0,0,Math.PI*2);g.fill();
      g.fillStyle='#262b25';
      for(var tread=0;tread<8;tread++)g.fillRect(3,tread*4-11,12,1.5);
      g.strokeStyle='#965442';g.lineWidth=3;g.beginPath();g.moveTo(0,7);g.lineTo(9,-13);g.lineTo(18,7);g.stroke();
      g.restore();
    }

    // Broken strips of fluorescent light, stretched in the wet tile glaze.
    g.save();
    g.globalCompositeOperation = 'screen';
    var glassPower = Math.min(1, .13+state.fluoPower*state.fluoFlicker);
    for (var streak=0;streak<82;streak++) {
      var ry = farR.y2 + streak*1.9;
      if (ry > VH) break;
      var offset = Math.sin(streak*625.17)*7;
      var shine = Math.pow(Math.abs(Math.cos(streak*1.76)),6);
      g.fillStyle = 'rgba(151,205,208,' + glassPower*(.06 + .28*shine) + ')';
      g.fillRect(vpX - 8 + offset - streak*.22,ry,16+streak*.44,1);
      if (streak < 29 && !state.tripNeedReturn) {
        g.fillStyle = 'rgba(219,54,44,' + (.06 + shine*.28) + ')';
        g.fillRect(vpX+offset*.6-6,ry,10,1);
      }
    }
    g.restore();
    // A staggered trail of bare prints begins at 05. One more pair appears each blackout.
    for(var print=0;print<4+state.tripStage*2;print++) {
      var printZ = (2.16 + print*.27 - state.depth) * state.facing;
      if (printZ<=.29 || printZ>=farDepth) continue;
      var step = projectCorridorRect(printZ,vpX,vpY);
      var sign = print%2===0?1:-1;
      g.save();
      g.translate(vpX+(sign*12 - 85*Math.exp(-print*.56))*step.scale*state.facing,step.y2);
      g.scale(step.scale,step.scale*state.facing*.48);g.rotate(sign*.17);
      g.fillStyle = 'rgba(6,11,10,.86)';
      g.beginPath();g.ellipse(0,6,6,9,0,0,Math.PI*2);
      g.ellipse(1,-8,8,9,-.16,0,Math.PI*2);g.fill();
      for(var toe=0;toe<5;toe++) {
        g.beginPath();g.arc((toe*3-6)*sign,-19+.23*toe*toe,2.5-.34*toe,0,Math.PI*2);g.fill();
      }
      g.fillStyle = 'rgba(173,198,181,.42)';g.fillRect(-4,13,7,1.6);
      g.restore();
    }

    // Wet water seepage puddle outside shared bathroom (depth 4.35..4.75)
    var bathRel = (4.52 - state.depth) * state.facing;
    if (bathRel > 0.15 && bathRel < farDepth - 0.1) {
      var br = projectCorridorRect(bathRel, vpX, vpY);
      var pW = (br.x2 - br.x1) * 0.45;
      var pX = state.facing === 1 ? br.x1 + pW * 0.55 : br.x2 - pW * 0.55;
      g.fillStyle = 'rgba(72, 102, 114, 0.36)';
      g.beginPath();
      g.ellipse(pX, br.y2, pW * 0.55, Math.max(2, 8 * br.scale), 0, 0, Math.PI * 2);
      g.fill();
    }
    g.restore();

    // 3. LEFT & RIGHT DAMP PLASTER WALLS
    for (var side = -1; side <= 1; side += 2) {
      g.save();
      g.beginPath();
      if (side === -1) {
        g.moveTo(nearR.x1, nearR.y1);
        g.lineTo(farR.x1, farR.y1);
        g.lineTo(farR.x1, farR.y2);
        g.lineTo(nearR.x1, nearR.y2);
      } else {
        g.moveTo(farR.x2, farR.y1);
        g.lineTo(nearR.x2, nearR.y1);
        g.lineTo(nearR.x2, nearR.y2);
        g.lineTo(farR.x2, farR.y2);
      }
      g.closePath();
      g.clip();
      g.drawImage(texPlaster, side === -1 ? 0 : farR.x2 - 2, 0, side === -1 ? farR.x1 + 4 : VW - farR.x2 + 4, VH);

      // Horizontal depth shadow gradient + lower wall damp rising stain
      var wGrad = side === -1
        ? g.createLinearGradient(0, 0, farR.x1, 0)
        : g.createLinearGradient(VW, 0, farR.x2, 0);
      wGrad.addColorStop(0, 'rgba(8, 10, 9, 0.12)');
      wGrad.addColorStop(1, 'rgba(2, 3, 4, 0.88)');
      g.fillStyle = wGrad;
      g.fillRect(0, 0, VW, VH);

      var wallStart=side===-1?nearR.x1:nearR.x2;
      var wallEnd=side===-1?farR.x1:farR.x2;
      function strip(top,bottom,tint) {
        g.fillStyle=tint; g.beginPath();
        g.moveTo(wallStart,lerp(nearR.y1,nearR.y2,top));g.lineTo(wallEnd,lerp(farR.y1,farR.y2,top));
        g.lineTo(wallEnd,lerp(farR.y1,farR.y2,bottom));g.lineTo(wallStart,lerp(nearR.y1,nearR.y2,bottom));g.fill();
      }
      strip(.57,1,'rgba(31,67,62,.55)');strip(.56,.57,'#6e8078');strip(.574,.58,'#14231f');
      strip(.94,1,'#111416');strip(.94,.946,'#456262');
      for(var leak=0;leak<65;leak++) {
        var leakD=(leak*17%65)/65*5.25;
        var lRel=(leakD-state.depth)*state.facing;
        if(lRel<.3||lRel>farDepth)continue;
        var spot=projectCorridorRect(lRel,vpX,vpY);
        g.fillStyle='rgba(14,18,12,.31)';
        g.fillRect(side===-1?spot.x1:spot.x2,spot.y1,1.5*spot.scale,spot.scale*(60+72*Math.cos(leak*.47)));
      }

      // Exposed white-gray PVC electrical conduit pipe along upper wall leading to PLN panel!
      g.strokeStyle = 'rgba(138, 146, 142, 0.45)';
      g.lineWidth = 2;
      g.beginPath();
      if (side === -1) {
        g.moveTo(nearR.x1, lerp(nearR.y1, nearR.y2, 0.12));
        g.lineTo(farR.x1, lerp(farR.y1, farR.y2, 0.12));
      } else {
        g.moveTo(nearR.x2, lerp(nearR.y1, nearR.y2, 0.14));
        g.lineTo(farR.x2, lerp(farR.y1, farR.y2, 0.14));
      }
      g.stroke();
      g.restore();
    }

    // 4. END WALL (PLN METER BOX ahead OR LOCKED ENTRANCE GRILLE behind)
    g.save();
    g.fillStyle = '#121514';
    g.fillRect(farR.x1, farR.y1, farR.x2 - farR.x1, farR.y2 - farR.y1);
    g.drawImage(texPlaster, farR.x1, farR.y1, farR.x2 - farR.x1, farR.y2 - farR.y1);
    g.fillStyle = 'rgba(3, 4, 5, ' + clamp(0.46 + farDepth * 0.11, 0.36, 0.86).toFixed(2) + ')';
    g.fillRect(farR.x1, farR.y1, farR.x2 - farR.x1, farR.y2 - farR.y1);

    var ewW = farR.x2 - farR.x1;
    var ewH = farR.y2 - farR.y1;

    if (state.facing === 1) {
      // Barred high corridor rain window above PLN meter box
      var winX = farR.x1 + ewW * 0.22;
      var winY = farR.y1 + ewH * 0.08;
      var winW = ewW * 0.56;
      var winH = ewH * 0.19;
      g.fillStyle = state.lightning > 0.15
        ? 'rgba(175, 205, 232, ' + (0.35 + state.lightning * 0.55).toFixed(2) + ')'
        : (state.dawnAmt > 0.1 ? '#3c5264' : '#0b1018');
      g.fillRect(winX, winY, winW, winH);
      // Iron tralis bars
      g.strokeStyle = '#141618';
      g.lineWidth = Math.max(1, 1.5 * farR.scale);
      for (var tb = 1; tb <= 3; tb++) {
        var bx = winX + (winW * tb) / 4;
        g.beginPath(); g.moveTo(bx, winY); g.lineTo(bx, winY + winH); g.stroke();
      }
      g.strokeRect(winX, winY, winW, winH);

      // Conduit pipes descending into PLN box
      g.strokeStyle = '#484f52';
      g.lineWidth = Math.max(1.2, 2.2 * farR.scale);
      g.beginPath();
      g.moveTo(farR.x1 + ewW * 0.42, farR.y1);
      g.lineTo(farR.x1 + ewW * 0.42, farR.y1 + ewH * 0.36);
      g.moveTo(farR.x1 + ewW * 0.58, farR.y1);
      g.lineTo(farR.x1 + ewW * 0.58, farR.y1 + ewH * 0.36);
      g.stroke();

      // Physical Rusted PLN Meter / MCB Breaker Box with wall shadow & rust weathering!
      var mbW = ewW * 0.42;
      var mbH = ewH * 0.33;
      var mbX = farR.x1 + (ewW - mbW) * 0.5;
      var mbY = farR.y1 + ewH * 0.36;
      if(mbW>36){
        // The feeder clips sit above the two cable glands and catch the torch.
        for(var pipeSide=-1;pipeSide<=1;pipeSide+=2){
          var feedX=farR.x1+ewW*(.5+.08*pipeSide),clipY=mbY-mbH*.19;
          g.fillStyle='#12111066';g.fillRect(feedX+mbW*.017,clipY,mbW*.024,mbH*.19);
          g.fillStyle='#9b968c';g.fillRect(feedX-mbW*.01,clipY,mbW*.007,mbH*.14);
          g.fillStyle='#272526';g.fillRect(feedX-mbW*.052,clipY,mbW*.104,mbH*.035);
          g.fillStyle='#767167';g.fillRect(feedX-mbW*.052,clipY,mbW*.104,mbH*.024);
          g.fillStyle='#bcb39d';g.fillRect(feedX-mbW*.018,clipY,mbW*.03,mbH*.008);
        }
      }
      // Drop shadow behind steel box
      g.fillStyle = 'rgba(0, 0, 0, 0.55)';
      g.fillRect(mbX + 2, mbY + 3, mbW + 2, mbH + 3);
      g.drawImage(meterCase,mbX-mbW*2/64,mbY-mbH*8/76,mbW*72/64,mbH*90/76);

      // LCD readout window on box
      var lcdX = mbX + mbW * 0.16;
      var lcdY = mbY + mbH * 0.16;
      var lcdW = mbW * 0.68;
      var lcdH = mbH * 0.22;
      var isCrit = !state.tripNeedReturn;
      g.fillStyle = isCrit ? '#260809' : '#0b2015';
      g.fillRect(lcdX, lcdY, lcdW, lcdH);

      // Blinking Crimson / Green PLN LED with soft radial halo & tight emissive diode!
      var ledBlinkOn = !isCrit || (Math.floor(state.time * (state.kwh < 20 ? 3.2 : 1.7)) % 2 === 0);
      var ledX = mbX + mbW * 0.24;
      var ledY = mbY + mbH * 0.27;
      var ledR = Math.max(1.3, 2.0 * farR.scale);
      if (ledBlinkOn) {
        var halo = g.createRadialGradient(ledX, ledY, 0, ledX, ledY, ledR * 4.2);
        halo.addColorStop(0, isCrit ? 'rgba(255, 48, 56, 0.65)' : 'rgba(78, 224, 138, 0.55)');
        halo.addColorStop(1, 'rgba(0, 0, 0, 0)');
        g.fillStyle = halo;
        g.beginPath();
        g.arc(ledX, ledY, ledR * 4.2, 0, Math.PI * 2);
        g.fill();
        g.fillStyle = isCrit ? '#ff343e' : '#58e894';
        g.fillRect(ledX - ledR, ledY - ledR, ledR * 2, ledR * 2);
        emissiveBoxes.push({
          x: Math.floor(ledX - ledR),
          y: Math.floor(ledY - ledR),
          w: Math.max(2, Math.ceil(ledR * 2)),
          h: Math.max(2, Math.ceil(ledR * 2)),
          boost: isCrit ? 1.15 : 0.78
        });
      }

      // 4 miniature MCB levers visible on the box
      if(mbW>=17){
        // Project the live counter and the wire seal in the same plane as the breakers.
        g.save();g.translate(mbX,mbY);g.scale(mbW/64,mbH/76);
        g.fillStyle=isCrit?'#ff9a85':'#b4fdd8';g.font='bold 12px monospace';g.textAlign='right';
        // Charge is a percentage here. The opened panel converts it to kWh.
        g.fillText(Math.max(0,state.kwh).toFixed(1),47,25,25);
        g.font='bold 7px monospace';g.fillText('%',52,25);
        g.fillStyle='#ffffff2b';g.fillRect(11,13,42,2);
        g.fillStyle='#d6d0b7';g.fillRect(9,33,45,6);
        g.fillStyle='#332b24';
        for(var bar=0;bar<15;bar++)g.fillRect(11+bar*2.8,34,bar%3===1?2:1,4);
        for(var screw of [4,60]){
          g.fillStyle='#c7bca3';g.fillRect(screw-1,4,3,3);
          g.fillStyle='#28292b';g.fillRect(screw-1,5,3,1);
        }
        g.strokeStyle='#b08b68';g.lineWidth=1.1;g.beginPath();g.moveTo(49,64);
        g.bezierCurveTo(43,82,64,84,59,65);g.stroke();
        g.fillStyle='#702223';g.fillRect(49,70,9,6);g.fillStyle='#d48057';g.fillRect(50,70,7,1);
        g.restore();
      }
      for (var bi = 0; bi < 4; bi++) {
        var bx2 = mbX + mbW * (0.15 + bi * 0.19);
        var by2 = mbY + mbH * 0.56;
        g.fillStyle = '#0e1012';
        g.fillRect(bx2, by2, mbW * 0.13, mbH * 0.24);
        g.fillStyle = state.mcb[bi] ? (bi === 3 ? '#c8343c' : '#5aa278') : '#525860';
        var leverY=by2+(state.mcb[bi]?mbH*.01:mbH*.12);
        g.fillRect(bx2,leverY,mbW*.12,mbH*.1);
        if(mbW>36){
          g.fillStyle='#0d0a0a77';g.fillRect(bx2,leverY+mbH*.068,mbW*.12,mbH*.032);
          g.fillStyle='#fff3d6a6';g.fillRect(bx2,leverY,mbW*.115,mbH*.011);
          g.fillStyle='#00000088';g.fillRect(bx2+mbW*.018,leverY+mbH*.04,mbW*.08,mbH*.011);
        }
      }
    } else {
      // Facing back: Iron stairwell security grille behind Kamar 04
      var grX = farR.x1 + ewW * 0.14;
      var grY = farR.y1 + ewH * 0.12;
      var grW = ewW * 0.72;
      var grH = ewH * 0.88;
      g.fillStyle = state.lightning > 0.15 ? '#5b7288' : '#080b10';
      g.fillRect(grX, grY, grW, grH);
      g.strokeStyle = '#25292e';
      g.lineWidth = Math.max(1.2, 2.0 * farR.scale);
      for (var gb = 0; gb <= 5; gb++) {
        var gx = grX + (grW * gb) / 5;
        g.beginPath(); g.moveTo(gx, grY); g.lineTo(gx, grY + grH); g.stroke();
      }
      g.strokeRect(grX, grY, grW, grH);
    }
    g.restore();

    // 5. COLLECT DEPTH-SORTED CORRIDOR PROPS (DOORS, FLUORESCENT TUBES, JEMURAN, LORE, ENTITIES)
    var drawables = [];

    // Numbered Kosan Doors (01..06 & KM)
    for (var di = 0; di < DOORS.length; di++) {
      var dr = DOORS[di];
      var rZ1 = (dr.z - 0.24 - state.depth) * state.facing;
      var rZ2 = (dr.z + 0.24 - state.depth) * state.facing;
      var zNear = Math.min(rZ1, rZ2);
      var zFar  = Math.max(rZ1, rZ2);
      if (zFar <= 0.10 || zNear >= farDepth) continue;
      drawables.push({ z: (zNear + zFar) * 0.5, kind: 'door', door: dr, zNear: Math.max(0.08, zNear), zFar: Math.min(farDepth, zFar) });
    }

    // Overhead Fluorescent TL Tubes (depth 1.65 & 3.55)
    var tubes = [1.65, 3.55];
    for (var ti = 0; ti < tubes.length; ti++) {
      var trZ = (tubes[ti] - state.depth) * state.facing;
      if (trZ > 0.22 && trZ < farDepth - 0.1) {
        drawables.push({ z: trZ, kind: 'tube' });
      }
    }

    // Hanging Damp Laundry Rack ("Jemuran") near Kamar 05 (depth 2.85, right side)
    var jemZ = (2.85 - state.depth) * state.facing;
    if (jemZ > 0.25 && jemZ < farDepth - 0.1) {
      drawables.push({ z: jemZ, kind: 'jemuran' });
    }

    // Unread crumpled Lore Scraps along corridor walls
    for (var li = 0; li < LORE_SCRAPS.length; li++) {
      var sc = LORE_SCRAPS[li];
      if (state.loreFound[sc.id]) continue;
      var lZ = (sc.z - state.depth) * state.facing;
      if (lZ > 0.16 && lZ < farDepth - 0.1) {
        drawables.push({ z: lZ, kind: 'lore', scrap: sc });
      }
    }

    // Peripheral Fakeout Shadow
    if (state.fakeout.active) {
      var fZ = (state.fakeout.depth - state.depth) * state.facing;
      if (fZ > 0.35 && fZ < farDepth - 0.05) {
        drawables.push({ z: fZ, kind: 'fakeout' });
      }
    }

    // Primary Uncanny Stalker Entity (2-frame 6 FPS stutter!)
    var st = state.stalker;
    if (st.state !== 'dormant') {
      var sZ = (st.depth - state.depth) * state.facing;
      if (sZ > 0.18 && sZ < farDepth) {
        drawables.push({ z: sZ, kind: 'stalker' });
      }
    }

    // A repeat throw reverses in mid-roll. Keep its world position even if
    // the player turns away from the coin, then turns back towards the sound.
    var coin=state.coins;
    if(coin?.remaining>0 && coin.castAt!==undefined){
      var age=state.time-coin.castAt;
      var amount=coin.learned?Math.sin(Math.min(1,age/1.1)*Math.PI):Math.min(1,age/.88);
      if(calmStride.matches||window.NightOptions?.still)amount=1;
      var coinZ=(lerp(coin.castFrom,coin.target,amount)-state.depth)*state.facing;
      if(coinZ>.17 && coinZ<farDepth)drawables.push({z:coinZ,kind:'coin',amount:amount});
    }

    // Sort painter's algorithm far-to-near
    drawables.sort(function (a, b) { return b.z - a.z; });

    for (var k = 0; k < drawables.length; k++) {
      var item = drawables[k];
      if (item.kind === 'door') {
        drawPerspectiveDoor(g, item, vpX, vpY, emissiveBoxes);
      } else if (item.kind === 'tube') {
        drawOverheadTube(g, item.z, vpX, vpY, emissiveBoxes);
      } else if (item.kind === 'jemuran') {
        drawJemuranRack(g, item.z, vpX, vpY);
      } else if (item.kind === 'lore') {
        drawLorePaper(g, item.z, item.scrap, vpX, vpY);
      } else if (item.kind === 'fakeout') {
        drawFakeoutShadow(g, item.z, vpX, vpY);
      } else if(item.kind==='coin'){
        var tile=projectCorridorRect(item.z,vpX,vpY);
        var flight=item.amount;
        var height=flight<.54?Math.sin(flight*Math.PI/.54)*82:
          Math.abs(Math.sin((flight-.54)*Math.PI/.23))*15*(1-flight)/.46;
        var rim=flight<1?.18+.82*Math.abs(Math.cos(flight*29)):.32;
        g.save();g.translate(vpX+state.facing*tile.scale*(27+13*Math.sin(flight*5)),tile.y2);
        g.scale(tile.scale,tile.scale);
        g.fillStyle='#0a0909ab';g.beginPath();g.ellipse(0,0,10,2.8,0,0,7);g.fill();
        g.fillStyle='#caa3696d';
        for(var glint=0;glint<6;glint++)g.fillRect(-6+Math.sin(glint*5)*3,height*.28+glint*2,10-glint,1);
        if(flight>.54 && flight<1){
          g.strokeStyle='#a1c5c999';g.lineWidth=1;
          g.beginPath();g.ellipse(0,0,10+height*2,4+height*.38,0,.25,5.7);g.stroke();
        }else if(flight===1&&!calmStride.matches&&!window.NightOptions?.still){
          var ringPhase=Math.min(1,Math.max(0,(age-.88)*1.4));
          g.strokeStyle='rgba(206,193,149,'+(1-ringPhase)+')';g.lineWidth=1;
          g.beginPath();g.ellipse(0,0,9+ringPhase*26,4+ringPhase*4,0,0,7);g.stroke();
        }
        g.translate(0,-height-8*rim);g.rotate((1-flight)*4);
        g.scale(1,rim);
        g.beginPath();g.arc(0,0,8,0,Math.PI*2);
        g.fillStyle=coin.learned?'#a8613e':'#c29d52';g.fill();
        g.strokeStyle='#fff0b1';g.lineWidth=1.6;g.stroke();
        g.strokeStyle='#593118';g.lineWidth=.85;g.beginPath();g.arc(0,0,6,0,7);g.stroke();
        g.fillStyle='#372216';g.font='bold 7px serif';g.fillText('Rp',-4.8,2);
        if(coin.wrapped){
          g.rotate(-.42);
          g.fillStyle='#301a15';g.fillRect(-12,2,20,5);
          g.fillStyle='#f4c974';
          for(let i=-11;i<8;i+=5)g.fillRect(i,2,2,5);
        }
        g.restore();
      } else if (item.kind === 'stalker') {
        drawStalkerEntity(g, item.z, vpX, vpY);
      }
    }

    // 6. VOLUMETRIC DUST MOTES IN CORRIDOR AIR (freeze cleanly while paused!)
    HA.updateAndDrawDust(g, dustMotes, state.phase === 'paused' ? 0 : lastFrameDt, state.time, VW, VH, 'rgba(204, 198, 184, 0.44)');

    // 7. SUBTLE HANDHELD FLASHLIGHT RIM / VIGNETTE FOREGROUND WHEN CROUCHED
    if (state.crouchAmt > 0.05) {
      g.fillStyle = 'rgba(2, 3, 5, ' + (state.crouchAmt * 0.45).toFixed(2) + ')';
      g.fillRect(0, 0, VW, Math.floor(VH * 0.18 * state.crouchAmt));
    }
  }

  function drawTenant(g,x,y,h,side,dr){
    var crowd=state.procession, tilt=crowd.turn;
    var pulse=Math.sin(state.time*2+dr.z*3);
    g.save();
    g.translate(x,y);
    var s=h/100;
    g.scale(side*s*clamp(crowd.open*1.5,.05,1),s);
    g.lineCap='round';
    g.fillStyle='#100e0b';g.beginPath();g.ellipse(-1,0,17,2,0,0,7);g.fill();
    for(var a=-1;a<=1;a+=2){
      g.strokeStyle='#251f1e';g.lineWidth=7;
      g.beginPath();g.moveTo(a*5,-39);g.lineTo(a*6,-18);g.lineTo(a*7,-2);g.stroke();
      g.strokeStyle='#7f6959';g.lineWidth=3;g.beginPath();g.moveTo(a*7,-2);g.lineTo(a*7-5,-1);g.stroke();
    }
    g.translate(0,pulse*.8);
    var gown=g.createLinearGradient(-17,0,17,0);
    gown.addColorStop(0,'#17161a');gown.addColorStop(.45,dr.cursed?'#998877':'#655e54');gown.addColorStop(1,'#222025');
    g.fillStyle=gown;g.beginPath();g.moveTo(-16,-34);g.lineTo(-11,-69);
    g.quadraticCurveTo(-19,-85,0,-84);g.quadraticCurveTo(17,-84,12,-62);g.lineTo(16,-31);g.fill();
    g.fillStyle='#241511';g.font='bold 8px monospace';g.textAlign='center';g.save();g.scale(side,1);g.fillText(dr.num,0,-61);g.restore();
    for(var crease=0;crease<8;crease++){
      var hem=crease*3.5-13;
      g.strokeStyle=crease%3?'#271c1a55':'#ffedde2e';g.lineWidth=.7;
      g.beginPath();g.moveTo(hem*.62,-57+Math.sin(crease)*4);g.quadraticCurveTo(hem*.81,-45,hem+pulse,-34);g.stroke();
    }
    for(var arm=-1;arm<=1;arm+=2){
      var hand=-45-tilt*(arm>0?37:16)+pulse*2,reach=arm*(14+tilt*6);
      g.strokeStyle='#675349';g.lineWidth=4;g.beginPath();g.moveTo(arm*10,-78);
      g.lineTo(arm*16,-61);g.lineTo(reach,hand);g.stroke();
      g.strokeStyle='#aa9075';g.lineWidth=.9;
      for(var digit=0;digit<4;digit++){
        g.beginPath();g.moveTo(reach+digit-2,hand);g.lineTo(reach+digit*1.7-3,hand+5-tilt*11);g.stroke();
      }
    }
    g.translate(0,-88);g.rotate(.14+pulse*.04+tilt*.4);
    g.fillStyle='#151112';g.beginPath();g.ellipse(0,-3,10,13,.03,0,Math.PI*2);g.fill();
    g.strokeStyle='#322b26';g.lineWidth=.6;
    for(var k=-8;k<=8;k+=1){
      g.beginPath();g.moveTo(k*.67,-13);
      g.bezierCurveTo(k*1.7,-6,k+Math.sin(k)*4,6,k+pulse,11+Math.cos(k*7)*6+dr.num%3*4);g.stroke();
    }
    if(tilt>.32){
      g.globalAlpha=clamp((tilt-.32)*1.8,0,1);
      g.drawImage(portraits.kuntilanak[tilt>.78?1:0],-10-8*(1-tilt),-16,21,28);
    }
    g.restore();
  }

  function drawPerspectiveDoor(g, item, vpX, vpY, emissiveBoxes) {
    var dr = item.door;
    var screenSide = dr.side * state.facing; // -1 left wall, +1 right wall
    var rNear = projectCorridorRect(item.zNear, vpX, vpY);
    var rFar  = projectCorridorRect(item.zFar, vpX, vpY);

    var xN = screenSide === -1 ? rNear.x1 : rNear.x2;
    var xF = screenSide === -1 ? rFar.x1  : rFar.x2;

    var topN = lerp(rNear.y1, rNear.y2, 0.16);
    var topF = lerp(rFar.y1,  rFar.y2,  0.16);
    var botN = rNear.y2;
    var botF = rFar.y2;

    // Door body trapezoid
    g.save();
    g.beginPath();
    g.moveTo(xN, topN);
    g.lineTo(xF, topF);
    g.lineTo(xF, botF);
    g.lineTo(xN, botN);
    g.closePath();
    g.fillStyle = dr.color;
    g.fill();
    g.clip();
    g.drawImage(texWood, Math.min(xN, xF), Math.min(topN, topF), Math.abs(xF - xN) + 2, Math.max(botN, botF) - Math.min(topN, topF) + 2);
    g.fillStyle = 'rgba(6, 7, 8, ' + clamp(0.28 + item.z * 0.11, 0.22, 0.82).toFixed(2) + ')';
    g.fillRect(Math.min(xN, xF) - 2, Math.min(topN, topF) - 2, Math.abs(xF - xN) + 4, Math.max(botN, botF) - Math.min(topN, topF) + 4);
    g.restore();

    // A handwritten eviction notice. Moisture lifts a corner when someone passes behind 05.
    if(dr.cursed && Math.abs(xN-xF)>7){
      g.save();
      var sheetW=Math.abs(xN-xF)*.48;
      var sheetH=(botF-topF)*.18;
      var rise=Math.max(0,state.stalker.door05Crack-.1);
      g.translate(lerp(xN,xF,.44),lerp(topF,botF,.39));
      g.transform(1,(topN-topF)/(xN-xF)*.33,0,1,0,0);
      g.rotate(-.08);
      g.fillStyle='#181312';g.fillRect(-sheetW*.52+1,2,sheetW,sheetH);
      g.fillStyle='#ad9c72';g.fillRect(-sheetW*.52,0,sheetW,sheetH);
      g.fillStyle='#601e17';g.fillRect(-sheetW*.41,sheetH*.1,sheetW*.8,sheetH*.14);
      for(var stroke=0;stroke<7;stroke++){
        g.fillStyle='#5b503e';g.fillRect(-sheetW*.4,sheetH*(.3+stroke*.07),sheetW*(.5+stroke%3*.09),.75);
      }
      g.fillStyle='#e7d7ac';g.beginPath();g.moveTo(sheetW*.48,sheetH);
      g.lineTo(sheetW*.49,sheetH*.72);g.lineTo(sheetW*(.29-rise*.45),sheetH-rise*sheetH*(.3+.1*Math.sin(state.time*4)));g.fill();
      g.restore();
    }

    // Door frame outline
    g.strokeStyle = '#181412';
    g.lineWidth = Math.max(1, 1.4 * rFar.scale);
    g.beginPath();
    g.moveTo(xN, topN); g.lineTo(xF, topF); g.lineTo(xF, botF); g.lineTo(xN, botN); g.closePath();
    g.stroke();

    // Wooden bovenlicht ventilation louver above door!
    var bovTopN = lerp(rNear.y1, rNear.y2, 0.06);
    var bovTopF = lerp(rFar.y1,  rFar.y2,  0.06);
    g.fillStyle = '#090a0c';
    g.beginPath();
    g.moveTo(xN, bovTopN); g.lineTo(xF, bovTopF); g.lineTo(xF, topF); g.lineTo(xN, topN); g.closePath();
    g.fill();
    g.strokeStyle = '#2a241e';
    g.stroke();

    // Kamar 05 ajar black crack + eerie peeking fingers when cracked!
    if (dr.cursed && state.stalker.door05Crack > 0.08) {
      var crackAmt = state.stalker.door05Crack;
      var cX1 = lerp(xF, xN, 0.12);
      var cX2 = lerp(xF, xN, 0.12 + crackAmt * 0.28);
      g.fillStyle = '#010102';
      g.beginPath();
      g.moveTo(cX1, lerp(topF, topN, 0.12));
      g.lineTo(cX2, lerp(topF, topN, 0.12 + crackAmt * 0.28));
      g.lineTo(cX2, lerp(botF, botN, 0.12 + crackAmt * 0.28));
      g.lineTo(cX1, lerp(botF, botN, 0.12));
      g.closePath();
      g.fill();

      // Articulated pale fingers gripping door edge during door_peek!
      if (state.stalker.state === 'door_peek') {
        var fMidY = lerp(topF, botF, 0.48);
        g.fillStyle = '#b4aca0';
        for (var fi = 0; fi < 4; fi++) {
          g.fillRect(cX2 - 1, fMidY + fi * 2.6 * rFar.scale, Math.max(2, 4 * rFar.scale), Math.max(1, 1.5 * rFar.scale));
        }
      }
    }

    // Subtle safe-room under-door warm glow on Kamar 04 when returning home!
    if (dr.owned && state.tripNeedReturn) {
      g.strokeStyle = 'rgba(128, 210, 158, 0.72)';
      g.lineWidth = Math.max(1.5, 2.4 * rFar.scale);
      g.beginPath();
      g.moveTo(xN, botN - 1);
      g.lineTo(xF, botF - 1);
      g.stroke();
    }

    // Stenciled white room number plaque (04, 05, etc.)
    var midX = (xN + xF) * 0.5;
    var numY = lerp((topN + topF) * 0.5, (botN + botF) * 0.5, 0.22);
    if (Math.abs(xF - xN) > 6) {
      g.fillStyle = dr.owned ? 'rgba(130, 168, 138, 0.72)' : 'rgba(196, 190, 176, 0.62)';
      g.font = 'bold ' + Math.max(6, Math.round(9 * rFar.scale)) + 'px monospace';
      g.textAlign = 'center';
      g.fillText(dr.num, midX, numY);
    }

    if(state.procession?.open>0 && !dr.owned && !dr.wet){
      var swing=state.procession.open;
      var width=lerp(xF,xN,swing);
      g.save();
      g.fillStyle='#050407';g.beginPath();g.moveTo(xF,topF);g.lineTo(width,lerp(topF,topN,swing));
      g.lineTo(width,lerp(botF,botN,swing));g.lineTo(xF,botF);g.closePath();g.fill();
      g.strokeStyle='#886546';g.lineWidth=1;
      g.beginPath();g.moveTo(width,lerp(topF,topN,swing));g.lineTo(width,lerp(botF,botN,swing));g.stroke();
      g.restore();
      var height=(botF-topF)*.94;
      drawTenant(g,xF-screenSide*height*.13*swing,botF,height,screenSide,dr);
    }
    // Pair of blue sandal jepit outside Kamar 03
    if (dr.sandals && Math.abs(xF - xN) > 8) {
      g.fillStyle = '#365872';
      var sx = screenSide === 1 ? midX - 8 * rFar.scale : midX + 8 * rFar.scale;
      var sy = (botN + botF) * 0.5;
      g.fillRect(sx - 3, sy - 2, 5 * rFar.scale, 2.5 * rFar.scale);
      g.fillRect(sx + 2, sy - 1, 5 * rFar.scale, 2.5 * rFar.scale);
    }
  }

  function drawOverheadTube(g, relZ, vpX, vpY, emissiveBoxes) {
    var r = projectCorridorRect(relZ, vpX, vpY);
    var w = (r.x2 - r.x1) * 0.42;
    var h = Math.max(2, 4 * r.scale);
    var x = (r.x1 + r.x2 - w) * 0.5;
    var y = r.y1 + 2;

    var lit = state.fluoPower * state.fluoFlicker;
    g.fillStyle = '#24292c';
    g.fillRect(x - 2, y - 1, w + 4, h + 2);
    g.fillStyle = lit > 0.15 ? 'rgba(205, 232, 238, ' + clamp(0.35 + lit * 0.65, 0.35, 1).toFixed(2) + ')' : '#2a3034';
    g.fillRect(x, y, w, h);

    if (lit > 0.15) {
      g.save();g.translate(vpX,y);g.scale(1,.53);
      var spill = g.createRadialGradient(0,0,1,0,0,w*1.5);
      spill.addColorStop(0,'rgba(205,241,255,'+lit*.72+')');
      spill.addColorStop(.45,'rgba(114,172,193,'+lit*.28+')');
      spill.addColorStop(1,'rgba(108,142,150,0)');
      g.fillStyle=spill;g.fillRect(-w*1.5,-w*1.5,w*3,w*3);
      g.restore();
      // Only push emissive glow if stalker is not standing right in front of the fixture
      var stAhead = state.stalker.state !== 'dormant' && ((state.stalker.depth - state.depth) * state.facing) > 0.18;
      var stCloser = stAhead && ((state.stalker.depth - state.depth) * state.facing) < relZ;
      if (!stCloser) {
        emissiveBoxes.push({
          x: Math.floor(x),
          y: Math.floor(y),
          w: Math.max(2, Math.ceil(w)),
          h: Math.max(2, Math.ceil(h)),
          boost: lit * 0.72
        });
      }
    }
  }

  function drawJemuranRack(g, relZ, vpX, vpY) {
    var r = projectCorridorRect(relZ, vpX, vpY);
    var side = state.facing === 1 ? 1 : -1;
    var rackW = (r.x2 - r.x1) * 0.26;
    var rackH = (r.y2 - r.y1) * 0.54;
    var rx = side === 1 ? (r.x2 - rackW - 2) : (r.x1 + 2);
    var ry = r.y2 - rackH;
    if(state.pursuit?.rack){
      rackW*=2.7;
      rx=vpX-rackW*.5;
      g.fillStyle='#a4874c';
      g.fillRect(rx,ry-3,rackW,3);
    }

    // Weathered dark aluminum frame
    g.strokeStyle = '#30353a';
    g.lineWidth = Math.max(1, 1.2 * r.scale);
    g.strokeRect(rx, ry, rackW, rackH);

    // Hanging damp shirt & faded towel swaying slightly (looks uncannily like a figure!)
    var sway = Math.sin(state.time * 1.4) * 1.6 * r.scale;
    if(state.pursuit?.flank>0){
      sway+=Math.sin(state.time*9)*rackW*.21;
      g.strokeStyle='#867465';g.lineWidth=1;
      for(var hook=1;hook<4;hook++){
        var hx=rx+rackW*hook*.22;
        g.beginPath();g.moveTo(hx,ry);g.lineTo(hx+sway,ry+rackH*.25);g.stroke();
      }
    }
    g.fillStyle = '#14181d';
    g.beginPath();
    g.moveTo(rx + rackW * 0.14, ry + 2);
    g.lineTo(rx + rackW * 0.82, ry + 2);
    g.lineTo(rx + rackW * 0.86 + sway, ry + rackH * 0.80);
    g.lineTo(rx + rackW * 0.12 + sway, ry + rackH * 0.76);
    g.closePath();
    g.fill();

    // Subtle fabric crease folds
    g.strokeStyle = 'rgba(0, 0, 0, 0.45)';
    g.beginPath();
    g.moveTo(rx + rackW * 0.34, ry + 4);
    g.lineTo(rx + rackW * 0.30 + sway * 0.7, ry + rackH * 0.75);
    g.stroke();

    g.fillStyle = '#362c28';
    g.fillRect(rx + rackW * 0.44 + sway * 0.5, ry + 2, rackW * 0.26, rackH * 0.52);
  }

  function drawLorePaper(g, relZ, scrap, vpX, vpY) {
    var r = projectCorridorRect(relZ, vpX, vpY);
    var screenSide = scrap.side * state.facing;
    var px = screenSide === -1 ? (r.x1 + 4 * r.scale) : (r.x2 - 11 * r.scale);
    var py = lerp(r.y1, r.y2, 0.54);
    var pw = Math.max(4, 8 * r.scale);
    var ph = Math.max(5, 11 * r.scale);

    g.save();
    g.translate(px + pw * 0.5, py + ph * 0.5);
    g.rotate(screenSide === -1 ? -0.14 : 0.12);
    g.fillStyle = '#d8c89e';
    g.fillRect(-pw * 0.5, -ph * 0.5, pw, ph);
    // Tiny piece of masking tape at top
    g.fillStyle = '#9e8f68';
    g.fillRect(-pw * 0.25, -ph * 0.5 - 1, pw * 0.5, 2);
    g.fillStyle = '#423628';
    g.fillRect(-pw * 0.35, -ph * 0.2, pw * 0.7, 1);
    g.fillRect(-pw * 0.35, ph * 0.08, pw * 0.55, 1);
    g.restore();
  }

  function drawFakeoutShadow(g, relZ, vpX, vpY) {
    var r = projectCorridorRect(relZ, vpX, vpY);
    var sp = portraits.shadow[Math.floor(state.time * 6) % 2];
    var bodyH = (r.y2 - r.y1) * 0.68;
    var headH = bodyH * 0.36;
    var headW = headH * (sp.width / sp.height);
    var cx = (r.x1 + r.x2) * 0.5 + (r.x2 - r.x1) * state.fakeout.xOff;
    g.save();
    g.globalAlpha = clamp(state.fakeout.life * 1.4, 0, 0.75);
    g.fillStyle = '#040406';
    g.beginPath();
    g.moveTo(cx - headW * 0.42, r.y2 - bodyH + headH * 0.7);
    g.lineTo(cx + headW * 0.42, r.y2 - bodyH + headH * 0.7);
    g.lineTo(cx + headW * 0.55, r.y2);
    g.lineTo(cx - headW * 0.55, r.y2);
    g.closePath();
    g.fill();
    g.drawImage(sp, cx - headW * 0.5, r.y2 - bodyH, headW, headH);
    g.restore();
  }

  var burialCloth;
  function bakeBurialCloth() {
    var c=document.createElement('canvas');
    c.width=112;c.height=316;
    var g=c.getContext('2d'),pix=g.createImageData(c.width,c.height);
    for (var y=0;y<c.height;y++){
      var v=y/c.height;
      var radius=16+20*Math.exp(-Math.pow((v-.23)*4.7,2))+14*Math.sin(v*3.2);
      radius-=9*Math.exp(-Math.pow((v-.43)*52,2))+13*Math.exp(-Math.pow((v-.87)*30,2));
      radius*=Math.min(1,(1-v)*31);
      for (var x=0;x<112;x++){
        var u=(x-56-3*Math.sin(v*7))/radius;
        if(Math.abs(u)>1) continue;
        var fold=u*17+Math.sin(u*4+v*4)+Math.sin(v*17+u*.9)*.8;
        var warp=76*v+6*Math.cos(4*v+2*u)+Math.sin(fold)*.65;
        var light=(.13+.87*Math.sqrt(1-u*u))*(1-.54*u);
        var soil=Math.sin(x*.3+y*.06)*Math.sin(x*.09-y*.05);
        var grain=Math.random()-.5;
        var shade=(86+10*Math.sin(fold)+7*Math.sin(2.7*fold)+7*Math.sin(warp)+7*Math.sin(4.1*warp)+29*grain)*light;
        shade*=Math.min(1,(1-v)*2.8)*(.86+soil*.17);
        shade*=1-.28*Math.exp(-Math.pow(15*(u-.2+Math.sin(v*11)*.1),2));
        if(Math.abs(v-.43-.02*u)<.009||Math.abs(v-.87+.015*u)<.013)shade*=.33;
        var j=(y*112+x)*4;
        pix.data[j]=shade;pix.data[j+1]=shade*.93;pix.data[j+2]=shade*.82;pix.data[j+3]=255;
      }
    }
    g.putImageData(pix,0,0);
    return c;
  }

  function drawStalkerEntity(g, relZ, vpX, vpY) {
    var st = state.stalker;
    var r = projectCorridorRect(relZ, vpX, vpY);
    var isPocong = st.archetype === 'pocong';
    var set = portraits[st.archetype] || portraits.pocong;

    // 2-frame 6 FPS uncanny stutter (frame 1 twitch rises with glare/proximity!)
    var frameIdx = (Math.floor(state.time * 6) % 2 === 1 && (st.glareTime > 0.25 || relZ < 2.2)) ? 1 : 0;
    if (st.glareTime > 0.9) frameIdx = 2;
    var sp = set[frameIdx] || set[0];

    var corrH = r.y2 - r.y1;
    var fullH = corrH * (st.state === 'door_peek' ? 0.68 : 0.74);
    var headH = fullH * (isPocong ? .315 : .34);
    var headW = headH * (sp.width / sp.height);

    var screenSideOff = st.sideOffset * state.facing;
    var cx = (r.x1 + r.x2) * 0.5 + (r.x2 - r.x1) * screenSideOff;
    var jitterX = (st.glareTime > 0.2 || frameIdx > 0) ? (Math.random() - 0.5) * 2.8 : 0;
    var feetY = r.y2;
    var still=calmStride.matches||window.NightOptions?.still;
    // Wet cloth takes the strain before the bound body springs. The same
    // glare clock drives the warning and the actual attack threshold.
    var glare=isPocong?clamp(st.glareTime/(state.nightmare?1.25:1.55),0,1):0;
    var brace=glare*glare*(3-2*glare);
    var snap=still?0:Math.max(0,(glare-.78)/.22);
    var crouch=still?0:.084*brace-.145*snap*snap;
    headH*=1+brace*(still?.06:.24);headW*=1+brace*(still?.06:.24);
    var gait=still?0:(st.travel||0)*Math.PI/.31;
    var motion=still?0:st.motion||0;
    var roll=Math.sin(gait)*motion, rise=Math.cos(2*gait)*motion;
    jitterX=still?0:jitterX*.4;
    if(!isPocong)cx+=roll*fullH*.014;
    var listening=state.pursuit?.noise?.checked && !state.torchOn;
    var tilt=roll*.06+Math.min(.39,st.glareTime*.35)-snap*.56;
    if(listening&&!still)tilt+=(1-motion)*(.29+Math.sin(state.time*2)*.045);
    if(st.emerging>0){
      var lean=Math.min(1,st.emerging);
      cx-=lean*fullH*.19*state.facing;
      tilt+=lean*.51*state.facing;
    }
    if(st.state==='passing')tilt-=st.sideOffset*1.55*state.facing;
    if(st.state==='retreating'&&state.pursuit?.feint){
      // Its shoulders recede, but the head swivels back before it attacks.
      tilt-=.55*Math.min(1,Math.max(0,(3-st.timer)*.8));
    }
    var headTopY = feetY - fullH + (rise*.009+crouch)*fullH;
    // The shroud does not swing with the body. Feet briefly clear the reflected floor.
    if(isPocong) {
      var hop=Math.max(0,(Math.abs(Math.sin(gait))-.19)/.81);
      var lift=hop*(2-hop)*fullH*.067*motion;
      headTopY-=lift;
      cx+=fullH*.009*roll;
    }

    // Dark shadow pool beneath standing entity on wet ceramic tiles
    g.fillStyle = 'rgba(0, 0, 0, 0.76)';
    g.beginPath();
    g.ellipse(cx, feetY, headW * (isPocong?.62-.19*hop*motion:.62), Math.max(2, 6 * r.scale), 0, 0, Math.PI * 2);
    g.fill();

    if(isPocong)feetY-=lift;
    // Full-body standing anatomy (textured soiled kafan shroud seamlessly joined at neck tie!)
    var shoulderY = headTopY + headH * 0.68;
    if (isPocong) {
      if (!burialCloth) burialCloth=bakeBurialCloth();
      g.drawImage(burialCloth,cx-fullH*.15,shoulderY-2,fullH*.30,feetY-shoulderY+4);
      // Crossed wrists and elbows push out from under the burial wrap.
      g.save();g.translate(cx,shoulderY);g.scale(fullH/100,(feetY-shoulderY)/77);
      var binding=33-brace*3;
      for(var d=-1;d<=1;d+=2){
        var elbow=d*(10+brace*5),bend=28-brace*5+d*1.4;
        var fist=-d*(1+brace*3),wrY=binding-1+d*1.2;
        var wrap=g.createLinearGradient(elbow+d*5,bend*.48,elbow-d*6,bend*.6);
        wrap.addColorStop(0,'#181515');wrap.addColorStop(.34,'#554e44');
        wrap.addColorStop(.52,'#645f55');wrap.addColorStop(1,'#201c19');
        g.fillStyle=wrap;g.beginPath();g.moveTo(d*8,4);
        g.quadraticCurveTo(elbow+d*6,14,elbow+d*3,bend+1);
        g.quadraticCurveTo(elbow,bend+5,fist,wrY+3);g.lineTo(fist,wrY-4);
        g.lineTo(elbow-d*3,bend-3);g.lineTo(d*6,11);g.fill();
        for(var seam=0;seam<8;seam++){
          g.lineWidth=.41;g.strokeStyle=seam%2?'#19161488':'#d7c9a644';
          g.beginPath();g.moveTo(elbow+d*2,bend+1-seam*1.2);
          g.quadraticCurveTo(elbow*.54,bend+1-seam+Math.cos(seam)*1.8,fist,wrY+1-seam*.42);g.stroke();
        }
        g.lineCap='round';
        for(var kn=0;kn<4;kn++){
          g.lineWidth=.97;g.strokeStyle='#918976';
          g.beginPath();g.moveTo(fist+d*kn*1.35,wrY-1);g.lineTo(fist+d*(kn*1.35-.44),wrY+1);g.stroke();
        }
      }
      g.lineWidth=2.1;g.strokeStyle='#191511';
      g.beginPath();g.moveTo(-10,binding);g.quadraticCurveTo(-.5,binding+6-4*brace,10,binding+.6);g.stroke();
      g.strokeStyle='#9b8766';g.lineWidth=.54;g.stroke();g.restore();
      // Wet loose ends flutter sideways, away from the cloth.
      for(var knot=0;knot<2;knot++){
        var knotX=cx+(knot ? -.055:.094)*fullH;
        var knotY=lerp(shoulderY,feetY,knot ? .87 : binding/77);
        g.save();g.translate(knotX,knotY);g.scale(fullH/100,fullH/100);
        g.rotate(Math.sin(gait+knot)*.19-(knot?0:brace*.95));
        g.fillStyle='#726248';g.beginPath();g.moveTo(-2,-1);g.lineTo(1,0);
        g.lineTo(1.7,13);g.lineTo(-.7,9);g.lineTo(-1,14);g.fill();g.restore();
      }
    } else {
      g.save();g.translate(cx,shoulderY);g.scale(fullH/100,fullH/100);
      // Solve both ankles against the projected tile line. A heel moves
      // only during swing, with load passing through the opposite knee.
      var floor=(feetY-shoulderY)*100/fullH;
      for(var leg=-1;leg<=1;leg+=2){
        var air=Math.max(0,leg*roll), toes=leg*5-roll*1.4;
        var sole=floor-air*4.4;
        g.strokeStyle='#564e42';g.lineWidth=4;g.lineCap='round';
        g.beginPath();g.moveTo(leg*5,41);g.lineTo(leg*(5+air*3),57-air*3);g.lineTo(toes,sole-2);g.stroke();
        g.fillStyle='#281f1c';g.beginPath();g.ellipse(toes,sole-1.5,3.3,1.6,leg*air*.33,0,Math.PI*2);g.fill();
        g.fillStyle='#968171';g.fillRect(toes-1.6,sole-2.1,3,.65);
      }
      var dress=g.createLinearGradient(-16,0,17,0);
      dress.addColorStop(0,'#171712');dress.addColorStop(.39,'#655d50');
      dress.addColorStop(.74,'#302b23');dress.addColorStop(1,'#100f0e');
      g.fillStyle=dress;g.beginPath();g.moveTo(-5,-3);
      g.quadraticCurveTo(-18,3,-11,21);g.lineTo(-9,30);
      for(var seam=0;seam<20;seam++)g.lineTo(-16+seam*1.7-Math.sin(gait-.55)*2,69+2*Math.sin(seam*3.57)-Math.max(0,roll*(seam-10)*.41));
      g.quadraticCurveTo(10,29,11,23);g.quadraticCurveTo(16,1,6,-3);g.closePath();g.fill();
      g.save();g.clip();
      for(var pleat=0;pleat<21;pleat++){
        g.strokeStyle=pleat%3?'#0b0d0f80':'#85786a6b';g.lineWidth=.56;
        g.beginPath();g.moveTo(pleat-9,9+Math.cos(pleat*8)*9);
        g.bezierCurveTo(pleat-12,26,pleat-8+4*Math.sin(pleat),46,(pleat-10)*2,78);g.stroke();
      }
      var grime=g.createLinearGradient(0,18,0,74);
      grime.addColorStop(0,'#110f0b00');grime.addColorStop(.8,'#16140f8c');grime.addColorStop(1,'#030405ed');
      g.fillStyle=grime;g.fillRect(-20,18,40,58);
      g.restore();
      for(var side=-1;side<=1;side+=2){
        var reach=13*side+Math.sin(gait-.42)*3.4*motion;
        if(st.state==='passing' && side*st.sideOffset*state.facing<0)
          reach+=side*12*Math.sin(Math.PI*st.timer/2.6);
        g.strokeStyle='#3f352d';g.lineWidth=4.6;g.lineCap='round';
        g.beginPath();g.moveTo(11*side,6+side*roll);g.lineTo(15*side+roll*2,22-side*roll*3);g.lineTo(reach,40+side*4);g.stroke();
        for(var finger=0;finger<4;finger++){
          g.strokeStyle='#857362';g.lineWidth=.95;g.beginPath();
          g.moveTo(reach+finger-1.5,40+side*4);
          g.quadraticCurveTo(reach+finger-1,45+side*4,reach+finger-3,49+side*4-Math.abs(finger-1));g.stroke();
        }
      }
      g.restore();
    }

    // Tilt around the neck joint; the hands continue to swing independently.
    g.save();g.translate(cx,shoulderY);g.rotate(tilt);g.translate(-cx,-shoulderY);
    if (isPocong) {
      var dstH = headH;
      g.drawImage(sp,cx-headW*.5+jitterX,headTopY,headW,headH);
      // Subtle grime glaze so flashlight hotspot preserves skull hollowness instead of blowing out white
      var faceDim = g.createRadialGradient(
        cx + jitterX, headTopY + dstH * 0.52, headW * 0.08,
        cx + jitterX, headTopY + dstH * 0.52, headW * 0.42
      );
      faceDim.addColorStop(0, 'rgba(34, 28, 22, 0.26)');
      faceDim.addColorStop(0.7, 'rgba(20, 17, 13, 0.34)');
      faceDim.addColorStop(1, 'rgba(0, 0, 0, 0)');
      g.fillStyle = faceDim;
      g.fillRect(cx - headW * 0.5 + jitterX, headTopY, headW, dstH);
      g.strokeStyle='#231d16';g.lineWidth=Math.max(1,r.scale*1.4);
      g.beginPath();g.moveTo(cx-headW*.27,shoulderY+4*r.scale);
      g.quadraticCurveTo(cx,shoulderY+11*r.scale,cx+headW*.27,shoulderY+5*r.scale);g.stroke();
    } else {
      g.drawImage(sp, cx - headW * 0.5 + jitterX, headTopY, headW, headH);
      g.translate(cx,shoulderY);g.scale(headW/60,headH/80);
      for(var strand=0;strand<45;strand++){
        var sx=(strand%2 ? -1 : 1)*(12+Math.sin(strand*12.24)*6);
        g.strokeStyle=strand%4 ? '#080708ce':'#241d1abc';g.lineWidth=1.3;
        g.beginPath();g.moveTo(sx,-19);
        g.bezierCurveTo(sx*1.56,-1,sx-4,16,sx-5+Math.sin(gait)*3,17+Math.sin(strand)*11+strand*.35);g.stroke();
      }
    }
    g.restore();
  }

  // ==========================================================================
  // RENDER FRAME (WITH BAYER 4x4 NIGHT PASS & 3-FRAME LUNGING SCARE)
  // ==========================================================================
  function render() {
    if (state.phase === 'scare') {
      var prog = clamp(1 - state.scareTimer / 0.92, 0, 1);
      HA.drawLungingScare(ctx, VW, VH, state.scareArchetype, prog);
      return;
    }

    var emissiveBoxes = [];
    renderCorridorScene(emissiveBoxes);

    // Hand tremor scales with BPM panic
    var tremor = state.panic * 2.4;
    var beamCx = state.aimX * VW + (Math.random() - 0.5) * tremor;
    var beamCy = state.aimY * VH + (Math.random() - 0.5) * tremor;

    var torchActive = state.torchOn && !state.crouched;
    var beamPow = torchActive
      ? (1.12 - state.panic * 0.10 - (state.powerOut ? 0.12 : 0))
      : 0.0;

    var fluoAmb = state.fluoPower * state.fluoFlicker * 0.24;
    var baseAmb = state.phase === 'start'
      ? (0.14 + fluoAmb + state.lightning * 0.45)
      : (0.045 + fluoAmb + state.lightning * 0.55 + state.dawnAmt * 0.42);

    var chroma = state.phase === 'dread'
      ? 3
      : (state.panic > 0.62 ? 2 : (state.panic > 0.35 ? 1 : 0));

    HA.renderNightPass(sceneCtx, ctx, outImg, {
      mode: 'flashlight',
      beamCx: beamCx,
      beamCy: beamCy,
      beamRadius: state.phase === 'start' ? 135 : (torchActive ? 148 : 80),
      beamPower: state.phase === 'start' ? 0.55 : beamPow,
      ambient: Math.max(baseAmb,(state.procession?.open||0)*.82),
      flash: state.lightning * 0.42,
      darkBlind: state.darkBlind*(1-(state.procession?.open||0)),
      panic: state.phase === 'dread' ? 1.0 : state.panic,
      eyelidAmt: state.crouchAmt * 0.16,
      time: state.time,
      chromaShift: chroma,
      emissiveBoxes: emissiveBoxes
    });
  }

  // ==========================================================================
  // READ-ONLY / QA DEBUG BRIDGE (FOR AUTOMATED VERIFICATION ONLY)
  // ==========================================================================
  window.__kosan02QA = {
    getState: function () {
      return {
        phase: state.phase,
        depth: Number(state.depth.toFixed(2)),
        facing: state.facing,
        kwh: Math.round(state.kwh),
        tripStage: state.tripStage,
        meterOpen: state.meterOpen,
        torchOn: state.torchOn,
        crouched: state.crouched,
        stalkerState: state.stalker.state,
        stalkerDepth: Number(state.stalker.depth.toFixed(2)),
        bpm: state.bpm
      };
    },
    stageCorridorEntity: function () {
      if (state.phase !== 'playing') return;
      closeMeterPanel(false);
      state.depth = 1.1;
      state.facing = 1;
      state.torchOn = true;
      state.crouched = false;
      state.aimX = 0.5;
      state.aimY = 0.46;
      state.targetAimX = 0.5;
      state.targetAimY = 0.46;
      state.stalker.state = 'stalking';
      state.stalker.archetype = 'pocong';
      state.stalker.depth = 2.45;
      state.stalker.sideOffset = 0;
      state.stalker.glareTime = 0.45;
      state.stalker.door05Crack = 0.55;
      showCaption('sosok kain kafan berdiri diam di depan kamar 05...', 4.0, true);
    },
    stageMeterBox: function () {
      if (state.phase !== 'playing') return;
      state.depth = 4.85;
      state.facing = 1;
      state.stalker.state = 'stalking';
      state.stalker.depth = 3.1;
      openMeterPanel();
    },
    stageScare: function () {
      if (state.phase !== 'playing') return;
      triggerDreadAndScare(
        'pocong',
        'cahaya sentermu bertahan terlalu lama di wajahnya. dalam sekejap ia sudah di depanmu.',
        'tip: matikan senter lalu tahan SEMBUNYI saat sosoknya muncul di lorong.'
      );
      // Fast-forward dread beat slightly for screenshot capture when needed
      state.phase = 'scare';
      state.scareTimer = 0.52;
    },
    triggerVictoryTest: function () {
      if (state.phase !== 'playing') return;
      state.tripStage = 3;
      state.tripsFixed = 3;
      state.tripNeedReturn = true;
      state.depth = 0.25;
      state.facing = -1;
      triggerVictory();
    }
  };

  // ==========================================================================
  // MAIN 60 FPS RAF LOOP
  // ==========================================================================
  var lastTs = performance.now();
  function loop(now) {
    if (window.Malam?.frame && !window.Malam.frame(now)) { requestAnimationFrame(loop); return; }
    var dt = Math.min(0.05, Math.max(0.001, (now - lastTs) / 1000));
    lastTs = now;
    lastFrameDt = dt;
    update(dt);
    render();
    requestAnimationFrame(loop);
  }
  requestAnimationFrame(loop);
})();
