/* ============================================================================
   SHIFT KAMAR JENAZAH — RSUD MELATI (10x Loop Artisanal Horror Engine)
   Loop 1: 240x360 cold mortuary tile/steel locker wall + close-up autopsy tray
   Loop 2: 2-frame 6 FPS uncanny corpse/pocong portraits & prying locker fingers
   Loop 3: Dual-cone flashlight, flickering neon, Bayer 4x4 dither, RGB chroma
   Loop 4: Zero-emoji tactile mobile UI, 01-06 locker plates, setPointerCapture
   Loop 5: HRTF 3D mortuary reverb, rail screech, nail scrape, wet inhale, drips
   Loop 6: Forensic inspection, KUNCI PAKSA brace struggle, condensation fake-outs
   Loop 7: Lowercase Indonesian forensic notes, Pak Danu handover log, 3 endings
   Loop 8: 0.35s vacuum dread-beat + 3-frame lunging jumpscare + dawn subuh payoff
   ============================================================================ */

(function (global) {
  'use strict';

  var STORAGE_KEY = 'kamar_jenazah_v1';
  var Audio = global.MorgueAudio;
  var Art = global.HorrorArtisanal;
  var proAudio = (Audio && Audio.pro) ? Audio.pro : null;

  var VW = 240;
  var VH = 360;

  function clamp(v, lo, hi) { return v < lo ? lo : v > hi ? hi : v; }
  function lerp(a, b, t) { return a + (b - a) * t; }
  function pad2(n) { return n < 10 ? '0' + n : '' + n; }

  // ==================== PERSISTENT SAVE (HUB-COMPATIBLE) ====================
  var defaultSave = {
    wins: 0,
    hardWins: 0,
    deaths: 0,
    casesSolved: 0,
    muted: false,
    endings: []
  };

  function loadSave() {
    try {
      var raw = localStorage.getItem(STORAGE_KEY);
      if (!raw) return Object.assign({}, defaultSave, { endings: [] });
      var parsed = JSON.parse(raw);
      var merged = Object.assign({}, defaultSave, parsed);
      if (!Array.isArray(merged.endings)) merged.endings = [];
      return merged;
    } catch (e) {
      return Object.assign({}, defaultSave, { endings: [] });
    }
  }

  function persistSave(data) {
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(data));
    } catch (e) {}
  }

  var saveData = loadSave();

  // ==================== DATA POOLS (AUTHENTIC INDONESIAN RSUD) ====================
  var CASE_POOL = [
    { name: 'tn. suryadi', age: 62, code: 'rm-2409-11', cause: 'gagal jantung', tod: '22:40 wib' },
    { name: 'ny. kartini', age: 54, code: 'rm-2409-14', cause: 'komplikasi paru', tod: '23:15 wib' },
    { name: 'sdr. bagas p.', age: 29, code: 'rm-2409-18', cause: 'kecelakaan tunggal', tod: '23:50 wib' },
    { name: 'nn. ratna w.', age: 33, code: 'rm-2409-21', cause: 'tenggelam sungai', tod: '21:30 wib' },
    { name: 'tn. hendrawan', age: 47, code: 'rm-2409-25', cause: 'hipotermia berat', tod: '00:05 wib' },
    { name: 'mr. x (tanpa id)', age: '±40', code: 'rm-2409-27', cause: 'ditemukan di kebun', tod: '23:55 wib' },
    { name: 'ny. sumiyati', age: 68, code: 'rm-2409-30', cause: 'stroke hemoragik', tod: '22:05 wib' },
    { name: 'sdr. dimas r.', age: 24, code: 'rm-2409-33', cause: 'keracunan akut', tod: '23:42 wib' },
    { name: 'mrs. x (tanpa id)', age: '±30', code: 'rm-2409-36', cause: 'kecelakaan kereta', tod: '00:12 wib' },
    { name: 'tn. wahyudi', age: 58, code: 'rm-2409-41', cause: 'infeksi sepsis', tod: '21:55 wib' }
  ];

  var ANOMALY_DEFS = {
    temp_spike: {
      id: 'temp_spike',
      clipText: 'suhu anomali: +2.6°c — uap napas mengembun di termometer.'
    },
    temp_freeze: {
      id: 'temp_freeze',
      clipText: 'suhu anjlok: -11.4°c — bunga es mengeras dari dalam kain kafan.'
    },
    blood_tag: {
      id: 'blood_tag',
      clipText: 'label kaki basah darah — jam wafat berubah "05:00 wib (belum selesai)".'
    },
    eyes_open: {
      id: 'eyes_open',
      clipText: 'kafan tersingkap: kelopak matanya bergerak membuka & menatap lurus.'
    },
    wet_breath: {
      id: 'wet_breath',
      clipText: 'kafan tersingkap: dada naik-turun perlahan disertai tarikan napas basah.'
    },
    kamper_recoil: {
      id: 'kamper_recoil',
      clipText: 'uji kamper: tubuh di balik kain mengejang keras dan mendesis pelan.'
    }
  };

  var HANDOVER_LOGS = [
    { time: 0, text: '00:00 — tadi sore kulaporkan satu sensor rusak. kepala jaga mencoret nomor lokernya. jangan percaya suhu saja. — danu' },
    { time: 30, text: 'catatan tambahan: salah satu loker di daftar tertulis kosong. kalau terdengar tetesan air di wastafel, itu cuma kran tua. bedakan dengan suara kuku menggaruk baja.' },
    { time: 90, text: 'kalau loker mulai digedor dari dalam, jangan buka. pilih nomor lokernya lalu tahan kunci paksa sampai grendel masuk penuh.' },
    { time: 160, text: 'jam 02:40 kemarin aku sempat melihat mata jenazah bergerak waktu menyingkap kafan. aku tidak sempat lapor ke kepala jaga.', red: true }
  ];

  // ==================== DOM REFERENCES ====================
  var $ = function (id) { return document.getElementById(id); };
  var elShell        = $('phone-shell');
  var canvas         = $('morgue-canvas');
  var ctx            = canvas.getContext('2d', { alpha: false });
  var elEdgeLeft     = $('edge-left');
  var elEdgeRight    = $('edge-right');
  var elEdgeTop      = $('edge-top');
  var elFlashOverlay = $('flash-overlay');

  var elHudTop       = $('hud-top');
  var elHudClock     = $('hud-clock');
  var elHudZone      = $('hud-zone');
  var elHudTemp      = $('hud-temp');
  var elMicDot       = $('mic-live-dot');
  var elHudCalm      = $('hud-calm');
  var btnDossier     = $('btn-dossier');
  var elHudClues     = $('hud-clues-count');
  var btnMute        = $('btn-mute');
  var icoSoundOn     = $('ico-sound-on');
  var icoSoundOff    = $('ico-sound-off');
  var btnPause       = $('btn-pause');

  var elInspectStrip = $('inspect-strip');
  var elInspectCode  = $('inspect-code');
  var elInspectName  = $('inspect-name');
  var elInspectStat  = $('inspect-status');
  var elThreatStrip  = $('threat-strip');
  var elThreatText   = $('threat-text');
  var elScanWrap     = $('scan-bar-wrap');
  var elScanLabel    = $('scan-bar-label');
  var elScanFill     = $('scan-bar-fill');
  var btnGyroCenter  = $('btn-gyro-recenter');
  var elRoomCaption  = $('room-caption');

  var elMorgueDeck   = $('morgue-deck');
  var lockerTabs     = document.querySelectorAll('.locker-tab');
  var btnToggleDraw  = $('btn-toggle-drawer');
  var icoDrawerOpen  = $('ico-drawer-open');
  var icoDrawerClose = $('ico-drawer-close');
  var lblDrawerMain  = $('lbl-drawer-main');
  var lblDrawerSub   = $('lbl-drawer-sub');

  var btnInspectVit  = $('btn-inspect-vital');
  var lblVitalMain   = $('lbl-vital-main');
  var lblVitalSub    = $('lbl-vital-sub');
  var btnBraceLock   = $('btn-brace-lock');
  var lblBraceMain   = $('lbl-brace-main');
  var lblBraceSub    = $('lbl-brace-sub');
  var elBraceBar     = $('brace-bar');

  var btnKamper      = $('btn-kamper');
  var lblKamperMain  = $('lbl-kamper-main');
  var lblKamperSub   = $('lbl-kamper-sub');
  var elKamperCd     = $('kamper-cd-bar');
  var btnSeal        = $('btn-seal');
  var lblSealMain    = $('lbl-seal-main');
  var lblSealSub     = $('lbl-seal-sub');

  var elScreenStart  = $('screen-start');
  var elRealClock    = $('real-clock-label');
  var elReturnMem    = $('returning-memory');
  var btnMicToggle   = $('btn-mic-toggle');
  var elMicChipLbl   = $('mic-chip-lbl');
  var btnGyroToggle  = $('btn-gyro-toggle');
  var elGyroChipLbl  = $('gyro-chip-lbl');
  var btnModeToggle  = $('btn-mode-toggle');
  var elModeLabel    = $('mode-label');
  var elModeSub      = $('mode-sub');
  var btnStart       = $('btn-start');
  var elStartStats   = $('start-stats');

  var elModalDossier = $('modal-dossier');
  var btnCloseDos    = $('btn-close-dossier');
  var cpTabs         = document.querySelectorAll('.cp-tab');
  var elPanelLockers = $('dpanel-lockers');
  var elPanelHand    = $('dpanel-handover');
  var elHandoverDot  = $('handover-dot');
  var elClipCount    = $('clip-clue-count');
  var elClipHint     = $('clip-status-hint');
  var elDossierList  = $('dossier-list');
  var elHandoverList = $('handover-notes');
  var elDosSmudge    = $('dossier-smudge');

  var elModalSeal    = $('modal-seal');
  var btnCloseSeal   = $('btn-close-seal');
  var elSealOptions  = $('seal-options');
  var btnConfirmSeal = $('btn-confirm-seal');

  var elModalPause   = $('modal-pause');
  var btnResume      = $('btn-resume');
  var btnResumeMain  = $('btn-resume-main');

  var elOverlayMeta  = $('overlay-meta');
  var elMetaMsg      = $('meta-message');
  var btnMetaDismiss = $('btn-meta-dismiss');

  var elScreenOver   = $('screen-gameover');
  var elOverKicker   = $('gameover-kicker');
  var elOverTitle    = $('gameover-title');
  var elOverReason   = $('gameover-reason');
  var elOverTruth    = $('gameover-truth');
  var elOverTip      = $('gameover-tip');
  var elOverStats    = $('gameover-stats');
  var btnRetry       = $('btn-retry');

  var elScreenWin    = $('screen-victory');
  var elWinKicker    = $('victory-kicker');
  var elWinTitle     = $('victory-title');
  var elWinDesc      = $('victory-desc');
  var elWinReport    = $('victory-report');
  var elWinEndings   = $('victory-endings-bar');
  var elWinStats     = $('victory-stats');
  var btnReplay      = $('btn-replay');

  // ==================== OPTIONAL SENSORS (MIC + GYRO) ====================
  var micSensor = (global.HorrorMic && typeof global.HorrorMic.create === 'function')
    ? global.HorrorMic.create() : null;
  var gyroSensor = (global.HorrorGyro && typeof global.HorrorGyro.create === 'function')
    ? global.HorrorGyro.create({ maxDeg: 32, smooth: 0.2 }) : null;

  // ==================== PRE-BAKED PROCEDURAL ASSETS (60 FPS LOCK) ====================
  var srcCanvas = document.createElement('canvas');
  srcCanvas.width = VW;
  srcCanvas.height = VH;
  var srcCtx = srcCanvas.getContext('2d', { willReadFrequently: true });
  var outImg = ctx.createImageData(VW, VH);
  window.HorrorArtisanal?.fitCamera?.(srcCtx,ctx,outImg);

  var texTile    = Art.bakeSurface(VW, VH, 'hospital_tile', 9);
  var texSteel   = Art.bakeSurface(140, 120, 'morgue_steel', 17);
  var texPlaster = Art.bakeSurface(VW, 78, 'plaster', 29);

  var portraitCorpse = [
    Art.bakePortrait('corpse', 0, { w: 104, h: 132 }),
    Art.bakePortrait('corpse', 1, { w: 104, h: 132 })
  ];
  var portraitPocong = [
    Art.bakePortrait('pocong', 0, { w: 104, h: 132 }),
    Art.bakePortrait('pocong', 1, { w: 104, h: 132 })
  ];
  var portraitShadow = [
    Art.bakePortrait('shadow', 0, { w: 80, h: 104 }),
    Art.bakePortrait('shadow', 1, { w: 80, h: 104 })
  ];

  var frostMotes = Art.createDustMotes(28, VW, VH);

  // Locker grid geometry on 240x360 canvas (3 columns x 2 rows)
  var LOCKER_RECTS = [
    { x: 20,  y: 92,  w: 62, h: 68, pan: -0.78 }, // 01
    { x: 89,  y: 92,  w: 62, h: 68, pan:  0.00 }, // 02
    { x: 158, y: 92,  w: 62, h: 68, pan:  0.78 }, // 03
    { x: 20,  y: 168, w: 62, h: 68, pan: -0.78 }, // 04
    { x: 89,  y: 168, w: 62, h: 68, pan:  0.00 }, // 05
    { x: 158, y: 168, w: 62, h: 68, pan:  0.78 }  // 06
  ];

  // ==================== GAME STATE ====================
  var state = {
    phase: 'start', // 'start' | 'playing' | 'climax_dread' | 'climax_scare' | 'climax_win' | 'gameover' | 'victory'
    hardMode: false,
    paused: false,
    dossierOpen: false,
    dossierTab: 'lockers',
    sealOpen: false,

    time: 0,
    shiftMinutes: 0, // 0 = 00:00, 300 = 05:00
    calm: 100,
    roomTemp: -4.2,

    activeLocker: 0,
    viewMode: 'wall', // 'wall' | 'inspect'
    drawerAnim: 0,    // 0 closed -> 1 open
    shroudPeel: 0,    // 0 covered -> 1 peeled back

    lockers: [],
    possessedIdx: 3,
    emptyIdx: 0,
    discoveredClues: [],
    foundDanuBadge: false,
    selectedSealIdx: -1,

    // Pointer / Flashlight aim
    beamX: VW * 0.5,
    beamY: VH * 0.48,
    targetBeamX: VW * 0.5,
    targetBeamY: VH * 0.48,
    flashAmt: 0,
    darkBlind: 0,

    // Active inspection scan
    scanAction: null, // { type: 'vital'|'shroud', lockerIdx, elapsed, duration }
    kamperCd: 0,
    kamperMaxCd: 3.8,
    recoilTimer: 0,
    corpseWakeTimer: 0,  // danger timer when staring at waking possessed corpse!
    corpseEyeOpen: false,

    // Locker Banging Threat + KUNCI PAKSA Hold Struggle
    bang: null, // { lockerIdx, stage: 'scrape'|'bang', age, maxAge, lastBangAt }
    nextBangTimer: 11.0,
    bracing: false,
    bracePointerId: null,
    braceProgress: 0,
    braceSoundTimer: 0,
    bracesDone: 0,

    // Atmosphere, drips, flicker & false alarms
    neonLevel: 1.0,
    neonFlickerTimer: 3.0,
    blackoutTimer: 0,
    nextBlackoutTimer: 18.0,
    sinkDripTimer: 3.4,
    dripDropY: -1,
    falseAlarmTimer: 13.0,
    heartbeatTimer: 1.4,
    captionTimer: 0,
    breathPuffs: [],

    // Climax / Jumpscare Choreography
    climaxTimer: 0,
    climaxDuration: 0.35,
    scareArchetype: 'corpse',
    failTitle: 'SHIFT TERHENTI',
    failReason: '',
    failKind: 'generic',
    winEndingId: 'tersegel',

    // Meta-horror tab switch
    lastHiddenAt: 0
  };

  var flashTimer = null;

  // ==================== HELPERS ====================
  function formatShiftClock(mins) {
    var total = Math.floor(clamp(mins, 0, 300));
    var hh = Math.floor(total / 60);
    var mm = total % 60;
    return pad2(hh) + ':' + pad2(mm);
  }

  function shuffle(arr) {
    var a = arr.slice();
    for (var i = a.length - 1; i > 0; i--) {
      var j = Math.floor(Math.random() * (i + 1));
      var tmp = a[i]; a[i] = a[j]; a[j] = tmp;
    }
    return a;
  }

  function setCaption(text, tone, dur) {
    elRoomCaption.textContent = text;
    elRoomCaption.className = 'room-caption' + (tone ? ' ' + tone : '');
    elRoomCaption.hidden = !text;
    state.captionTimer = dur || 6.5;
  }

  function flashScreen(kind, ms) {
    if (flashTimer) {
      clearTimeout(flashTimer);
      flashTimer = null;
    }
    elFlashOverlay.className = 'flash-overlay flash-' + kind;
    flashTimer = setTimeout(function () {
      elFlashOverlay.className = 'flash-overlay';
      flashTimer = null;
    }, ms || 160);
  }

  function updateRealClock() {
    var d = new Date();
    elRealClock.textContent = '00:00 — 05:00 WIB  •  SEKARANG ' + pad2(d.getHours()) + ':' + pad2(d.getMinutes());
  }

  function updateStartMemory() {
    var msg = '';
    if (saveData.wins > 0) {
      msg = 'catatan rsud: ' + saveData.casesSolved + ' kasus tersegel (' + saveData.endings.length + '/5 ending). loker 04 masih dingin.';
    } else if (saveData.deaths > 0) {
      msg = saveData.deaths + ' petugas shift malam sebelumnya tidak pernah mengisi absen pukul 05:00.';
    } else {
      var hr = new Date().getHours();
      if (hr >= 22 || hr < 5) {
        msg = 'pukul ' + pad2(hr) + ':' + pad2(new Date().getMinutes()) + ' wib. suara kompresor ruang dingin terdengar jelas malam ini.';
      }
    }
    elReturnMem.textContent = msg;
    elReturnMem.hidden = !msg;

    if (saveData.wins > 0 || saveData.deaths > 0) {
      elStartStats.textContent = 'selesai: ' + saveData.wins + ' • gagal: ' + saveData.deaths + ' • ending: ' + saveData.endings.length + '/5';
    }
  }

  function syncMuteUI() {
    var m = Audio.getMuted();
    icoSoundOn.hidden = m;
    icoSoundOff.hidden = !m;
    btnMute.setAttribute('aria-label', m ? 'Nyalakan Suara' : 'Bisukan Suara');
  }

  function syncModeUI() {
    btnModeToggle.classList.toggle('hard-active', state.hardMode);
    btnModeToggle.setAttribute('aria-pressed', state.hardMode ? 'true' : 'false');
    elModeLabel.textContent = state.hardMode ? 'MALAM JUMAT (HARD)' : 'SHIFT BIASA';
    elModeSub.textContent = state.hardMode ? 'gedoran agresif & suhu labil' : 'ketuk untuk malam jumat';
  }

  // ==================== NEW SHIFT GENERATION ====================
  var trace=document.getElementById('trace'), rune=document.getElementById('rune');
  var remedies=['simpul','koin','paku'];
  var marks=[
    {sign:'Dua garis melilit. Seratnya masuk ke dalam kulit.',key:'simpul'},
    {sign:'Lingkaran hijau. Ada angka seratus terbalik.',key:'koin'},
    {sign:'Satu lubang berkarat. Ujungnya masih tajam.',key:'paku'}
  ];
  var scope=document.getElementById('microscope');
  var slideButton=document.getElementById('slide-open'),slideText=document.getElementById('slide-status');
  var lens=scope.querySelector('canvas').getContext('2d');
  var scopeGuide=scope.querySelector('p:not([id])');
  var evidenceSlip=document.createElement('p');
  evidenceSlip.id='evidence-slip';
  rune.closest('label').after(evidenceSlip);
  var planes=['permukaan','tengah','dasar'],lamps=['putih','biru','merah'];
  var specimen=['Dua helai kapas saling melilit.','Terbaca angka 100 di lingkaran tembaga.','Serpihan karat menempel di ujung runcing.'];
  function tuneScope(){
    var f=state.lab;
    var focus=f.depth===f.target, light=f.light===f.filter;
    f.clear=focus&&light;
    scope.dataset.ready=f.clear?'yes':'no';
    document.getElementById('slide-plane').classList.toggle('aligned',focus);
    document.getElementById('slide-light').classList.toggle('aligned',light);
    scopeGuide.textContent='Ketenangan '+Math.ceil(state.calm)+'% · Salah pilih −9. '+(f.clear?'Pilih benda yang meninggalkan jejak.':'Selaraskan fokus dan lampu dulu.');
    document.getElementById('slide-plane').textContent='Fokus · '+planes[f.depth];
    document.getElementById('slide-light').textContent='Lampu · '+lamps[f.light];
    slideText.textContent=!focus?'Sampel kabur. Atur fokus ke '+planes[f.target]+'.':
      !light?'Fokus tajam. Gunakan lampu '+lamps[f.filter]+' untuk memisahkan residu.':
      specimen[state.traceType]+' Di belakangnya ada sidik jari Pak Danu.';
  }
  function scopeView(t){
    var f=state.lab,c=lens;
    c.fillStyle='#050709';c.fillRect(0,0,280,144);
    c.save();c.translate(140,72);c.beginPath();c.arc(0,0,67,0,6.29);c.clip();
    c.fillStyle=['#a09f87','#668ca3','#a46658'][f.light];c.fillRect(-70,-70,140,140);
    for(var j=0;j<66;j++){
      c.strokeStyle='rgba(57,40,43,.39)';c.lineWidth=1+j%3;
      c.beginPath();c.ellipse(j*47%143-71+Math.sin(t+j)*2,j*29%137-69,2+j%6,3+j%4,j,0,6.29);c.stroke();
    }
    c.save();c.rotate(.21*Math.sin(t));
    if(f.clear){
      // Partial fingerprint, visible only in the matching filter.
      c.save();c.translate(29,19);c.rotate(-.62);c.lineWidth=1.4;c.strokeStyle='#472b28ac';
      for(var ridge=1;ridge<10;ridge++){
        c.beginPath();c.ellipse(0,ridge*.66,ridge*2,ridge*3,0,-.42+ridge*.06,5.7);c.stroke();
      }
      c.restore();
      c.lineWidth=4;c.strokeStyle='#372c2c';c.fillStyle='#3d2923';
      if(state.traceType===0){
        for(var m=0;m<2;m++){
          c.beginPath();
          for(var i=-70;i<=70;i++)c.lineTo(Math.sin(i*.15+3.14*m)*11,i);
          c.stroke();
        }
      }else if(state.traceType===1){
        c.beginPath();c.arc(0,0,42,0,6.29);c.stroke();
        c.font='bold 29px Georgia';c.fillText('100',-22,10);
      }else{
        c.rotate(.73);c.beginPath();c.moveTo(-15,-40);c.lineTo(15,-40);c.lineTo(0,49);c.fill();
        c.fillRect(-27,-46,54,9);
      }
    }
    c.restore();
    if(f.rare||f.errors){
      c.globalAlpha=(f.clear?.14:.29)+(f.clear?.07:.26)*Math.sin(t*3);
      c.drawImage(portraitCorpse[Math.sin(t*2)>0?0:1],-57,-63,114,145);
    }
    c.restore();
    c.strokeStyle='#aebeb8';c.lineWidth=1;
    for(var k=0;k<18;k++){c.beginPath();c.moveTo(19,13+7*k);c.lineTo(k%4?26:39,13+7*k);c.stroke();}
    c.fillStyle='#aebeb8';c.font='12px monospace';c.fillText('×'+(f.depth+1)*40,221,77);
    c.fillStyle=f.clear?'#9ed9b7':'#d7ac7a';c.fillText(f.clear?'COCOK':'ATUR',221,97);
    c.strokeStyle=c.fillStyle;
    for(var side=-1;side<=1;side+=2){
      var offset=side*(f.depth===f.target?51:61);
      c.beginPath();c.moveTo(140+offset,63);c.lineTo(140+offset,81);c.stroke();
    }
  }
  slideButton.onclick=function(){
    var lk=state.lockers[state.activeLocker];
    if(!lk.marked||state.phase!=='playing'||state.paused||state.bang||state.scanAction||state.viewMode!=='inspect')return;
    if(state.lab.proved){
      setCaption('Sampel '+state.lab.rm+' cocok dengan '+remedies[state.traceType]+'. Tutup laci dan pilih benda yang sama saat menyegel.','calm',6);
      return;
    }
    document.getElementById('slide-title').textContent=lk.rm+' · '+lk.name;
    state.lab.rm=lk.rm;
    tuneScope();scopeView(0);scope.showModal();
  };
  scope.addEventListener('cancel',function(e){e.preventDefault();scope.close();});
  window.addEventListener('keydown',function(e){
    if(!scope.open)return;
    e.stopImmediatePropagation();
    if(e.ctrlKey||e.altKey||e.metaKey||e.repeat)return;
    var target={KeyF:'#slide-plane',KeyL:'#slide-light',Digit1:'[data-match="0"]',Digit2:'[data-match="1"]',Digit3:'[data-match="2"]'}[e.code];
    if(target){e.preventDefault();scope.querySelector(target).click();}
  },true);
  if(matchMedia('(pointer:fine)').matches)scope.querySelector('small').textContent+=' · F fokus / L lampu / 1–3 bukti';
  document.getElementById('slide-close').onclick=function(){scope.close();};
  document.getElementById('slide-plane').onclick=function(){state.lab.depth=(state.lab.depth+1)%3;Audio.playSteelTap();tuneScope();};
  document.getElementById('slide-light').onclick=function(){state.lab.light=(state.lab.light+1)%3;Audio.playSteelTap();tuneScope();};
  scope.querySelectorAll('[data-match]').forEach(function(button){
    button.onclick=function(){
      var f=state.lab;
      if(!f.clear){tuneScope();slideText.textContent='Belum bisa dibaca. '+slideText.textContent;return;}
      if(Number(button.dataset.match)!==state.traceType){
        f.errors++;state.calm=Math.max(1,state.calm-9);f.light=(f.filter+1)%3;
        f.filter=(f.filter+2)%3;tuneScope();
        slideText.textContent='Cap palsu. Ada mata di bawah lensa. Ganti lampu ke '+lamps[f.filter]+'.';
        Audio.playPelogChime(true,0);return;
      }
      state.lab.proved=true;scope.close();
      state.calm=Math.min(100,state.calm+9);slideButton.textContent='Bukti ✓';
      setCaption('Bukti '+f.rm+' sah. Pilih '+remedies[state.traceType]+' saat menyegel untuk membuka laporan asli.', 'calm',7);
      refreshUI();
    };
  });
  var normalFindings=['Memar di bawah dagu. Bekas selang napas.','Bekas plester infus. Masih lengket.','Kulit mengeras. Ada pasir di sela jari.'];
  function examine(zone){
    if(state.phase!=='playing'||state.scanAction||state.paused||state.sealOpen||state.dossierOpen||state.bang||state.viewMode!=='inspect')return;
    var lk=state.lockers[state.activeLocker];
    if(!lk.checkedTag||lk.isEmpty)return;
    if(!lk.examined)lk.examined=[];
    var fresh=!lk.examined.includes(zone);
    if(fresh)lk.examined.push(zone);
    if(lk.isPossessed&&zone===state.traceZone){
      lk.marked=true;
      if(fresh) {
        state.calm=Math.max(1,state.calm-(state.nightmare?12:5));
        state.nextBangTimer=Math.min(state.nextBangTimer,6);
        Audio.playSteelTap();
      }
      setCaption(marks[state.traceType].sign+' Bawa sampel ke Lab. '+' Pak Danu berpesan, “Ikat pakai benda yang meninggalkan bekas itu.”','anomaly',8);
    }else if(lk.isPossessed){
      setCaption(['Ada benang mengarah ke leher.','Telapak tangannya membuka. Nadi kiri berdenyut.','Kakinya bergeser sampai tumit membentur baja.'][state.traceZone],'anomaly',4);
      if(fresh)state.nextBangTimer=Math.max(.6,state.nextBangTimer-1.5);
    }else if(lk.tagAnomaly&&zone===state.traceZone){
      setCaption('Lingkaran hitam itu terhapus. Minyak mesin dari pipa pendingin.','calm',4);
    }else setCaption(normalFindings[zone],'calm',4);
    refreshUI();
  }
  trace.addEventListener('click',function(e){if(e.target.dataset.zone!==undefined)examine(Number(e.target.dataset.zone));});
  function generateShift() {
    window.Malam?.begin();
    chapter.reset();
    state.nightmare=!!window.Malam?.nightmare;
    state.plus=!!window.Malam?.plus;
    state.transfer=null;state.frost=null;
    state.procession={pending:false,active:false,done:false,age:0,order:[],opened:0,wrong:0,voiced:false};
    if(scope.open)scope.close();
    state.lab={depth:0,light:0,target:1+Math.floor(Math.random()*2),filter:1+Math.floor(Math.random()*2),errors:0,proved:false,rare:Math.random()<.14};
    slideButton.textContent='Lab';
    state.traceZone=Math.floor(Math.random()*3);
    state.traceType=Math.floor(Math.random()*marks.length);
    rune.value='-1';
    state.winEndingId='tersegel';
    trace.hidden=true;
    var cases = shuffle(CASE_POOL).slice(0, 5);
    // Pick 1 empty locker (often Locker 04 or random among 0..5) and 1 possessed occupied locker
    state.emptyIdx = Math.random() < 0.45 ? 3 : Math.floor(Math.random() * 6);
    var occupiedIndices = [];
    for (var i = 0; i < 6; i++) {
      if (i !== state.emptyIdx) occupiedIndices.push(i);
    }
    // Slight weighting toward Locker 04 if it's occupied, otherwise fair random
    var posIdx = occupiedIndices[Math.floor(Math.random() * occupiedIndices.length)];
    if (occupiedIndices.indexOf(3) !== -1 && Math.random() < 0.35) posIdx = 3;
    state.possessedIdx = posIdx;

    // A failed cooling coil makes one innocent drawer look suspicious.
    var decoyIdx = occupiedIndices[(occupiedIndices.indexOf(posIdx) + 1 + Math.floor(Math.random() * 4)) % 5];
    var decoyTag = Math.random() < 0.5 ? 'temp_spike' : 'temp_freeze';
    var tagAnoms = ['temp_spike', 'temp_freeze', 'blood_tag'];
    var shroudAnoms = ['eyes_open', 'wet_breath'];
    var chosenTag = tagAnoms[Math.floor(Math.random() * tagAnoms.length)];
    var chosenShroud = shroudAnoms[Math.floor(Math.random() * shroudAnoms.length)];
    var chosenArchetype = Math.random() < 0.42 ? 'pocong' : 'corpse';

    state.lockers = [];
    var cPtr = 0;
    for (var idx = 0; idx < 6; idx++) {
      var isEmpty = idx === state.emptyIdx;
      var isPoss = idx === state.possessedIdx;
      if (isEmpty) {
        state.lockers.push({
          idx: idx,
          code: '0' + (idx + 1),
          isEmpty: true,
          isPossessed: false,
          name: 'kosong (tidak terisi)',
          rm: '—',
          age: '—',
          cause: 'loker cadangan',
          tod: '—',
          temp: -4.2,
          archetype: 'corpse',
          tagAnomaly: null,
          shroudAnomaly: null,
          kamperAnomaly: null,
          checkedTag: false,
          checkedShroud: false,
          checkedKamper: false,
          anomaliesFound: []
        });
      } else {
        var c = cases[cPtr++];
        var baseTemp = Number((-4.6 + Math.random() * 1.4).toFixed(1));
        var tag = isPoss ? chosenTag : (idx === decoyIdx ? decoyTag : null);
        var dispTemp = baseTemp;
        if (tag === 'temp_spike') dispTemp = 2.6;
        else if (tag === 'temp_freeze') dispTemp = -11.4;

        state.lockers.push({
          idx: idx,
          code: '0' + (idx + 1),
          isEmpty: false,
          isPossessed: isPoss,
          name: c.name,
          rm: c.code,
          age: c.age,
          cause: c.cause,
          tod: (isPoss && chosenTag === 'blood_tag') ? '05:00 wib (belum selesai)' : c.tod,
          temp: dispTemp,
          archetype: isPoss ? chosenArchetype : (idx % 2 === 0 ? 'corpse' : 'pocong'),
          tagAnomaly: tag,
          shroudAnomaly: isPoss ? chosenShroud : null,
          kamperAnomaly: isPoss ? 'kamper_recoil' : null,
          checkedTag: false,
          checkedShroud: false,
          checkedKamper: false,
          anomaliesFound: []
        });
      }
    }

    // Clean reset of all timers, held states, overlays, and audio buses
    if (flashTimer) {
      clearTimeout(flashTimer);
      flashTimer = null;
    }
    stopBrace();
    clearEdges();
    elFlashOverlay.className = 'flash-overlay';
    elShell.classList.remove('shake-sm', 'shake-md', 'shake-lg');
    elScanFill.style.width = '0%';
    elBraceBar.style.width = '0%';
    elKamperCd.style.width = '0%';

    state.phase = 'playing';
    state.paused = false;
    state.dossierOpen = false;
    state.dossierTab = 'lockers';
    state.sealOpen = false;
    state.shiftMinutes = 0;
    state.calm = 100;
    state.roomTemp = -4.2;
    state.activeLocker = 0;
    state.viewMode = 'wall';
    state.drawerAnim = 0;
    state.shroudPeel = 0;
    state.discoveredClues = [];
    state.foundDanuBadge = false;
    // Two ordinary admissions share Danu's emergency coolant line. Compare their
    // death times within the night shift (00:05 follows 23:55).
    var patients = shuffle(state.lockers.filter(function (lk) { return !lk.isEmpty && !lk.isPossessed; })).slice(0,2);
    function shiftTime(lk) {
      var hour=parseInt(lk.tod,10), minute=parseInt(lk.tod.split(':')[1],10);
      return (hour+(hour<12?24:0))*60+minute;
    }
    patients.sort(function (a,b) { return shiftTime(a)-shiftTime(b); });
    if(state.plus)patients.reverse();
    state.coolant = {
      order:patients.map(function(lk){return lk.idx;}),
      codes:patients.map(function(lk){return lk.rm.slice(-2);}).sort(),
      step:0, mistakes:0, reserve:false
    };
    state.dossierHTML = null;
    state.selectedSealIdx = -1;
    state.scanAction = null;
    state.kamperCd = 0;
    state.kamperMaxCd = state.hardMode ? 4.8 : window.Malam?.easy ? 2.4 : 3.6;
    state.recoilTimer = 0;
    state.corpseWakeTimer = 0;
    state.corpseEyeOpen = false;
    state.bang = null;
    state.nextBangTimer = state.hardMode ? 10.5 : 15.0;
    state.bracing = false;
    state.bracePointerId = null;
    state.braceProgress = 0;
    state.braceSoundTimer = 0;
    state.bracesDone = 0;
    state.neonLevel = 1.0;
    state.neonFlickerTimer = 3.0;
    state.blackoutTimer = 0;
    state.nextBlackoutTimer = state.hardMode ? 14.0 : 20.0;
    state.sinkDripTimer = 3.4;
    state.dripDropY = -1;
    state.falseAlarmTimer = state.hardMode ? 10.0 : 14.5;
    state.heartbeatTimer = 1.4;
    state.captionTimer = 0;
    state.climaxTimer = 0;
    state.failKind = 'generic';
    state.lastHiddenAt = 0;
    state.breathPuffs = [];
    state.flashAmt = 0;
    state.darkBlind = 0;

    // Reset dossier tab UI cleanly
    for (var dtb = 0; dtb < cpTabs.length; dtb++) {
      cpTabs[dtb].classList.toggle('active', cpTabs[dtb].getAttribute('data-dtab') === 'lockers');
    }
    elPanelLockers.hidden = false;
    elPanelHand.hidden = true;
    elHandoverDot.hidden = true;

    // Show gameplay UI, hide veils/modals
    elScreenStart.hidden = true;
    elScreenOver.hidden = true;
    elScreenWin.hidden = true;
    elModalDossier.hidden = true;
    elModalSeal.hidden = true;
    elModalPause.hidden = true;
    elOverlayMeta.hidden = true;
    elHudTop.hidden = false;
    elMorgueDeck.hidden = false;
    elScanWrap.hidden = true;
    elThreatStrip.hidden = true;
    elInspectStrip.hidden = true;
    btnGyroCenter.hidden = !(gyroSensor && gyroSensor.isEnabled());
    elMicDot.hidden = !(micSensor && micSensor.isEnabled());

    aimBeamAtLocker(0);
    refreshUI();
    setCaption(state.nightmare?'Pak Danu menelepon. “Dua bukti dulu. Periksa tubuhnya. Salah ikat, kamu yang menggantikan dia.”':'Pak Danu berbisik, “Satu sensor rusak. Cari dua bukti di satu loker. Cek label dulu.”', null, 7.0);
    document.title = '00:00 — Kamar Jenazah';

    Audio.unlock();
    Audio.resetForNewShift();
    Audio.setDreadLevel(0.08);
    Audio.playSteelTap();
  }

  function aimBeamAtLocker(idx) {
    var r = LOCKER_RECTS[idx] || LOCKER_RECTS[0];
    state.targetBeamX = r.x + r.w * 0.5;
    state.targetBeamY = r.y + r.h * 0.5;
  }

  // ==================== UI SYNC ====================
  function hudText(node,value) {
    var text=String(value);
    if(node.textContent!==text)node.textContent=text;
  }
  function hudHidden(node,value) {
    if(node.hidden!==value)node.hidden=value;
  }
  function hudDisabled(node,value) {
    if(node.disabled!==value)node.disabled=value;
  }

  function hudClass(node,value) {
    // Shared gamepad navigation owns its focus class between HUD refreshes.
    if(node.classList.contains('pad-choice'))value+=' pad-choice';
    if(node.className!==value)node.className=value;
  }

  function setEdge(active) {
    elEdgeLeft.classList.toggle('active',active===elEdgeLeft);
    elEdgeRight.classList.toggle('active',active===elEdgeRight);
    elEdgeTop.classList.toggle('active',active===elEdgeTop);
  }

  function clearEdges() {setEdge(null);}

  function refreshUI() {
    if (state.phase !== 'playing') return;
    var lk = state.lockers[state.activeLocker];
    if (!lk) return;

    hudText(elHudClock, formatShiftClock(state.shiftMinutes));
    hudText(elHudZone, (state.viewMode === 'inspect' ? 'MEJA ' : 'LOKER ') + lk.code);

    // Digital room thermostat display
    var tVal = state.roomTemp.toFixed(1) + '°C';
    hudText(elHudTemp, tVal);
    window.Malam?.gauge?.(elHudTemp, (state.roomTemp+10)/11);
    hudClass(elHudTemp, 'hud-temp' +
      (state.roomTemp > -1.0 ? ' hot' : state.roomTemp < -8.0 ? ' freeze' : ''));

    var calmPct = Math.max(0, Math.round(state.calm));
    hudText(elHudCalm, calmPct + '%');
    hudClass(elHudCalm, 'hud-calm' + (calmPct <= 35 ? ' low' : ''));

    var clueN = state.discoveredClues.length;
    hudText(elHudClues, clueN + '/3');
    btnDossier.classList.toggle('has-clues', clueN > 0);

    // 6 Locker Plates
    for (var i = 0; i < 6; i++) {
      var item = state.lockers[i];
      var tab = lockerTabs[i];
      var pipEl = $('lpip-' + i);
      var isBanging = state.bang && state.bang.lockerIdx === i;
      tab.classList.toggle('active', i === state.activeLocker);
      tab.classList.toggle('has-anomaly', item.anomaliesFound.length > 0);
      tab.classList.toggle('banging', !!isBanging);

      if(item.changed)hudText(pipEl, 'RM?');
      else if (item.isEmpty && item.checkedTag) {
        hudText(pipEl, state.foundDanuBadge ? 'id!' : 'kos');
      } else {
        var p1 = item.checkedTag ? (item.tagAnomaly ? '!' : 'v') : '.';
        var p2 = item.checkedShroud ? (item.shroudAnomaly ? '!' : 'v') : '.';
        var p3 = item.checkedKamper ? (item.kamperAnomaly ? '!' : 'v') : '.';
        hudText(pipEl, isBanging ? '!!!' : (p1 + p2 + p3));
      }
    }

    // Open vs Wall View controls
    var isOpen = state.viewMode === 'inspect';
    var busy = !!state.scanAction;

    hudHidden(elInspectStrip, !isOpen);
    hudHidden(trace, !isOpen||busy||!lk.checkedTag||lk.isEmpty||!!state.bang);
    hudHidden(slideButton, !lk.marked);
    if(!trace.hidden)for(var ti=0;ti<3;ti++) {
      var zone=trace.children[ti];
      zone.classList.toggle('seen',!!lk.examined?.includes(ti));
      zone.classList.toggle('marked',!!lk.marked&&ti===state.traceZone);
    }
    if (isOpen) {
      hudText(elInspectCode, 'LOKER ' + lk.code);
      hudText(elInspectName, lk.isEmpty
        ? 'laci kosong (cadangan)'
        : (lk.checkedTag ? lk.name + ' (' + lk.rm + ')' : 'label belum diperiksa'));
      var waking = state.corpseEyeOpen && lk.isPossessed;
      if(!waking)hudText(elInspectStat, state.shroudPeel>.35?'KAFAN TERSINGKAP':'TERBUKA');
      hudClass(elInspectStat, 'inspect-status' + (waking ? ' alert' : ''));
    }

    // Button 1: Open / Close Locker
    hudHidden(icoDrawerOpen, isOpen);
    hudHidden(icoDrawerClose, !isOpen);
    var atLatch=!isOpen&&state.bang?.lockerIdx===state.activeLocker;
    var fatalPull=atLatch&&state.bang.stage==='bang';
    var aboutToHit=atLatch&&state.bang.stage==='scrape'&&state.bang.age>=1.65;
    hudText(lblDrawerMain, isOpen ? 'TUTUP LOKER' : fatalPull?'JANGAN BUKA':'BUKA LOKER');
    var wakingUrgent = isOpen && state.corpseEyeOpen && lk.isPossessed;
    if(wakingUrgent){
      var remaining=Math.max(0,(state.hardMode?4.4:5.8)-state.corpseWakeTimer);
      hudText(elInspectStat, 'TUTUP • '+remaining.toFixed(1)+' dtk');
    }
    hudText(lblDrawerSub, fatalPull?'dia menunggu!':aboutToHit?'awas gedoran':wakingUrgent
      ? 'tutup sekarang!'
      : (busy&&isOpen ? 'batalkan tes' : isOpen ? 'dorong laci ' + lk.code :
        lk.changed?'cek gelang '+lk.code:lk.checkedTag?lk.code+' • '+lk.anomaliesFound.length+' bukti':'nomor ' + lk.code));
    btnToggleDraw.classList.toggle('urgent-close', wakingUrgent||!!(state.bang&&isOpen));
    // Let a player abandon the test when another locker bangs or the
    // body wakes. closeDrawer discards the scan before it awards evidence.
    hudDisabled(btnToggleDraw, busy&&!isOpen);

    // Context Buttons 2 & 3
    hudHidden(btnInspectVit, !isOpen);
    hudHidden(btnKamper, !isOpen);
    hudHidden(btnBraceLock, isOpen);
    hudHidden(btnSeal, isOpen);

    if (isOpen) {
      // Inspect Vital / Peel Shroud
      hudDisabled(btnInspectVit, busy);
      if (lk.isEmpty) {
        hudText(lblVitalMain, 'CEK LACI');
        hudText(lblVitalSub, lk.checkedTag ? 'sudah dicek' : 'periksa sudut');
        hudClass(btnInspectVit, 'tac-btn tac-cold' + (lk.checkedTag ? ' done-ok' : ''));
      } else if (!lk.checkedTag) {
        hudText(lblVitalMain, 'CEK LABEL');
        hudText(lblVitalSub, 'suhu & tanda');
        hudClass(btnInspectVit, 'tac-btn tac-cold');
      } else {
        hudText(lblVitalMain, state.shroudPeel > 0.5 ? 'TUTUP KAFAN' : 'SINGKAP KAFAN');
        hudText(lblVitalSub, lk.checkedShroud
          ? (lk.shroudAnomaly ? 'anomali!' : 'wajah tenang')
          : 'periksa wajah');
        hudClass(btnInspectVit, 'tac-btn tac-cold' +
          (lk.checkedShroud ? (lk.shroudAnomaly ? ' done-anomaly' : ' done-ok') : ''));
      }

      // Uji Kamper
      hudDisabled(btnKamper, busy || state.kamperCd > 0 || lk.isEmpty);
      hudText(lblKamperMain, 'UJI KAMPER');
      if (state.kamperCd > 0) {
        hudText(lblKamperSub, state.kamperCd.toFixed(1) + 'd');
        elKamperCd.style.width = clamp((state.kamperCd / state.kamperMaxCd) * 100, 0, 100) + '%';
      } else {
        elKamperCd.style.width = '0%';
        hudText(lblKamperSub, lk.isEmpty
          ? 'laci kosong'
          : (lk.checkedKamper ? (lk.kamperAnomaly ? 'mengejang!' : 'tenang') : 'air melati'));
      }
      hudClass(btnKamper, 'tac-btn tac-herb' + (lk.checkedKamper && lk.kamperAnomaly ? ' done-anomaly' : ''));
    } else {
      // Wall View: KUNCI PAKSA (Hold) + SEGEL
      var bangHere = state.bang && state.bang.lockerIdx === state.activeLocker;
      var bangOther = state.bang && state.bang.lockerIdx !== state.activeLocker;
      hudDisabled(btnBraceLock, false);
      hudClass(btnBraceLock, 'tac-btn tac-brace' +
        (bangHere ? ' urgent' : '') + (state.bracing ? ' held' : ''));
      hudText(lblBraceMain, state.bracing ? 'MENAHAN...' : 'KUNCI PAKSA');
      hudText(lblBraceSub, bangHere
        ? (state.bracing?'sampai penuh':canWedge(state.bang)?'TEKAN + TAHAN':'tahan grendel!')
        : (bangOther ? 'ke loker 0' + (state.bang.lockerIdx + 1) : 'dengar / tahan'));
      elBraceBar.style.width = Math.round(state.braceProgress * 100) + '%';

      // Seal Button
      var verify=state.transfer&&state.lockers.some(function(row){return row.changed&&(state.plus||row.anomaliesFound.length>=2);});
      var alarm=lockerAlarm();
      var readySeal = clueN >= 2&&!verify&&!alarm;
      hudClass(btnSeal, 'tac-btn tac-seal' + (readySeal ? '' : ' locked'));
      hudText(lblSealMain, 'SEGEL');
      hudText(lblSealSub, alarm?(state.bang?'kunci dulu':'tunggu laci'):verify?'cek ulang RM':readySeal ? 'pilih loker' : '2 bukti • 1 loker');
    }

    // Threat Strip & Directional Edge Cues
    var edge=null;
    if (state.bang) {
      var bCode = '0' + (state.bang.lockerIdx + 1);
      var bPan = LOCKER_RECTS[state.bang.lockerIdx].pan;
      hudHidden(elThreatStrip, false);
      hudText(elThreatText, isOpen ? 'Tutup laci dulu. Tahan KUNCI PAKSA di '+bCode :
        state.bang.stage === 'scrape'
        ? (aboutToHit?'Gagang '+bCode+' bergerak. Tahan KUNCI PAKSA!':'Kuku menggaruk '+bCode+'. Kunci sebelum digedor.')
        : state.bracing&&bangHere?'Grendel '+bCode+' masuk. Tahan sampai penuh!':
          'Loker '+bCode+' digedor! Pilih '+bCode+', tahan KUNCI PAKSA.');
      if (bPan < -0.2) edge=elEdgeLeft;
      else if (bPan > 0.2) edge=elEdgeRight;
      else edge=elEdgeTop;
    } else if (state.viewMode === 'inspect' && state.corpseEyeOpen && lk.isPossessed) {
      hudHidden(elThreatStrip, false);
      hudText(elThreatText, state.shroudPeel > 0.35
        ? 'matanya terbuka. segera tutup loker ' + lk.code + '.'
        : 'kain kafan mengejang keras! segera tutup loker ' + lk.code + '.');
      edge=elEdgeTop;
    } else {
      hudHidden(elThreatStrip, true);
    }

    setEdge(edge);
    if (state.dossierOpen) renderDossier();
  }

  // ==================== LOCKER INTERACTIONS ====================
  function selectLocker(idx) {
    if (state.phase !== 'playing' || state.paused || state.scanAction) return;
    if (idx < 0 || idx > 5) return;
    if (state.viewMode === 'inspect' && idx !== state.activeLocker) {
      closeDrawer(true);
    }
    state.activeLocker = idx;
    state.braceProgress = 0;
    aimBeamAtLocker(idx);
    Audio.playSteelTap();
    refreshUI();
  }

  function openDrawer() {
    if(state.procession?.active){
      setCaption('Jangan tarik lacinya. Cari yang masih tertutup lalu tahan KUNCI PAKSA.', 'anomaly',3);
      return;
    }
    if (state.phase !== 'playing' || state.paused || state.scanAction) return;
    var lk = state.lockers[state.activeLocker];
    // Opening a locker that is actively banging is lethal!
    if (state.bang && state.bang.lockerIdx === state.activeLocker && state.bang.stage === 'bang') {
      Audio.playDrawerSlide(true, LOCKER_RECTS[state.activeLocker].pan);
      triggerDreadJump(
        'LOKER ' + lk.code + ' TERBUKA PAKSA',
        'kamu menarik laci ' + lk.code + ' saat sesuatu sedang menggedor dari dalam.',
        lk.archetype,
        'open_bang'
      );
      return;
    }

    // Resolve scraping state cleanly if player opens the scraping locker before banging begins
    var caughtScraping = state.bang && state.bang.lockerIdx === state.activeLocker && state.bang.stage === 'scrape';
    if (caughtScraping) {
      state.bang = null;
      state.nextBangTimer = (state.hardMode ? 11.0 : 15.5) + Math.random() * 5;
    }

    state.viewMode = 'inspect';
    state.drawerAnim = 0.05;
    state.shroudPeel = lk.checkedShroud ? 0.15 : 0;
    state.corpseWakeTimer = 0;
    state.corpseEyeOpen = false;
    state.targetBeamX = VW * 0.5;
    state.targetBeamY = VH * 0.44;
    Audio.playDrawerSlide(true, LOCKER_RECTS[state.activeLocker].pan);

    if (caughtScraping && lk.isPossessed) {
      state.corpseEyeOpen = true;
      state.corpseWakeTimer = 0.01;
      state.recoilTimer = 1.1;
      Audio.playWetInhale(0);
      Audio.vibrate([35, 25, 65], elShell, 'sm');
      setCaption('kamu menarik loker ' + lk.code + ' saat kuku menggaruk — kain kafannya bergerak! segera tutup loker.', 'anomaly', 6.0);
    } else if (caughtScraping) {
      setCaption('laci ' + lk.code + ' ditarik cepat. tidak ada apa-apa selain embun dingin. suara garukan tadi berpindah.', null, 5.5);
    } else if (lk.isEmpty) {
      setCaption('laci ' + lk.code + ' terasa ringan. hanya bunga es tipis di atas baja.', null, 5.5);
    } else {
      if(!lk.checkedTag)window.Malam?.reply?.(1,LOCKER_RECTS[state.activeLocker].pan);
      setCaption(!lk.checkedTag?'Laci '+lk.code+'. Bau formalin menusuk. Tekan CEK LABEL, lalu periksa kulitnya.':
        'Laci '+lk.code+'. '+lk.anomaliesFound.length+' bukti. Bau formalin masih menempel di sarung tangan.', null, 5.5);
    }
    refreshUI();
  }

  // Keep observations attached to the patient. The tray number belongs to the room.
  // A second scan verifies the wristband. Danu's valve order follows the record IDs.
  function shiftBodies(lk){
    if(state.phase!=='playing'||state.bang||lk.isEmpty||!lk.isPossessed||
       lk.anomaliesFound.length<2||state.transfer||lk.checkedKamper)return;
    var others=state.lockers.filter(function(row){return !row.isEmpty&&row!==lk;});
    var candidates=others.filter(function(row){return row.checkedTag;});
    if(!candidates.length)candidates=others;
    var other=candidates[Math.floor(Math.random()*candidates.length)];
    var a=lk.idx,b=other.idx;
    state.transfer={from:a,to:b,rm:lk.rm,time:2.2,verified:0};
    state.lockers[a]=other;state.lockers[b]=lk;
    for(var i of [a,b]){
      var moved=state.lockers[i];
      moved.idx=i;moved.code='0'+(i+1);moved.changed=true;moved.checkedTag=false;
    }
    state.possessedIdx=b;
    state.coolant.order=state.coolant.order.map(function(n){return n===a?b:n===b?a:n;});
    state.dossierHTML=null;
    Audio.playDrawerSlide(true,LOCKER_RECTS[b].pan);
    state.neonLevel=.08;
    setCaption('Dua laci bergeser. Cek ulang gelang di 0'+(a+1)+' dan 0'+(b+1)+'. Ingat '+lk.rm+'.','anomaly',7);
  }
  window.Malam?.dialogueWhen?.(()=>state.phase==='playing'&&!state.paused&&!chapter?.active&&
    !state.procession?.active&&!state.bang&&!state.bracing&&!state.scanAction&&
    !state.corpseEyeOpen&&!state.dossierOpen&&!state.sealOpen&&!scope.open&&state.blackoutTimer<=0&&
    state.nextBangTimer>3&&state.calm>30);
  window.Malam?.incident?.(function(e){
    if(state.phase!=='playing'||state.paused||state.bang||state.sealOpen||state.dossierOpen)return;
    state.frost={idx:e.index%6,time:e.rare?3.6:2,tilt:e.phase};
    if(e.rare){
      Audio.playDrawerSlide(false,LOCKER_RECTS[e.index%6].pan);
      if(state.viewMode==='inspect')state.recoilTimer=.46;
    }
  });
  function closeDrawer(silent) {
    if (state.viewMode !== 'inspect') return;
    var interrupted=!!state.scanAction;
    var lk = state.lockers[state.activeLocker];
    state.viewMode = 'wall';
    state.shroudPeel = 0;
    state.corpseWakeTimer = 0;
    state.corpseEyeOpen = false;
    state.scanAction = null;
    elScanWrap.hidden = true;
    aimBeamAtLocker(state.activeLocker);
    if (!silent) {
      Audio.playDrawerSlide(false, LOCKER_RECTS[state.activeLocker].pan);
      if(state.bang)setCaption('Laci tertutup. Tahan grendel loker 0'+(state.bang.lockerIdx+1)+'!', 'anomaly',3);
      else if(interrupted)setCaption('Pemeriksaan terputus. Belum ada hasil baru dari loker '+lk.code+'.',null,2.5);
      else setCaption('laci ' + lk.code + ' didorong kembali ke dinding pendingin.', null, 4.0);
    }
    shiftBodies(lk);
    if((lk.checkedTag||lk.changed)&&!state.procession.done&&!state.bang&&!state.procession.active)state.procession.pending=true;
    refreshUI();
  }

  function recordAnomaly(lk, anomId) {
    if (lk.anomaliesFound.indexOf(anomId) === -1) lk.anomaliesFound.push(anomId);
    // Only corroborating tests from the same drawer count towards a seal.
    if (lk.anomaliesFound.length > state.discoveredClues.length) state.discoveredClues = lk.anomaliesFound.slice();
  }

  function startVitalOrShroud() {
    if (state.phase !== 'playing' || state.paused || state.scanAction || state.viewMode !== 'inspect') return;
    var lk = state.lockers[state.activeLocker];

    // If shroud already peeled, toggle cover back cleanly
    if (!lk.isEmpty && lk.checkedTag && state.shroudPeel > 0.5) {
      state.shroudPeel = 0;
      state.corpseEyeOpen = false;
      state.corpseWakeTimer = 0;
      Audio.playClothPeel();
      setCaption('kain kafan dirapikan kembali menutupi wajahnya.', null, 4.0);
      refreshUI();
      return;
    }

    var type = (lk.isEmpty || !lk.checkedTag) ? 'vital' : 'shroud';
    state.scanAction = {
      type: type,
      lockerIdx: state.activeLocker,
      elapsed: 0,
      duration: type === 'vital' ? 0.78 : 0.95
    };
    elScanWrap.hidden = false;
    elScanLabel.textContent = lk.isEmpty
      ? 'memeriksa sudut laci kosong...'
      : (type === 'vital' ? 'memindai suhu & membaca label kaki...' : 'menyingkap kain kafan bagian wajah...');
    elScanFill.style.width = '0%';
    if (type === 'vital') Audio.playGloveSnap();
    else Audio.playClothPeel();
    refreshUI();
  }

  function finishScan(act) {
    var lk = state.lockers[act.lockerIdx];
    elScanWrap.hidden = true;
    state.scanAction = null;

    if (lk.isEmpty) {
      lk.checkedTag = true;
      if (!state.foundDanuBadge) {
        state.foundDanuBadge = true;
        elHandoverDot.hidden = false;
        Audio.playPelogChime(true, 0);
        setCaption('kartu pak danu terselip di laci ' + lk.code + '. buka berkas untuk memulihkan jalur pendingin.', 'anomaly', 7.5);
      } else {
        Audio.playSteelTap();
        setCaption('laci ' + lk.code + ' kosong. hanya bekas goresan halus di bagian dalam pintu.', null, 5.0);
      }
      refreshUI();
      return;
    }

    if (act.type === 'vital') {
      if(lk.changed){
        lk.changed=false;state.transfer.verified++;
        Audio.playThermometerClick(false);
        setCaption('Gelang '+lk.rm+' ditemukan di laci '+lk.code+'. '+(lk.rm===state.transfer.rm?'Ini tubuh yang tadi kau periksa.':'Yang kau cari ada di laci satunya.'),'anomaly',5);
        if(lk.anomaliesFound.length){
          lk.checkedTag=true;
          refreshUI();
          return;
        }
      }
      lk.checkedTag = true;
      if (lk.tagAnomaly) {
        recordAnomaly(lk, lk.tagAnomaly);
        Audio.playThermometerClick(true);
        Audio.playPelogChime(true, 0);
        if (proAudio) proAudio.playVocalHorror('whisper_close', Math.random() < 0.5 ? -0.9 : 0.9, 0.1, 0.7, 0.82);
        Audio.vibrate([35, 25, 70], elShell, 'sm');
        flashScreen(lk.tagAnomaly === 'blood_tag' ? 'red' : 'cold', 200);
        state.roomTemp = lk.temp;
        if (lk.tagAnomaly === 'temp_spike') {
          setCaption('suhu naik ke +2.6°c. kaca termometer langsung berembun seperti terkena napas.', 'anomaly', 7.0);
        } else if (lk.tagAnomaly === 'temp_freeze') {
          setCaption('termometer anjlok ke -11.4°c. bunga es merambat cepat keluar dari lipatan kafan.', 'anomaly', 7.0);
        } else {
          window.Malam?.reply?.(3,LOCKER_RECTS[act.lockerIdx].pan);
          setCaption('label kaki ' + lk.name + ' basah darah. jam wafat tercetak "05:00 wib (belum selesai)".', 'anomaly', 7.0);
        }
      } else {
        Audio.playThermometerClick(false);
        setCaption('loker ' + lk.code + ': ' + lk.name + ', ' + lk.temp.toFixed(1) + '°c, wafat ' + lk.tod + '. normal.', null, 5.5);
      }
    } else if (act.type === 'shroud') {
      lk.checkedShroud = true;
      state.shroudPeel = 1.0;
      if (lk.shroudAnomaly) {
        recordAnomaly(lk, lk.shroudAnomaly);
        state.corpseEyeOpen = true;
        state.corpseWakeTimer = 0.01;
        state.calm = Math.max(8, state.calm - 10);
        Audio.playWetInhale(0);
        if (proAudio) proAudio.playVocalHorror('guttural_groan', 0, -0.1, -0.25, 0.92);
        Audio.vibrate([45, 30, 85], elShell, 'md');
        flashScreen('red', 180);
        if (lk.shroudAnomaly === 'eyes_open') {
          setCaption('kelopak matanya terbuka pelan dan menatap lurus ke senter. segera tutup loker.', 'anomaly', 7.0);
        } else {
          setCaption('terdengar tarikan napas basah dari tenggorokannya. uap dingin keluar dari mulutnya.', 'anomaly', 7.0);
        }
      } else {
        Audio.playClothPeel();
        window.Malam?.reply?.(2,LOCKER_RECTS[act.lockerIdx].pan);
        setCaption('wajah ' + lk.name + ' pucat dan diam. tidak ada tanda napas.', null, 5.0);
      }
    }
    refreshUI();
  }

  function useKamper() {
    if (state.phase !== 'playing' || state.paused || state.scanAction || state.kamperCd > 0 || state.viewMode !== 'inspect') return;
    var lk = state.lockers[state.activeLocker];
    if (lk.isEmpty) return;

    var wasChecked = lk.checkedKamper;
    state.kamperCd = state.kamperMaxCd;
    lk.checkedKamper = true;

    if (lk.kamperAnomaly) {
      recordAnomaly(lk, lk.kamperAnomaly);
      state.recoilTimer = 1.65;
      state.corpseEyeOpen = true;
      state.corpseWakeTimer = Math.max(state.corpseWakeTimer, 0.5);
      Audio.playKamperSprinkle(false);
      Audio.playWetInhale(0);
      Audio.playPelogChime(true, 0);
      if (proAudio) proAudio.playVocalHorror('guttural_groan', 0, -0.12, -0.22, 0.95);
      Audio.vibrate([45, 25, 95], elShell, 'md');
      flashScreen('red', 200);
      setCaption('saat terkena air kamper dan melati, kain kafan mengejang keras disertai desis parau. segera tutup loker.', 'anomaly', 7.0);
    } else {
      if (!wasChecked) state.calm = Math.min(100, state.calm + 4);
      Audio.playKamperSprinkle(false);
      setCaption(
        wasChecked
          ? 'aroma kamper masih tersisa di kain kafan. jenazah tetap diam.'
          : 'aroma kamper dan melati menyebar tenang. tidak ada reaksi dari jenazah.',
        'calm',
        5.0
      );
    }
    refreshUI();
  }

  // ==================== KUNCI PAKSA (HOLD WITH setPointerCapture) ====================
  function canWedge(b){
    return !b.wedged&&(b.impact>0||b.reach>0||
      (b.stage==='bang'&&b.age-b.lastBangAt<(state.hardMode?.43:.58)));
  }
  function startBrace(ev) {
    if (state.phase !== 'playing' || state.paused || state.viewMode !== 'wall') return;
    if (ev && typeof ev.preventDefault === 'function') ev.preventDefault();
    Audio.unlock();
    if (ev && ev.pointerId !== undefined && btnBraceLock.setPointerCapture) {
      try { btnBraceLock.setPointerCapture(ev.pointerId); } catch (e) {}
      state.bracePointerId = ev.pointerId;
    }
    if (state.bracing) return;
    state.bracing = true;
    state.braceSoundTimer = 0;

    if(state.procession?.active&&!state.bang){
      stopBrace();
      setCaption('Tunggu kelima pintu terbuka. Yang terakhir akan mengetuk.', 'anomaly',2.2);
      return;
    }
    var bangHere = state.bang && state.bang.lockerIdx === state.activeLocker;
    if(state.procession?.active&&!bangHere){
      state.procession.wrong++;
      state.bang.age=Math.min(state.bang.maxAge-2,state.bang.age+(state.plus?1.2:.65));
      Audio.playSteelTap();stopBrace();
      setCaption('Kosong. Cari pintu yang masih tertutup.', 'anomaly',2.2);
      return;
    }
    if (bangHere) {
      Audio.playBraceStrain(LOCKER_RECTS[state.activeLocker].pan);
      var b=state.bang;
      if(canWedge(b)){
        // The spring briefly exposes its second notch on a strike or a
        // counter-pull. One catch per door prevents rapid release farming.
        b.wedged=true;
        state.braceProgress=Math.min(.99,state.braceProgress+.32);
        Audio.playSteelTap();
        setCaption('Grendelnya masuk takik kedua. Tahan sampai bunyi klik!', 'calm', 2.2);
      }else setCaption('tahan terus grendel loker 0' + (state.activeLocker + 1) + ' sampai terkunci penuh...', 'anomaly', 3.0);
    } else {
      // Listening closely to steel door!
      Audio.playSteelTap();
      var lk = state.lockers[state.activeLocker];
      if (lk.isPossessed && Math.random() < 0.72) {
        Audio.playWetInhale(LOCKER_RECTS[state.activeLocker].pan);
        setCaption('menempelkan telinga ke baja loker ' + lk.code + '... terdengar napas sangat pelan di balik pintu.', 'anomaly', 5.0);
      } else {
        setCaption('loker ' + lk.code + ' terasa dingin dan sunyi di balik pintu baja.', null, 3.8);
      }
    }
    refreshUI();
  }

  function stopBrace() {
    if (!state.bracing) return;
    if (state.bracePointerId !== null && btnBraceLock.releasePointerCapture) {
      try { btnBraceLock.releasePointerCapture(state.bracePointerId); } catch (e) {}
    }
    state.bracing = false;
    state.bracePointerId = null;
    refreshUI();
  }

  // ==================== CLIPBOARD DOSSIER & SEAL MODALS ====================
  function turnValve(index) {
    var circuit=state.coolant, lk=state.lockers[index];
    if (state.phase!=='playing' || state.paused || !state.dossierOpen || !state.foundDanuBadge ||
        circuit.step>=2 || !lk || lk.isEmpty || !lk.checkedTag) return;
    if (circuit.order[circuit.step]!==index) {
      circuit.step=0;
      circuit.mistakes++;
      state.calm=Math.max(0,state.calm-10);
      if (state.bang) state.bang.age = Math.min(state.bang.maxAge-.5,state.bang.age+1.5);
      else state.nextBangTimer=Math.min(state.nextBangTimer,2.5);
      closeDossier();
      setCaption('pipa bergetar. urutan salah. kedua katup menutup lagi.', 'anomaly', 4);
      Audio.playSteelTap();
      return;
    }
    circuit.step++;
    if (circuit.step===2) {
      circuit.reserve=true;
      state.calm=Math.min(100,state.calm+14);
      state.kamperCd=0;
      Audio.playLatchLock(0);
      elPanelLockers.scrollTop=0;
    } else Audio.playSteelTap();
    renderDossier();
  }

  function renderDossier() {
    var clueN = state.discoveredClues.length;
    hudText(elClipCount,clueN + ' / 3');
    hudText(elClipHint,clueN >= 2 ? 'siap disegel' : '2 bukti di 1 loker');

    var html = '';
    var circuit=state.coolant;
    if(state.transfer?.rang){
      html+='<section class="cold-chain"><strong>SIM • PANGGILAN MASUK</strong><p>“Pak Danu? Ini nomor istri saya.” Deringnya dari laci 0'+(state.transfer.to+1)+'. Cocokkan gelang '+state.transfer.rm+'.</p></section>';
    }
    if(state.transfer)html+='<section class="cold-chain"><strong>PINDAH LACI • '+state.transfer.rm+'</strong><p>Periksa ulang gelang 0'+(state.transfer.from+1)+' dan 0'+(state.transfer.to+1)+'. '+state.transfer.verified+'/2 cocok.</p></section>';
    if (state.foundDanuBadge) {
      html += '<section class="cold-chain"><strong>KARTU DANU • PENDINGIN CADANGAN</strong>';
      if (circuit.step===2) {
        html += '<p>katup terbuka. ' + (circuit.reserve ? 'tekanan akan menahan satu gedoran.' : 'tekanan cadangan habis.') +
          ' segel dengan 3 bukti untuk membawa pulang arsip danu.</p>';
      } else {
        html += '<p>cari dua nomor RM berakhiran <b>' + circuit.codes.join(' dan ') + '</b>. gunakan cek label pada tiap loker. buka katup sesuai urutan waktu wafat, '+(state.plus?'paling akhir':'paling awal')+' dulu. 00:00 sesudah 23:59.</p>' +
          '<b>' + (circuit.step ? 'katup pertama terbuka • lanjutkan' : '0/2 • salah urutan mengundang gedoran') + '</b>';
      }
      html+='</section>';
    }
    for (var i = 0; i < 6; i++) {
      var lk = state.lockers[i];
      var susp = lk.anomaliesFound.length > 0;
      html += '<div class="dos-card' + (susp ? ' suspect' : '') + '">';
      html += '<div class="dos-head">';
      html += '<span>LOKER ' + lk.code + ' — ' + (lk.isEmpty ? 'KOSONG' : (lk.checkedTag ? lk.name : '[belum dicek]')) + '</span>';
      html += '<button type="button" class="dos-jump" data-jump="' + i + '">pilih</button>';
      html += '</div>';

      if (!lk.isEmpty && lk.checkedTag) {
        html += '<div class="dos-meta">' + lk.rm + ' • usia ' + lk.age + ' • ' + lk.cause + ' • wafat ' + lk.tod + '</div>';
      }

      html += '<ul class="dos-lines">';
      if (lk.isEmpty) {
        html += '<li class="' + (lk.checkedTag ? (state.foundDanuBadge ? 'anom' : 'ok') : 'pend') + '">' +
          (lk.checkedTag ? (state.foundDanuBadge ? 'ditemukan kartu pengenal pak danu yang basah di sudut dalam.' : 'laci kosong sesuai arsip.') : 'belum diperiksa.') +
          '</li>';
      } else {
        html += '<li class="' + (!lk.checkedTag ? 'pend' : lk.tagAnomaly ? 'anom' : 'ok') + '">' +
          (!lk.checkedTag ? 'label & suhu: belum dicek' : (lk.tagAnomaly ? ANOMALY_DEFS[lk.tagAnomaly].clipText : 'suhu ' + lk.temp.toFixed(1) + '°c, label sesuai')) +
          '</li>';
        html += '<li class="' + (!lk.checkedShroud ? 'pend' : lk.shroudAnomaly ? 'anom' : 'ok') + '">' +
          (!lk.checkedShroud ? 'kain kafan: belum disingkap' : (lk.shroudAnomaly ? ANOMALY_DEFS[lk.shroudAnomaly].clipText : 'wajah tenang, tidak bernapas')) +
          '</li>';
        html += '<li class="' + (!lk.checkedKamper ? 'pend' : lk.kamperAnomaly ? 'anom' : 'ok') + '">' +
          (!lk.checkedKamper ? 'uji kamper: belum diuji' : (lk.kamperAnomaly ? ANOMALY_DEFS[lk.kamperAnomaly].clipText : 'tidak ada reaksi')) +
          '</li>';
      }
      html += '</ul>';
      if (state.foundDanuBadge && circuit.step<2 && lk.checkedTag && !lk.isEmpty &&
          !(circuit.step===1 && circuit.order[0]===i)) {
        html+='<button type="button" class="dos-jump valve" data-valve="'+i+'">BUKA KATUP '+lk.code+'</button>';
      }
      html+='</div>';
    }
    // The clock updates at 10 Hz. Preserve focus and active taps between changes.
    if (html!==state.dossierHTML) {
      state.dossierHTML=html;
      elDossierList.innerHTML = html;
      elDossierList.querySelectorAll('[data-valve]').forEach(function (btn) {
        btn.addEventListener('click',function(){turnValve(Number(btn.dataset.valve));});
      });

      var jumps = elDossierList.querySelectorAll('[data-jump]');
      for (var j = 0; j < jumps.length; j++) {
        jumps[j].addEventListener('click', function () {
          var target = parseInt(this.getAttribute('data-jump'), 10);
          closeDossier();
          selectLocker(target);
        });
      }

    }

    // Handover Log Notes
    var hHtml = '';
    for (var k = 0; k < HANDOVER_LOGS.length; k++) {
      var entry = HANDOVER_LOGS[k];
      if (state.shiftMinutes >= entry.time) {
        hHtml += '<li' + (entry.red ? ' class="red-ink"' : '') + '>' + entry.text + '</li>';
      }
    }
    if (state.foundDanuBadge) {
      hHtml += '<li class="red-ink">Kartu Pak Danu, loker 0' + (state.emptyIdx + 1) + '. “Saya salah kunci. Mereka tarik saya masuk. Cek kafan dan kamper sebelum 05.00. Tolong cabut kartu saya dari mesin absen. Anak saya masih jemput tiap pagi.”</li>';
    }
    if(state.handoverHTML!==hHtml){
      state.handoverHTML=hHtml;
      elHandoverList.innerHTML=hHtml;
    }

    hudHidden(elDosSmudge,!state.bang);
  }

  function lockerAlarm(){
    return !!(state.bang||state.procession?.active||state.procession?.pending&&state.viewMode==='wall');
  }

  function checkLockerAlarm(){
    if(!lockerAlarm())return false;
    if(state.sealOpen)closeSealModal();
    if(state.dossierOpen)closeDossier();
    setCaption(state.bang?(state.viewMode==='inspect'?'Tutup laci. ':'')+'Pilih loker 0'+(state.bang.lockerIdx+1)+' dan tahan KUNCI PAKSA.':
      'Tunggu. Cari satu laci yang tetap tertutup.', 'anomaly',3);
    return true;
  }

  function openDossier() {
    if (state.phase !== 'playing' || state.paused) return;
    if(state.sealOpen||checkLockerAlarm())return;
    if(state.viewMode==='inspect'&&state.corpseEyeOpen){
      setCaption('Tutup laci dulu. Matanya sudah terbuka.', 'anomaly',3);
      return;
    }
    state.dossierOpen = true;
    var moved=state.transfer;
    if(moved&&state.lockers[moved.to].changed&&window.Malam?.carry==='kartu SIM'&&window.Malam.useCarry()){
      moved.rang=true;
      Audio.playPelogChime(false,LOCKER_RECTS[moved.to].pan);
    }
    renderDossier();
    elModalDossier.hidden = false;
    Audio.playPaperFlip();
  }

  function closeDossier() {
    state.dossierOpen = false;
    elModalDossier.hidden = true;
    var moved=state.transfer;
    if(moved?.rang&&!moved.answered){
      moved.answered=true;
      var target=state.lockers[moved.to];
      Audio.playPelogChime(true,LOCKER_RECTS[moved.to].pan);
      setCaption('Laci '+target.code+' berdering lagi. Cek gelang '+moved.rm+' sebelum menyegel.', 'anomaly',4);
    }
  }

  function openSealModal() {
    if (state.phase !== 'playing' || state.paused) return;
    if(checkLockerAlarm()||state.dossierOpen||state.viewMode!=='wall')return;
    if(state.transfer&&state.lockers.some(function(l){return l.changed&&(state.plus||l.anomaliesFound.length>=2);})){
      var remaining=state.lockers.filter(function(l){return l.changed;}).map(function(l){return l.code;});
      setCaption('Nomor gelang berubah. Cek label '+(state.plus?'keduanya di ':'di ')+remaining.join(' dan ')+'. Cari '+state.transfer.rm+'.','anomaly',6);
      return;
    }
    if (state.discoveredClues.length < 2) {
      setCaption('belum cukup bukti. kumpulkan minimal dua bukti anomali sebelum menyegel loker.', null, 5.0);
      Audio.playSteelTap();
      return;
    }
    state.sealOpen = true;
    rune.value='-1';
    rune.options[0].textContent=state.nightmare?'Wajib pilih ikatan':'Segel biasa';
    evidenceSlip.hidden=!state.lab.proved;
    if(state.lab.proved)evidenceSlip.textContent='Hasil lab · '+state.lab.rm+' · ikat dengan '+remedies[state.traceType]+'. Cocokkan nomor gelang.';
    btnConfirmSeal.textContent = 'PILIH LOKER';
    state.selectedSealIdx = -1;
    renderSealOptions();
    elModalSeal.hidden = false;
    Audio.playPelogChime(false, 0);
  }

  function renderSealOptions() {
    var html = '';
    for (var i = 0; i < 6; i++) {
      var lk = state.lockers[i];
      if (lk.isEmpty) continue;
      var cnt = lk.changed?0:lk.anomaliesFound.length;
      var sel = i === state.selectedSealIdx;
      html += '<button type="button" class="seal-opt' + (sel ? ' selected' : '') + '" data-seal="' + i + '">';
      html += '<div class="seal-opt-info">';
      html += '<strong>LOKER ' + lk.code + ' — ' + (lk.checkedTag&&!lk.changed ? lk.name+(state.lab.proved?' · '+lk.rm:'') : 'belum dicek') + '</strong>';
      html += '<span>' + (cnt > 0 ? lk.anomaliesFound.map(function (id) { return id === 'kamper_recoil' ? 'kamper' : (id === 'wet_breath' || id === 'eyes_open' ? 'kafan' : 'label & suhu'); }).join(' + ') : 'belum ada anomali') + '</span>';
      html += '</div>';
      html += '<span class="seal-opt-badge' + (cnt > 0 ? ' hot' : '') + '">' + cnt + ' BUKTI</span>';
      html += '</button>';
    }
    elSealOptions.innerHTML = html;
    btnConfirmSeal.disabled = state.selectedSealIdx < 0;
    if (!btnConfirmSeal.disabled) {
      var selected = state.lockers[state.selectedSealIdx];
      btnConfirmSeal.textContent = (selected.anomaliesFound.length < 2 ? 'BUKTI KURANG • ' : '') + 'SEGEL LOKER ' + selected.code;
    }

    var opts = elSealOptions.querySelectorAll('[data-seal]');
    for (var k = 0; k < opts.length; k++) {
      opts[k].addEventListener('click', function () {
        state.selectedSealIdx = parseInt(this.getAttribute('data-seal'), 10);
        Audio.playSteelTap();
        renderSealOptions();
      });
    }
  }

  function closeSealModal() {
    state.sealOpen = false;
    elModalSeal.hidden = true;
  }

  function confirmSeal() {
    if (!state.sealOpen || state.paused || state.selectedSealIdx < 0 || state.phase !== 'playing') return;
    if(checkLockerAlarm())return;
    var chosen = state.selectedSealIdx;
    var binding=Number(rune.value);
    if((binding!==-1&&!state.lockers[chosen].marked)||(binding===-1&&state.nightmare)) {
      closeSealModal();
      setCaption('Periksa leher, nadi, atau tumit setelah membaca label. Cari bekas di kulit lalu pilih benda yang cocok saat menyegel.','anomaly',7);
      return;
    }
    closeSealModal();
    closeDossier();
    clearEdges();
    elThreatStrip.hidden = true;

    if(chosen===state.possessedIdx && binding!==-1){
      if(binding===state.traceType)startVictoryClimax(state.lab.proved&&state.lab.rm===state.lockers[chosen].rm?'saksi_kaca':'nama_pulang');
      else triggerDreadJump('SALAH IKAT','Di bawah kulitmu muncul bekas '+remedies[state.traceType]+'. Suara Pak Danu sekarang keluar dari mulutmu.',state.lockers[chosen].archetype,'binding');
    } else if (chosen === state.possessedIdx) {
      var endingId = (state.coolant.step===2 && state.discoveredClues.length >= 3) ? 'arsip_04' : 'tersegel';
      startVictoryClimax(endingId);
    } else {
      var trueLk = state.lockers[state.possessedIdx];
      var chosenLk = state.lockers[chosen];
      triggerDreadJump(
        'SALAH SEGEL LOKER',
        'kamu menyegel loker ' + chosenLk.code + ' yang tenang. di belakangmu, pintu loker ' + trueLk.code + ' terbuka sendiri.',
        trueLk.archetype,
        'wrong_seal'
      );
    }
  }

  // ==================== DREAD-BEAT (0.35s) + 3-FRAME LUNGING JUMPSCARE ====================
  function triggerDreadJump(title, reason, archetype, failKind) {
    if (state.phase === 'climax_dread' || state.phase === 'climax_scare' || state.phase === 'gameover') return;
    closeDossier();
    closeSealModal();
    stopBrace();
    elHudTop.hidden = true;
    elMorgueDeck.hidden = true;
    elInspectStrip.hidden = true;
    elThreatStrip.hidden = true;
    elScanWrap.hidden = true;
    elRoomCaption.hidden = true;
    btnGyroCenter.hidden = true;
    elOverlayMeta.hidden = true;
    elModalPause.hidden = true;
    clearEdges();

    // Camera-snap flashlight straight onto the threat focal point during dread-beat!
    if (state.viewMode === 'inspect') {
      state.beamX = state.targetBeamX = VW * 0.5;
      state.beamY = state.targetBeamY = 136;
    } else {
      var snapIdx = state.bang ? state.bang.lockerIdx : state.possessedIdx;
      var sr = LOCKER_RECTS[snapIdx] || LOCKER_RECTS[0];
      state.beamX = state.targetBeamX = sr.x + sr.w * 0.5;
      state.beamY = state.targetBeamY = sr.y + sr.h * 0.5;
    }

    trace.hidden=true;
    state.phase = 'climax_dread';
    state.climaxTimer = 0;
    state.climaxDuration = 0.36; // Exact 0.35s vacuum dread-beat!
    state.scareArchetype = archetype || 'corpse';
    state.failTitle = title;
    state.failReason = reason;
    state.failKind = failKind || 'generic';

    Audio.triggerDreadBeat(0.36);
    document.title = 'ia bangun.';
  }

  function startVictoryClimax(endingId) {
    trace.hidden=true;
    closeDossier();
    closeSealModal();
    stopBrace();
    elInspectStrip.hidden = true;
    elThreatStrip.hidden = true;
    elScanWrap.hidden = true;
    btnGyroCenter.hidden = true;
    elOverlayMeta.hidden = true;
    elModalPause.hidden = true;
    clearEdges();

    elMorgueDeck.hidden = true;
    state.phase = 'climax_win';
    state.climaxTimer = 0;
    state.climaxDuration = 2.6;
    state.winEndingId = endingId;
    state.viewMode = 'wall';
    state.activeLocker = state.possessedIdx;
    aimBeamAtLocker(state.possessedIdx);

    Audio.playLatchLock(0);
    Audio.playDawnChord();
    Audio.vibrate([45, 35, 95], elShell, 'sm');
    flashScreen('gold', 340);
    setCaption(
      endingId === 'subuh_sunyi'
        ? 'adzan subuh terdengar samar dari luar rumah sakit. ruang dingin perlahan tenang.'
        : 'grendel loker 0' + (state.possessedIdx + 1) + ' terkunci rapat. suara dari dalam berhenti selamanya.',
      'calm',
      4.0
    );
    document.title = '05:00 — Subuh';
  }

  function showGameOverScreen() {
    window.Malam?.end();
    state.phase = 'gameover';
    saveData.deaths++;
    if (state.failKind === 'wrong_seal') window.WarungIndieSDK?.achieve?.('kj-mistake');
    persistSave(saveData);
    Audio.setDreadLevel(0.15);

    var trueLk = state.lockers[state.possessedIdx];
    var tipMap = {
      open_bang: 'catatan jaga: jangan pernah membuka loker yang sedang digedor. pilih nomor lokernya lalu tahan kunci paksa.',
      bang_breach: 'catatan jaga: begitu terdengar garukan kuku atau gedoran, segera pindah ke loker tersebut dan tahan kunci paksa sampai penuh.',
      stare: 'catatan jaga: saat mata jenazah bergerak atau kain kafan mengejang, langsung tekan tutup loker sebelum ia bangun.',
      wrong_seal: 'catatan jaga: cocokkan minimal 2 bukti anomali (suhu/label, kafan, kamper) di loker yang sama sebelum menyegel.',
      calm: 'catatan jaga: hentikan gedoran loker secepatnya dan gunakan uji kamper pada jenazah normal untuk menjaga napas tetap tenang.'
    };

    elOverKicker.textContent = formatShiftClock(state.shiftMinutes) + ' WIB — RSUD MELATI';
    elOverTitle.textContent = state.failTitle;
    elOverReason.textContent = state.failReason;
    elOverReason.textContent += state.foundDanuBadge
      ? ' Mesin absen berbunyi dua kali. Kau dan Pak Danu tercatat lembur.'
      : ' Anak Pak Danu datang menjemput. Kali ini ia membawa dua helm cadangan.';
    elOverTruth.innerHTML =
      '<div><strong>JENAZAH BERISI:</strong> LOKER ' + trueLk.code + ' — ' + trueLk.name + ' (' + trueLk.rm + ')</div>' +
      '<div><strong>BUKTI TERKUMPUL:</strong> ' + state.discoveredClues.length + ' / 3 anomali</div>' +
      '<div><strong>LOKER DIGEDOR DITAHAN:</strong> ' + state.bracesDone + 'x</div>';
    elOverTip.textContent = tipMap[state.failKind] || tipMap.bang_breach;
    elOverStats.textContent = 'shift tuntas: ' + saveData.wins + ' • gagal: ' + saveData.deaths;

    elScreenOver.hidden = false;
    updateStartMemory();
  }

  function showVictoryScreen() {
    window.Malam?.end();
    state.phase = 'victory';
    saveData.wins++;
    if (state.winEndingId !== 'subuh_sunyi') {
      saveData.casesSolved++;
      window.WarungIndieSDK?.achieve?.('kj-clear');
    }
    if (state.hardMode) saveData.hardWins++;
    if (saveData.endings.indexOf(state.winEndingId) === -1) {
      saveData.endings.push(state.winEndingId);
    }
    persistSave(saveData);
    Audio.setDreadLevel(0.05);

    var trueLk = state.lockers[state.possessedIdx];
    var titleMap = {
      saksi_kaca:'SAKSI DI BALIK KACA',
      nama_pulang:'NAMA YANG PULANG',
      tersegel: 'LOKER TERSEGEL',
      arsip_04: 'ARSIP PAK DANU',
      subuh_sunyi: 'SUBUH YANG SUNYI'
    };
    var descMap = {
      saksi_kaca:'Laporan asli '+trueLk.rm+' mencatat bekas '+remedies[state.traceType]+' sebelum jenazah tiba. Petugas pagi mencocokkan sidik jarinya. Pak Danu menandatangani laporan itu seminggu setelah dimakamkan.',
      nama_pulang:'Bekas '+remedies[state.traceType]+' memudar. Pagi itu keluarga '+trueLk.name+' datang membawa pakaian ganti. Untuk pertama kalinya sejak kau bekerja di sini, nomor di gelang jenazah cocok dengan surat kematian. Di baliknya ada namamu, dicoret dua kali.',
      tersegel: 'loker ' + trueLk.code + ' berhasil disegel sebelum pukul 05:00. saat petugas shift pagi masuk, termometer kembali stabil di -4.2°c.',
      arsip_04: 'Di pipa ada surat Pak Danu. Ia menyebut petugas yang mengganti label loker ' + trueLk.code + '. Kau serahkan surat itu dan mencabut kartu absennya. Di parkiran, anaknya memeluk helm kosong. “Akhirnya Bapak boleh pulang.”',
      subuh_sunyi: 'kamu bertahan menahan pintu baja hingga adzan subuh berkumandang. saat petugas pagi membuka loker ' + trueLk.code + ', laci di dalamnya kosong dan basah.'
    };

    var kickerMap = {
      saksi_kaca:'LAB 04 • BUKTI DISERAHKAN',
      nama_pulang:'BERITA ACARA • IDENTITAS DIPULIHKAN',
      tersegel: formatShiftClock(state.shiftMinutes) + ' WIB — LOKER TERKUNCI',
      arsip_04: formatShiftClock(state.shiftMinutes) + ' WIB — ARSIP RSUD MELATI',
      subuh_sunyi: '05:00 WIB — ADZAN SUBUH'
    };
    elWinKicker.textContent = kickerMap[state.winEndingId] || (formatShiftClock(state.shiftMinutes) + ' WIB — RSUD MELATI');
    elWinTitle.textContent = titleMap[state.winEndingId] || 'SHIFT SELESAI';
    elWinDesc.textContent = descMap[state.winEndingId] || descMap.tersegel;
    elWinDesc.textContent+=chapter.result;
    if(state.procession.done&&!state.procession.wrong)elWinDesc.textContent+=' Di balik grendel yang kau tahan ada lima bekas kuku. Semuanya menghadap keluar.';
    if(state.transfer&&state.winEndingId!=='subuh_sunyi')elWinDesc.textContent+=' Petugas pagi menghitung gelang '+state.transfer.rm+' dua kali. Di laci lama masih ada bekas tubuh yang hangat.';
    else if(trueLk.checkedKamper&&state.winEndingId!=='subuh_sunyi')elWinDesc.textContent+=' Kapur di rel laci retak tepat di tempat tubuh itu mencoba berpindah.';

    elWinReport.innerHTML =
      '<div><strong>KASUS:</strong> LOKER ' + trueLk.code + ' — ' + trueLk.name + '</div>' +
      '<div><strong>BUKTI ANOMALI:</strong> ' + state.discoveredClues.length + ' / 3 • <strong>KETENANGAN:</strong> ' + Math.round(state.calm) + '%</div>' +
      '<div><strong>MODE:</strong> ' + (window.Malam?.easy ? 'mudah' : state.hardMode ? 'malam jumat (hard)' : 'shift biasa') + ' • <strong>KUNCI PAKSA:</strong> ' + state.bracesDone + 'x</div>';

    var endDefs = [
      {id:'saksi_kaca',lbl:'SAKSI KACA'},
      {id:'nama_pulang',lbl:'NAMA PULANG'},
      { id: 'tersegel', lbl: 'TERSEGEL' },
      { id: 'arsip_04', lbl: 'ARSIP 04' },
      { id: 'subuh_sunyi', lbl: 'SUBUH SUNYI' }
    ];
    var eHtml = '';
    for (var i = 0; i < endDefs.length; i++) {
      var got = saveData.endings.indexOf(endDefs[i].id) !== -1;
      eHtml += '<span class="ending-chip' + (got ? ' got' : '') + '">' + (got ? '+ ' : '- ') + endDefs[i].lbl + '</span>';
    }
    elWinEndings.innerHTML = eHtml;
    elWinStats.textContent = 'shift selesai: ' + saveData.wins + ' • ending: ' + saveData.endings.length + '/5';

    elHudTop.hidden = true;
    elMorgueDeck.hidden = true;
    elRoomCaption.hidden = true;
    elScreenWin.hidden = false;
    updateStartMemory();
  }

  // ==================== UPDATE LOOP (dt <= 0.05) ====================
  function update(dt) {
    state.time += dt;

    // Gentle idle living mortuary animation on start screen
    if (state.phase === 'start') {
      state.beamX = VW * 0.5 + Math.sin(state.time * 0.45) * 34;
      state.beamY = VH * 0.44 + Math.cos(state.time * 0.35) * 22;
      state.neonFlickerTimer -= dt;
      if (state.neonFlickerTimer <= 0) {
        state.neonFlickerTimer = 2.6 + Math.random() * 4.2;
        state.neonLevel = 0.55 + Math.random() * 0.3;
      } else {
        state.neonLevel = lerp(state.neonLevel, 1.0, dt * 6);
      }
      updateDrip(dt, false);
      return;
    }

    if (state.phase === 'climax_dread') {
      state.climaxTimer += dt;
      state.neonLevel = 0.08;
      if (state.climaxTimer >= state.climaxDuration) {
        state.phase = 'climax_scare';
        state.climaxTimer = 0;
        state.climaxDuration = 0.92;
        Audio.playJumpscareStinger();
        Audio.vibrate([120, 40, 220, 40, 240], elShell, 'lg');
      }
      return;
    }

    if (state.phase === 'climax_scare') {
      state.climaxTimer += dt;
      if (state.climaxTimer >= state.climaxDuration) {
        showGameOverScreen();
      }
      return;
    }

    if (state.phase === 'climax_win') {
      state.climaxTimer += dt;
      state.neonLevel = lerp(state.neonLevel, 1.25, dt * 1.5);
      if (state.climaxTimer >= state.climaxDuration) {
        showVictoryScreen();
      }
      return;
    }

    if (state.phase !== 'playing' || state.paused) return;

    var procession=state.procession;
    if(!procession.voiced&&state.shiftMinutes>.65){procession.voiced=true;window.Malam?.voice?.();}
    if(procession.closing>0)procession.closing=Math.max(0,procession.closing-dt);
    if(procession.pending&&!state.bang&&state.viewMode==='wall'&&!state.dossierOpen&&!state.sealOpen){
      procession.pending=false;procession.active=true;
      procession.order=shuffle([0,1,2,3,4,5]);
      stopBrace();
      setCaption('Lima laci terbuka sendiri. Cari satu yang masih tertutup.', 'anomaly',3.2);
    }
    if(procession.active&&!state.bang){
      procession.age+=dt;
      var interval=state.plus?.36:.51;
      if(procession.opened<5&&procession.age>interval*procession.opened){
        var opening=procession.order[procession.opened++];
        Audio.playDrawerSlide(true,LOCKER_RECTS[opening].pan);
        state.neonLevel=.28;
        aimBeamAtLocker(opening);
      }
      if(procession.age>5*interval+.32){
        var lone=procession.order[5];
        state.bang={stage:'bang',lockerIdx:lone,age:0,maxAge:state.nightmare?7.3:state.hardMode?8.5:11.5,lastBangAt:0};
        aimBeamAtLocker(lone);
        Audio.playLockerBang(LOCKER_RECTS[lone].pan,1);
        setCaption('Satu pintu masih tertutup. Pilih nomornya lalu tahan KUNCI PAKSA.', 'anomaly',5);
        refreshUI();
      }
    }
    if(state.transfer)state.transfer.time=Math.max(0,state.transfer.time-dt);
    if(state.frost&&(state.frost.time-=dt)<=0)state.frost=null;
    // Shift clock progression (00:00 -> 05:00 = 300 minutes over ~3.8 min normal, ~3.0 min hard)
    var rate = state.hardMode ? 1.62 : 1.28;
    state.shiftMinutes += dt * rate;
    if (state.shiftMinutes >= 300) {
      state.shiftMinutes = 300;
      startVictoryClimax('subuh_sunyi');
      return;
    }

    // Gyroscope & smooth flashlight aim
    if (gyroSensor && gyroSensor.hasSignal()) {
      state.targetBeamX = clamp(VW * 0.5 + gyroSensor.getNormX() * 88, 24, VW - 24);
      state.targetBeamY = clamp(VH * 0.45 + gyroSensor.getNormY() * 76, 40, VH - 60);
    }
    state.beamX = lerp(state.beamX, state.targetBeamX, dt * 9);
    state.beamY = lerp(state.beamY, state.targetBeamY, dt * 9);

    // Optional Microphone Terror Sensor
    if (micSensor && micSensor.isEnabled()) {
      var ms = micSensor.sample(dt);
      elMicDot.hidden = false;
      elMicDot.classList.toggle('hot', ms.level > 0.42);
      if (ms.spiked && !state.bang) {
        state.nextBangTimer = Math.min(state.nextBangTimer, 1.2);
        setCaption('suara napasmu memantul di keramik... sesuatu di dalam loker merespons.', 'anomaly', 4.5);
      }
    }

    // Smooth animations
    state.drawerAnim = lerp(state.drawerAnim, state.viewMode === 'inspect' ? 1 : 0, dt * 8);
    if (state.kamperCd > 0) state.kamperCd = Math.max(0, state.kamperCd - dt);
    if (state.recoilTimer > 0) state.recoilTimer = Math.max(0, state.recoilTimer - dt);
    if (state.flashAmt > 0) state.flashAmt = Math.max(0, state.flashAmt - dt * 3.0);
    if (state.darkBlind > 0) state.darkBlind = Math.max(0, state.darkBlind - dt * 1.4);

    if (state.captionTimer > 0) {
      state.captionTimer -= dt;
      if (state.captionTimer <= 0) elRoomCaption.hidden = true;
    }

    // Scan progress
    if (state.scanAction) {
      state.scanAction.elapsed += dt;
      var p = clamp(state.scanAction.elapsed / state.scanAction.duration, 0, 1);
      elScanFill.style.width = Math.round(p * 100) + '%';
      if (p >= 1) finishScan(state.scanAction);
    }

    // Waking corpse stare danger when shroud is peeled back on possessed cadaver
    var curLk = state.lockers[state.activeLocker];
    if (state.viewMode === 'inspect' && state.corpseEyeOpen && curLk && curLk.isPossessed) {
      // A scan can complete after the dossier opens.
      if(state.dossierOpen)closeDossier();
      state.corpseWakeTimer += dt;
      state.calm = Math.max(0, state.calm - dt * 5.2);
      // Only the breathing anomaly exhales through the exposed lips. The
      // temperature probe can still reveal condensation under the linen.
      if (curLk.shroudAnomaly==='wet_breath' && Math.sin(state.time*2.1)>.05 && Math.random() < dt * 8) {
        state.breathPuffs.push({ x:117+(Math.random()-.5)*7,y:137,vy:-11-Math.random()*10,a:.78 });
      }
      var maxStare = state.hardMode ? 4.4 : 5.8;
      if (state.corpseWakeTimer >= maxStare) {
        triggerDreadJump(
          'TERLALU LAMA MENATAP',
          'kamu tidak segera menutup loker ' + curLk.code + ' saat sesuatu di dalamnya bangun.',
          curLk.archetype,
          'stare'
        );
        return;
      }
    } else if (state.viewMode === 'inspect' && curLk && curLk.checkedTag && curLk.tagAnomaly === 'temp_spike') {
      // Subtle eerie warm breath condensation rising off +2.6C cadaver
      if (Math.random() < dt * 2.1) {
        state.breathPuffs.push({ x: VW * 0.5 + (Math.random() - 0.5) * 16, y: 141, vy: -11 - Math.random() * 7, a: 0.48 });
      }
    }

    // Update breath puffs
    for (var bp = state.breathPuffs.length - 1; bp >= 0; bp--) {
      var pf = state.breathPuffs[bp];
      pf.y += pf.vy * dt;
      pf.a -= dt * 0.62;
      if (pf.a <= 0) state.breathPuffs.splice(bp, 1);
    }

    // Room thermostat drift (spikes when banging or possessed active!)
    var targetTemp = -4.2;
    if (state.bang) targetTemp = state.bang.stage === 'bang' ? 1.4 : -2.1;
    else if (state.viewMode === 'inspect' && curLk && curLk.checkedTag) targetTemp = curLk.temp;
    state.roomTemp = lerp(state.roomTemp, targetTemp, dt * 1.4);

    // Fluorescent flicker & brief blackout
    state.neonFlickerTimer -= dt;
    if (state.neonFlickerTimer <= 0) {
      state.neonFlickerTimer = (state.bang ? 0.5 : 2.2) + Math.random() * 3.4;
      state.neonLevel = 0.42 + Math.random() * 0.35;
      if (Math.random() < 0.45) Audio.playRelayFlicker(0.45);
    } else if (state.blackoutTimer <= 0) {
      state.neonLevel = lerp(state.neonLevel, 1.0, dt * 6);
    }

    state.nextBlackoutTimer -= dt;
    if (state.nextBlackoutTimer <= 0 && !state.bang) {
      state.blackoutTimer = 1.6 + Math.random() * 1.4;
      state.nextBlackoutTimer = (state.hardMode ? 14 : 21) + Math.random() * 9;
      state.darkBlind = 0.55;
      Audio.playRelayFlicker(0.95);
    }
    if (state.blackoutTimer > 0) {
      state.blackoutTimer -= dt;
      state.neonLevel = 0.08;
    }

    // Sink water drips & False Alarm condensation knocks
    updateDrip(dt, true);
    state.falseAlarmTimer -= dt;
    if (state.falseAlarmTimer <= 0 && !state.bang) {
      state.falseAlarmTimer = (state.hardMode ? 10 : 15) + Math.random() * 10;
      if (proAudio) proAudio.playFalseCue(Math.random() < 0.5 ? 'handle' : 'step_behind');
      Audio.playSinkDrip(Math.random() < 0.5 ? -0.6 : 0.7);
      if (Math.random() < 0.45) {
        setCaption('terdengar bunyi pipa pendingin berdetak di sudut ruang. bukan dari loker.', null, 4.2);
      }
    }

    // Locker Banging Director
    if (!state.bang && !state.procession.active) {
      state.nextBangTimer -= dt*(state.nightmare?1.35:1);
      if (state.nextBangTimer <= 0 && state.coolant.reserve) {
        state.coolant.reserve=false;
        state.nextBangTimer=state.hardMode ? 13 : 19;
        Audio.playLatchLock(0);
        setCaption('satu gedoran tertahan tekanan pipa. dari ruang mesin, pak danu berbisik terima kasih.', 'calm', 5);
      } else if (state.nextBangTimer <= 0) {
        // Pick a closed locker (prefer possessed locker 55%, else any other closed locker)
        var candidate = state.possessedIdx;
        if ((state.viewMode === 'inspect' && state.activeLocker === candidate) || Math.random() < 0.45) {
          var pool = [];
          for (var li = 0; li < 6; li++) {
            if (state.viewMode === 'inspect' && li === state.activeLocker) continue;
            pool.push(li);
          }
          candidate = pool[Math.floor(Math.random() * pool.length)];
        }
        state.bang = {
          lockerIdx: candidate,
          stage: 'scrape',
          age: 0,
          maxAge: state.hardMode ? 11.8 : window.Malam?.easy ? 21 : 15.2,
          lastBangAt: 0
        };
        // The clock keeps ticking while reading. Return the physical controls
        // on the first scrape, before any of the response window is spent.
        if(state.dossierOpen)closeDossier();
        if(state.sealOpen)closeSealModal();
        Audio.playNailScrape(LOCKER_RECTS[candidate].pan);
        if (proAudio) proAudio.playVocalHorror('whisper_close', LOCKER_RECTS[candidate].pan * 1.1, 0, -0.3, 0.78);
        setCaption('terdengar kuku menggaruk baja dari dalam loker 0' + (candidate + 1) + '...', 'anomaly', 5.0);
        refreshUI();
      }
    } else if(state.bang) {
      var b = state.bang;
      b.age += dt;
      var pan = LOCKER_RECTS[b.lockerIdx].pan;
      b.impact=Math.max(0,(b.impact||0)-dt*3.6);
      var held=state.bracing&&state.viewMode==='wall'&&state.activeLocker===b.lockerIdx;
      if(b.resisting&&!held&&!b.countered){
        b.countered=true;b.reach=.72;
        Audio.playNailScrape(pan);
        setCaption('Gagangnya ketarik balik. Tahan lagi sampai bunyi klik!', 'anomaly', 2.4);
      }
      if(b.reach>0){
        b.reach=Math.max(0,b.reach-dt);
        if(!b.reach&&!held){
          b.impact=1;
          b.age+=Math.min(.8,Math.max(0,b.maxAge-b.age-2));
          Audio.playLockerBang(pan,.85);
          b.lastBangAt=b.age;
        }
      }
      if (b.stage === 'scrape' && b.age >= 2.6) {
        b.stage = 'bang';
        b.impact=1;
        b.lastBangAt = b.age;
        Audio.playLockerBang(pan, 1.0);
        Audio.vibrate([45, 30, 75], elShell, 'md');
        setCaption('brak! loker 0' + (b.lockerIdx + 1) + ' digedor dari dalam. pilih loker itu lalu tahan kunci paksa!', 'anomaly', 6.0);
        refreshUI();
      } else if (b.stage === 'bang' && b.age - b.lastBangAt >= (state.hardMode ? 1.8 : 2.3)) {
        b.impact=1;
        b.lastBangAt = b.age;
        Audio.playLockerBang(pan, 0.95);
        Audio.vibrate(35, elShell, 'sm');
      }

      // Calm drains while banging persists
      state.calm = Math.max(0, state.calm - dt * (b.stage === 'bang' ? 3.8 : 1.4));

      // Bracing progress when player holds KUNCI PAKSA on the banging locker!
      if (held) {
        b.resisting=true;
        var fillRate = state.hardMode ? 0.66 : 0.78;
        state.braceProgress = clamp(state.braceProgress + dt * fillRate, 0, 1);
        // Catching the first scrape should not skip straight to the blow.
        b.age = Math.max(0, b.age - dt * 0.65);
        state.braceSoundTimer -= dt;
        if (state.braceSoundTimer <= 0) {
          state.braceSoundTimer = 0.34;
          Audio.playBraceStrain(pan);
          Audio.vibrate(20, elShell, 'sm');
        }
        elBraceBar.style.width = Math.round(state.braceProgress * 100) + '%';

        if (state.braceProgress >= 1) {
          var lockedCode = '0' + (b.lockerIdx + 1);
          state.bang = null;
          state.braceProgress = 0;
          state.bracesDone++;
          var latchMemory=chapter.track('brace');
          if(latchMemory>=2||chapter.haunted){
            state.nextBlackoutTimer=Math.min(state.nextBlackoutTimer,4);
            state.falseAlarmTimer=Math.min(state.falseAlarmTimer,2);
          }
          if(state.procession.active){
            state.procession.done=true;state.procession.active=false;
            state.procession.closing=.85;
            Audio.playDrawerSlide(false,pan);
          }
          stopBrace();
          state.calm = Math.min(100, state.calm + 8);
          state.nextBangTimer = (state.hardMode ? 11.5 : 16.5) + Math.random() * 6;
          Audio.playLatchLock(pan);
          flashScreen('cold', 150);
          setCaption(chapter.haunted?'Ponsel Sari berdering dari laci lain. Periksa nomor, bukan bunyi.':latchMemory>=2?'Grendel terkunci. Dia mulai meniru ketukanmu di laci lain. Ikuti nomor merah.':'Grendel loker ' + lockedCode + ' terkunci paksa. Gedoran dari dalam berhenti.', 'calm', 5.0);
          refreshUI();
        }
      } else if (state.braceProgress > 0) {
        state.braceProgress = Math.max(0, state.braceProgress - dt * 0.55);
      }

      // If banging isn't stopped in time -> locker bursts open!
      if (state.bang && b.age >= b.maxAge) {
        var bLk = state.lockers[b.lockerIdx];
        triggerDreadJump(
          'LOKER TERBUKA PAKSA',
          'grendel loker ' + bLk.code + ' jebol sebelum sempat kamu tahan.',
          bLk.archetype,
          'bang_breach'
        );
        return;
      }
    }

    // Calm collapse check
    if (state.calm <= 0) {
      triggerDreadJump(
        'KEWARASAN RUNTUH',
        'dingin dan suara dari dalam loker membuatmu kehilangan kendali.',
        state.lockers[state.possessedIdx].archetype,
        'calm'
      );
      return;
    }

    // Dread & Heartbeat
    var panic = clamp((100 - state.calm) / 100 + (state.bang ? 0.35 : 0) + (state.corpseEyeOpen ? 0.35 : 0), 0, 1);
    Audio.setDreadLevel(panic);
    if (panic > 0.36) {
      state.heartbeatTimer -= dt;
      if (state.heartbeatTimer <= 0) {
        state.heartbeatTimer = lerp(1.15, 0.48, panic);
        Audio.playHeartbeat(panic);
      }
    }

    // Periodic lightweight UI sync
    if (((state.time * 10) | 0) !== (((state.time - dt) * 10) | 0)) {
      refreshUI();
    }
  }

  function updateDrip(dt, playSfx) {
    state.sinkDripTimer -= dt;
    if (state.sinkDripTimer <= 0) {
      state.sinkDripTimer = 2.8 + Math.random() * 3.8;
      state.dripDropY = 258;
    }
    if (state.dripDropY > 0) {
      state.dripDropY += dt * 76;
      if (state.dripDropY >= 294) {
        state.dripDropY = -1;
        if (playSfx) Audio.playSinkDrip(0.72);
      }
    }
  }

  // ==================== PROCEDURAL MORTUARY RENDERER (240x360) ====================
  function render() {
    var t = state.time;
    var ut6 = Math.floor(t * 6) / 6; // 6 FPS uncanny stop-motion clock!

    // Jumpscare 3-frame lunge renderer
    if (state.phase === 'climax_scare') {
      window.KamarStage?.hide();
      var prog = clamp(state.climaxTimer / state.climaxDuration, 0, 1);
      Art.drawLungingScare(ctx, VW, VH, state.scareArchetype, prog, {
        locker: (state.bang?.lockerIdx ?? state.possessedIdx) + 1, roomTemp: state.roomTemp
      });
      return;
    }

    if(window.KamarStage?.present(canvas,{
      state:state,rects:LOCKER_RECTS,hatchWear:hatchWear,latchPose:latchPose,
      morgue:portraitCorpse,shroud:portraitPocong,drawInspect:drawInspectView
    }))return;

    // 1. Draw raw lit scene into offscreen srcCtx (240x360)
    srcCtx.fillStyle = '#091113';
    srcCtx.fillRect(0, 0, VW, VH);

    var emissiveBoxes = [];

    if (state.viewMode === 'inspect' && state.phase !== 'start') {
      drawInspectView(srcCtx, t, ut6, emissiveBoxes);
    } else {
      drawWallView(srcCtx, t, ut6, emissiveBoxes);
    }

    // Cold floating frost / dust motes
    Art.updateAndDrawDust(srcCtx, frostMotes, 0.016, t, VW, VH, 'rgba(182, 224, 228, 0.45)');

    // 2. Route through HorrorArtisanal Per-Pixel Night-Pass (Bayer 4x4 + Flashlight + RGB Chroma!)
    var panic = state.phase === 'playing'
      ? clamp((100 - state.calm) / 100 + (state.bang ? 0.34 : 0) + (state.corpseEyeOpen ? 0.32 : 0), 0, 1)
      : 0.15;

    var amb = state.phase === 'climax_dread'
      ? 0.07
      : state.phase === 'climax_win'
        ? 0.42 + (state.climaxTimer / state.climaxDuration) * 0.48
        : (0.20 + state.neonLevel * 0.24);

    var beamPow = state.phase === 'climax_dread' ? 0.42 : (state.blackoutTimer > 0 ? 1.15 : 0.96);

    Art.renderNightPass(srcCtx, ctx, outImg, {
      mode: 'flashlight',
      beamCx: state.beamX,
      beamCy: state.beamY,
      beamRadius: state.viewMode === 'inspect' ? 142 : 126,
      beamPower: beamPow,
      ambient: amb,
      flash: state.flashAmt,
      darkBlind: state.darkBlind,
      panic: panic,
      chromaShift: panic > 0.62 ? 2 : (panic > 0.36 ? 1 : 0),
      time: t,
      emissiveBoxes: emissiveBoxes
    });
  }

  // -------------------- VIEW A: MORTUARY FREEZER WALL (LOKER 01-06) --------------------
  // Each hatch has its own brushed finish, oxidation and rubber seal. Bake once.
  var hatchWear = LOCKER_RECTS.map(function(rect, index) {
    var surface = document.createElement('canvas');
    surface.width = rect.w; surface.height = rect.h;
    var g = surface.getContext('2d'), w = rect.w, h = rect.h;
    var seed = 1337+index;
    function patina() { seed = seed * 16807 % 2147483647; return seed / 2147483647; }
    var metal = g.createLinearGradient(0,0,w,h*.26);
    metal.addColorStop(0,'rgba(5,15,17,.62)');
    metal.addColorStop(.14,'rgba(222,237,231,.22)');
    metal.addColorStop(.34,'rgba(59,86,87,.24)');
    metal.addColorStop(.46,'rgba(7,22,23,.38)');
    metal.addColorStop(.76,'rgba(193,214,188,.18)');
    metal.addColorStop(1,'rgba(6,15,19,.63)');
    g.fillStyle=metal;g.fillRect(0,0,w,h);
    g.lineWidth=1;
    g.strokeStyle='#21292c';g.strokeRect(2.5,2.5,w-5,h-5);
    g.strokeStyle='#8a978d';g.strokeRect(3.5,3.5,w-7,h-7);
    g.fillStyle='#202627';g.fillRect(6,h-18,w-16,1);
    g.fillStyle='#86958f';g.fillRect(6,h-17,w-16,1);
    for(var j=0;j<3;j++){
      g.fillStyle='#262f2d';g.fillRect(0,11+j*21,6,8);
      g.fillStyle='#919b92';g.fillRect(1,11+j*21,3,7);
      g.fillStyle='#455053';g.fillRect(1,14+j*21,4,1);
    }
    for(var seam=0;seam<470;seam++) {
      var x = patina()*w, y = patina()*h;
      g.fillStyle=patina()<.55?'rgba(255,251,218,.10)':'rgba(25,21,15,.13)';
      g.fillRect(x,y,1+patina()*13,.55);
      if (x<7 || y>h-9 || x>w-13) {
        g.fillStyle=patina()<.65?'rgba(61,24,13,.51)':'rgba(127,71,32,.58)';
        g.fillRect(x,y,patina()*2+.5,patina()*3);
      }
    }
    var scarX = 22 + patina()*21;
    for(var scratch=0;scratch<(index%3===1 ? 1 : 4);scratch++){
      var sx = scarX+scratch*3;
      g.strokeStyle='rgba(40,16,11,.50)';g.lineWidth=1.15;
      g.beginPath();g.moveTo(sx,26+patina()*4);
      g.quadraticCurveTo(sx-1,38,sx+(index%2 ? 4 : -6),39+patina()*12);g.stroke();
    }
    // The door is a pressed, insulated shell. The rubber gasket and serial
    // recess belong to the moving leaf, not the fixed latch on the frame.
    const lip=g.createLinearGradient(0,0,w,0);
    lip.addColorStop(0,'#11171c');lip.addColorStop(.045,'#93a69e');
    lip.addColorStop(.08,'#13202799');lip.addColorStop(.9,'#29343822');
    lip.addColorStop(.955,'#233236');lip.addColorStop(1,'#0c0f0e');
    g.fillStyle=lip;g.fillRect(1,1,w-2,h-2);
    for(const y of [5,23,53]){
      g.fillStyle='#07141ac7';g.fillRect(5,y,w-10,1);
      g.fillStyle='#c1d3c266';g.fillRect(6,y+1,w-12,1);
    }
    g.fillStyle='#08191bac';g.fillRect(30,6,26,14);
    g.fillStyle='#d2dac288';g.fillRect(32,19,23,1);
    // Embossed ventilation fins, a stamped brass inventory plate and two
    // spring hinges. Damage is keyed to the door, never to its patient.
    for(let vane=0;vane<5;vane++){
      let x=6+vane*5;
      g.fillStyle='#9daaa1';g.fillRect(x,57,3,1);
      g.fillStyle='#132328';g.fillRect(x,58,3,4);
      g.fillStyle='#415154';g.fillRect(x+1,59,2,3);
    }
    g.fillStyle='#222729';g.fillRect(35,56,21,7);
    g.fillStyle='#92774b';g.fillRect(36,56,19,6);
    g.fillStyle='#2c241d';g.font='bold 5px monospace';g.fillText('M-'+(84+index),39,61);
    for(const y of [10,38]){
      g.fillStyle='#0a1215';g.fillRect(1,y,6,14);
      for(let j=0;j<3;j++){
        g.fillStyle='#64716f';g.fillRect(1,y+4*j,5,3);
        g.fillStyle='#bac3b0';g.fillRect(2,y+4*j,1,3);
      }
    }
    for(let screw=0;screw<4;screw++){
      const x=screw%2?57:5,y=screw<2?4:63;
      g.fillStyle='#07171b';g.fillRect(x-1,y-1,3,3);
      g.fillStyle='#a4a695';g.fillRect(x-1,y-1,2,2);
      g.fillStyle='#383333';g.fillRect(x,y-1,1,2);
    }
    // Bare metal on the replacement doors. Patches on the original three.
    if(index===1||index===3||index===4)return surface;
    g.save();g.translate(14+index%3*12,24+index%2);
    g.rotate(index*.5-.8);g.fillStyle='#b6b49982';g.fillRect(-7,-1,17,5);
    for(let i=0;i<22;i++){
      g.fillStyle=i%2?'#34180ea3':'#9d54387d';g.fillRect(patina()*16-7,patina()*4,.8,patina()*5);
    }
    g.restore();
    return surface;
  });

  const washFloor = (function(){
    const f=document.createElement('canvas');f.width=VW;f.height=VH-248;
    const g=f.getContext('2d');
    const light=g.createLinearGradient(0,0,0,f.height);
    light.addColorStop(0,'#091111');light.addColorStop(.18,'#344747');light.addColorStop(1,'#0c171b');
    g.fillStyle=light;g.fillRect(0,0,VW,f.height);
    for(let i=-5;i<=5;i++){
      g.strokeStyle='#071213';g.beginPath();g.moveTo(120+i*24,0);
      g.lineTo(120+i*66,f.height);g.stroke();
    }
    for(let y of [5,14,30,57]){
      g.fillStyle='#0e1717';g.fillRect(0,y,VW,1);
      g.fillStyle='#687b7966';g.fillRect(0,y+1,VW,1);
    }
    for(let i=0;i<380;i++){
      const y=(i*17)%43,x=98+Math.sin(i*19.4)*70+Math.sin(y*.74)*18;
      g.fillStyle=i%4?'#80afa630':'#c2dddd62';g.fillRect(x,y,1+i%9,.8);
    }
    // A cast iron trap with a waterline, set into the grout beneath the trolley.
    g.save();g.translate(68,21);g.scale(1,.48);
    for(const [r,col] of [[14,'#071011'],[12,'#8b8877'],[10,'#0b1212']]){
      g.fillStyle=col;g.beginPath();g.arc(0,0,r,0,Math.PI*2);g.fill();
    }
    g.fillStyle='#647477';
    for(let x=-7;x<9;x+=3)g.fillRect(x,-9,1.5,18);
    g.restore();
    return f;
  })();

  const coldGlass=(function(){
    const f=document.createElement('canvas');f.width=76;f.height=22;
    const g=f.getContext('2d');
    for(let i=0;i<260;i++){
      const x=i*47%76,y=(i*11+i*i*3)%23;
      g.fillStyle=i%2?'#6b847f59':'#11151463';g.fillRect(x,y,.8,i%8===1?8:1);
    }
    for(let i=0;i<3;i++){
      g.fillStyle='#112024';g.fillRect(i*25+1,13,24,2);
      g.fillStyle='#53635d';g.fillRect(i*25+2,13,22,1);
      g.fillStyle='#090f11';g.fillRect(i*25+18,14,3,4);
    }
    return f;
  })();
  // The two renderers share the same pressure, latch and breach windows.
  function latchPose(i,t,ut6) {
    var r=LOCKER_RECTS[i];
    var isSel = i === state.activeLocker && state.phase === 'playing';
    var isBang = state.bang && state.bang.lockerIdx === i;
    var breach=state.phase==='climax_dread'&&i===(state.bang?state.bang.lockerIdx:state.possessedIdx);
    var forcing=breach?Math.pow(state.climaxTimer/state.climaxDuration,2):0;

    var jx = 0, jy = 0;
    var impact=isBang?state.bang.impact||0:0;
    var pull=isBang?(state.bang.reach||0)/.72:0;
    var brace=isBang?state.braceProgress:0;
    var nextHit=isBang?(state.bang.reach>0?state.bang.reach:
      state.bang.stage==='scrape'?2.6-state.bang.age:
      (state.hardMode?1.8:2.3)+state.bang.lastBangAt-state.bang.age):10;
    var preLoad=clamp(1-nextHit/.55,0,1)*(1-brace);
    if (isBang && state.bang.stage === 'bang') {
      jx = Math.sin(t * 67 + i) * (.5+impact*3)*(1-brace);
      jy = Math.cos(t * 53 + i) * (.4+impact*2)*(1-brace);
    } else if (isBang && state.bang.stage === 'scrape') {
      jx = Math.sin(ut6 * 31) * 0.8;
    }

    if(preLoad>0&&!window.NightOptions?.still)jx+=Math.sin(t*45)*1.75*preLoad;
    var gap=isBang?(state.bang.stage==='bang'?7:2):0;
    var ajar=breach?Math.round(forcing*r.w*.84):Math.round((gap+impact*5+pull*5)*(1-.92*brace));
    return {isSel,isBang,breach,forcing,impact,pull,brace,preLoad,jx,jy,ajar,
      ready:isBang&&canWedge(state.bang)};
  }

  function drawWallView(c, t, ut6, emissiveBoxes) {
    // Tiled mortuary back wall + damp ceiling plaster
    c.drawImage(texTile, 0, 0);
    c.drawImage(texPlaster, 0, 0, VW, 52, 0, 0, VW, 52);

    // Subtle perspective ceiling border & fluorescent tube fixture
    c.fillStyle = '#182426';
    c.fillRect(0, 48, VW, 4);

    // Flickering cold blue-green fluorescent ceiling strip
    var tubeOn = state.neonLevel > 0.25 && state.phase !== 'climax_dread';
    c.fillStyle = '#253336';
    c.fillRect(62, 18, 116, 9);
    if (tubeOn) {
      c.fillStyle = state.phase === 'climax_win' ? '#e8e2c8' : '#b8ece6';
      c.fillRect(66, 21, 108, 4);
      emissiveBoxes.push({ x: 64, y: 19, w: 112, h: 8, boost: 0.72 * state.neonLevel });
    } else {
      c.fillStyle = '#2a383a';
      c.fillRect(66, 21, 108, 4);
    }

    // High frosted transom window (faint cold night sky glow; warms at subuh victory!)
    c.fillStyle = state.phase === 'climax_win' ? '#58787e' : '#18282c';
    c.fillRect(16, 56, 76, 22);
    c.fillStyle = state.phase === 'climax_win' ? 'rgba(220, 214, 180, 0.28)' : 'rgba(116, 178, 188, 0.14)';
    c.fillRect(18, 58, 72, 9);
    c.strokeStyle = '#384c50';
    c.lineWidth = 1;
    c.strokeRect(16.5, 56.5, 75, 21);
    // Frosted window mullions
    c.fillStyle = '#1e2c2f';
    c.fillRect(41, 56, 2, 22);
    c.fillRect(66, 56, 2, 22);
    c.drawImage(coldGlass,16,56);

    // Wall-mounted Digital Freezer Thermostat Box (top right above lockers)
    c.fillStyle = '#141c1e';
    c.fillRect(156, 55, 64, 24);
    c.strokeStyle = '#3c4c4f';
    c.strokeRect(156.5, 55.5, 63, 23);
    // Digital LED readout
    var tempHot = state.roomTemp > -1.0;
    c.fillStyle = '#05090a';
    c.fillRect(160, 59, 56, 16);
    c.font = 'bold 10px "Courier New", monospace';
    c.fillStyle = tempHot ? '#ff4652' : '#7ae4ec';
    c.fillText(state.roomTemp.toFixed(1) + 'C', 166, 70);
    emissiveBoxes.push({ x: 159, y: 58, w: 58, h: 18, boost: 0.65 });

    // Exposed return pipes, wet brass valves and a stained warning placard.
    c.save();
    for (var pipe=0;pipe<2;pipe++) {
      var pipeX=pipe ? 230 : 6;
      c.fillStyle='#101718';c.fillRect(pipeX-1,51,9,211);
      c.fillStyle='#65574a';c.fillRect(pipeX,51,5,207);
      c.fillStyle='#a09579';c.fillRect(pipeX+1,51,1,205);
      for(var ring=0;ring<5;ring++){
        c.fillStyle='#34312b';c.fillRect(pipeX-2,67+ring*41,9,6);
        c.fillStyle='#897964';c.fillRect(pipeX-2,68+ring*41,9,1);
      }
      c.strokeStyle='#752e23';c.lineWidth=2;
      c.beginPath();c.arc(pipeX+2,188,6,0,Math.PI*2);c.stroke();
    }
    c.translate(121,67);c.rotate(-.048);
    c.fillStyle='#201c18';c.fillRect(-23,-10,49,23);
    c.fillStyle='#b0a389';c.fillRect(-24,-11,48,21);
    c.fillStyle='#70241a';c.fillRect(-22,-9,44,7);
    c.textAlign='center';c.font='bold 6px monospace';
    c.fillStyle='#e7d4b2';c.fillText('PERINGATAN',0,-4);
    c.fillStyle='#362c26';c.fillText('TUTUP RAPAT',0,6);
    c.restore();
    if (tubeOn) {
      var haze=c.createRadialGradient(120,23,2,120,23,73);
      haze.addColorStop(0,'rgba(164,228,219,.22)');haze.addColorStop(1,'rgba(32,62,62,0)');
      c.fillStyle=haze;c.fillRect(47,10,146,81);
    }

    // Stainless-steel cold storage bank recess frame
    c.fillStyle = '#0c1315';
    c.fillRect(14, 86, 212, 158);
    c.strokeStyle = '#334447';
    c.strokeRect(14.5, 86.5, 211, 157);

    // Draw 6 Brushed Stainless-Steel Cold-Storage Lockers (01..06)
    for (var i = 0; i < 6; i++) {
      var r = LOCKER_RECTS[i];
      var lk = state.lockers[i];
      var {isSel,isBang,breach,forcing,impact,pull,brace,preLoad,jx,jy,ajar}=latchPose(i,t,ut6);
      var rx = (r.x + jx) | 0;
      var ry = (r.y + jy) | 0;

      // A pulled tray exposes the body in perspective. The sixth door stays shut.
      if(state.procession&&(state.procession.active||state.procession.closing>0)){
        var rank=state.procession.order.indexOf(i);
        if(rank>=0&&rank<state.procession.opened){
          var open=state.procession.active?clamp((state.procession.age-rank*(state.plus?.36:.51))/.38,0,1):
            clamp(state.procession.closing*2.7-rank*.28,0,1);
          var fall=open*r.h*.77;
          c.save();c.beginPath();c.rect(rx,ry,r.w,r.h);c.clip();
          c.fillStyle='#030608';c.fillRect(rx,ry,r.w,r.h);
          if(!lk.isEmpty){
            var reach=open*9, twitch=Math.sin(t*3+rank);
            c.save();c.translate(rx+r.w*.5,ry+24+reach+twitch);
            c.rotate((rank%2?1:-1)*(.13+rank*.079+.095*twitch));
            c.globalAlpha=rank===state.procession.opened-1?1:.73+.11*twitch;
            c.fillStyle='#68706b';c.beginPath();c.ellipse(0,17,23,21,0,0,6.29);c.fill();
            var face=lk.archetype==='pocong'?portraitPocong:portraitCorpse;
            c.drawImage(face[(open>.9&&rank%2)?1:0],-21,-24,42,47);
            c.restore();
          }
          c.fillStyle='rgba(172,210,206,.32)';
          for(var frost=0;frost<12;frost++){
            var drip=(frost*13+rank*7)%(r.w-2);
            c.fillRect(rx+drip,ry,.9,2+drip%8);
            c.fillRect(rx+drip,ry+(t*6+drip*5)%r.h,1,1.8);
          }
          c.translate(0,fall);
          c.drawImage(texSteel,0,0,62,68,rx,ry,r.w,r.h);
          c.fillStyle='#aabcb4';c.fillRect(rx,ry,r.w,2);
          c.fillStyle='#101719';c.fillRect(rx+8,ry+4,r.w-16,6);
          c.restore();
          c.strokeStyle='#829087';c.lineWidth=1;c.strokeRect(rx+.5,ry+.5,r.w-1,r.h-1);
          if(open>.85&&!lk.isEmpty){
            c.save();c.translate(rx+14+rank*7,ry+fall);c.lineCap='round';
            for(var digit=0;digit<4;digit++){
              c.strokeStyle='#a99883';c.lineWidth=2.1;c.beginPath();c.moveTo(digit*2.7,-3);
              c.lineTo(digit*3,3);c.lineTo(digit*3-1,6+Math.sin(t*4+digit+rank)*1.8);c.stroke();
            }
            c.restore();
          }
          continue;
        }
      }
      // Dark interior gap behind banging locker door!
      if (isBang||breach) {
        c.fillStyle = '#020304';
        c.fillRect(r.x, r.y, r.w, r.h);
        // Uncanny shadow eyes peering through slight crack!
        if(breach){
          var face=state.scareArchetype==='pocong'?portraitPocong:portraitCorpse;
          c.drawImage(face[forcing>.4?1:0],r.x,r.y,r.w,r.h);
        }else if (state.bang.stage === 'bang') {
          c.drawImage(portraitShadow[Math.floor(ut6 * 2) & 1], 14, 16, 48, 52, r.x + 8, r.y + 8, r.w - 16, r.h - 16);
        }
      }

      // Steel panel surface (slightly ajar when banging)
      c.drawImage(texSteel, (i % 3) * 20, (i > 2 ? 32 : 0), 62, 68, rx - ajar, ry, r.w, r.h);

      c.drawImage(hatchWear[i], rx-ajar, ry);
      if (isBang) {
        // Pressure from inside leaves a brief, breath-sized fog patch.
        var fog=c.createRadialGradient(rx+32,ry+34,1,rx+32,ry+34,20+Math.sin(t*5)*4);
        fog.addColorStop(0,'rgba(191,221,213,.43)');fog.addColorStop(1,'rgba(142,197,198,0)');
        c.fillStyle=fog;c.fillRect(rx+8,ry+10,48,48);
      }
      // Droplets gather around the rubber seal and creep down the steel.
      for(var bead=0;bead<5;bead++) {
        var bx=rx-ajar+10+(bead*13+i*7)%38;
        var by=ry+5+((t*(1.4+bead*.6)+i*17+bead*29)%52);
        c.fillStyle='rgba(12,32,36,.29)';c.fillRect(bx,by,1,6);
        c.fillStyle='rgba(188,215,221,.65)';c.fillRect(bx,by+6,1,1);
      }

      // Bevel highlights & frosty condensation streaks
      var isSealedWin = state.phase === 'climax_win' && i === state.possessedIdx;
      c.strokeStyle = isBang ? '#a62630' : (isSealedWin ? '#e6cc8a' : (isSel ? '#7ad4dc' : '#4a5c5f'));
      c.lineWidth = (isSel || isBang || isSealedWin) ? 1.5 : 1;
      c.strokeRect(rx - ajar + 0.5, ry + 0.5, r.w - 1, r.h - 1);
      if (isSealedWin) {
        emissiveBoxes.push({ x: rx, y: ry, w: r.w, h: r.h, boost: 0.45 });
      }

      // Frosty condensation top rim
      c.fillStyle = 'rgba(186, 224, 230, 0.14)';
      c.fillRect(rx - ajar + 2, ry + 2, r.w - 4, 8);

      // Locker Number Stencil & Nameplate Slot
      c.fillStyle = '#10181a';
      c.fillRect(rx - ajar + 6, ry + 7, 22, 12);
      c.font = 'bold 9px "Courier New", monospace';
      c.fillStyle = isBang ? '#ff646e' : (isSel ? '#9ae8f0' : '#b2c4c1');
      c.fillText('0' + (i + 1), rx - ajar + 11, ry + 16);

      // Clinical paper card slot
      c.fillStyle = lk && lk.checkedTag ? '#c4bca6' : '#586464';
      c.fillRect(rx - ajar + 32, ry + 8, 22, 10);
      if (lk && lk.anomaliesFound.length > 0) {
        // Handwritten tally of corroborating tests, visible from the wall.
        c.fillStyle = lk.anomaliesFound.length > 1 ? '#9e1c24' : '#713f08';
        for (var mark = 0; mark < lk.anomaliesFound.length; mark++) {
          c.fillRect(rx - ajar + 36 + mark * 5, ry + 10, 2, 6);
        }
      }

      // The catch is bolted to the frame, not the drawer. A toothed slide
      // runs under the handle and exposes its brass notch on a strike.
      if(!breach){
        c.save();c.translate(rx-ajar+12,ry+37);
        if(!isBang&&!isSel)c.globalAlpha=.66;
        c.fillStyle='#0a171b';c.fillRect(-3,-6,35,15);
        c.fillStyle='#576973';c.fillRect(-2,-5,33,12);
        c.fillStyle='#192225';c.fillRect(0,-3,31,8);
        c.fillStyle='#b2bcb7';c.fillRect(-2,-5,32,1);
        c.fillRect(-1,6,30,1);
        var ready=isBang&&canWedge(state.bang);
        var slide=isBang?brace*14-pull*2+preLoad:14;
        c.fillStyle='#957344';c.fillRect(slide,-2,21,6);
        c.fillStyle='#e5cc8e';c.fillRect(slide,-2,21,1.2);
        for(var tooth=0;tooth<5;tooth++){
          c.fillStyle='#402f22';c.fillRect(slide+1+tooth*4,1,1.4,3);
        }
        c.fillStyle=ready?'#fff4ae':isBang&&state.bang.wedged?'#a6e3db':'#796445';
        c.fillRect(slide+2,-4,3,9);
        c.save();c.translate(3,1);
        c.rotate(-.3-(isBang?1-brace:0)*1.17+pull*.26);
        c.fillStyle='#151f21';c.fillRect(-4,-2,8,18);
        c.fillStyle='#9fada5';c.fillRect(-3,-2,6,16);
        c.fillStyle='#3e4a47';c.fillRect(-2,3,4,10);
        c.fillStyle=ready?'#ffe99f':'#aa5534';c.fillRect(-2,10,4,3);
        c.fillStyle='#151817';c.fillRect(-2,0,4,1);c.restore();
        c.restore();
      }
      // Heavy Industrial Chrome Latch Handle (right side of door)
      c.save();
      c.translate(preLoad*(window.NightOptions?.still?0:Math.sin(t*32)*1.6),preLoad*2);
      c.fillStyle = '#253133';
      c.fillRect(rx - ajar + r.w - 12, ry + 26, 7, 22);
      c.fillStyle = isBang ? '#c44a54' : '#7b8f91';
      c.fillRect(rx - ajar + r.w - 10, ry + 28, 3, 18);

      c.fillStyle = '#0a1316'; c.fillRect(rx-ajar+r.w-20,ry+32,12,13);
      c.fillStyle = '#546060'; c.fillRect(rx-ajar+r.w-21,ry+31,13,10);
      c.fillStyle = '#ced3c4'; c.fillRect(rx-ajar+r.w-21,ry+31,13,1);
      c.fillStyle = '#182020'; c.fillRect(rx-ajar+r.w-19,ry+34,4,4);
      c.fillStyle = '#868568'; c.fillRect(rx-ajar+r.w-18,ry+34,1,3);
      if(preLoad>0){
        c.fillStyle='rgba(255,214,155,'+preLoad+')';
        c.fillRect(rx-ajar+r.w-11,ry+26,5,2);
      }
      c.restore();
      if (lk && lk.checkedTag && !lk.isEmpty) {
        c.save();
        c.translate(rx-ajar+r.w-14,ry+40);
        c.rotate(isBang ? Math.sin(t*17)*.25 : -.12);
        c.strokeStyle='#4a3727';c.lineWidth=1;
        c.beginPath();c.moveTo(-2,-3);c.lineTo(-2,10);c.stroke();
        c.fillStyle='#d1c09e';c.fillRect(-10,8,15,9);
        c.fillStyle='#50382b';c.fillRect(-8,10,10,1);c.fillRect(-8,12,8,1);
        c.fillStyle='#822f27';c.fillRect(-8,14,5,1);
        c.restore();
      }

      if(isBang&&state.bang.stage==='scrape'){
        // Three nails drag through the condensation towards the handle.
        // Each starts later. The middle one catches under the lip first.
        var scratch=clamp(state.bang.age/2.6,0,1)*(1-brace);
        if(window.NightOptions?.still||window.NightOptions?.gentle)
          scratch=scratch>.63?1:.32;
        c.save();c.translate(rx-ajar+r.w-4,ry+12);c.lineCap='round';
        for(var nail=0;nail<3;nail++){
          var cut=clamp(scratch*1.4-.17*nail,0,1);
          if(!cut)continue;
          var dx=-cut*(10+nail*2),dy=3*nail+cut*(16-nail);
          c.beginPath();c.moveTo(0,3*nail);c.quadraticCurveTo(dx*.3,dy*.77,dx,dy);
          c.strokeStyle='#20201d';c.lineWidth=2;c.stroke();
          c.strokeStyle='#c4d2c4';c.lineWidth=.7;c.stroke();
          c.fillStyle='#af543a';c.fillRect(dx-1,dy,2,2);
        }
        c.restore();
      }
      if (breach || (isBang && ajar>=3)) {
        // Four joints curl over the moving steel edge one after the other.
        var fX=rx-ajar+r.w, fY=ry+22+Math.sin(ut6*14)*1.8;
        c.save();c.translate(fX,fY);c.lineCap='round';
        if(!breach)c.scale(Math.min(1.4,ajar/7),1);
        for(var finger=0;finger<4;finger++){
          var y=finger*4.8, grip=4+Math.sin(finger*.96)*3+forcing*6+Math.sin(t*8+finger)*1.8;
          // Releasing the latch under pressure lets it hook the handle.
          if(!breach)grip+=(pull*5+preLoad*3)*(1-brace);
          c.beginPath();c.moveTo(4,y+3);c.lineTo(1,y);
          c.quadraticCurveTo(-3,y-2,-grip,y+1);
          c.strokeStyle='#151917';c.lineWidth=4.7;c.stroke();
          c.strokeStyle='#909986';c.lineWidth=3.3;c.stroke();
          c.beginPath();c.moveTo(-grip,y+1);c.lineTo(-grip+1.3,y+.4);
          c.strokeStyle='#453438';c.lineWidth=2.1;c.stroke();
        }
        c.restore();
      }

      if(lk?.changed){
        if(state.transfer.rang&&state.transfer.to===i){
          // The handset under the sheet leaks a narrow green light through the latch.
          c.save();c.translate(rx+31,ry+32);
          var light=c.createRadialGradient(0,0,1,0,0,25);
          light.addColorStop(0,'#a8ffdfb3');light.addColorStop(1,'#53c5a000');
          c.fillStyle=light;c.fillRect(-25,-25,50,50);
          c.fillStyle='#baffdf';c.fillRect(-11,-1,22,2);
          c.strokeStyle='#c3fff2';c.lineWidth=1.3;
          for(var side of [-1,1]){
            for(var band=14;band<=18;band+=4){
              c.beginPath();c.arc(0,0,band,side<0?2.72:-.42,side<0?3.56:.42);c.stroke();
            }
          }
          c.restore();
        }
        var tremor=state.transfer.time*Math.sin(t*26);
        c.save();c.translate(rx+13+tremor,ry+49);
        c.rotate(Math.sin(t*4)*.1);
        c.fillStyle='#c9b88f';c.fillRect(-4,-5,34,13);
        c.fillStyle='#651a12';c.font='bold 9px monospace';c.fillText('RM ?',0,5);c.restore();
      }
      if(state.frost?.idx===i){
        c.save();c.translate(rx+31,ry+32);c.rotate((state.frost.tilt-2)*.14);
        c.globalAlpha=Math.min(.56,state.frost.time*.5);
        c.fillStyle='#acdfdf';c.beginPath();c.ellipse(0,0,8,11,.3,0,6.29);c.fill();
        for(var tip=-2;tip<=2;tip++){
          c.beginPath();c.ellipse(tip*5,-11-Math.cos(tip)*5,1.8,9-Math.abs(tip),tip*.24,0,6.29);c.fill();
        }
        c.restore();
      }
      // Subtle green/red inspection LED dot
      if (lk && (lk.checkedTag || lk.anomaliesFound.length > 0)) {
        c.fillStyle = lk.anomaliesFound.length > 1 ? '#e03440' : (lk.anomaliesFound.length ? '#ffbc54' : '#4fa896');
        c.fillRect(rx - ajar + 7, ry + r.h - 9, 3, 3);
      }
    }

    // Damp stainless-steel drainage floor & corner sink (right)
    c.drawImage(washFloor,0,248);

    // Corner Stainless Sink & Dripping Pipe (right mid-lower)
    c.fillStyle = '#2a393b';
    c.fillRect(194, 250, 42, 46);
    c.fillStyle = '#485c5e';
    c.fillRect(196, 252, 38, 8);
    c.fillStyle = '#6c8284';
    c.fillRect(212, 244, 4, 10);
    // Falling animated water droplet
    if (state.dripDropY > 0) {
      c.fillStyle = '#9be8f0';
      c.fillRect(213, state.dripDropY | 0, 2, 4);
    }

    // Ratih's six blood tubes face their drawers. Thawing reveals a rust trail
    // from the specimen rack to the drain, even before a drawer is pulled.
    c.save();
    c.translate(151,271);
    c.fillStyle='#070f12';c.fillRect(-23,9,47,6);
    for (var tube=0;tube<6;tube++) {
      var vial=state.lockers[tube], vx=tube*7-20;
      c.fillStyle='#567879';c.fillRect(vx,-6,5,17);
      c.fillStyle='#bfd9d2';c.fillRect(vx,-6,1,14);
      if(vial && vial.checkedTag && !vial.isEmpty) {
        c.fillStyle='#631820';c.fillRect(vx+1,2,4,8);
        c.fillStyle='#c7b99d';c.fillRect(vx,-3,5,6);
        c.fillStyle='#382625';c.fillRect(vx+1,-2,1,3);
      }
      c.fillStyle=vial && vial.checkedTag?'#983a34':'#183336';
      c.fillRect(vx-1,-9,6,4);
      c.fillStyle='#99a99d';c.fillRect(vx,-9,3,1);
    }
    c.fillStyle='#46504d';c.fillRect(-23,5,47,3);
    c.fillStyle='#b9c1a5';c.fillRect(-23,5,47,1);
    c.translate(34,45);c.rotate(-.12);
    c.fillStyle='#405453';c.fillRect(-11,-6,22,12);
    c.fillStyle='#060e10';
    for(var slot=-8;slot<10;slot+=4)c.fillRect(slot,-4,2,9);
    if(tempHot){
      c.fillStyle='rgba(125,34,27,.84)';
      for(var bead=0;bead<12;bead++){
        var drop=(bead*3+t*4)%36;
        c.fillRect(-18+drop*.48+Math.sin(drop*.33)*2,-36+drop,2,1.5);
      }
    }
    c.restore();

    // Foreground Draped Stainless-Steel Autopsy Trolley Silhouette
    c.fillStyle = '#0e1618';
    c.fillRect(18, 286, 152, 8);
    c.fillStyle = '#3b4c4f';
    c.fillRect(20, 286, 148, 3);
    c.fillStyle = '#1c282b';
    c.fillRect(30, 294, 5, 58);
    c.fillRect(154, 294, 5, 58);
    // Folded white mortuary sheet resting on foreground trolley
    c.fillStyle = '#8b9692';
    c.fillRect(32, 278, 96, 8);
    c.fillStyle = '#606d6a';
    c.fillRect(36, 282, 88, 4);
  }

  // -------------------- VIEW B: CLOSE-UP OPEN DRAWER / AUTOPSY TRAY --------------------
  // Two small reliefs of wet calico under the mortuary lamp. Compute the
  // fabric normals once; the wake-up pose pulls on the real edges below.
  function* windKafan(face) {
    var scale = srcCanvas.width > VW ? 2 : 1;
    var width = face ? 68 : 132, height = face ? 94 : 156;
    var firstY = face ? 70 : 144, w = width*scale, h = height*scale;
    var cloth = document.createElement('canvas');cloth.width=w;cloth.height=h;
    var brush=cloth.getContext('2d'),image=brush.createImageData(w,h),rgba=image.data;
    var relief=new Float32Array(w*h),dye=new Float32Array(w*h);
    // Cast the bare face before adding the diagonal tension and fibres.
    var bone=face?new Float32Array(w*h):null;
    var skin=face?brush.createImageData(w,h):null;
    var curve=face
      ? [[72,2,2],[77,9,3],[81,5,3],[85,11,6],[91,21,15],[101,25,21],
        [114,26,24],[124,25,23],[138,22,19],[150,18,13],[156,13,9],[162,12,5]]
      : [[146,13,6],[154,17,10],[159,29,13],[165,48,16],[174,55,20],[190,57,23],
        [211,54,21],[227,50,22],[235,48,18],[249,54,19],[272,48,17],[288,44,15],[299,37,12]];
    function bell(d){d=Math.abs(d);return d<1?(1-d*d)*(1-d*d):0}
    function bump(x,y,rx,ry){return bell(x/rx)*bell(y/ry)}
    var segment=0;
    for(var j=1;j<h-1;j++){
      if(j%16===0)yield;
      var y=j/scale+firstY;
      if(y<curve[0][0]||y>curve[curve.length-1][0])continue;
      while(curve[segment+1][0]<y)segment++;
      var a=curve[segment],b=curve[segment+1],u=(y-a[0])/(b[0]-a[0]);
      var radius=lerp(a[1],b[1],u),depth=lerp(a[2],b[2],u);
      var offset=.21*Math.sin(y*.6)+.31*Math.sin(y*.37)+.82*Math.sin(y*.078);
      var arc=Math.sin(y*.054),taut=bell((y-156)/21)+bell((y-234)/18);
      for(var i=1;i<w-1;i++){
        var x=i/scale-width*.5,d=x-offset,ax=Math.abs(x),v=d/radius;
        if(Math.abs(v)>=1)continue;
        var k=i+j*w,round=Math.sqrt(1-v*v);
        var z=depth*round,shade=.85+round*.13;
        if(face){
          // Soft hollow of the skull under the muslin. Leave the cloth
          // intact over the cheek, nose and lips while the eye slits move.
          var eye=bump(ax-10,y-117-x*.025,10,8);
          var bridge=bump(x,y-120,4.4,15),nostril=bump(ax-2.6,y-128,1.9,2);
          var lip=bump(x+1,y-137+x*.11,10,3);
          z+=2.6*bump(ax-10,y-110-x*.09,11,6)-5.2*eye;
          z+=4*bridge+7.4*bump(x+1,y-126,5,6)-1.4*nostril;
          z+=4*bump(ax-14,y-124,9,8)-2*bump(ax-14,y-134,7,10);
          z+=1.35*bump(x,y-135,12,6)-3*lip+3*bump(x+1,y-146,10,8);
          shade-=.63*eye+.45*nostril+.28*lip;
          bone[k]=z+3.7*bump(ax-10,y-117-x*.03,8,4.6)+1.7*lip
            -1.2*bump(ax-21,y-113,6,12)-1.2*bump(ax-3,y-132,2,3);
          var cheek=y+ax*.54+x*.07;
          z+=(.55*Math.sin(cheek*1.28)+.17*Math.sin(cheek*2.14))*
            (bell((y-135)/22)*Math.min(1,ax/15)+bell((y-83)/12));
          z+=.75*Math.cos(x*.89+y*.18)*(taut+bell((y-80)/18));
          shade-=.3*bump(ax-13,y-119,4,15)+.18*bump(x+4,y-136,8,16);
          shade-=.22*bell((y-83)/3)+.13*bell((y-153)/8);
        }else{
          // Shoulders, folded forearms and the pull across the ribcage.
          z+=7*bump(ax-41,y-184,15,27)-4*bump(ax-30,y-199,8,29);
          z+=6*bump(x+4,y-210+x*.43,48,13)+4*bump(x,y-216-x*.46,40,13);
          z-=2.6*bump(x,y-250,7,30);
          var fold=y+x*.37+.0022*x*x+2*arc;
          var wrap=y-x*.25-.003*x*x;
          z+=2.4*bell((fold-191)/6)-2*bell((fold-195)/3);
          z+=1.8*bell((wrap-213)/5)-2.4*bell((wrap-217)/4);
          z+=1.9*bell((fold-253)/8)-1.4*bell((fold-260)/4);
          z+=Math.sin(y*.39+v*v*4+x*.1)*(.6+1.2*v*v);
          var gathered=d*.58+Math.sin(x*.14)*1.4+Math.sin(y*.13)*1.6;
          z+=taut*(Math.sin(gathered)*1.2+.5*Math.cos(gathered*2));
          z-=4.1*bell((y-235+v*v*5)/7);
          shade-=.32*bell((y-235+v*v*5)/6)+.34*bell((y-155)/10);
          shade-=.13*bump(x+32,y-205,8,29)+.11*bump(x-16,y-214,22,12);
          shade-=.48*bell((y-301)/12);
        }
        relief[k]=z;dye[k]=shade;
      }
    }
    var seed=913;
    for(var k=w+1;k<relief.length-w-1;k++){
      if(k%4096===0)yield;
      if(!dye[k])continue;
      var dx=(relief[k+1]-relief[k-1])*.5*scale,dy=(relief[k+w]-relief[k-w])*.5*scale;
      var light=(.765+dx*.44+dy*.34)/Math.sqrt(1+dx*dx+dy*dy);
      seed=(Math.imul(seed,1664525)+1013904223)>>>0;
      var fibre=((seed>>>24)-128)*.13;
      var thread=(k&1)===((k/w|0)&1)?4:-4;
      var tone=(50+147*Math.max(0,light))*dye[k]+fibre+thread;
      rgba[k*4]=tone*.97;rgba[k*4+1]=tone*1.016;rgba[k*4+2]=tone*.94+4;rgba[k*4+3]=255;
      if(face){
        var sx=(bone[k+1]-bone[k-1])*.5*scale,sy=(bone[k+w]-bone[k-w])*.5*scale;
        var glint=(.7+sx*.58+sy*.42)/Math.sqrt(1+sx*sx+sy*sy);
        var skinTone=(65+187*Math.max(0,glint))*Math.max(.34,dye[k])+fibre*.73;
        skin.data[k*4]=skinTone;skin.data[k*4+1]=skinTone*.97;skin.data[k*4+2]=skinTone*.95;
        skin.data[k*4+3]=255;
      }
    }
    if(face){
      skinMap=document.createElement('canvas');skinMap.width=w;skinMap.height=h;
      skinMap.getContext('2d').putImageData(skin,0,0);
    }
    brush.putImageData(image,0,0);
    return cloth;
  }
  var linenHead,skinMap,linenBody,clothJob=windKafan(true);
  function formCloth(){
    var row=clothJob.next();
    if(row.done){
      if(!linenHead){linenHead=row.value;clothJob=windKafan(false)}
      else {linenBody=row.value;clothJob=null}
    }
  }
  function primeKafan(){
    while(clothJob)formCloth();
  }
  // Yield between small strips so neither loading nor the first button waits
  // for a whole normal map. An early inspection reuses any completed strips.
  function weave(deadline){
    var start=performance.now();
    while(clothJob){
      formCloth();
      if(performance.now()-start>3||(deadline&&deadline.timeRemaining()<1.4))break;
    }
    if(clothJob)queueLinen();
  }
  function queueLinen(){
    if(window.requestIdleCallback)requestIdleCallback(weave,{timeout:65});else setTimeout(weave,16);
  }
  queueLinen();
  function drawKafan(c,lk,breath,still,peeled) {
    primeKafan();
    var wake=lk.isPossessed&&state.corpseEyeOpen?clamp(state.corpseWakeTimer/(state.hardMode?4.4:5.8),0,1):0;
    var drawIn=still?(wake>0?.78:0):clamp(wake*2.6,0,1);
    var gape=still?(wake>.7?1:drawIn*.3):drawIn*.29+Math.pow(wake,2.4)*.71;
    var jerk=still?0:Math.sin(Math.min(1,wake*2.15)*Math.PI)*drawIn;
    function curve(x,y,u,v,m,n,width,col){
      c.beginPath();c.moveTo(x,y);c.quadraticCurveTo(u,v,m,n);c.lineWidth=width;c.strokeStyle=col;c.stroke();
    }
    function halo(x,y,w,h,strength){
      c.save();c.translate(x,y);c.scale(w,h);
      var dye=c.createRadialGradient(0,0,0,0,0,1);
      dye.addColorStop(0,'rgba(2,7,9,'+strength+')');dye.addColorStop(1,'rgba(2,7,9,0)');
      c.fillStyle=dye;c.fillRect(-1,-1,2,2);c.restore();
    }
    function cord(x,y,u,v,m,n,width){
      curve(x,y+1,u,v+1,m,n+1,width+1,'#121717ab');
      curve(x,y,u,v,m,n,width,'#64665a');
      curve(x,y-.65,u,v-.65,m,n-.65,width*.54,'#a9a689');
      curve(x,y-1.1,u,v-1.1,m,n-1.1,.45,'#ddd4ae');
    }
    c.save();c.lineCap='round';
    halo(124,124,44,56,.92);halo(122,203,81,128,.93);
    // The camera is overhead. The shoulder blades lift before the jaw tilts.
    c.drawImage(linenBody,54,144-breath,132,156+breath);
    halo(120,159,35,16,.85);
    cord(72,230-breath*.42,117,239-breath*.5,168,230-breath*.42,4.6);
    cord(72,231-breath*.42,125,235-breath*.5,164,232-breath*.42,1.3);
    cord(85,232,74,221,78,233,2.6);cord(80,231,89,235,78,248,2.7);
    cord(76,276,118,285,162,275,3.1);
    // An uneven fold from the right shoulder tucks under the opposite arm.
    curve(161,166,128,192-breath,75,205,1,'#26312b87');
    curve(161,165,128,191-breath,75,204,.65,'#d9dbc057');
    if(peeled){c.restore();return}
    c.save();
    c.translate(120+jerk*2,154+6*gape);
    c.rotate(-.025-.157*drawIn+.07*gape);c.scale(1+.025*jerk,1+.066*gape);
    c.translate(-120,-154);
    c.drawImage(linenHead,86,70,68,94);
    cord(113,81,120,85,128,80,2.3);
    curve(124,82,130,78,133,89,1.7,'#848877');
    for(var side=-1;side<=1;side+=2){
      var socket=side>0;
      var opening=drawIn*(socket?2.05:1.2)+.42*gape;
      var gaze=clamp((state.beamX-120)/38,-1,1);
      c.save();c.translate(socket?130:110,socket?117.5:117);
      c.rotate(socket?-.19:.17);
      halo(0,-1,10,6,.64);
      curve(-8,1,1,-1.2-opening*1.5,8,-.7,.9,'#171c1b');
      curve(-7,2.4,1,1.4+opening,7,.6,.7,'#bcc4a88a');
      if(drawIn){
        c.save();
        c.beginPath();c.moveTo(-8,1);c.quadraticCurveTo(1,-opening*2.3,8,-.7);
        c.quadraticCurveTo(-1,opening*1.6,-8,1);c.fillStyle='#70746c';c.fill();c.clip();
        var pupil=gaze*1.8+gape*1.7-side*1.25;
        c.fillStyle='#171c1a';c.beginPath();c.arc(pupil,-.6,3,0,6.29);c.fill();
        c.fillStyle='#070807';c.beginPath();c.arc(pupil,-.4,2.4,0,6.29);c.fill();
        c.fillStyle='#eee7bf';c.fillRect(pupil-1.4,-1,1.2,.9);
        c.restore();
        for(var web=0;web<3;web++)curve(-6+web*5,-4,-3+web*4,0,-5+web*6,4,.42,'#8c938385');
      }
      c.restore();
      for(var j=0;j<4;j++){
        var ny=124+j*4+drawIn*j*.51;
        var ridge=ny-j*.71+Math.sin(j*1.34+side)*1.6;
        curve(120+side*(6+j*.9),ny,120+side*15,ridge,120+side*(24-j),121+j*5,.61,'#18292347');
        curve(120+side*(6+j*.9),ny+.73,120+side*15,ridge+.55,120+side*(24-j),122+j*5,.38,'#c9d1b977');
      }
    }
    if(drawIn){
      // The fabric is drawn inward over the teeth. The threads stay attached
      // to the two sides of the tear as the lower half stretches.
      var jaw=137+4*gape,drop=1+gape*9;
      halo(119,jaw,16,9+drop,.9);
      c.save();c.translate(119,jaw);c.rotate(-.09);
      c.beginPath();c.moveTo(-9,-1);
      c.bezierCurveTo(-6,-drop,1,-drop*.57,8,-drop);
      c.bezierCurveTo(6,drop*.72,4,drop*1.21,-1,drop);
      c.quadraticCurveTo(-7,drop*.92,-9,-1);
      c.fillStyle='#0c1011';c.fill();c.strokeStyle='#3e4338';c.lineWidth=1.4;c.stroke();
      c.save();c.clip();
      for(var k=0;k<6;k++){
        c.fillStyle=k%2?'#615942':'#89806a';
        c.fillRect(k*2.35-7,-drop*.8-.3,1.95,1.22+(k%3)*.5);
      }
      c.restore();
      for(var f=-3;f<=3;f++){
        var h=f*3;
        var knot=h+(f%2?-1:1);
        curve(h-1,-drop-2,knot+gape*1.8,0,knot+2,drop+2,.4,'#afa78988');
      }
      curve(-11,-1,0,drop*2.28,10,-2,.86,'#c2c4aa96');
      c.restore();
    }
    c.restore();
    var knotX=134-gape*4,knotY=156+gape*8-breath*.25;
    cord(103,154,116,knotY+4,knotX,knotY,4.2);
    cord(104,156,121,knotY-2,knotX+1,knotY+1,2.7);
    cord(knotX-2,knotY-1,knotX+11,knotY-9,knotX+1,knotY+4,3.2);
    cord(knotX+1,knotY,knotX-2,knotY+12,knotX+9+gape*5,knotY+17,3.1);
    cord(knotX,knotY,knotX+6,knotY+5,knotX+14,knotY+5,2.2);
    c.restore();
  }
  // A still face has sealed lids. It must never borrow the open eyes or
  // teeth of an attacking portrait. Reuse the relief beneath the cloth.
  var sleepingFaces=[];
  function restingFace(style){
    if(sleepingFaces[style])return sleepingFaces[style];
    var plate=document.createElement('canvas');plate.width=136;plate.height=188;
    var g=plate.getContext('2d');
    g.scale(2,2);g.translate(-86,-70);g.lineCap='round';
    function line(x,y,u,v,X,Y,col,w){
      g.strokeStyle=col;g.lineWidth=w;
      g.beginPath();g.moveTo(x,y);g.quadraticCurveTo(u,v,X,Y);g.stroke();
    }
    function blot(x,y,w,h,col){
      g.save();g.translate(x,y);g.scale(w,h);
      var light=g.createRadialGradient(0,0,.04,0,0,1);
      light.addColorStop(0,col);light.addColorStop(1,'rgba(14,16,18,0)');
      g.fillStyle=light;g.fillRect(-1,-1,2,2);g.restore();
    }
    var skin=style===1?'#948676':style===2?'#767264':'#7e8a8e';
    for(var d=-1;d<=1;d+=2){
      g.fillStyle=d===1?'#414143':skin;g.beginPath();g.ellipse(120+d*24,121,3.3,7.2,d*.28,0,6.29);g.fill();
      blot(120+d*25,121,3,7,'#17131c');
      line(120+d*26,116,120+d*27,118,120+d*24,124,'#b1a69185',.8);
    }
    g.beginPath();g.moveTo(95,111);
    g.bezierCurveTo(94,77,144,78,145,109);
    g.bezierCurveTo(147,135,129,154,120,154);
    g.bezierCurveTo(108,154,94,129,95,111);
    g.fillStyle=skin;g.fill();g.clip();
    g.globalCompositeOperation='multiply';g.drawImage(skinMap,86,70,68,94);
    g.globalCompositeOperation='source-over';
    blot(114,106,22,32,style===1?'#b8a2884d':'#9aa7a43c');
    blot(116,146,13,6,'#79787243');
    blot(134,128,11,22,'#2d1f287a');
    blot(117,92,40,16,'#111112');
    // Mottling follows this locker, not the frame or the room RNG.
    for(var mark=0;mark<52;mark++){
      var mx=119+Math.sin(mark*4.983+style)*21,my=102+(mark*37%43);
      blot(mx,my,.7+(mark%4)*.83,.7+(mark%6)*.62,mark%5?'#1a111c31':'#e1dec026');
    }
    for(var d=-1;d<=1;d+=2){
      g.save();g.translate(120+d*10,117+d*.38);
      g.rotate(-d*.09);blot(0,0,13,7,'#2b1f26d1');
      blot(-1,-.15,7,3,'#93847982');
      line(-7,.2,-.7,2.8,6.8,-.7,'#100e10',1.03);
      line(-5.8,2.25,-.5,5.3,6.4,1.4,'#140f18a1',.65);
      line(-6.2,-1.1,.65,-3.1,5.8,-1.7,'#1e1319bf',.56);
      for(var lash=0;lash<9;lash++){
        var lx=(lash-3)*1.19*d,ly=1.3-lx*lx*.024;
        line(lx,ly,lx+.4*d,ly+1,lx+.9*d,ly+1.3+(lash%3)*.22,'#151017bd',.45);
      }
      for(var j=0;j<12;j++){
        line(-7+j,-4.2-Math.sin(j*.29)*1.5,-5+j,-6,-4+j,-5.2,'#1416138a',.55);
      }
      g.restore();
      blot(119+d*2.8,128,2.4,1.6,'#161312');
      line(119+4*d,127,120+10*d,131,120+10*d,139,'#21171746',.84);
    }
    blot(119,137,10.4,3,'#45222cba');
    blot(119,137.9,6,1.9,'#7f5758ae');
    line(110.4,137.6,114,136.2,118,136.9,'#1d161a',.82);
    line(118,136.9,121,136.1,127.1,136.3,'#1e1216',.72);
    line(115,138.3,118,139.2,121,138,'#aa938552',.65);
    for(var j=0;j<180;j++){
      var a=85+j*.043+Math.sin(j*.48)*2,roots=99+Math.cos(j*.079)*1.05-style+Math.sin(j*4.3)*1.2;
      line(93+j*.29,a,102+j*.22,99-Math.sin(j*.04+style)*4,97+j*.25,roots,
        j%17?'#1215179a':'#5d606552',.88);
    }
    for(var d=-1;d<=1;d+=2){
      for(var hair=0;hair<14;hair++){
        line(120+d*(15+hair*.51),91,120+d*(24+hair*.18),99,120+d*(24.9-hair*.17),114-hair*.58,'#1618189e',.67);
      }
    }
    sleepingFaces[style]=plate;return plate;
  }
  var quietTray=matchMedia('(prefers-reduced-motion: reduce)');
  function drawInspectView(c, t, ut6, emissiveBoxes, relief) {
    var lk = state.lockers[state.activeLocker];
    var still=quietTray.matches||window.NightOptions?.still||window.NightOptions?.gentle;
    var slideOff = (1 - state.drawerAnim) * 44;

    if(!relief){
    // Dark mortuary room backdrop behind open tray
    c.drawImage(texTile, 0, 0);
    c.fillStyle = 'rgba(4, 9, 10, 0.72)';
    c.fillRect(0, 0, VW, VH);

    // Cold steel locker cavity tunnel at top
    c.fillStyle = '#060a0b';
    c.fillRect(24, 34, 192, 60);
    c.strokeStyle = '#334447';
    c.strokeRect(24.5, 34.5, 191, 59);

    // Stainless-steel freezer drawer tray extending forward in perspective
    c.save();
    c.translate(0, slideOff);

    // Steel rails
    c.fillStyle = '#3b4d50';
    c.fillRect(26, 68, 8, 240);
    c.fillRect(206, 68, 8, 240);

    // Main brushed steel cadaver tray
    c.drawImage(texSteel, 0, 0, 140, 120, 34, 66, 172, 250);
    c.strokeStyle = '#6d8285';
    c.strokeRect(34.5, 66.5, 171, 249);

    c.save();
    for(var drain=0;drain<2;drain++){
      var railX=drain ? 187 : 38;
      c.fillStyle='#232e30';c.fillRect(railX,72,14,229);
      for(var slit=0;slit<29;slit++){
        var slitY=75+slit*8;
        c.fillStyle='#718384';c.fillRect(railX+1,slitY,12,5);
        c.fillStyle='#0d1617';c.fillRect(railX+2,slitY,10,3);
        c.fillStyle='#a9bab0';c.fillRect(railX+2,slitY+4,10,1);
      }
    }
    c.restore();

    // Frosty condensation pools on metal tray
    c.fillStyle = 'rgba(170, 224, 232, 0.14)';
    c.fillRect(38, 72, 164, 14);
    c.fillRect(42, 270, 156, 36);

    if (lk.isEmpty) {
      // Empty frosty tray + Pak Danu's dropped RSUD ID badge in upper corner!
      c.fillStyle = 'rgba(12, 20, 22, 0.45)';
      c.fillRect(50, 96, 140, 180);
      // Scratch marks inside empty steel tray
      c.strokeStyle = 'rgba(165, 192, 196, 0.35)';
      c.lineWidth = 1;
      for (var s = 0; s < 4; s++) {
        c.beginPath();
        c.moveTo(74 + s * 6, 118);
        c.lineTo(70 + s * 7, 164);
        c.stroke();
      }
      // Dropped hospital ID card (Danu)
      c.fillStyle = '#c8c2b0';
      c.fillRect(142, 108, 24, 32);
      c.fillStyle = '#26383a';
      c.fillRect(146, 112, 16, 12);
      c.fillStyle = '#8e1c24';
      c.fillRect(145, 128, 18, 3);
      c.fillStyle = '#4a5250';
      c.fillRect(145, 134, 14, 2);
      c.restore();
      return;
    }

    }else{
      if(lk.isEmpty)return;
      c.save();
    }
    // --- SHROUDED CADAVER ON STAINLESS TRAY ---
    var convulseX = 0;
    var convulseY = 0;
    if (!still&&state.recoilTimer > 0) {
      convulseX = Math.sin(ut6 * 54) * 3.5;
      convulseY = Math.cos(ut6 * 42) * 2.0;
    } else if (!still&&lk.isPossessed && state.corpseEyeOpen && Math.sin(ut6 * 9) > 0.7) {
      convulseX = Math.sin(ut6 * 61) * 1.4;
    }

    var breath = (!still&&lk.isPossessed && lk.shroudAnomaly === 'wet_breath' && state.corpseEyeOpen)
      ? Math.sin(t * 2.1) * (lk.checkedShroud ? 3.2 : 1.1)
      : 0;

    c.save();
    c.translate(convulseX, convulseY);

    if(relief){
      relief.breath=breath;relief.cx=convulseX;relief.cy=convulseY;
    }else{
    // Soft organic elliptical contact shadow on cold steel (no boxy hard rect!)
    var shG = c.createRadialGradient(120, 194, 18, 120, 194, 88);
    shG.addColorStop(0, 'rgba(3, 6, 7, 0.86)');
    shG.addColorStop(0.7, 'rgba(3, 6, 7, 0.52)');
    shG.addColorStop(1, 'rgba(3, 6, 7, 0)');
    c.fillStyle = shG;
    c.beginPath();
    c.ellipse(120, 194, 68, 110, 0, 0, Math.PI * 2);
    c.fill();

    }
    // 1. Upper Face / Head Area: Either Covered by White Kafan OR Peeled Back to Reveal 2-Frame Chiaroscuro Portrait!
    if (state.shroudPeel > 0.35) {
      drawKafan(c,lk,breath,still,true);
      var sprites = lk.archetype === 'pocong' ? portraitPocong : portraitCorpse;
      var frameIdx = 0;
      if (lk.isPossessed && state.corpseEyeOpen) {
        // Uncanny eyes snapping open / head cocking at irregular 6 FPS rhythm!
        frameIdx = (Math.sin(ut6 * 5.2) > -0.25 || state.corpseWakeTimer > 2.2) ? 1 : 0;
      }
      var sp = sprites[frameIdx];
      // The ties tighten before the chin turns; let the neck pull the shroud with it.
      var turn=lk.isPossessed && state.corpseEyeOpen ? Math.min(1,state.corpseWakeTimer*.65) : 0;
      if(state.phase==='climax_dread')turn+=state.climaxTimer/state.climaxDuration;
      c.save();
      var tendon=still?0:Math.sin(Math.min(1,state.corpseWakeTimer*.45)*Math.PI)*turn;
      c.translate(120-tendon*4,154-breath*.43+tendon*3);
      c.rotate(-turn*.13-tendon*.08);
      var rise=Math.max(0,turn-1);
      c.scale(1+rise*.5,1+rise*.5);
      // Raised sternomastoid, collar bones and the slack tie under the ear.
      var neck=c.createLinearGradient(-27,0,27,0);
      var wet=lk.shroudAnomaly==='wet_breath';
      var unrest=lk.isPossessed&&state.corpseEyeOpen?
        (still?1:clamp((state.corpseWakeTimer-(wet?.74:.04))/(wet?.92:.35),0,1)):0;
      var pale=unrest>.5?lk.archetype!=='pocong':state.activeLocker%3===0;
      neck.addColorStop(0,'#181918');neck.addColorStop(.35,pale?'#52616b':'#655c4e');
      neck.addColorStop(.58,pale?'#30363c':'#39352d');neck.addColorStop(1,'#15191a');
      c.fillStyle=neck;c.beginPath();c.moveTo(-15,-21);c.lineTo(14,-21);
      c.quadraticCurveTo(8,4,26,13);c.quadraticCurveTo(-3,25,-26,12);
      c.quadraticCurveTo(-10,7,-15,-21);c.fill();
      for(var side=-1;side<=1;side+=2){
        c.lineWidth=1.15;c.strokeStyle=pale?'#80939e4d':'#a395795e';c.beginPath();c.moveTo(side*13,-4);
        c.quadraticCurveTo(side*9+tendon*3,7,side*3,16);c.lineTo(side*20,13);c.stroke();
      }
      var castShadow=c.createRadialGradient(0,-3,2,1,-3,18);
      castShadow.addColorStop(0,'#0b0b0cec');castShadow.addColorStop(1,'#10101300');
      c.fillStyle=castShadow;c.fillRect(-17,-17,34,33);
      c.beginPath();c.moveTo(-32,-86);c.lineTo(32,-86);c.lineTo(34,-12);
      c.quadraticCurveTo(26,9,-1,11);c.quadraticCurveTo(-31,8,-34,-14);c.closePath();c.clip();
      if(unrest<1)c.drawImage(restingFace(state.activeLocker%3),-34,-84,68,94);
      if(unrest){
        c.globalAlpha=unrest;
        c.drawImage(sp,-46,-80,92,96);
      }
      c.restore();

      if (lk.isPossessed && state.corpseEyeOpen && frameIdx === 1 && !wet) {
        emissiveBoxes.push({x:103-turn*6,y:112,w:31,h:16,boost:.13,featherY:true});
      }

      // The same linen stays on the shoulders. The lifted edge gathers
      // by the ears, revealing the throat without changing the body's size.
      c.save();c.translate(120,155-breath);
      for(var d=-1;d<=1;d+=2){
        c.save();c.scale(d,1);
        var cuff=c.createLinearGradient(5,21,22,0);
        cuff.addColorStop(0,'#383d3b');cuff.addColorStop(.18,'#92998f');
        cuff.addColorStop(.46,'#565a53');cuff.addColorStop(.75,'#abae9f');
        cuff.addColorStop(1,'#5a655e');
        c.beginPath();c.moveTo(24,-5);
        c.bezierCurveTo(32,-1,25,3,39,10);
        c.bezierCurveTo(28,16,11,25,-12,24);
        c.bezierCurveTo(27,12,19,-1,24,-5);
        c.fillStyle=cuff;c.fill();
        c.lineWidth=.66;c.strokeStyle='#222b299e';
        for(var rr=0;rr<5;rr++){
          c.beginPath();c.moveTo(24+rr,rr*2.4);
          c.quadraticCurveTo(22+rr,10+rr,3+rr,18+rr);c.stroke();
        }
        c.strokeStyle='#d2d2b975';c.beginPath();c.moveTo(26,-2);
        c.quadraticCurveTo(26,13,-1,22);c.stroke();
        c.restore();
      }
      c.restore();
    } else {
      drawKafan(c,lk,breath,still,false);
    }


    if(lk.marked){
      c.save();
      c.translate([120,148,103][state.traceZone],[162,216,268][state.traceZone]-breath);
      c.rotate(-.15);
      var bloom=c.createRadialGradient(0,0,1,0,0,23);
      bloom.addColorStop(0,'rgba(79,28,18,.72)');bloom.addColorStop(1,'rgba(47,14,10,0)');
      c.fillStyle=bloom;c.fillRect(-24,-24,48,48);
      c.lineWidth=2;c.strokeStyle='#552e20';c.beginPath();
      if(state.traceType===0){
        c.moveTo(-17,-6);c.lineTo(16,5);c.moveTo(-15,6);c.lineTo(14,-5);
      } else if(state.traceType===1){
        c.strokeStyle='#39473a';c.arc(0,0,9,0,6.29);
      }else{
        c.arc(0,0,3,0,6.29);c.fillStyle='#2d1510';c.fill();c.moveTo(0,0);c.lineTo(-1,11);
      }
      c.stroke();c.restore();
    }

    // A torn linen seam lifts as the sliding hand finds the edge of the tray.
    if (state.shroudPeel > .35) {
      c.save();
      var tension = lk.isPossessed ? Math.min(1,state.corpseWakeTimer*.6) : 0;
      // Once the bracelet turns, the fingers lock from little finger to
      // thumb. The final pull draws the shroud taut at the actual deadline.
      var remaining=(state.hardMode?4.4:5.8)-state.corpseWakeTimer;
      var grip=lk.isPossessed&&state.corpseEyeOpen?clamp(1-remaining/2.2,0,1):0;
      var pull=clamp((grip-.55)/.45,0,1);
      var flex=still?0:Math.sin(t*3.8)*tension*(1-grip);
      if(grip){
        c.globalAlpha=grip;
        for(var fold=-2;fold<=2;fold++){
          c.fillStyle=fold%2?'#24252275':'#d6d2b84d';
          c.beginPath();c.moveTo(107+fold*6,218+fold*10);
          c.quadraticCurveTo(141,231+fold*8-pull*13,167-pull*6,230+fold*2);
          c.quadraticCurveTo(142,227+fold*8-pull*13,107+fold*6,218+fold*10);c.fill();
        }
        c.globalAlpha=1;
      }
      var wristX=164+tension*9-pull*6,wristY=228-breath*(1-grip)-tension*8-pull*4;
      var roll=-.48+tension*.74-pull*.2;
      var mx=wristX-5*Math.cos(roll)+18*Math.sin(roll);
      var my=wristY-18*Math.cos(roll)-5*Math.sin(roll);
      c.lineCap='round';
      if(relief){
        relief.hand={wristX,wristY,roll,mx,my,tension,grip,pull,flex};
      }else{
      // Advance the entire wrist through an opening on the outer seam.
      c.fillStyle='#202623';c.beginPath();c.ellipse(159,194-breath,11,11,-.5,0,6.29);c.fill();
      var tendon=c.createLinearGradient(147,190,168,186);
      tendon.addColorStop(0,'#363730');tendon.addColorStop(.34,'#8a836d');
      tendon.addColorStop(.72,'#524f42');tendon.addColorStop(1,'#2b2b25');
      c.fillStyle=tendon;c.beginPath();c.moveTo(151,187-breath);
      c.quadraticCurveTo(151,196,mx-7,my+4);c.lineTo(mx+8,my+5);
      c.quadraticCurveTo(169,182-breath,155,184-breath);c.fill();
      c.strokeStyle='#b3ac977d';c.lineWidth=1;c.beginPath();c.moveTo(155,188-breath);
      c.quadraticCurveTo(157,196,mx-1,my+1);c.stroke();
      c.beginPath();c.moveTo(146,196-breath);c.quadraticCurveTo(152,180,168,193-breath);
      c.lineWidth=5;c.strokeStyle='#575e58';c.stroke();c.lineWidth=1.2;c.strokeStyle='#bcbda7';c.stroke();
      c.translate(wristX,wristY);c.rotate(roll);
      c.fillStyle='rgba(17,20,19,.7)';c.beginPath();c.ellipse(0,8,17,13,-.4,0,6.29);c.fill();

      var hand=c.createLinearGradient(-13,0,13,0);
      hand.addColorStop(0,'#353730');hand.addColorStop(.4,'#9c9884');hand.addColorStop(1,'#514d42');
      c.fillStyle=hand;c.beginPath();c.moveTo(-13,-20);c.lineTo(0,-20);
      c.quadraticCurveTo(14,-2,9,8);c.lineTo(-9,7);c.fill();
      c.fillStyle='#b0af8f';c.fillRect(-12,-14,18,6);
      c.fillStyle='#48504c';for(var bar=0;bar<7;bar++) c.fillRect(-10+bar*2,-13,bar%2+.6,4);
      c.strokeStyle='#3a4546';c.lineWidth=.82;
      for(var vein=0;vein<4;vein++){
        c.beginPath();c.moveTo(-5+vein*2,-8);
        c.quadraticCurveTo(-3+vein+flex,-2,vein*4-5,4);c.stroke();
      }
      c.lineCap='round';
      for(var digit=0;digit<5;digit++){
        var x=(digit-2)*4;
        var lock=clamp((grip-(4-digit)*.14)*4,0,1);
        var bend=tension*(3+(still?0:Math.sin(t*4.6-digit*.77)*4)*(1-lock)+lock*(digit?5:2));
        var y=10+[0,8,11,9,5][digit]-bend;
        c.strokeStyle='#282624';c.lineWidth=4.8;
        c.beginPath();c.moveTo(x,2);c.lineTo(x*1.4,y*.6);c.lineTo(x*1.4-bend,y);c.stroke();
        c.strokeStyle='#908c78';c.lineWidth=3.6;c.stroke();
        c.strokeStyle='#c0b59a';c.lineWidth=.9;c.beginPath();c.moveTo(x-1,2);
        c.lineTo(x*1.4-1,y*.56);c.stroke();
        c.fillStyle='#554d42';c.fillRect(x*1.4-1.4,y*.6,2.8,.86);
        c.strokeStyle='#40352e';c.lineWidth=2.3;
        c.beginPath();c.moveTo(x*1.4-bend,y-2);c.lineTo(x*1.4-bend,y);c.stroke();
      }
      }
      c.restore();
    }
    // Organic radial frost aura + rime crystals if temp_freeze anomaly found (no ugly box!)
    if (lk.checkedTag && lk.tagAnomaly === 'temp_freeze') {
      var frG = c.createRadialGradient(120, 190, 16, 120, 190, 96);
      frG.addColorStop(0, 'rgba(156, 236, 248, 0.24)');
      frG.addColorStop(0.65, 'rgba(120, 214, 236, 0.14)');
      frG.addColorStop(1, 'rgba(120, 214, 236, 0)');
      c.fillStyle = frG;
      c.beginPath();
      c.ellipse(120, 190, 72, 114, 0, 0, Math.PI * 2);
      c.fill();

      // Crisp frost crystal speckles along shroud edges
      c.fillStyle = 'rgba(206, 246, 255, 0.45)';
      var frostPts = [[74,148],[164,154],[69,198],[170,206],[75,252],[165,248],[96,94],[144,96]];
      for (var fi = 0; fi < frostPts.length; fi++) {
        c.fillRect(frostPts[fi][0], frostPts[fi][1], 3, 2);
        c.fillRect(frostPts[fi][0] + 1, frostPts[fi][1] - 1, 1, 4);
      }
    }

    // Breath fog puffs drifting off waking corpse
    for (var p = 0; p < state.breathPuffs.length; p++) {
      var pf = state.breathPuffs[p];
      c.fillStyle = 'rgba(205, 236, 240, ' + clamp(pf.a, 0, 0.7).toFixed(2) + ')';
      c.beginPath(); c.ellipse(pf.x,pf.y,4,2.8,.3,0,Math.PI*2);c.fill();
    }

    // Swaying Damp Toe-Tag tied near lower right edge of tray (visible above bottom deck!)
    var sway = still?0:Math.sin(t * 1.6) * 2.5;
    c.strokeStyle = '#9aa092';
    c.lineWidth = 1;
    c.beginPath();
    c.moveTo(156, 256);
    c.lineTo(164 + sway, 270);
    c.stroke();
    // Wire eyelet, typewritten drawer number and a folded carbon-copy stub.
    c.save();
    c.translate(164+sway,270);
    c.rotate(-.22+sway*.055);
    c.fillStyle='rgba(8,15,16,.6)';c.fillRect(-10,2,28,21);
    c.fillStyle='#9d9681';c.fillRect(-11,0,28,21);
    c.fillStyle='#d1c8ab';c.fillRect(-12,-1,28,20);
    c.fillStyle='#766042';c.fillRect(-2,-1,4,4);
    c.fillStyle='#1f2624';c.fillRect(-1,0,2,2);
    c.fillStyle='#734944';c.fillRect(-11,4,26,1);
    c.font='bold 8px monospace';c.textAlign='left';c.textBaseline='alphabetic';
    c.fillStyle='#26342f';c.fillText('0'+(state.activeLocker+1),-10,13);
    c.fillStyle='#57554e';
    for(var bar=0;bar<5;bar++)c.fillRect(2+bar*2.5,7,bar%2+1,6);
    c.fillStyle=lk.checkedTag?'#974330':'#96876e';c.fillRect(-10,15,19,1);
    c.fillStyle='#a19680';c.beginPath();c.moveTo(10,19);c.lineTo(16,13);c.lineTo(10,13);c.fill();
    if (lk.checkedTag && lk.tagAnomaly === 'blood_tag') {
      c.fillStyle='#7e141ac9';
      c.beginPath();c.ellipse(4,11,6,4,.8,0,6.29);c.fill();
      c.fillRect(5,12,2,7);c.fillRect(-4,7,2,1);
    }
    c.restore();

    c.restore(); // end convulse
    c.restore(); // end slideOff
  }

  // ==================== CANVAS POINTER INTERACTION ====================
  function canvasCoords(ev) {
    var rect = canvas.getBoundingClientRect();
    if(window.KamarStage?.live){
      var scale=Math.max(VW/rect.width,VH/rect.height);
      return {
        x:VW*.5+(ev.clientX-rect.left-rect.width*.5)*scale,
        y:VH*.5+(ev.clientY-rect.top-rect.height*.5)*scale
      };
    }
    return {
      x: ((ev.clientX - rect.left) / rect.width) * VW,
      y: ((ev.clientY - rect.top) / rect.height) * VH
    };
  }

  canvas.addEventListener('pointerdown', function (ev) {
    if (state.phase !== 'playing' || state.paused) return;
    Audio.unlock();
    var pt = canvasCoords(ev);
    state.targetBeamX = clamp(pt.x, 16, VW - 16);
    state.targetBeamY = clamp(pt.y, 24, VH - 36);

    // Direct tap on Locker 01-06 in Wall View selects it (or opens if already selected & not banging)
    if (state.viewMode === 'wall') {
      for (var i = 0; i < 6; i++) {
        var r = LOCKER_RECTS[i];
        if (pt.x >= r.x && pt.x <= r.x + r.w && pt.y >= r.y && pt.y <= r.y + r.h) {
          if (state.activeLocker === i && !(state.bang && state.bang.lockerIdx === i)) {
            openDrawer();
          } else {
            selectLocker(i);
          }
          return;
        }
      }
    }
  });

  canvas.addEventListener('pointermove', function (ev) {
    if (state.phase !== 'playing' || state.paused) return;
    if (ev.buttons === 0 && ev.pointerType === 'mouse') return;
    var pt = canvasCoords(ev);
    state.targetBeamX = clamp(pt.x, 16, VW - 16);
    state.targetBeamY = clamp(pt.y, 24, VH - 36);
  });

  // ==================== SENSOR TOGGLES ====================
  btnMicToggle.addEventListener('click', function () {
    if (!micSensor) return;
    if (micSensor.isEnabled()) {
      micSensor.disable();
      btnMicToggle.classList.remove('active');
      btnMicToggle.setAttribute('aria-pressed', 'false');
      elMicChipLbl.textContent = 'Mic: Mati';
      elMicDot.hidden = true;
    } else {
      micSensor.enable().then(function (res) {
        if (res.ok) {
          btnMicToggle.classList.add('active');
          btnMicToggle.classList.remove('denied');
          btnMicToggle.setAttribute('aria-pressed', 'true');
          elMicChipLbl.textContent = 'Mic: Aktif';
        } else {
          btnMicToggle.classList.add('denied');
          elMicChipLbl.textContent = 'Mic: Ditolak';
        }
      }).catch(function () {
        btnMicToggle.classList.add('denied');
        elMicChipLbl.textContent = 'Mic: Ditolak';
      });
    }
  });

  btnGyroToggle.addEventListener('click', function () {
    if (!gyroSensor) return;
    if (gyroSensor.isEnabled()) {
      gyroSensor.disable();
      btnGyroToggle.classList.remove('active');
      btnGyroToggle.setAttribute('aria-pressed', 'false');
      elGyroChipLbl.textContent = 'Gyro: Mati';
      btnGyroCenter.hidden = true;
    } else {
      gyroSensor.enable().then(function (res) {
        if (res.ok) {
          btnGyroToggle.classList.add('active');
          btnGyroToggle.classList.remove('denied');
          btnGyroToggle.setAttribute('aria-pressed', 'true');
          elGyroChipLbl.textContent = 'Gyro: Aktif';
          btnGyroCenter.hidden = false;
        } else {
          btnGyroToggle.classList.add('denied');
          elGyroChipLbl.textContent = 'Gyro: Off';
        }
      }).catch(function () {
        btnGyroToggle.classList.add('denied');
        elGyroChipLbl.textContent = 'Gyro: Off';
      });
    }
  });

  btnGyroCenter.addEventListener('click', function () {
    if (gyroSensor) gyroSensor.recenter();
  });

  // ==================== EVENT BINDINGS ====================
  btnModeToggle.addEventListener('click', function () {
    state.hardMode = !state.hardMode;
    syncModeUI();
  });

  btnStart.addEventListener('click', generateShift);
  btnRetry.addEventListener('click', generateShift);
  btnReplay.addEventListener('click', generateShift);

  function setMuteState(muted) {
    Audio.setMuted(!!muted);
    saveData.muted = !!muted;
    persistSave(saveData);
    syncMuteUI();
  }

  btnMute.addEventListener('click', function () {
    Audio.unlock();
    setMuteState(!Audio.getMuted());
  });

  function setPauseState(paused) {
    state.paused = !!paused;
    if (state.paused) {
      stopBrace();
      Audio.setPaused(true);
      if (state.phase === 'playing') elModalPause.hidden = false;
    } else {
      Audio.setPaused(false);
      elModalPause.hidden = true;
    }
  }

  btnPause.addEventListener('click', function () {
    if (state.phase !== 'playing') return;
    setPauseState(true);
  });

  function resumeShift() {
    setPauseState(false);
  }
  btnResume.addEventListener('click', resumeShift);
  btnResumeMain.addEventListener('click', resumeShift);

  // Locker 01-06 tabs
  for (var tIdx = 0; tIdx < lockerTabs.length; tIdx++) {
    (function (idx) {
      lockerTabs[idx].addEventListener('click', function () {
        selectLocker(idx);
      });
    })(tIdx);
  }

  // Primary Action Deck
  btnToggleDraw.addEventListener('click', function () {
    if (state.viewMode === 'inspect') closeDrawer(false);
    else openDrawer();
  });

  btnInspectVit.addEventListener('click', startVitalOrShroud);
  btnKamper.addEventListener('click', useKamper);
  btnSeal.addEventListener('click', openSealModal);

  // KUNCI PAKSA Hold-Button with setPointerCapture + lostpointercapture
  btnBraceLock.addEventListener('pointerdown', startBrace);
  btnBraceLock.addEventListener('pointerup', stopBrace);
  btnBraceLock.addEventListener('pointercancel', stopBrace);
  btnBraceLock.addEventListener('lostpointercapture', stopBrace);
  btnBraceLock.addEventListener('contextmenu', function (ev) { ev.preventDefault(); });
  global.addEventListener('blur', stopBrace);

  // Clipboard Dossier Modal
  btnDossier.addEventListener('click', openDossier);
  btnCloseDos.addEventListener('click', closeDossier);
  for (var ct = 0; ct < cpTabs.length; ct++) {
    cpTabs[ct].addEventListener('click', function () {
      var tab = this.getAttribute('data-dtab');
      state.dossierTab = tab;
      for (var x = 0; x < cpTabs.length; x++) {
        cpTabs[x].classList.toggle('active', cpTabs[x].getAttribute('data-dtab') === tab);
      }
      elPanelLockers.hidden = tab !== 'lockers';
      elPanelHand.hidden = tab !== 'handover';
      if (tab === 'handover') elHandoverDot.hidden = true;
      Audio.playPaperFlip();
    });
  }

  // Seal Modal
  btnCloseSeal.addEventListener('click', closeSealModal);
  btnConfirmSeal.addEventListener('click', confirmSeal);

  // Tab-Switch Meta-Horror
  document.addEventListener('visibilitychange', function () {
    if (state.phase !== 'playing' || state.paused) return;
    if (document.hidden) {
      stopBrace();
      document.title = 'loker 0' + (state.possessedIdx + 1) + ' terbuka.';
      state.lastHiddenAt = Date.now();
    } else {
      document.title = formatShiftClock(state.shiftMinutes) + ' — Kamar Jenazah';
      if (Date.now() - state.lastHiddenAt > 1200) {
        state.calm = Math.max(10, state.calm - 5);
        Audio.playWetInhale(0);
        if (proAudio) proAudio.playVocalHorror('whisper_close', 0.85, 0.1, 0.7, 0.85);
        elMetaMsg.textContent = 'kamu sempat keluar dari layar. salah satu pintu loker tadi bergetar sendiri.';
        elOverlayMeta.hidden = false;
        refreshUI();
      }
    }
  });
  btnMetaDismiss.addEventListener('click', function () {
    elOverlayMeta.hidden = true;
  });

  // Full keyboard parity (1-6 lockers, Space open/close, E vital/kafan, K kamper, F hold brace, S segel, B dossier, M mute, P pause)
  document.addEventListener('keydown', function (ev) {
    if (state.phase !== 'playing') return;
    var k = ev.key;
    if (k === 'p' || k === 'P') {
      setPauseState(!state.paused);
      return;
    }
    if (k === 'm' || k === 'M') {
      Audio.unlock();
      setMuteState(!Audio.getMuted());
      return;
    }
    if (k === 'Escape') {
      if (state.paused) setPauseState(false);
      else if (state.dossierOpen) closeDossier();
      else if (state.sealOpen) closeSealModal();
      else if (state.viewMode === 'inspect') closeDrawer(false);
      return;
    }
    if (state.paused) return;
    if (k >= '1' && k <= '6') {
      selectLocker(parseInt(k, 10) - 1);
    } else if (k === 'b' || k === 'B') {
      if (state.dossierOpen) closeDossier(); else openDossier();
    } else if (state.dossierOpen || state.sealOpen) {
      return;
    } else if (k === ' ' || k === 'Enter') {
      ev.preventDefault();
      if(ev.repeat)return;
      if (state.viewMode === 'inspect') closeDrawer(false);
      else openDrawer();
    } else if (k === 'e' || k === 'E' || k === 'v' || k === 'V') {
      if (state.viewMode === 'inspect') startVitalOrShroud();
    } else if (k === 'k' || k === 'K') {
      if (state.viewMode === 'inspect') useKamper();
    } else if (k === 'f' || k === 'F') {
      if (!ev.repeat && state.viewMode === 'wall') startBrace();
    } else if (k === 's' || k === 'S') {
      if (state.viewMode === 'wall') openSealModal();
    }
  });

  document.addEventListener('keyup', function (ev) {
    if (ev.key === 'f' || ev.key === 'F') {
      stopBrace();
    }
  });

  // WarungIndieSDK parent iframe mute & pause hooks
  if (global.WarungIndieSDK && typeof global.WarungIndieSDK.onParentCommand === 'function') {
    global.WarungIndieSDK.onParentCommand('mute', function (muted) {
      setMuteState(muted);
    });
    var ownsParentPause = false;
    global.WarungIndieSDK.onParentCommand('pause', function (paused) {
      if (paused === ownsParentPause || (paused && state.paused)) return;
      ownsParentPause = paused;
      setPauseState(paused);
    });
  }

  // ==================== ANIMATION LOOP ====================
  var lastTs = 0;
  // Director’s Cut pauses the simulation until the investigation resolves.
  var chapter=window.MalamInvestigation('RSUD Melati • halaman belakang','#a5c4cd',function depot(r){
    var row=Math.floor(Math.random()*3),rear=Math.random()<.5,marks=[false,false],pair=['31','13','33'];
    function yard(open){
      return pair.map((num,i)=>'<g transform="translate('+(10+i*104)+' 0)"><path d="M0 126L6 29L24 16H67L85 33L91 126z"/><path d="M12 82L14 38H75L78 82zM45 39V85M4 95H87"/><path opacity=".53" d="M32 79l-5-14l-6-4l7 1l-1-10l3 8l2-13l1 13l5-10l-3 16l4 7M63 81l-8-23l4 6l-2-13l6 10l3-15l1 16l6-5l-4 10l-4 12" fill="currentColor"/><path stroke-width="6" stroke="#a94840" class="pulse" d="M28 19H61"/><text x="24" y="113">B '+num+'</text>'+
        (open===i?'<path d="M22 37L39 61L14 76M73 41L39 61L52 82M37 55L32 68" stroke-width="2"/>':'')+'</g>').join('');
    }
    function hub(){
      r.room('Garasi ambulans',yard(-1),r.haunted?'Ponsel Sari berdering di ketiga mobil. “Jangan pakai ponsel itu, Nak.” Bu Ratih menekan tombol radio.':'“Nak, ini Ratih. Pintu belakang macet. Di sebelah saya ada kantong jenazah yang baru saja duduk.”',
        'Tiga ambulans berembun. Cari nomor kendaraan dan tempat Bu Ratih berlindung.',
        [['log','Pos keamanan',()=>{marks[0]=true;note('Buku keluar','Ratih naik mobil B '+pair[row]+' pukul 02.04. Tulisan pada kaca mobil lain terlihat seperti nomor itu dalam cermin.');}],
         ['radio','Ruang radio',()=>{marks[1]=true;note('Kanal darurat',rear?'“Saya di sebelah tandu. Itu yang di kursi sopir sudah tiga kali menoleh.”':'“Saya pegang setir. Yang di belakang sudah tiga kali minta diantar pulang.”');}],
         ['car','Ambil palu kaca',cars]]);
    }
    function note(room,msg){r.room(room,yard(-1),msg,'Palu darurat sudah retak. Hanya ada satu kesempatan.',[['hub','Ke garasi',hub]]);}
    function cars(){
      if(!marks.every(Boolean))return note('Palu darurat','Aku perlu memeriksa buku keluar dan menghubungi Bu Ratih dulu.');
      r.room('Satu kali pukul',yard(-1),'“Cepat, Nak.” Suara yang sama kini terdengar dari ketiga mobil.',
        'Catatan keamanan • B '+pair[row]+' • '+(rear?'di samping tandu':'memegang setir'),
        pair.map((num,i)=>['van'+num,'Pilih B '+num,()=>smash(i)]));
    }
    function smash(i){
      r.room('Ambulans B '+pair[i],yard(-1),'Kaca depan dan belakang sama-sama berembun. Dua telapak tangan menempel dari dalam.',
        'Pecahkan sisi Bu Ratih untuk menolongnya. Pukulan memadamkan lampu. Pergi diam-diam untuk menunda gedoran.',
        [['front','Kaca depan',()=>strike(i,false)],['rear','Kaca belakang',()=>strike(i,true)],['back','Periksa ulang',hub],['leave','Tinggalkan garasi',()=>r.finish(false,'Tak ada yang memulangkan mobil Bu Ratih. Surat tugasnya masih menunggu tanda tanganmu.')]]);
    }
    function strike(i,side){
      var safe=i===row&&side===rear;
      r.damaged=true;
      r.room('Pecahan di lantai',yard(i),safe?'“Pegang tangan Ibu, Nak.” Bu Ratih berlari keluar tanpa sepatunya.':'Sebuah tangan dingin mengambil palumu. Suara Bu Ratih di radio terputus.',
        'Sekring garasi putus. Lampu loker ikut mati sebentar.',
        [['return','Kembali bertugas',()=>r.finish(safe,safe?'Bu Ratih menunggu di pos satpam dengan dua gelas teh manis.':'Ambulans itu kembali subuh tadi. Bu Ratih sudah memakai gelang jenazah.','glass')]]);
    }
    hub();
  },function(saved,r){
    if(r.damaged){
      state.blackoutTimer=2.15;
      state.calm=Math.max(12,state.calm-(saved?4:12));
      setCaption(saved?'Bu Ratih menelepon satpam. Cahaya senter masih menyala.':'Kaca pecah. Tak ada lagi yang menjawab radio.','anomaly',4);
    }else{state.nextBangTimer+=10;setCaption('Sepuluh detik tanpa gedoran. Di garasi, bel terus berbunyi.',null,4);}
  });
  function frame(ts) {
    if(scope.open){
      if(!lastTs||ts-lastTs>65){scopeView(ts*.001);lastTs=ts;}
      requestAnimationFrame(frame);return;
    }
    if(chapter.active||chapter.cut&&!chapter.done&&(state.phase==='playing'&&!state.paused&&state.procession.done&&state.procession.closing<=0)){
      if(!chapter.active){stopBrace();chapter.enter();}
      requestAnimationFrame(frame);return;
    }
    if (window.Malam?.frame && !window.Malam.frame(ts)) { requestAnimationFrame(frame); return; }
    if (!lastTs) lastTs = ts;
    var dt = (ts - lastTs) / 1000;
    lastTs = ts;
    if (dt > 0.05) dt = 0.05;
    if (dt < 0) dt = 0;

    // Keep the last fully rendered frame behind static sheets.
    if(!state.paused && state.phase!=='victory' && state.phase!=='gameover'){
      update(dt);
      render();
    }
    global.requestAnimationFrame(frame);
  }

  // ==================== BOOTSTRAP ====================
  Audio.setMuted(!!saveData.muted);
  syncMuteUI();
  syncModeUI();
  updateRealClock();
  updateStartMemory();
  setInterval(updateRealClock, 15000);

  if (global.HorrorShare && typeof global.HorrorShare.attachAuto === 'function') {
    global.HorrorShare.attachAuto({
      title: 'SHIFT KAMAR JENAZAH',
      code: 'ARSIP #09',
      ghostKind: 'morgue_face',
      storageKey: STORAGE_KEY
    });
  }

  global.requestAnimationFrame(frame);
})(window);
