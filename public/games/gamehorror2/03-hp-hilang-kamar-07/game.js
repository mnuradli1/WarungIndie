/* ============================================================================
   HP HILANG: KAMAR NO. 7 — Artisanal Found-Phone Forensic Horror Engine
   - Powered by HorrorArtisanal (per-pixel surfaces, 6 FPS uncanny portraits,
     Bayer 4x4 night pass, dust motes, 3-frame lunging scare) + HorrorAudioPro
   - Preserves localStorage key 'hp_hilang_k07_v1' for Anthology Hub & Medals
   - 100% Pure Vanilla JS • Zero External Assets • 60 FPS Portrait 9:16
   ============================================================================ */
(function (global) {
  'use strict';

  var SAVE_KEY = 'hp_hilang_k07_v1';
  var CORRECT_PIN = '0207';
  var PADLOCK_CODE = '4107';
  var NOTE_SECRET_CODE = '0214';

  var AUDIO = global.HorrorAudio;
  var FX = global.HorrorFX || null;
  var ART = global.HorrorArtisanal || null;
  var proAudio = global.HorrorAudioPro ? global.HorrorAudioPro.create('kosan') : null;
  if (AUDIO && typeof AUDIO.attachPro === 'function' && proAudio) {
    AUDIO.attachPro(proAudio);
  }

  var darkAdapt = FX ? FX.createDarkAdaptation() : null;
  var peripheral = FX ? FX.createPeripheralController() : null;

  var DAYS_ID = ['minggu', 'senin', 'selasa', 'rabu', 'kamis', 'jumat', 'sabtu'];
  var MONTHS_ID = ['jan', 'feb', 'mar', 'apr', 'mei', 'jun', 'jul', 'agu', 'sep', 'okt', 'nov', 'des'];
  var DIR_LABELS = [
    'KIRI • JENDELA',
    'TENGAH • PINTU',
    'KANAN • CERMIN'
  ];
  var DIR_PANS = [-0.85, 0, 0.85];
  var DIR_HRTF_X = [-1.25, 0, 1.25];

  var falseCueTimer = 16 + Math.random() * 10;
  var runId = 0;
  var runTimeouts = new Set();
  var runIntervals = new Set();
  var voiceCueTimers = [];

  function addRunTimeout(fn, ms) {
    var expectedRun = runId;
    var id = setTimeout(function () {
      runTimeouts.delete(id);
      if (expectedRun !== runId) return;
      fn();
    }, ms);
    runTimeouts.add(id);
    return id;
  }

  function addRunInterval(fn, ms) {
    var expectedRun = runId;
    var id = setInterval(function () {
      if (expectedRun !== runId) {
        clearInterval(id);
        runIntervals.delete(id);
        return;
      }
      fn();
    }, ms);
    runIntervals.add(id);
    return id;
  }

  function clearVoiceCueTimers() {
    while (voiceCueTimers.length) clearTimeout(voiceCueTimers.pop());
  }

  function addVoiceCueTimeout(fn, ms) {
    var expectedRun = runId;
    var id = setTimeout(function () {
      var idx = voiceCueTimers.indexOf(id);
      if (idx !== -1) voiceCueTimers.splice(idx, 1);
      if (expectedRun !== runId || !state.voice.playingId || state.ended) return;
      fn();
    }, ms);
    voiceCueTimers.push(id);
    return id;
  }

  function clearAllRunTimers() {
    runTimeouts.forEach(function (id) { clearTimeout(id); });
    runTimeouts.clear();
    runIntervals.forEach(function (id) { clearInterval(id); });
    runIntervals.clear();
    clearVoiceCueTimers();
    clearTimeout(pushTimer);
    pushTimer = null;
    clearTimeout(callScheduleTimer);
    callScheduleTimer = null;
    clearTimeout(call2ScheduleTimer);
    call2ScheduleTimer = null;
  }

  var state = {
    started: false,
    unlocked: false,
    ended: false,
    paused: false,
    activeView: 'lock',
    activeChatId: null,
    activePhotoId: null,
    battery: 68,
    sanity: 100,
    startTimeMs: 0,
    elapsedSec: 0,
    pinInput: '',
    padlockInput: '',
    padlockUnlocked: false,
    clues: {
      chat: false,
      gallery: false,
      voice: false
    },
    foundDigits: [null, null, null, null], // [4, 1, 0, 7]
    repelled: 0,
    callTriggered: false,
    call2Triggered: false,
    callType: 'raka',
    callActive: false,
    callConnected: false,
    notesRead: false,
    corruptNoteUnlocked: false,
    frontCamSeen: false,
    frontGhostTimer: 0,
    frontGhostVisible: false,
    camMode: 'rear', // 'rear' | 'front'
    camDir: 1,       // 0 left, 1 center, 2 right
    flashCooldown: 0,
    flashRevealTimer: 0,
    flashBurnTimer: 0,
    flashBurnHit: false,
    flashBurnGhostType: 'kuntilanak',
    flashBurnApproach: 0.4,
    flashBurnDir: 1,
    photoAnimAcc: 0,
    photoInspectX: 120,
    photoInspectY: 136,
    haunt: {
      phase: 'idle', // idle | warning | active | recoil
      timer: 25,
      dir: 1,
      approach: 0,
      ghostType: 'kuntilanak',
      cueTimer: 0
    },
    voice: {
      playingId: null,
      elapsed: 0,
      cueIdx: 0,
      heard: {}
    },
    photosBright: false,
    photosWiped: [false, false, false, false],
    photoProgress: [0, 0, 0, 0],
    photoGrids: [],
    photoFogData: [null, null, null, null],
    scareActive: false,
    scareArchetype: 'kuntilanak',
    scareElapsed: 0,
    scareCallback: null,
    autoTypeBusy: false
  };

  // Pre-baked procedural textures & offscreen staging buffers (zero per-frame GC)
  var surfPlaster = ART ? ART.bakeSurface(240, 320, 'plaster', 17) : null;
  var surfTile = ART ? ART.bakeSurface(240, 320, 'hospital_tile', 31) : null;
  var surfWood = ART ? ART.bakeSurface(240, 320, 'wood', 47) : null;
  var dustBg = ART ? ART.createDustMotes(22, 240, 380) : [];
  var dustCam = ART ? ART.createDustMotes(18, 240, 320) : [];

  var bgOff = document.createElement('canvas');
  bgOff.width = 240; bgOff.height = 380;
  var bgOffCtx = bgOff.getContext('2d', { willReadFrequently: true });
  var bgOutImg = bgOffCtx.createImageData(240, 380);

  var camOff = document.createElement('canvas');
  camOff.width = 240; camOff.height = 320;
  var camOffCtx = camOff.getContext('2d', { willReadFrequently: true });
  var camOutImg = camOffCtx.createImageData(240, 320);

  var photoOff = document.createElement('canvas');
  photoOff.width = 240; photoOff.height = 272;
  var photoOffCtx = photoOff.getContext('2d', { willReadFrequently: true });
  var photoOutImg = photoOffCtx.createImageData(240, 272);

  function localHHMM() {
    var d = new Date();
    return String(d.getHours()).padStart(2, '0') + ':' + String(d.getMinutes()).padStart(2, '0');
  }

  function localDateID() {
    var d = new Date();
    return DAYS_ID[d.getDay()] + ', ' + d.getDate() + ' ' + MONTHS_ID[d.getMonth()];
  }

  // ==================== AUTHENTIC LOWERCASE INDONESIAN NARRATIVE ====================
  function createInitialChats() {
    return {
      grup: {
        id: 'grup',
        name: 'kosan melati lt.2',
        sub: 'bu ratna, dimas, sari, raka',
        avatar: 'KM',
        creepy: false,
        unread: 2,
        stage: 0,
        done: false,
        messages: [
          { from: 'in', sender: 'dimas (k.03)', text: 'eh ada yg liat raka gak? dari selasa pintunya nutup terus, tapi tiap jam 2 suka ada suara garukan pelan dari kamar 07.', time: '01:12' },
          { from: 'in', sender: 'sari (k.05)', text: 'merinding sumpah. semalem bau melati basah kenceng banget depan pintunya, padahal gak ada yg nanem di sini.', time: '01:18' },
          { from: 'in', sender: 'bu ratna', text: 'sudah tidur saja. kalau dengar ketukan tiga kali di pintu malam-malam, jangan dibuka dan jangan disahuti.', time: '01:25' }
        ],
        branches: [
          {
            options: [
              'aku di dalam kamar 07. pintunya dirantai dari dalam.',
              'sebelum raka, siapa yg nempatin kamar 07?'
            ],
            replies: [
              { delay: 900, sender: 'dimas (k.03)', text: 'hah? ini bukan raka ya? kok kamu pegang hp-nya? raka udah 3 hari gak keluar kamar.' },
              { delay: 2050, sender: 'sari (k.05)', text: 'dulu kamar 07 ditempati mbak laras. dia meninggal sendirian di kamar mandi dalam situ. sejak itu tiap lewat jam 02:07 selalu ada yg ngetuk.' },
              { delay: 3300, sender: 'dimas (k.03)', text: 'raka pernah cerita, kode gembok rantai pintu dia sembunyiin di 4 foto galeri hp-nya. katanya kacanya berembun, harus diusap dulu baru angkanya keliatan.' }
            ]
          },
          {
            options: [
              'barusan ada langkah kaki berhenti di depan pintu.',
              'selain kode gembok, ada hal lain yg raka tinggalin?'
            ],
            replies: [
              { delay: 950, sender: 'sari (k.05)', text: 'coba dengerin rekaman suara di hp itu. malam terakhir raka sempat rekam pesan.' },
              { delay: 2200, sender: 'dimas (k.03)', text: 'sama siapin kamera hp. kalau jangkrik di luar mendadak mati, arahin kamera ke sudut kamar terus tembak flash. jangan lupa cek kamera depan juga kadang aneh.' }
            ]
          },
          {
            options: [
              'tadi bu ratna ngechat aku soal kamar 07.',
              'di catatan raka ada file rusak, isinya soal bu ratna.'
            ],
            replies: [
              { delay: 950, sender: 'dimas (k.03)', text: 'bentar... bu ratna kan lagi pulang kampung ke solo dari minggu lalu. di sana sinyal susah.' },
              { delay: 2300, sender: 'sari (k.05)', text: 'terus barusan yg chat kamu pakai nama bu ratna siapa?', creepy: true, sfx: 'musicBox' }
            ]
          }
        ]
      },
      ratna: {
        id: 'ratna',
        name: 'bu ratna (ibu kos)',
        sub: 'terakhir dilihat 02:07',
        avatar: 'BR',
        creepy: false,
        unread: 1,
        stage: 0,
        done: false,
        messages: [
          { from: 'in', sender: 'bu ratna', text: 'raka, pin hp kamu masih gabungan jam 02 sama nomor kamar (0207) kan? lampu lorong jangan lupa dimatikan.', time: '00:40' },
          { from: 'in', sender: 'bu ratna', text: 'rantai di balik pintu jangan dibuka sembarangan sebelum subuh ya.', time: '01:55' }
        ],
        branches: [
          {
            options: [
              'bu, saya bukan raka. saya terkunci di kamar 07.',
              'bu, ada orang di dalam kamar ini. tolong bukakan.'
            ],
            replies: [
              { delay: 900, sender: 'bu ratna', text: 'kamu masuk kamar 07? pelan-pelan, jangan ribut.' },
              { delay: 2100, sender: 'bu ratna', text: 'kalau jangkrik di luar berhenti bunyi, langsung buka kamera lalu tembak flash ke arah suaranya. dia gak tahan cahaya.' }
            ]
          },
          {
            options: [
              'ibu bisa ke lantai 2 sekarang bawa kunci cadangan?',
              'kenapa foto-foto di galeri hp ini berembun semua?'
            ],
            replies: [
              { delay: 1100, sender: 'bu ratna', text: 'sebentar. kamu yakin sekarang ada di kamar 07 kosan melati?' },
              { delay: 2450, sender: 'bu ratna', text: 'kamar 07 sudah dikosongkan sejak tiga tahun lalu setelah laras. di sini tidak pernah ada anak kos bernama raka.', creepy: true, sfx: 'pelog' }
            ]
          },
          {
            options: [
              'anak kos bilang ibu lagi di solo. kamu siapa?',
              'kalau raka gak ada, terus ini hp siapa?'
            ],
            replies: [
              { delay: 1050, sender: 'bu ratna', text: 'tidak usah keluar. di dalam situ lebih dingin.', creepy: true, sfx: 'bedCreak' },
              { delay: 2300, sender: 'bu ratna', text: 'sebentar lagi ibu telepon. diangkat ya.', creepy: true, sfx: 'whisper' }
            ]
          }
        ]
      },
      unknown: {
        id: 'unknown',
        name: 'kamar 07',
        sub: '+62 813-0207-XXXX',
        avatar: '07',
        creepy: true,
        unread: 1,
        stage: 0,
        done: false,
        messages: [
          { from: 'in', sender: 'kamar 07', text: 'sudah jam ' + localHHMM() + '. kenapa kamu masih buka-buka hp ini.', time: '02:07', creepy: true }
        ],
        branches: [
          {
            options: [
              'ini raka?',
              'siapa yg di luar pintu?'
            ],
            replies: [
              { delay: 1000, sender: 'kamar 07', text: 'aku di balik pintu. buka saja rantainya terus keluar. matikan flashnya, mataku perih.', creepy: true, sfx: 'whisper' }
            ]
          },
          {
            options: [
              'aku sudah dengar rekaman aslinya.',
              'aku gak bakal matiin flash.'
            ],
            replies: [
              { delay: 1100, sender: 'kamar 07', text: 'coba lihat cermin sebelah kanan. atau buka kamera depan.', creepy: true, sfx: 'knockRight' }
            ]
          },
          {
            options: [
              'aku sudah tahu soal laras dan 4 foto di galeri.',
              'sebentar lagi aku keluar dari sini.'
            ],
            replies: [
              { delay: 1000, sender: 'kamar 07', text: 'jangan dilap kacanya. jangan pakai flash. aku sudah di belakang bahumu.', creepy: true, sfx: 'doorScratch' }
            ]
          }
        ]
      }
    };
  }

  var chats = createInitialChats();

  var PHOTOS = [
    {
      id: 0,
      file: 'IMG_20211107_0207.JPG',
      stamp: '07/11/2021 02:07',
      title: 'lorong lantai 2',
      digit: '4',
      caption: 'lampu neon lorong hampir mati. ada sesuatu berdiri di ujung koridor, dan goresan tipis di dinding kanan.',
      revealNote: 'digit pertama tergores di tembok lorong: 4'
    },
    {
      id: 1,
      file: 'IMG_20211107_0211.JPG',
      stamp: '07/11/2021 02:11',
      title: 'cermin kamar mandi',
      digit: '1',
      caption: 'uap lembap menutup kaca cermin dalam kamar 07. usap embunnya pelan kalau mau lihat pantulan di belakang.',
      revealNote: 'digit kedua terukir di uap kaca: 1'
    },
    {
      id: 2,
      file: 'IMG_20211107_0214.JPG',
      stamp: '07/11/2021 02:14',
      title: 'jendela belakang',
      digit: '0',
      caption: 'hujan tipis di kaca berteralis. daun pisang luar bergoyang padahal udara mati. (waktu foto: 0214)',
      revealNote: 'digit ketiga terlihat di kusen bawah: 0'
    },
    {
      id: 3,
      file: 'IMG_20211107_0219.JPG',
      stamp: '07/11/2021 02:19',
      title: 'kolong ranjang 07',
      digit: '7',
      caption: 'dipan besi tua dengan kelambu robek. usap bagian gelap dan naikkan EV untuk memeriksa kolong ranjang.',
      revealNote: 'digit keempat tergores di tembok dekat ranjang: 7'
    }
  ];

  var DIARY_NOTES = [
    {
      id: 'n1',
      date: '04 nov • 23:14 wib',
      title: 'malam pertama di kamar 07',
      body: 'akhirnya dapat kos murah dekat kampus. kamar no. 7 agak lembap dan ada bau melati samar, padahal jendela belakang terkunci. waktu pasang sprei, ada bekas cakaran tipis di besi kolong ranjang.'
    },
    {
      id: 'n2',
      date: '05 nov • 01:52 wib',
      title: 'cermin & kamera depan',
      body: 'tiap lewat jam satu malam, anjing di gang belakang melolong panjang. tadi waktu nyalain kamera depan di kamar mandi, layar sempat ngeglitch—kelihatan ada orang berdiri persis di belakang bahuku. pas noleh, kosong.'
    },
    {
      id: 'n3',
      date: '06 nov • 02:07 wib',
      title: 'rantai pintu & 4 foto',
      body: 'pintuku digaruk dari luar dan dipan kasur berderit pelan. aku pasang rantai gembok di pintu dan nyimpan 4 angka kodenya di foto galeri (urut: lorong, cermin, jendela, ranjang) biar aku gak lupa.'
    },
    {
      id: 'n4',
      date: '07 nov • 02:14 wib',
      title: '[berkas rusak] jangan percaya bu ratna',
      lockedTitle: '[berkas terkunci — kode 4 digit]',
      lockedBody: 'catatan terakhir terkunci embun. usap minimal 2 foto di galeri — atau masukkan jam foto jendela (4 digit) untuk membuka paksa.',
      corrupted: true,
      body: 'bu ratna sudah di solo sejak minggu lalu. tadi dia nelepon nyuruh buka pintu tanpa flash, lalu suaranya pecah jadi garukan kuku. dia meniru suara orang yg kita kenal. satu-satunya cara keluar: buka gembok 4107, lalu tembak flash kamera ke celah pintu dulu sebelum melangkah. kalau kamu baca ini, berarti hp-ku sudah di tanganmu.'
    }
  ];

  var VOICE_NOTES = [
    {
      id: 'rec1',
      title: 'VN_01 — langkah di lorong',
      meta: '01:45 wib • 00:12',
      duration: 12,
      cues: [
        { t: 0.2, text: '[suara hujan tipis, anjing jauh melolong] "ini raka, kamar 07. tiap jam segini ada langkah kaki pelan bolak-balik depan pintu..."', sfx: 'dogFootsteps' },
        { t: 4.1, text: '[garukan kayu... tok, tok, tok] "tuh kan. digaruk terus diketuk tiga kali. tapi dari celah bawah pintu gak ada bayangan kaki."', sfx: 'scratchKnock' },
        { t: 8.2, text: '"jangan pernah disahuti. sekali kamu jawab, pintunya bukan punya kamu lagi."', sfx: 'whisperLeft' }
      ]
    },
    {
      id: 'rec2',
      title: 'VN_02 — lemari kanan',
      meta: '02:07 wib • 00:12',
      duration: 12,
      cues: [
        { t: 0.2, text: '[besi ranjang berderit pelan] "bau melatinya makin tajam. kasur di sebelahku barusan amblas kayak ada yg duduk."', sfx: 'bedPelog' },
        { t: 4.0, text: '[nada pelog tipis dari jauh] "lemari kanan kebuka sedikit. aku gak berani matiin layar hp."', sfx: 'musicBoxPelog' },
        { t: 8.0, text: '"empat angka gembok ada di foto galeri. usap embunnya urut: lorong, cermin, jendela, ranjang."', sfx: 'static' }
      ]
    },
    {
      id: 'rec3',
      title: 'VN_03 — sebelum buka pintu',
      meta: '02:13 wib • 00:12',
      duration: 12,
      cues: [
        { t: 0.2, text: '[napas cepat, statis pita] "kalau kamu nemu hp ini, dengerin. dia bisa niru suaraku atau suara bu ratna dari balik pintu."', sfx: 'heartCreak' },
        { t: 4.2, text: '[kuku menggaruk pelan di kayu] "waktu gembok kebuka, jangan langsung lari keluar walau suaranya minta tolong."', sfx: 'scratchWhisper' },
        { t: 8.2, text: '"tembak flash kamera ke celah pintu dulu. kalau nggak, lorongnya bakal muter balik ke— [statis putus]"', sfx: 'cut' }
      ]
    }
  ];

  // ==================== DOM REFERENCES ====================
  var $ = function (id) { return document.getElementById(id); };
  var dom = {
    phoneFrame: $('phone-frame'),
    bgCanvas: $('bg-stage-canvas'),
    scareCanvas: $('scare-canvas'),
    vignette: $('vignette-overlay'),
    glitch: $('glitch-overlay'),
    flash: $('flash-overlay'),
    pushBanner: $('push-banner'),
    pushIcon: $('push-icon'),
    pushApp: $('push-app'),
    pushTime: $('push-time'),
    pushTitle: $('push-title'),
    pushText: $('push-text'),
    screenSplash: $('screen-splash'),
    returningNote: $('returning-note'),
    splashEndCount: $('splash-end-count'),
    splashEndPills: $('splash-end-pills'),
    btnPowerOn: $('btn-power-on'),
    splashClock: $('splash-clock'),
    osShell: $('os-shell'),
    statusClock: $('status-clock'),
    statusCarrier: $('status-carrier'),
    btnMute: $('btn-mute'),
    icoSndOn: $('ico-snd-on'),
    icoSndOff: $('ico-snd-off'),
    signalBars: $('signal-bars'),
    batteryWrap: $('battery-wrap'),
    batteryPct: $('battery-pct'),
    batteryFill: $('battery-fill'),
    hauntStrip: $('haunt-strip'),
    hauntStripText: $('haunt-strip-text'),
    lockTime: $('lock-time'),
    lockDate: $('lock-date'),
    pinPrompt: $('pin-prompt'),
    pinDots: $('pin-dots'),
    pinPad: $('pin-pad'),
    homeTime: $('home-time'),
    homeTip: $('home-tip'),
    sanityPct: $('sanity-pct'),
    sanityFill: $('sanity-fill'),
    clueCount: $('clue-count'),
    pillChat: $('pill-chat'),
    pillGallery: $('pill-gallery'),
    pillVoice: $('pill-voice'),
    codePreview: $('code-preview'),
    badgeChat: $('badge-chat'),
    badgeGallery: $('badge-gallery'),
    badgeVoice: $('badge-voice'),
    badgeCamera: $('badge-camera'),
    badgeNotes: $('badge-notes'),
    camTileSub: $('cam-tile-sub'),
    tileCamIcon: $('tile-camera-icon'),
    btnOpenDoor: $('btn-open-door'),
    doorCardSub: $('door-card-sub'),
    navBack: $('nav-back'),
    navHome: $('nav-home'),
    navCam: $('nav-cam'),
    chatBack: $('chat-back'),
    chatHdrTitle: $('chat-hdr-title'),
    chatHdrSub: $('chat-hdr-sub'),
    chatList: $('chat-list'),
    chatThread: $('chat-thread'),
    chatMessages: $('chat-messages'),
    chatTyping: $('chat-typing'),
    chatComposer: $('chat-composer'),
    chatComposerText: $('chat-composer-text'),
    chatReplies: $('chat-replies'),
    galBack: $('gal-back'),
    galHdrTitle: $('gal-hdr-title'),
    galHdrSub: $('gal-hdr-sub'),
    galGrid: $('gal-grid'),
    galViewer: $('gal-viewer'),
    photoStage: $('photo-stage'),
    photoBaseCanvas: $('photo-base-canvas'),
    photoFogCanvas: $('photo-fog-canvas'),
    photoWipeHint: $('photo-wipe-hint'),
    photoFoundBadge: $('photo-found-badge'),
    photoTitle: $('photo-title'),
    photoProgress: $('photo-progress'),
    photoCaption: $('photo-caption'),
    btnPhotoBright: $('btn-photo-bright'),
    btnPhotoBrightTxt: $('btn-photo-bright-txt'),
    btnPhotoReset: $('btn-photo-reset'),
    voiceBack: $('voice-back'),
    vvStatus: $('vv-status'),
    vvTimer: $('vv-timer'),
    voiceCanvas: $('voice-canvas'),
    voiceTranscript: $('voice-transcript'),
    voiceList: $('voice-list'),
    camDirLabel: $('cam-dir-label'),
    camFlashState: $('cam-flash-state'),
    btnCamFlip: $('btn-cam-flip'),
    camFlipLabel: $('cam-flip-label'),
    camDirTabs: $('cam-dir-tabs'),
    camStage: $('cam-stage'),
    camCanvas: $('cam-canvas'),
    camRadarLeft: $('cam-radar-left'),
    camRadarTop: $('cam-radar-top'),
    camRadarRight: $('cam-radar-right'),
    camPanLeft: $('cam-pan-left'),
    camPanRight: $('cam-pan-right'),
    camThreatHint: $('cam-threat-hint'),
    camStatusMsg: $('cam-status-msg'),
    btnCamFlash: $('btn-cam-flash'),
    notesBack: $('notes-back'),
    notesHdrSub: $('notes-hdr-sub'),
    notesList: $('notes-list'),
    doorBack: $('door-back'),
    doorPadlockStage: $('door-padlock-stage'),
    doorChecklist: $('door-checklist'),
    padlockDisplay: $('padlock-display'),
    padlockGrid: $('padlock-grid'),
    padlockFeedback: $('padlock-feedback'),
    doorClimaxStage: $('door-climax-stage'),
    btnChoiceFlash: $('btn-choice-flash'),
    btnChoiceRun: $('btn-choice-run'),
    callOverlay: $('call-overlay'),
    callStatus: $('call-status'),
    callAvatar: $('call-avatar'),
    callName: $('call-name'),
    callNumber: $('call-number'),
    callCaption: $('call-caption'),
    callActions: $('call-actions'),
    btnCallAccept: $('btn-call-accept'),
    btnCallDecline: $('btn-call-decline'),
    btnCallHangup: $('btn-call-hangup'),
    screenEnding: $('screen-ending'),
    endingBadge: $('ending-badge'),
    endingTitle: $('ending-title'),
    endingDesc: $('ending-desc'),
    endingTip: $('ending-tip'),
    endingStats: $('ending-stats'),
    endingEndCount: $('ending-end-count'),
    endingEndPills: $('ending-end-pills'),
    btnReplay: $('btn-replay')
  };

  // ==================== SAVE / PERSISTENCE (PRESERVED KEY) ====================
  function normalizeEndings(rawEndings) {
    var list = [];
    if (Array.isArray(rawEndings)) {
      ['escape', 'trap', 'gameover'].forEach(function (k) {
        if (rawEndings.indexOf(k) !== -1) list.push(k);
      });
    } else if (rawEndings && typeof rawEndings === 'object') {
      ['escape', 'trap', 'gameover'].forEach(function (k) {
        if (rawEndings[k]) list.push(k);
      });
    }
    return list;
  }

  function hasEnding(save, key) {
    return normalizeEndings(save && save.endings).indexOf(key) !== -1;
  }

  function loadSave() {
    try {
      var raw = localStorage.getItem(SAVE_KEY);
      if (raw) {
        var parsed = JSON.parse(raw);
        parsed.endings = normalizeEndings(parsed.endings);
        return parsed;
      }
    } catch (_) {}
    return { plays: 0, wins: 0, deaths: 0, endings: [] };
  }

  function writeSave(mutator) {
    var data = loadSave();
    mutator(data);
    data.endings = normalizeEndings(data.endings);
    try { localStorage.setItem(SAVE_KEY, JSON.stringify(data)); } catch (_) {}
    return data;
  }

  function renderEndingCollection() {
    var save = loadSave();
    var hasEsc = hasEnding(save, 'escape');
    var hasTrap = hasEnding(save, 'trap');
    var hasOver = hasEnding(save, 'gameover');
    var count = (hasEsc ? 1 : 0) + (hasTrap ? 1 : 0) + (hasOver ? 1 : 0);
    var html =
      '<span class="es-pill ' + (hasEsc ? 'unlocked' : '') + '">' + (hasEsc ? 'selamat' : '---') + '</span>' +
      '<span class="es-pill ' + (hasTrap ? 'unlocked trap' : '') + '">' + (hasTrap ? 'terjebak' : '---') + '</span>' +
      '<span class="es-pill ' + (hasOver ? 'unlocked bad' : '') + '">' + (hasOver ? 'padam' : '---') + '</span>';
    if (dom.splashEndCount) dom.splashEndCount.textContent = count + ' / 3';
    if (dom.splashEndPills) dom.splashEndPills.innerHTML = html;
    if (dom.endingEndCount) dom.endingEndCount.textContent = count + ' / 3';
    if (dom.endingEndPills) dom.endingEndPills.innerHTML = html;
  }

  function renderReturningNote() {
    renderEndingCollection();
    var save = loadSave();
    if (!save.plays) return;
    var msg = '';
    if (hasEnding(save, 'escape')) {
      msg = 'catatan sistem: kamu pernah keluar dari kamar 07. tapi ponsel ini kembali menyala di tanganmu pukul ' + localHHMM() + '.';
    } else if (hasEnding(save, 'trap')) {
      msg = 'catatan sistem: lorong itu memutar balik. dengar rekaman ketiga sebelum melepas rantai.';
    } else if (save.deaths > 0) {
      msg = 'catatan sistem: layar ini sudah padam ' + save.deaths + 'x. saat jangkrik berhenti, segera buka kamera.';
    } else {
      msg = 'terakhir dibuka pukul ' + (save.lastSeen || localHHMM()) + '. kamar 07 masih menunggu.';
    }
    dom.returningNote.textContent = msg;
    dom.returningNote.classList.remove('hidden');
  }

  function updateClocks() {
    var hhmm = localHHMM();
    var dateStr = localDateID();
    dom.splashClock.textContent = hhmm + ' WIB';
    dom.statusClock.textContent = hhmm;
    dom.lockTime.textContent = hhmm;
    dom.lockDate.textContent = dateStr + ' • kamar 07';
    dom.homeTime.textContent = hhmm;
  }

  function syncMuteIcon() {
    var m = AUDIO.muted;
    dom.icoSndOn.classList.toggle('hidden', m);
    dom.icoSndOff.classList.toggle('hidden', !m);
  }

  // ==================== VISIBILITY META-HORROR ====================
  document.addEventListener('visibilitychange', function () {
    if (!state.unlocked || state.ended) return;
    if (document.hidden) {
      document.title = 'jangan tinggalkan kamar 07...';
    } else {
      document.title = 'HP HILANG: KAMAR NO. 7';
      AUDIO.playNotif(true);
      AUDIO.vibrate([80, 60, 120], 'light');
      showPush({
        app: 'KAMAR 07',
        title: 'layar sempat ditinggal',
        text: 'pukul ' + localHHMM() + '. aku masih berdiri di belakangmu.',
        urgent: true,
        target: 'chat:unknown'
      });
      var unk = chats.unknown;
      if (unk && unk.messages.length < 10) {
        unk.messages.push({
          from: 'in',
          sender: 'kamar 07',
          text: 'tadi kamu keluar dari layar. jangan coba-coba matikan hp ini.',
          time: localHHMM(),
          creepy: true
        });
        unk.unread++;
        updateHomeHUD();
        if (state.activeView === 'chat' && state.activeChatId === 'unknown') {
          renderChatThread('unknown');
        }
      }
    }
  });

  // ==================== PUSH BANNER & SCREEN FX ====================
  var pushTimer = null;
  var pushTarget = null;
  function showPush(opts) {
    pushTarget = opts.target || null;
    dom.pushApp.textContent = opts.app || 'SISTEM';
    dom.pushTime.textContent = localHHMM();
    dom.pushTitle.textContent = opts.title || '';
    dom.pushText.textContent = opts.text || '';
    dom.pushBanner.classList.toggle('urgent', !!opts.urgent);
    dom.pushBanner.classList.add('show');
    clearTimeout(pushTimer);
    pushTimer = setTimeout(function () {
      dom.pushBanner.classList.remove('show');
    }, opts.urgent ? 5200 : 3800);
  }

  dom.pushBanner.addEventListener('click', function () {
    dom.pushBanner.classList.remove('show');
    if (!state.unlocked || state.ended || !pushTarget) return;
    AUDIO.playClick();
    if (pushTarget === 'camera') openView('camera');
    else if (pushTarget.indexOf('chat:') === 0) {
      openView('chat');
      openChatThread(pushTarget.split(':')[1]);
    } else if (pushTarget === 'door') openView('door');
    else if (pushTarget === 'notes') openView('notes');
  });

  function triggerGlitch(ms) {
    dom.glitch.classList.add('active');
    addRunTimeout(function () { dom.glitch.classList.remove('active'); }, ms || 280);
  }

  function triggerFlashPop() {
    dom.flash.classList.add('pop');
    addRunTimeout(function () { dom.flash.classList.remove('pop'); }, 65);
  }

  // ==================== 0.35s DREAD-BEAT + 3-FRAME LUNGING SCARE ====================
  function triggerArtisanalScare(archetype, onDone) {
    if (state.scareActive) return;
    state.scareActive = true;
    state.scareArchetype = archetype || 'kuntilanak';
    state.scareElapsed = 0;
    state.scareCallback = onDone || null;

    // Hide all HUD / modals / call overlays immediately during dread-beat & jumpscare
    clearTimeout(pushTimer);
    dom.pushBanner.classList.remove('show');
    dom.hauntStrip.classList.add('hidden');
    if (state.callActive) closeCallOverlay();

    // 0.35s vacuum silence dread-beat before the face slams the lens
    AUDIO.triggerVacuumSilence(0.42);
    AUDIO.playHeartbeat(0.35);

    addRunTimeout(function () {
      if (!state.scareActive) return;
      dom.scareCanvas.classList.remove('hidden');
      AUDIO.playScareImpact();
      if (proAudio) proAudio.playVocalHorror('shriek_scare', 0, 0, -0.15, 1.0);
      triggerFlashPop();
    }, 350);
  }

  function updateScareCanvas(dt) {
    if (!state.scareActive) return;
    state.scareElapsed += dt;
    if (state.scareElapsed < 0.35) return;

    var scareDur = 0.85;
    var prog = (state.scareElapsed - 0.35) / scareDur;
    var ctx = dom.scareCanvas.getContext('2d');
    if (ART) {
      ART.drawLungingScare(ctx, 240, 380, state.scareArchetype, Math.min(1, prog));
    } else {
      ctx.fillStyle = '#090203';
      ctx.fillRect(0, 0, 240, 380);
    }

    if (prog >= 1.0) {
      state.scareActive = false;
      dom.scareCanvas.classList.add('hidden');
      var cb = state.scareCallback;
      state.scareCallback = null;
      if (cb) cb();
    }
  }

  // ==================== LIVE ANIMATED WALLPAPER / SPLASH CANVAS ====================
  function getWallpaperEscalation() {
    if (!state.started) return 0;
    var wiped = state.photosWiped.filter(Boolean).length;
    if (state.sanity <= 50 || wiped >= 3 || state.frontCamSeen) return 2;
    if (wiped >= 1 || state.clues.chat || state.clues.voice) return 1;
    return 0;
  }

  var bgFrameAcc = 0;
  function renderBackgroundStage(dt, t) {
    // Only render live wallpaper when visible (splash, lock, or home)
    var bgVisible = !state.started || state.activeView === 'lock' || state.activeView === 'home';
    if (!bgVisible) return;

    bgFrameAcc += dt;
    if (bgFrameAcc < 0.05) return; // 20Hz atmospheric wallpaper saves CPU while staying buttery
    var stepDt = bgFrameAcc;
    bgFrameAcc = 0;

    var W = 240, H = 380;
    var ctx = bgOffCtx;
    ctx.fillStyle = '#0a0c10';
    ctx.fillRect(0, 0, W, H);

    var stage = getWallpaperEscalation();
    if (surfPlaster) {
      ctx.drawImage(surfPlaster, 0, 0, W, H);
    }

    // Kamar 07 dimly lit room perspective (window on left, door on right)
    ctx.fillStyle = 'rgba(4, 6, 9, 0.72)';
    ctx.fillRect(0, 0, W, H);

    // Ceiling corner & floor perspective lines
    ctx.strokeStyle = 'rgba(130, 140, 150, 0.12)';
    ctx.lineWidth = 1;
    ctx.beginPath();
    ctx.moveTo(0, 56); ctx.lineTo(240, 56);
    ctx.moveTo(0, 314); ctx.lineTo(240, 314);
    ctx.stroke();

    // Window pane on left with swaying moonlight & subtle rain streaks
    ctx.fillStyle = '#0b141e';
    ctx.fillRect(18, 72, 74, 118);
    ctx.strokeStyle = '#1b2026';
    ctx.lineWidth = 3;
    ctx.strokeRect(18, 72, 74, 118);
    ctx.fillStyle = '#101418';
    ctx.fillRect(53, 72, 3, 118);
    ctx.fillRect(18, 128, 74, 3);

    // Rain streaks on glass
    ctx.strokeStyle = 'rgba(170, 200, 220, 0.22)';
    ctx.lineWidth = 1;
    for (var r = 0; r < 10; r++) {
      var rx = 22 + ((r * 19 + t * 18) % 66);
      var ry = 76 + ((r * 29 + t * 55) % 106);
      ctx.beginPath(); ctx.moveTo(rx, ry); ctx.lineTo(rx - 2, ry + 8); ctx.stroke();
    }

    // Door frame on right
    ctx.fillStyle = '#100c0b';
    ctx.fillRect(138, 70, 84, 244);
    ctx.strokeStyle = '#241e1a';
    ctx.lineWidth = 2;
    ctx.strokeRect(138, 70, 84, 244);

    // Escalation stage visuals
    var gFrame = Math.floor(t * 6) % 2;
    if (stage === 0) {
      // Faint silhouette occasionally drifting past window on start veil
      var drift = Math.sin(t * 0.45);
      if (drift > 0.55 && ART) {
        var sp0 = ART.bakePortrait('shadow', gFrame);
        ctx.save();
        ctx.globalAlpha = (drift - 0.55) * 1.1;
        ctx.drawImage(sp0, 26, 94, 58, 74);
        ctx.restore();
      }
    } else if (stage === 1) {
      // Door slightly ajar, narrow dark crack + pale face peering
      ctx.fillStyle = '#020203';
      ctx.fillRect(138, 70, 18, 244);
      if (ART) {
        var sp1 = ART.bakePortrait('kuntilanak', gFrame);
        ctx.save();
        ctx.globalAlpha = 0.62;
        ctx.drawImage(sp1, 116, 118, 64, 84);
        ctx.restore();
      }
    } else {
      // Stage 2: Wallpaper silently replaced with a creepy photo of YOU holding a phone!
      ctx.fillStyle = '#07080b';
      ctx.fillRect(0, 0, W, H);
      if (surfPlaster) {
        ctx.save();
        ctx.globalAlpha = 0.42;
        ctx.drawImage(surfPlaster, 0, 0, W, H);
        ctx.restore();
      }
      // Pale entity right behind your shoulder
      if (ART) {
        var sp2 = ART.bakePortrait('kuntilanak', gFrame);
        ctx.save();
        ctx.globalAlpha = 0.84;
        ctx.drawImage(sp2, 108, 74, 96, 124);
        ctx.restore();
      }
      // Dark foreground silhouette of player holding glowing screen
      ctx.fillStyle = '#050608';
      ctx.beginPath(); ctx.ellipse(98, 204, 34, 42, 0, 0, Math.PI * 2); ctx.fill();
      ctx.beginPath(); ctx.ellipse(96, 324, 84, 78, 0, Math.PI, Math.PI * 2); ctx.fill();
      var phGlow = ctx.createRadialGradient(131, 239, 3, 131, 239, 44);
      phGlow.addColorStop(0, 'rgba(182, 214, 234, 0.42)');
      phGlow.addColorStop(1, 'rgba(182, 214, 234, 0)');
      ctx.fillStyle = phGlow;
      ctx.fillRect(86, 194, 90, 90);
      ctx.fillStyle = 'rgba(202, 224, 240, 0.56)';
      ctx.fillRect(122, 224, 18, 30);
    }

    if (ART) {
      ART.updateAndDrawDust(ctx, dustBg, stepDt, t, W, H, 'rgba(210, 204, 192, 0.34)');
      var panic = state.haunt.phase === 'active' ? 0.72 : (state.sanity <= 50 ? 0.5 : 0.14);
      var beamX = stage === 2 ? 132 : (56 + Math.sin(t * 0.55) * 14);
      var beamY = stage === 2 ? 168 : 138;
      ART.renderNightPass(bgOffCtx, dom.bgCanvas.getContext('2d'), bgOutImg, {
        mode: stage === 2 ? 'crt' : 'flashlight',
        beamCx: beamX,
        beamCy: beamY,
        beamRadius: 175,
        beamPower: state.started ? 0.85 : 1.05,
        ambient: 0.22,
        panic: panic,
        time: t
      });
    } else {
      dom.bgCanvas.getContext('2d').drawImage(bgOff, 0, 0);
    }
  }

  // ==================== VIEW ROUTER & HUD ====================
  function openView(viewName) {
    if (state.ended) return;
    if (viewName !== 'lock' && !state.unlocked) return;
    state.activeView = viewName;
    document.querySelectorAll('.os-view').forEach(function (el) {
      el.classList.remove('active');
    });
    var target = $('view-' + viewName);
    if (target) target.classList.add('active');

    if (viewName === 'home') {
      updateHomeHUD();
    } else if (viewName === 'chat') {
      if (state.activeChatId) renderChatThread(state.activeChatId);
      else renderChatList();
    } else if (viewName === 'gallery') {
      if (state.activePhotoId !== null) openPhotoViewer(state.activePhotoId);
      else renderGalleryGrid();
    } else if (viewName === 'voice') {
      renderVoiceList();
    } else if (viewName === 'camera') {
      updateCameraUI();
    } else if (viewName === 'notes') {
      renderNotesScreen();
    } else if (viewName === 'door') {
      renderDoorScreen();
    }
    updateHauntUI();
  }

  function updateHomeHUD() {
    var count = (state.clues.chat ? 1 : 0) + (state.clues.gallery ? 1 : 0) + (state.clues.voice ? 1 : 0);
    dom.clueCount.textContent = count + ' / 3';
    dom.pillChat.classList.toggle('done', state.clues.chat);
    dom.pillGallery.classList.toggle('done', state.clues.gallery);
    dom.pillVoice.classList.toggle('done', state.clues.voice);

    dom.codePreview.textContent = state.foundDigits.map(function (d) { return d === null ? '_' : d; }).join(' ');

    var unreadChat = Object.values(chats).reduce(function (s, c) { return s + (c.unread || 0); }, 0);
    dom.badgeChat.textContent = unreadChat;
    dom.badgeChat.classList.toggle('hidden', unreadChat <= 0);

    var unwipedPhotos = state.photosWiped.filter(function (v) { return !v; }).length;
    dom.badgeGallery.textContent = unwipedPhotos;
    dom.badgeGallery.classList.toggle('hidden', unwipedPhotos <= 0);

    var unheardVoice = VOICE_NOTES.filter(function (v) { return !state.voice.heard[v.id]; }).length;
    dom.badgeVoice.textContent = unheardVoice;
    dom.badgeVoice.classList.toggle('hidden', unheardVoice <= 0);

    var notesBadge = state.corruptNoteUnlocked ? (state.notesRead ? 0 : 1) : (state.notesRead ? 0 : 1);
    dom.badgeNotes.textContent = state.corruptNoteUnlocked && !state.notesRead ? '!' : notesBadge;
    dom.badgeNotes.classList.toggle('hidden', notesBadge <= 0);

    var hasCode = state.foundDigits.every(function (d) { return d !== null; });
    dom.btnOpenDoor.classList.toggle('ready', hasCode);
    dom.doorCardSub.textContent = hasCode
      ? 'kode 4107 lengkap. ketuk untuk membuka gembok pintu.'
      : 'temukan 4 digit di galeri (' + (4 - unwipedPhotos) + '/4) & dengarkan rekaman';

    dom.sanityPct.textContent = Math.round(state.sanity) + '%';
    dom.sanityFill.style.width = state.sanity + '%';
    dom.sanityFill.classList.toggle('low', state.sanity <= 50);
    dom.phoneFrame.classList.toggle('damaged', state.sanity <= 50);
    if (proAudio) proAudio.setInfrasound(1 - state.sanity / 100);

    dom.batteryPct.textContent = Math.max(0, Math.round(state.battery)) + '%';
    dom.batteryFill.style.width = Math.max(0, Math.min(100, state.battery)) + '%';
    dom.batteryWrap.classList.toggle('low', state.battery <= 20);

    var stage = getWallpaperEscalation();
    if (dom.homeTip) {
      dom.homeTip.textContent = stage === 2
        ? 'wallpaper ponsel ini berubah sendiri. foto itu diambil barusan.'
        : stage === 1
          ? 'pintu kamar di wallpaper tadi tertutup.'
          : 'laci kamar lembap. suara hujan tipis di luar jendela.';
    }
  }

  function updateHauntUI() {
    var danger = state.haunt.phase === 'warning' || state.haunt.phase === 'active';
    dom.vignette.classList.toggle('danger', danger);
    dom.tileCamIcon.classList.toggle('danger', danger);
    dom.badgeCamera.classList.toggle('hidden', !danger);
    dom.navCam.classList.toggle('alert', danger && state.activeView !== 'camera');
    dom.statusCarrier.textContent = danger ? 'TIDAK ADA LAYANAN' : '4G • Lemah';
    dom.statusCarrier.classList.toggle('alert', danger);
    if (dom.camTileSub) {
      dom.camTileSub.textContent = danger
        ? 'jangkrik berhenti — buka kamera sekarang'
        : 'belakang & depan • flash siap';
    }
    var showStrip = danger && state.unlocked && state.activeView !== 'camera' && !state.callActive;
    dom.hauntStrip.classList.toggle('hidden', !showStrip);
    if (showStrip) {
      dom.hauntStripText.textContent = state.haunt.phase === 'active'
        ? 'sesuatu mendekat di kamar. buka kamera & flash.'
        : 'jangkrik di luar mendadak hening. cek kamera.';
    }
  }

  // ==================== LOCK SCREEN PIN ====================
  function updatePinDots() {
    var dots = dom.pinDots.querySelectorAll('.pin-dot');
    dots.forEach(function (d, i) { d.classList.toggle('filled', i < state.pinInput.length); });
  }

  dom.pinPad.addEventListener('click', function (e) {
    var btn = e.target.closest('button');
    if (!btn) return;
    var digit = btn.dataset.digit;
    var action = btn.dataset.action;

    if (action === 'clear') {
      AUDIO.playClick(340);
      state.pinInput = '';
      updatePinDots();
      return;
    }
    if (action === 'del') {
      AUDIO.playClick(380);
      state.pinInput = state.pinInput.slice(0, -1);
      updatePinDots();
      return;
    }
    if (digit !== undefined && state.pinInput.length < 4) {
      AUDIO.playPinKey(digit);
      AUDIO.vibrate(14);
      state.pinInput += digit;
      updatePinDots();
      if (state.pinInput.length === 4) {
        if (state.pinInput === CORRECT_PIN) {
          AUDIO.playUnlock();
          AUDIO.vibrate(35);
          state.unlocked = true;
          state.startTimeMs = Date.now();
          state.haunt.timer = 26;
          dom.pinPrompt.textContent = 'membuka kunci...';
          dom.pinPrompt.classList.remove('err');
          addRunTimeout(function () {
            openView('home');
            addRunTimeout(function () {
              if (!state.ended) {
                AUDIO.playNotif(false);
                showPush({
                  app: 'PESAN',
                  title: 'kosan melati lt.2',
                  text: 'dimas: eh ada yg liat raka gak? suara garukan dari kamar 07...',
                  target: 'chat:grup'
                });
              }
            }, 2200);
          }, 240);
        } else {
          AUDIO.playError();
          AUDIO.vibrate([65, 45, 65], 'light');
          dom.pinPrompt.textContent = 'pin salah — cek pesan bu ratna (0207)';
          dom.pinPrompt.classList.add('err');
          addRunTimeout(function () {
            state.pinInput = '';
            updatePinDots();
          }, 340);
        }
      }
    }
  });

  // ==================== CHAT (DARK WA + HAUNTED AUTO-TYPING) ====================
  function triggerAutoTypeHaunt(phrase) {
    if (state.autoTypeBusy || state.activeView !== 'chat' || !state.activeChatId) return;
    state.autoTypeBusy = true;
    dom.chatComposer.classList.remove('hidden');
    dom.chatComposerText.textContent = '';

    var i = 0;
    var typeTimer = addRunInterval(function () {
      if (state.activeView !== 'chat' || state.ended) {
        clearInterval(typeTimer);
        runIntervals.delete(typeTimer);
        dom.chatComposer.classList.add('hidden');
        state.autoTypeBusy = false;
        return;
      }
      if (i < phrase.length) {
        dom.chatComposerText.textContent += phrase[i];
        AUDIO.playClick(620 + (i % 4) * 40);
        i++;
      } else {
        clearInterval(typeTimer);
        runIntervals.delete(typeTimer);
        addRunTimeout(function () {
          var delTimer = addRunInterval(function () {
            var cur = dom.chatComposerText.textContent;
            if (cur.length > 0 && state.activeView === 'chat') {
              dom.chatComposerText.textContent = cur.slice(0, -1);
            } else {
              clearInterval(delTimer);
              runIntervals.delete(delTimer);
              dom.chatComposer.classList.add('hidden');
              state.autoTypeBusy = false;
            }
          }, 38);
        }, 850);
      }
    }, 85);
  }

  function renderChatList() {
    state.activeChatId = null;
    dom.chatList.classList.remove('hidden');
    dom.chatThread.classList.add('hidden');
    dom.chatHdrTitle.textContent = 'Pesan';
    dom.chatHdrSub.textContent = '3 percakapan';
    dom.chatList.innerHTML = '';

    Object.values(chats).forEach(function (c) {
      var lastMsg = c.messages[c.messages.length - 1];
      var row = document.createElement('button');
      row.type = 'button';
      row.className = 'chat-row';
      row.innerHTML =
        '<div class="chat-avatar ' + (c.creepy ? 'creepy' : '') + '">' + c.avatar + '</div>' +
        '<div class="chat-row-mid">' +
          '<div class="chat-row-top">' +
            '<span class="chat-row-name">' + c.name + '</span>' +
            '<span class="chat-row-time">' + (lastMsg ? lastMsg.time : '') + '</span>' +
          '</div>' +
          '<div class="chat-row-preview">' + (lastMsg ? lastMsg.text : '') + '</div>' +
        '</div>' +
        (c.unread > 0 ? '<span class="chat-unread-dot ' + (c.creepy ? 'creepy' : '') + '">' + c.unread + '</span>' : '');
      row.addEventListener('click', function () {
        AUDIO.playClick();
        openChatThread(c.id);
      });
      dom.chatList.appendChild(row);
    });
  }

  function openChatThread(chatId) {
    var c = chats[chatId];
    if (!c) return;
    state.activeChatId = chatId;
    c.unread = 0;
    updateHomeHUD();
    dom.chatList.classList.add('hidden');
    dom.chatThread.classList.remove('hidden');
    dom.chatHdrTitle.textContent = c.name;
    dom.chatHdrSub.textContent = c.sub;
    renderChatThread(chatId);

    if (chatId === 'unknown' && !state.autoTypeBusy && Math.random() < 0.7) {
      addRunTimeout(function () {
        triggerAutoTypeHaunt('aku di belakang bahumu...');
      }, 900);
    }
  }

  function renderChatThread(chatId) {
    var c = chats[chatId];
    if (!c) return;
    dom.chatMessages.innerHTML = '';
    c.messages.forEach(function (m) {
      var div = document.createElement('div');
      div.className = 'msg ' + m.from + (m.creepy ? ' creepy' : '');
      if (m.from === 'sys') {
        div.textContent = m.text;
      } else {
        var senderHtml = (m.from === 'in' && m.sender) ? '<div class="msg-sender">' + m.sender + '</div>' : '';
        div.innerHTML = senderHtml + '<div>' + m.text + '</div><div class="msg-time">' + m.time + '</div>';
      }
      dom.chatMessages.appendChild(div);
    });
    dom.chatMessages.scrollTop = dom.chatMessages.scrollHeight;

    dom.chatReplies.innerHTML = '';
    var branch = c.branches[c.stage];
    if (c.typing) {
      dom.chatReplies.innerHTML = '<div class="reply-done">menunggu balasan...</div>';
    } else if (branch) {
      branch.options.forEach(function (opt) {
        var b = document.createElement('button');
        b.type = 'button';
        b.className = 'reply-btn';
        b.textContent = opt;
        b.addEventListener('click', function () { handleChatReply(chatId, opt); });
        dom.chatReplies.appendChild(b);
      });
    } else {
      dom.chatReplies.innerHTML = '<div class="reply-done">percakapan terhenti.</div>';
    }
  }

  function handleChatReply(chatId, text) {
    var c = chats[chatId];
    var branch = c.branches[c.stage];
    if (!branch || c.typing) return;
    AUDIO.playClick(760);
    c.messages.push({ from: 'out', text: text, time: localHHMM() });
    c.typing = true;
    c.stage++;
    renderChatThread(chatId);
    dom.chatTyping.classList.remove('hidden');
    dom.chatTyping.textContent = c.name + ' mengetik...';

    branch.replies.forEach(function (rep, idx) {
      addRunTimeout(function () {
        if (state.ended) return;
        c.messages.push({
          from: 'in',
          sender: rep.sender,
          text: rep.text,
          time: localHHMM(),
          creepy: !!rep.creepy
        });
        if (rep.sfx === 'pelog') AUDIO.playPelog(2, 0.3, 0.14);
        else if (rep.sfx === 'whisper') {
          AUDIO.playWhisper(-0.6, 1.3);
          if (proAudio) proAudio.playVocalHorror('whisper_close', -0.95, 0, 0.55, 0.72);
        } else if (rep.sfx === 'knockRight') {
          AUDIO.playKnock(0.85, 3, 0.28);
          if (proAudio) proAudio.playSpatialKnock(1.15, 0, -0.35, 3, 0.78);
        } else if (rep.sfx === 'musicBox') {
          AUDIO.playMusicBox(0.3);
          if (proAudio) proAudio.playVocalHorror('distant_sob', 0.65, 0, -0.5, 0.6);
        } else if (rep.sfx === 'bedCreak') {
          AUDIO.playBedCreak(-0.4);
        } else if (rep.sfx === 'doorScratch') {
          AUDIO.playDoorScratch(0);
          if (proAudio) proAudio.playVocalHorror('kuntilanak_laugh', 0, 0, 0.3, 0.72);
        } else {
          AUDIO.playNotif(!!rep.creepy);
        }

        if (rep.creepy) {
          triggerGlitch(220);
          AUDIO.playPhoneBuzz('double');
          if (state.activeView === 'chat' && state.activeChatId === chatId) {
            addRunTimeout(function () {
              triggerAutoTypeHaunt('jangan matikan layarnya.');
            }, 600);
          }
        }

        var isLast = idx === branch.replies.length - 1;
        if (isLast) {
          c.typing = false;
          dom.chatTyping.classList.add('hidden');
          if (c.stage >= c.branches.length) {
            c.done = true;
            checkChatClueProgress();
          }
        }
        if (state.activeView === 'chat' && state.activeChatId === chatId) {
          renderChatThread(chatId);
        } else {
          c.unread++;
          updateHomeHUD();
        }
      }, rep.delay);
    });
  }

  function checkChatClueProgress() {
    if (!state.clues.chat && (chats.grup.done || chats.ratna.done)) {
      state.clues.chat = true;
      updateHomeHUD();
      showPush({
        app: 'JEJAK BARU',
        title: 'petunjuk pesan tercatat',
        text: 'periksa galeri & usap embun foto untuk mencari 4 digit gembok.'
      });
      scheduleIncomingCallSoon(9000);
    }
  }

  dom.chatBack.addEventListener('click', function () {
    AUDIO.playClick(500);
    if (state.activeChatId) renderChatList();
    else openView('home');
  });

  // ==================== FORENSIC GALLERY PHOTOS (HORROR ARTISANAL) ====================
  function initPhotoGrids() {
    state.photoGrids = PHOTOS.map(function () { return new Uint8Array(12 * 14); });
    state.photoFogData = [null, null, null, null];
  }

  function drawHauntedPhoto(dstCtx, id, bright, animPhase, inspectX, inspectY) {
    var w = 240, h = 272;
    var ctx = photoOffCtx;
    ctx.save();
    ctx.clearRect(0, 0, w, h);

    var alive = (animPhase || 0) > 0;
    var t = alive ? animPhase : (id * 1.4 + 0.3);
    var frame = alive ? (Math.floor(t * 6) % 2) : 0;
    var pulse = alive ? Math.sin(t * 2.2) : 0;

    if (id === 0) {
      // IMG_20211107_0207.JPG — Lorong Kosan Lantai 2 + Pocong + Scratched '4'
      if (surfPlaster) ctx.drawImage(surfPlaster, 0, 0, w, 186);
      else { ctx.fillStyle = '#2a2a28'; ctx.fillRect(0, 0, w, 186); }
      if (surfTile) ctx.drawImage(surfTile, 0, 186, w, h - 186);
      else { ctx.fillStyle = '#1b1d1f'; ctx.fillRect(0, 186, w, h - 186); }

      // Perspective hallway walls & dark doors
      ctx.fillStyle = 'rgba(0, 0, 0, 0.56)';
      ctx.beginPath(); ctx.moveTo(0, 0); ctx.lineTo(78, 76); ctx.lineTo(78, 186); ctx.lineTo(0, h); ctx.fill();
      ctx.beginPath(); ctx.moveTo(w, 0); ctx.lineTo(162, 76); ctx.lineTo(162, 186); ctx.lineTo(w, h); ctx.fill();

      // Perspective lines
      ctx.strokeStyle = 'rgba(180, 195, 210, 0.24)';
      ctx.lineWidth = 1;
      ctx.beginPath();
      ctx.moveTo(0, 0); ctx.lineTo(78, 76); ctx.lineTo(162, 76); ctx.lineTo(w, 0);
      ctx.moveTo(0, h); ctx.lineTo(78, 186); ctx.lineTo(162, 186); ctx.lineTo(w, h);
      ctx.moveTo(78, 76); ctx.lineTo(78, 186);
      ctx.moveTo(162, 76); ctx.lineTo(162, 186);
      ctx.stroke();

      // Flickering fluorescent ceiling tube
      var flick = (alive && Math.sin(t * 17) > 0.85) ? 0.45 : 1;
      ctx.fillStyle = 'rgba(215, 232, 248, ' + (0.9 * flick) + ')';
      ctx.fillRect(92, 36, 56, 4);

      // Far doorway + cast shadow + artisanal Pocong portrait
      ctx.fillStyle = '#07080a';
      ctx.fillRect(82, 78, 76, 108);
      ctx.fillStyle = 'rgba(0, 0, 0, 0.72)';
      ctx.beginPath();
      ctx.moveTo(108, 186); ctx.lineTo(132, 186); ctx.lineTo(152, 238); ctx.lineTo(90, 238); ctx.closePath(); ctx.fill();

      if (ART) {
        var sp = ART.bakePortrait('pocong', frame);
        ctx.drawImage(sp, 86 + pulse * 1.5, 92, 68, 92);
      }

      // Scratched crimson digit '4' on right damp wall
      ctx.fillStyle = bright ? 'rgba(240, 82, 86, 0.96)' : 'rgba(188, 44, 52, 0.88)';
      ctx.font = 'bold 46px "Courier New", monospace';
      ctx.fillText('4', 184, 174);
      ctx.fillRect(200, 174, 2, 20);
    } else if (id === 1) {
      // IMG_20211107_0211.JPG — Cermin Kamar Mandi + Kuntilanak behind shoulder + '1'
      if (surfTile) ctx.drawImage(surfTile, 0, 0, w, h);
      else { ctx.fillStyle = '#20262a'; ctx.fillRect(0, 0, w, h); }

      // Mirror frame & corroded glass
      ctx.fillStyle = '#0f161b';
      ctx.fillRect(28, 22, 184, 204);
      ctx.strokeStyle = '#47515a';
      ctx.lineWidth = 4;
      ctx.strokeRect(28, 22, 184, 204);

      ctx.save();
      ctx.beginPath(); ctx.rect(31, 25, 178, 198); ctx.clip();
      if (surfPlaster) {
        ctx.globalAlpha = 0.25;
        ctx.drawImage(surfPlaster, 31, 25, 178, 198);
        ctx.globalAlpha = 1;
      }

      // Kuntilanak behind shoulder
      if (ART) {
        var spK = ART.bakePortrait('kuntilanak', frame);
        ctx.drawImage(spK, 92 + pulse * 2.0, 44, 98, 126);
      }

      // Foreground photographer silhouette holding glowing phone
      ctx.fillStyle = '#07090b';
      ctx.beginPath(); ctx.ellipse(84, 144, 22, 27, 0, 0, Math.PI * 2); ctx.fill();
      ctx.beginPath(); ctx.ellipse(82, 218, 54, 52, 0, Math.PI, Math.PI * 2); ctx.fill();
      var mirGlow = ctx.createRadialGradient(106, 173, 2, 106, 173, 30);
      mirGlow.addColorStop(0, 'rgba(195, 225, 240, 0.42)');
      mirGlow.addColorStop(1, 'rgba(195, 225, 240, 0)');
      ctx.fillStyle = mirGlow;
      ctx.fillRect(74, 140, 64, 66);
      ctx.fillStyle = 'rgba(205, 232, 245, 0.64)';
      ctx.fillRect(98, 160, 16, 26);

      // Subtle diagonal mirror glass reflection streak
      ctx.fillStyle = 'rgba(220, 235, 245, 0.06)';
      ctx.beginPath();
      ctx.moveTo(42, 25); ctx.lineTo(74, 25); ctx.lineTo(31, 102); ctx.lineTo(31, 68); ctx.closePath(); ctx.fill();

      // Pale fingers gripping photographer's shoulder
      ctx.fillStyle = 'rgba(218, 222, 216, 0.84)';
      for (var f = 0; f < 4; f++) {
        ctx.fillRect(108 + f * 5, 170 + f * 1.5, 3, 14);
      }

      // Steam-traced digit '1'
      ctx.strokeStyle = bright ? 'rgba(248, 176, 176, 0.96)' : 'rgba(215, 76, 82, 0.9)';
      ctx.lineWidth = 4;
      ctx.beginPath();
      ctx.moveTo(166, 162); ctx.lineTo(178, 150); ctx.lineTo(178, 204);
      ctx.moveTo(166, 204); ctx.lineTo(190, 204);
      ctx.stroke();
      ctx.restore();
    } else if (id === 2) {
      // IMG_20211107_0214.JPG — Jendela Belakang + Peering Closeup Face + '0'
      ctx.fillStyle = '#0e1722';
      ctx.fillRect(0, 0, w, h);

      // Misty moon halo
      var moon = ctx.createRadialGradient(174, 58, 4, 174, 58, 56);
      moon.addColorStop(0, 'rgba(216, 232, 244, 0.45)');
      moon.addColorStop(1, 'rgba(0, 0, 0, 0)');
      ctx.fillStyle = moon;
      ctx.fillRect(104, 0, 136, 124);

      // Swaying tropical banana leaves
      var sway = alive ? pulse * 4 : 0;
      ctx.fillStyle = '#050809';
      ctx.beginPath();
      ctx.moveTo(0, 126); ctx.quadraticCurveTo(68, 76 + sway, 144, 114 + sway);
      ctx.lineTo(0, 182); ctx.fill();

      // Peering ghostly face between wooden bars
      if (ART) {
        var spP = ART.bakePortrait('closeup', frame, { w: 120, h: 150 });
        ctx.drawImage(spP, 38, 42 + pulse * 1.8, 96, 118);
      }

      // Pale palms pressed against wet glass
      ctx.fillStyle = 'rgba(205, 214, 218, 0.68)';
      ctx.beginPath(); ctx.ellipse(76, 178, 14, 18, -0.1, 0, Math.PI * 2); ctx.fill();
      for (var pf = 0; pf < 4; pf++) ctx.fillRect(60 + pf * 9, 142, 5, 26);

      // Wooden frame & iron security bars (actual wood texture clipped to frame)
      ctx.save();
      ctx.beginPath();
      ctx.rect(0, 0, w, 14);
      ctx.rect(0, h - 18, w, 18);
      ctx.rect(0, 0, 14, h);
      ctx.rect(w - 14, 0, 14, h);
      ctx.clip();
      if (surfWood) {
        ctx.drawImage(surfWood, 0, 0, w, h);
        ctx.fillStyle = 'rgba(12, 8, 6, 0.45)';
        ctx.fillRect(0, 0, w, h);
      } else {
        ctx.fillStyle = '#1b1410';
        ctx.fillRect(0, 0, w, h);
      }
      ctx.restore();
      ctx.fillStyle = '#130e0b';
      [62, 118, 174].forEach(function (bx) { ctx.fillRect(bx, 12, 6, h - 28); });
      ctx.fillRect(12, 132, w - 24, 9);

      // Scratched digit '0'
      ctx.fillStyle = bright ? 'rgba(246, 148, 148, 0.96)' : 'rgba(208, 48, 56, 0.9)';
      ctx.font = 'bold 46px "Courier New", monospace';
      ctx.fillText('0', 106, 236);
    } else {
      // IMG_20211107_0219.JPG — Kolong Ranjang 07 + Corpse peering under bed + '7'
      if (surfPlaster) ctx.drawImage(surfPlaster, 0, 0, w, 158);
      else { ctx.fillStyle = '#252124'; ctx.fillRect(0, 0, w, 158); }

      // Torn mosquito net (kelambu)
      ctx.fillStyle = 'rgba(205, 214, 222, 0.14)';
      ctx.beginPath();
      ctx.moveTo(0, 0); ctx.lineTo(88, 0);
      ctx.quadraticCurveTo(54, 78, 34, 158); ctx.lineTo(0, 158); ctx.closePath(); ctx.fill();

      // Iron bedframe headboard
      ctx.strokeStyle = '#47505c';
      ctx.lineWidth = 3;
      ctx.strokeRect(26, 74, 188, 78);
      for (var bx = 54; bx < 210; bx += 26) {
        ctx.beginPath(); ctx.moveTo(bx, 74); ctx.lineTo(bx, 152); ctx.stroke();
      }

      // Wrinkled mattress & pillow
      ctx.fillStyle = '#333b46';
      ctx.fillRect(18, 142, 204, 44);
      ctx.fillStyle = '#4a5562';
      ctx.fillRect(36, 122, 70, 22);

      // Pitch-black underbed void
      ctx.fillStyle = '#020203';
      ctx.fillRect(18, 186, 204, 80);

      // Gnarled pale fingers gripping mattress edge
      ctx.fillStyle = 'rgba(218, 220, 214, 0.85)';
      for (var gf = 0; gf < 4; gf++) {
        ctx.fillRect(48 + gf * 8, 178 + pulse, 4.5, 18);
        ctx.fillRect(164 + gf * 7, 179 - pulse, 4, 16);
      }

      // Corpse face staring from beneath bed
      if (ART) {
        var spC = ART.bakePortrait('corpse', frame);
        ctx.drawImage(spC, 82, 186, 76, 84);
      }

      // Scratched digit '7' on damp wall
      ctx.fillStyle = bright ? 'rgba(244, 108, 108, 0.96)' : 'rgba(196, 36, 44, 0.9)';
      ctx.font = 'bold 48px "Courier New", monospace';
      ctx.fillText('7', 154, 124);
    }

    // Authentic 2021 Android camera timestamp watermark
    ctx.fillStyle = 'rgba(235, 198, 128, 0.84)';
    ctx.font = 'bold 9px "Courier New", monospace';
    ctx.fillText(PHOTOS[id].stamp, 10, h - 10);

    // Run per-pixel Bayer 4x4 + CMOS grain + interactive inspection beam!
    if (ART) {
      var bx = inspectX !== undefined ? inspectX : w * 0.52;
      var by = inspectY !== undefined ? inspectY : h * 0.5;
      ART.renderNightPass(photoOffCtx, dstCtx, photoOutImg, {
        mode: 'flashlight',
        beamCx: bx,
        beamCy: by,
        beamRadius: bright ? 210 : 148,
        beamPower: bright ? 1.48 : 1.05,
        ambient: bright ? 0.52 : 0.24,
        panic: alive ? 0.42 : 0.16,
        time: t
      });
    } else {
      dstCtx.drawImage(photoOff, 0, 0);
    }
    ctx.restore();
  }

  function fillFogLayer(ctx) {
    var w = ctx.canvas.width, h = ctx.canvas.height;
    ctx.save();
    ctx.globalCompositeOperation = 'source-over';
    ctx.clearRect(0, 0, w, h);
    var grad = ctx.createRadialGradient(w / 2, h / 2, 16, w / 2, h / 2, w * 0.88);
    grad.addColorStop(0, 'rgba(92, 104, 116, 0.90)');
    grad.addColorStop(0.62, 'rgba(56, 66, 76, 0.94)');
    grad.addColorStop(1, 'rgba(24, 30, 38, 0.97)');
    ctx.fillStyle = grad;
    ctx.fillRect(0, 0, w, h);

    // Condensation vertical drip streaks
    ctx.strokeStyle = 'rgba(220, 232, 242, 0.12)';
    ctx.lineWidth = 1.5;
    for (var i = 0; i < 14; i++) {
      var dx = 14 + Math.random() * (w - 28);
      var dy = Math.random() * (h * 0.55);
      ctx.beginPath(); ctx.moveTo(dx, dy); ctx.lineTo(dx + (Math.random() - 0.5) * 3, dy + 34 + Math.random() * 60); ctx.stroke();
    }
    for (var j = 0; j < 78; j++) {
      var rx = Math.random() * w, ry = Math.random() * h, r = 0.9 + Math.random() * 2.1;
      ctx.fillStyle = 'rgba(12, 18, 24, 0.24)';
      ctx.beginPath(); ctx.arc(rx, ry + 0.6, r, 0, Math.PI * 2); ctx.fill();
      ctx.fillStyle = 'rgba(220, 234, 246, 0.22)';
      ctx.beginPath(); ctx.arc(rx - r * 0.25, ry - r * 0.25, r * 0.38, 0, Math.PI * 2); ctx.fill();
    }
    ctx.restore();
  }

  function renderGalleryGrid() {
    state.activePhotoId = null;
    dom.galGrid.classList.remove('hidden');
    dom.galViewer.classList.add('hidden');
    dom.galHdrTitle.textContent = 'Galeri';
    dom.galHdrSub.textContent = 'DCIM / Kamar_07 • 4 foto';
    dom.galGrid.innerHTML = '';

    PHOTOS.forEach(function (p) {
      var card = document.createElement('button');
      card.type = 'button';
      card.className = 'gal-card';
      var thumb = document.createElement('canvas');
      thumb.width = 240;
      thumb.height = 272;
      thumb.className = 'gal-thumb';
      var tctx = thumb.getContext('2d');
      drawHauntedPhoto(tctx, p.id, state.photosWiped[p.id], 0, 120, 136);
      if (!state.photosWiped[p.id]) {
        tctx.fillStyle = 'rgba(104, 118, 132, 0.72)';
        tctx.fillRect(0, 0, 240, 272);
      }

      var info = document.createElement('div');
      info.className = 'gal-card-info';
      var done = state.photosWiped[p.id];
      info.innerHTML =
        '<div class="gal-card-title">' + p.title + '</div>' +
        '<div class="gal-card-state ' + (done ? 'done' : '') + '">' +
          (done ? 'terungkap • digit ' + p.digit : 'berembun • ketuk & usap') +
        '</div>';
      card.appendChild(thumb);
      card.appendChild(info);
      card.addEventListener('click', function () {
        AUDIO.playClick();
        openPhotoViewer(p.id);
      });
      dom.galGrid.appendChild(card);
    });
  }

  function openPhotoViewer(id) {
    var p = PHOTOS[id];
    if (!p) return;
    state.activePhotoId = id;
    state.photoInspectX = 120;
    state.photoInspectY = 136;
    dom.galGrid.classList.add('hidden');
    dom.galViewer.classList.remove('hidden');
    dom.galHdrTitle.textContent = p.title;
    dom.galHdrSub.textContent = p.file;

    var bctx = dom.photoBaseCanvas.getContext('2d');
    drawHauntedPhoto(bctx, id, state.photosBright, 0, state.photoInspectX, state.photoInspectY);

    var fctx = dom.photoFogCanvas.getContext('2d');
    if (state.photoFogData[id]) {
      fctx.clearRect(0, 0, 240, 272);
      fctx.drawImage(state.photoFogData[id], 0, 0);
    } else {
      fillFogLayer(fctx);
      saveFogSnapshot(id);
    }
    updatePhotoMetaUI(id);
  }

  function saveFogSnapshot(id) {
    var off = state.photoFogData[id];
    if (!off) {
      off = document.createElement('canvas');
      off.width = 240; off.height = 272;
      state.photoFogData[id] = off;
    }
    var octx = off.getContext('2d');
    octx.clearRect(0, 0, 240, 272);
    octx.drawImage(dom.photoFogCanvas, 0, 0);
  }

  function updatePhotoMetaUI(id) {
    var p = PHOTOS[id];
    var pct = Math.min(100, Math.round(state.photoProgress[id] * 100));
    var done = state.photosWiped[id];
    dom.photoTitle.textContent = p.file;
    dom.photoProgress.textContent = 'diusap ' + pct + '%';
    dom.photoCaption.textContent = done ? p.revealNote : p.caption;
    dom.photoWipeHint.classList.toggle('hidden', pct > 22 || done);
    dom.photoFoundBadge.classList.toggle('hidden', !done);
    dom.photoFoundBadge.textContent = 'DIGIT: ' + p.digit;
    dom.btnPhotoBright.classList.toggle('active', state.photosBright);
    dom.btnPhotoBrightTxt.textContent = state.photosBright ? 'EV +1.5 AKTIF' : 'EV +1.5';
  }

  var wiping = false;
  var lastWipeX = null;
  var lastWipeY = null;
  var lastWipeSfx = 0;
  function stampWipe(fctx, sx, sy) {
    var grad = fctx.createRadialGradient(sx, sy, 10, sx, sy, 34);
    grad.addColorStop(0, 'rgba(0,0,0,0.96)');
    grad.addColorStop(0.65, 'rgba(0,0,0,0.55)');
    grad.addColorStop(1, 'rgba(0,0,0,0)');
    fctx.fillStyle = grad;
    fctx.beginPath();
    fctx.arc(sx, sy, 34, 0, Math.PI * 2);
    fctx.fill();
  }
  function handleWipeAt(clientX, clientY) {
    if (state.activePhotoId === null) return;
    var rect = dom.photoFogCanvas.getBoundingClientRect();
    var x = ((clientX - rect.left) / rect.width) * 240;
    var y = ((clientY - rect.top) / rect.height) * 272;
    state.photoInspectX = x;
    state.photoInspectY = y;

    // Brighten inspected dark corner in real time
    drawHauntedPhoto(dom.photoBaseCanvas.getContext('2d'), state.activePhotoId, state.photosBright, state.photosWiped[state.activePhotoId] ? performance.now() * 0.001 : 0, x, y);

    var nowMs = performance.now();
    if (nowMs - lastWipeSfx > 140) {
      lastWipeSfx = nowMs;
      AUDIO.playWipeRustle();
    }

    var fctx = dom.photoFogCanvas.getContext('2d');
    fctx.save();
    fctx.globalCompositeOperation = 'destination-out';
    if (lastWipeX !== null && lastWipeY !== null) {
      var dist = Math.hypot(x - lastWipeX, y - lastWipeY);
      var steps = Math.max(1, Math.ceil(dist / 10));
      for (var s = 1; s <= steps; s++) {
        var frac = s / steps;
        stampWipe(fctx, lastWipeX + (x - lastWipeX) * frac, lastWipeY + (y - lastWipeY) * frac);
      }
    } else {
      stampWipe(fctx, x, y);
    }
    fctx.restore();
    lastWipeX = x;
    lastWipeY = y;

    var id = state.activePhotoId;
    var grid = state.photoGrids[id];
    var gx = Math.floor((x / 240) * 12);
    var gy = Math.floor((y / 272) * 14);
    for (var dx = -1; dx <= 1; dx++) {
      for (var dy = -1; dy <= 1; dy++) {
        var nx = gx + dx, ny = gy + dy;
        if (nx >= 0 && nx < 12 && ny >= 0 && ny < 14) grid[ny * 12 + nx] = 1;
      }
    }
    var cleared = 0;
    for (var i = 0; i < grid.length; i++) cleared += grid[i];
    var ratio = cleared / grid.length;
    state.photoProgress[id] = ratio;

    if (!state.photosWiped[id] && ratio >= 0.34) {
      state.photosWiped[id] = true;
      state.foundDigits[id] = PHOTOS[id].digit;
      // Gently clear central fog veil so full forensic evidence & timestamp shine through
      fctx.save();
      fctx.globalCompositeOperation = 'destination-out';
      var clr = fctx.createRadialGradient(120, 136, 30, 120, 136, 155);
      clr.addColorStop(0, 'rgba(0,0,0,0.88)');
      clr.addColorStop(0.75, 'rgba(0,0,0,0.58)');
      clr.addColorStop(1, 'rgba(0,0,0,0.18)');
      fctx.fillStyle = clr;
      fctx.fillRect(0, 0, 240, 272);
      fctx.restore();
      saveFogSnapshot(id);
      AUDIO.playPelog(id + 1, id % 2 === 0 ? -0.4 : 0.4, 0.14);
      AUDIO.playPhoneBuzz('double');
      triggerGlitch(180);

      dom.photoStage.classList.add('just-found');
      addRunTimeout(function () { dom.photoStage.classList.remove('just-found'); }, 1200);
      dom.codePreview.classList.add('glow');
      addRunTimeout(function () { dom.codePreview.classList.remove('glow'); }, 2200);

      var wipedNow = state.photosWiped.filter(Boolean).length;
      if (wipedNow >= 2 && !state.corruptNoteUnlocked) {
        state.corruptNoteUnlocked = true;
        state.notesRead = false;
        showPush({
          app: 'CATATAN',
          title: 'berkas 07 nov terpulihkan',
          text: 'catatan terakhir tentang bu ratna kini bisa dibaca.',
          urgent: true,
          target: 'notes'
        });
      }
      if (wipedNow >= 3 && state.callTriggered && !state.call2Triggered) {
        scheduleSecondCallSoon(7500);
      }
      if (state.foundDigits.every(function (d) { return d !== null; }) && !state.clues.gallery) {
        state.clues.gallery = true;
        showPush({
          app: 'GALERI',
          title: 'kode gembok lengkap: 4107',
          text: 'semua 4 digit ditemukan. dengarkan rekaman sebelum membuka pintu.',
          target: 'door'
        });
      }
      updateHomeHUD();
    }
    updatePhotoMetaUI(id);
  }

  dom.photoFogCanvas.addEventListener('pointerdown', function (e) {
    e.preventDefault();
    wiping = true;
    lastWipeX = null;
    lastWipeY = null;
    try { dom.photoFogCanvas.setPointerCapture(e.pointerId); } catch (_) {}
    handleWipeAt(e.clientX, e.clientY);
  });
  dom.photoFogCanvas.addEventListener('pointermove', function (e) {
    if (!wiping) return;
    e.preventDefault();
    handleWipeAt(e.clientX, e.clientY);
  });
  function endWipe() {
    if (wiping && state.activePhotoId !== null) saveFogSnapshot(state.activePhotoId);
    wiping = false;
    lastWipeX = null;
    lastWipeY = null;
  }
  dom.photoFogCanvas.addEventListener('pointerup', endWipe);
  dom.photoFogCanvas.addEventListener('pointercancel', endWipe);
  dom.photoFogCanvas.addEventListener('lostpointercapture', endWipe);

  dom.btnPhotoBright.addEventListener('click', function () {
    AUDIO.playClick(700);
    state.photosBright = !state.photosBright;
    if (state.activePhotoId !== null) {
      drawHauntedPhoto(dom.photoBaseCanvas.getContext('2d'), state.activePhotoId, state.photosBright, 0, state.photoInspectX, state.photoInspectY);
      updatePhotoMetaUI(state.activePhotoId);
    }
  });

  dom.btnPhotoReset.addEventListener('click', function () {
    if (state.activePhotoId === null) return;
    AUDIO.playClick(420);
    var id = state.activePhotoId;
    fillFogLayer(dom.photoFogCanvas.getContext('2d'));
    state.photoGrids[id].fill(0);
    state.photoProgress[id] = 0;
    saveFogSnapshot(id);
    updatePhotoMetaUI(id);
  });

  dom.galBack.addEventListener('click', function () {
    AUDIO.playClick(500);
    if (state.activePhotoId !== null) renderGalleryGrid();
    else openView('home');
  });

  // ==================== REKAMAN SUARA ====================
  function renderVoiceList() {
    dom.voiceList.innerHTML = '';
    VOICE_NOTES.forEach(function (v) {
      var playing = state.voice.playingId === v.id;
      var heard = !!state.voice.heard[v.id];
      var item = document.createElement('button');
      item.type = 'button';
      item.className = 'voice-item' + (playing ? ' playing' : '');
      var icoSvg = playing
        ? '<svg viewBox="0 0 24 24" width="13" height="13" fill="currentColor"><rect x="6" y="6" width="12" height="12"/></svg>'
        : '<svg viewBox="0 0 24 24" width="13" height="13" fill="currentColor"><polygon points="6 4 20 12 6 20 6 4"/></svg>';
      item.innerHTML =
        '<div class="voice-play-icon">' + icoSvg + '</div>' +
        '<div class="voice-info">' +
          '<div class="voice-title">' + v.title + '</div>' +
          '<div class="voice-meta">' + v.meta + '</div>' +
        '</div>' +
        (heard ? '<span class="voice-done">diputar</span>' : '');
      item.addEventListener('click', function () {
        AUDIO.playClick();
        if (playing) stopVoiceNote(false);
        else playVoiceNote(v.id);
      });
      dom.voiceList.appendChild(item);
    });
  }

  function playVoiceNote(id) {
    var rec = VOICE_NOTES.find(function (v) { return v.id === id; });
    if (!rec) return;
    state.voice.playingId = id;
    state.voice.elapsed = 0;
    state.voice.cueIdx = 0;
    dom.vvStatus.textContent = 'MEMUTAR • ' + rec.id.toUpperCase();
    dom.voiceTranscript.textContent = 'memutar pita suara...';
    AUDIO.setTapeHiss(true);
    AUDIO.playStatic(0.24, 0.12);
    renderVoiceList();
  }

  function stopVoiceNote(completed) {
    var id = state.voice.playingId;
    clearVoiceCueTimers();
    AUDIO.setTapeHiss(false);
    if (completed && id) {
      state.voice.heard[id] = true;
      var allHeard = VOICE_NOTES.every(function (v) { return state.voice.heard[v.id]; });
      if ((allHeard || id === 'rec3') && !state.clues.voice) {
        state.clues.voice = true;
        showPush({
          app: 'REKAMAN',
          title: 'peringatan terakhir tercatat',
          text: 'ingat vn_03: tembak flash ke celah pintu sebelum melangkah keluar.'
        });
        scheduleIncomingCallSoon(7000);
      }
      updateHomeHUD();
    }
    state.voice.playingId = null;
    dom.vvStatus.textContent = completed ? 'SELESAI DIPUTAR' : 'SIAP DIPUTAR';
    renderVoiceList();
  }

  function triggerVoiceCueSfx(sfx) {
    if (sfx === 'dogFootsteps') {
      AUDIO.playDogHowl(-0.75);
      if (proAudio) proAudio.playVocalHorror('distant_sob', -1.0, 0, -0.8, 0.62);
      addVoiceCueTimeout(function () { AUDIO.playFootstep(-0.5, 0.22); }, 1400);
      addVoiceCueTimeout(function () { AUDIO.playFootstep(0.15, 0.26); }, 2100);
    } else if (sfx === 'scratchKnock') {
      AUDIO.playDoorScratch(0);
      addVoiceCueTimeout(function () {
        AUDIO.playKnock(0, 3, 0.29);
        if (proAudio) proAudio.playSpatialKnock(0, 0, -0.45, 3, 0.85);
        AUDIO.playPhoneBuzz('triple');
      }, 850);
    } else if (sfx === 'whisperLeft') {
      AUDIO.playWhisper(-0.75, 1.4);
      if (proAudio) proAudio.playVocalHorror('whisper_close', -1.1, 0, 0.6, 0.88);
    } else if (sfx === 'bedPelog') {
      AUDIO.playBedCreak(0.45);
      if (proAudio) proAudio.playVocalHorror('distant_sob', 0.75, 0, 0.35, 0.65);
      addVoiceCueTimeout(function () { AUDIO.playPelog(0, -0.4, 0.14); }, 900);
    } else if (sfx === 'musicBoxPelog') {
      AUDIO.playMusicBox(0.55);
      if (proAudio) proAudio.playVocalHorror('kuntilanak_laugh', 0.95, 0.1, -0.4, 0.74);
      addVoiceCueTimeout(function () { AUDIO.playPelog(4, 0.7, 0.15); }, 1300);
    } else if (sfx === 'static') {
      AUDIO.playStatic(0.45, 0.16);
    } else if (sfx === 'heartCreak') {
      AUDIO.playHeartbeat(0.32);
      addVoiceCueTimeout(function () { AUDIO.playBedCreak(-0.4); }, 520);
      addVoiceCueTimeout(function () { AUDIO.playHeartbeat(0.34); }, 1050);
    } else if (sfx === 'scratchWhisper') {
      AUDIO.playDoorScratch(0.3);
      addVoiceCueTimeout(function () {
        AUDIO.playWhisper(0.8, 1.4);
        if (proAudio) proAudio.playVocalHorror('whisper_close', 1.1, 0, 0.55, 0.9);
      }, 750);
    } else if (sfx === 'cut') {
      AUDIO.triggerVacuumSilence(0.55);
      AUDIO.playFlash();
      if (proAudio) proAudio.playVocalHorror('kuntilanak_laugh', 0, 0, 0.2, 0.82);
      addVoiceCueTimeout(function () {
        AUDIO.playStatic(0.55, 0.26);
        triggerGlitch(320);
      }, 950);
    }
  }

  function updateVoicePlayback(dt) {
    var canvas = dom.voiceCanvas;
    var ctx = canvas.getContext('2d');
    var w = canvas.width, h = canvas.height;
    ctx.clearRect(0, 0, w, h);
    ctx.strokeStyle = 'rgba(232, 226, 216, 0.08)';
    ctx.beginPath(); ctx.moveTo(0, h / 2); ctx.lineTo(w, h / 2); ctx.stroke();

    if (!state.voice.playingId) {
      dom.vvTimer.textContent = '00:00 / 00:00';
      return;
    }
    var rec = VOICE_NOTES.find(function (v) { return v.id === state.voice.playingId; });
    if (!rec) return;

    state.voice.elapsed += dt;
    AUDIO.voiceLevel = Math.max(0.18, AUDIO.voiceLevel * 0.92);
    while (state.voice.cueIdx < rec.cues.length && state.voice.elapsed >= rec.cues[state.voice.cueIdx].t) {
      var cue = rec.cues[state.voice.cueIdx];
      dom.voiceTranscript.textContent = cue.text;
      triggerVoiceCueSfx(cue.sfx);
      state.voice.cueIdx++;
    }

    var cur = Math.min(rec.duration, Math.floor(state.voice.elapsed));
    dom.vvTimer.textContent = '00:' + String(cur).padStart(2, '0') + ' / 00:' + String(rec.duration).padStart(2, '0');

    var bars = 40;
    var step = w / bars;
    var t = performance.now() * 0.009;
    for (var i = 0; i < bars; i++) {
      var wave = Math.abs(Math.sin(t + i * 0.42) * Math.cos(t * 0.6 - i * 0.18));
      var amp = (0.12 + wave * (0.44 + AUDIO.voiceLevel * 0.5)) * (h * 0.84);
      ctx.fillStyle = AUDIO.voiceLevel > 0.65 ? '#d42b35' : '#9e3940';
      ctx.fillRect(i * step + 2, (h - amp) / 2, step - 4, amp);
    }

    if (state.voice.elapsed >= rec.duration) stopVoiceNote(true);
  }

  dom.voiceBack.addEventListener('click', function () {
    AUDIO.playClick(500);
    openView('home');
  });

  // ==================== CAMERA (REAR 3-DIR + CORRUPTED FRONT CAMERA) ====================
  function setCameraDir(dir) {
    if (state.camMode === 'front') return;
    var clamped = Math.max(0, Math.min(2, dir));
    if (clamped !== state.camDir) {
      state.camDir = clamped;
      AUDIO.playClick(520 + clamped * 60);
    }
    updateCameraUI();
  }

  function toggleCameraLens() {
    AUDIO.playClick(620);
    state.camMode = state.camMode === 'rear' ? 'front' : 'rear';
    triggerGlitch(180);
    if (state.camMode === 'front') {
      state.frontGhostTimer = 1.6 + Math.random() * 1.6;
      state.frontGhostVisible = false;
      dom.camStatusMsg.textContent = 'kamera depan aktif — sensor cahaya rendah rusak';
    } else {
      dom.camStatusMsg.textContent = 'geser layar untuk memindai sudut kamar';
    }
    updateCameraUI();
  }

  function updateCameraUI() {
    var isFront = state.camMode === 'front';
    dom.btnCamFlip.classList.toggle('front', isFront);
    dom.camFlipLabel.textContent = isFront ? 'BELAKANG' : 'DEPAN';
    dom.camDirTabs.classList.toggle('hidden', isFront);
    dom.camPanLeft.classList.toggle('hidden', isFront);
    dom.camPanRight.classList.toggle('hidden', isFront);

    var active = state.haunt.phase === 'active' || state.haunt.phase === 'warning';
    var isThreatActive = state.haunt.phase === 'active';

    if (isFront) {
      dom.camDirLabel.textContent = 'KAMERA DEPAN';
    } else {
      dom.camDirLabel.textContent = DIR_LABELS[state.camDir];
    }

    document.querySelectorAll('.dir-tab').forEach(function (btn) {
      var d = Number(btn.dataset.dir);
      btn.classList.toggle('active', d === state.camDir);
      btn.classList.toggle('threat', isThreatActive && d === state.haunt.dir);
    });

    var ready = state.flashCooldown <= 0;
    dom.camFlashState.textContent = ready ? 'FLASH SIAP' : 'ISI ' + state.flashCooldown.toFixed(1) + 's';
    dom.camFlashState.classList.toggle('cooling', !ready);
    dom.btnCamFlash.classList.toggle('disabled', !ready);

    var leftHint = !isFront && active && state.haunt.dir < state.camDir;
    var rightHint = !isFront && active && state.haunt.dir > state.camDir;
    var frontHint = !isFront && active && state.haunt.dir === state.camDir;

    dom.camPanLeft.classList.toggle('hint', leftHint);
    dom.camPanRight.classList.toggle('hint', rightHint);
    dom.camRadarLeft.classList.toggle('on', leftHint);
    dom.camRadarRight.classList.toggle('on', rightHint);
    dom.camRadarTop.classList.toggle('on', frontHint || (isFront && state.frontGhostVisible));

    if (isFront && state.frontGhostVisible) {
      dom.camThreatHint.classList.remove('hidden');
      dom.camThreatHint.textContent = 'ada sesuatu di belakang bahumu';
    } else if (isFront && active) {
      dom.camThreatHint.classList.remove('hidden');
      dom.camThreatHint.textContent = 'ganti ke kamera belakang';
    } else if (active && state.haunt.dir !== state.camDir) {
      dom.camThreatHint.classList.remove('hidden');
      dom.camThreatHint.textContent = leftHint ? '← suara dari arah kiri' : 'suara dari arah kanan →';
    } else if (frontHint) {
      dom.camThreatHint.classList.remove('hidden');
      dom.camThreatHint.textContent = 'tepat di depanmu — tembak flash';
    } else {
      dom.camThreatHint.classList.add('hidden');
    }
  }

  function fireCameraFlash() {
    if (state.flashCooldown > 0 || state.ended) return;
    state.flashCooldown = 1.55;
    state.flashRevealTimer = 0.28;
    state.battery = Math.max(0, state.battery - 2);
    AUDIO.playFlash();
    triggerFlashPop();
    if (darkAdapt) darkAdapt.triggerFlash(0.85);
    AUDIO.vibrate(40);
    updateHomeHUD();

    if (state.camMode === 'front') {
      if (state.frontGhostVisible) {
        state.frontGhostVisible = false;
        state.frontCamSeen = true;
        AUDIO.playRecoil();
        triggerGlitch(220);
        dom.camStatusMsg.textContent = 'bayangan di belakang bahumu lenyap terkena cahaya layar.';
        updateHomeHUD();
      } else {
        dom.camStatusMsg.textContent = 'hanya pantulan wajahmu yang pucat di layar gelap.';
      }
      updateCameraUI();
      return;
    }

    var h = state.haunt;
    var hit = (h.phase === 'active' || h.phase === 'warning') && state.camDir === h.dir;
    state.flashBurnTimer = hit ? 0.68 : 0.32;
    state.flashBurnHit = hit;
    state.flashBurnGhostType = h.ghostType;
    state.flashBurnApproach = h.phase === 'warning' ? 0.22 : h.approach;
    state.flashBurnDir = state.camDir;

    if (hit) {
      h.phase = 'recoil';
      state.repelled++;
      AUDIO.playRecoil();
      AUDIO.setTension(0.2);
      dom.camStatusMsg.textContent = 'sosok itu mundur menjauhi kilatan flash.';
      addRunTimeout(function () {
        if (state.ended) return;
        h.phase = 'idle';
        h.approach = 0;
        h.timer = Math.max(15, 25 - state.repelled * 2);
        AUDIO.setCrickets(true);
        AUDIO.setTension(0.12);
        updateHauntUI();
        updateCameraUI();
        dom.camStatusMsg.textContent = 'sudut kamar sepi lagi. suara jangkrik kembali terdengar.';
      }, 1100);
    } else if (h.phase === 'active' || h.phase === 'warning') {
      dom.camStatusMsg.textContent = 'bukan di arah ini. geser mengikuti arah suara.';
    } else {
      dom.camStatusMsg.textContent = 'tidak ada apa-apa di sudut ini. hemat baterai.';
    }
    updateCameraUI();
  }

  dom.btnCamFlip.addEventListener('click', toggleCameraLens);
  dom.camPanLeft.addEventListener('click', function () { setCameraDir(state.camDir - 1); });
  dom.camPanRight.addEventListener('click', function () { setCameraDir(state.camDir + 1); });
  document.querySelectorAll('.dir-tab').forEach(function (btn) {
    btn.addEventListener('click', function () { setCameraDir(Number(btn.dataset.dir)); });
  });
  dom.btnCamFlash.addEventListener('click', fireCameraFlash);

  var camSwipeX = null;
  dom.camStage.addEventListener('pointerdown', function (e) {
    if (e.target.closest('button')) return;
    camSwipeX = e.clientX;
    try { dom.camStage.setPointerCapture(e.pointerId); } catch (_) {}
  });
  dom.camStage.addEventListener('pointerup', function (e) {
    if (camSwipeX === null) return;
    var dx = e.clientX - camSwipeX;
    camSwipeX = null;
    if (Math.abs(dx) > 34) {
      setCameraDir(dx > 0 ? state.camDir - 1 : state.camDir + 1);
    }
  });
  function cancelCamSwipe() { camSwipeX = null; }
  dom.camStage.addEventListener('pointercancel', cancelCamSwipe);
  dom.camStage.addEventListener('lostpointercapture', cancelCamSwipe);

  function drawArtisanalCamGhost(ctx, w, h, ghostType, prog, flashLit, recoil, t) {
    var kind = ghostType === 'pocong' ? 'pocong' : 'kuntilanak';
    var frame = recoil || prog > 0.72 ? 2 : (Math.floor(t * 6) % 2);
    var sp = ART ? ART.bakePortrait(kind, frame) : null;
    if (!sp) return;

    var scale = prog < 0.35 ? (0.72 + prog * 0.7) : (prog < 0.72 ? (0.96 + (prog - 0.35) * 1.4) : (1.5 + (prog - 0.72) * 1.8));
    var dw = sp.width * scale;
    var dh = sp.height * scale;
    var jx = Math.sin(t * (recoil ? 26 : 9)) * (recoil ? 11 : (prog > 0.7 ? 4 : 1.5));
    var jy = prog > 0.7 ? Math.cos(t * 14) * 2.5 : 0;
    var alpha = recoil ? 0.94 : (flashLit ? 0.98 : Math.min(0.95, 0.34 + prog * 0.65));

    ctx.save();
    // Grounded contact shadow beneath the apparition
    ctx.fillStyle = 'rgba(0, 0, 0, ' + (0.48 * alpha) + ')';
    ctx.beginPath();
    ctx.ellipse(w * 0.5 + jx, Math.min(h - 24, (h + dh) * 0.52), dw * 0.34, Math.max(8, dh * 0.08), 0, 0, Math.PI * 2);
    ctx.fill();
    ctx.globalAlpha = alpha;
    ctx.drawImage(sp, (w - dw) * 0.5 + jx, (h - dh) * 0.54 + jy, dw, dh);
    ctx.restore();
  }

  function renderCameraCanvas(dt, t) {
    if (state.activeView !== 'camera') return;
    var W = 240, H = 320;
    var ctx = camOffCtx;
    var dstCtx = dom.camCanvas.getContext('2d');
    var flashLit = state.flashRevealTimer > 0;
    var haunt = state.haunt;
    var camTension = haunt.phase === 'active'
      ? Math.min(1, 0.45 + haunt.approach * 0.55)
      : (haunt.phase === 'warning' ? 0.44 : Math.max(0.15, ((100 - state.sanity) / 100) * 0.62));

    if (state.camMode === 'front') {
      // CORRUPTED FRONT CAMERA ("Kamera Depan") — Silhouette of player + shoulder apparition!
      if (!state.frontGhostVisible) {
        state.frontGhostTimer -= dt;
        if (state.frontGhostTimer <= 0) {
          state.frontGhostVisible = true;
          state.frontCamSeen = true;
          triggerGlitch(220);
          AUDIO.playWhisper(0.75, 1.15);
          if (proAudio) proAudio.playVocalHorror('whisper_close', 0.9, 0, 0.45, 0.78);
          updateCameraUI();
          updateHomeHUD();
        }
      }

      if (surfPlaster) ctx.drawImage(surfPlaster, 0, 0, W, H);
      else { ctx.fillStyle = '#181a1d'; ctx.fillRect(0, 0, W, H); }

      // Dim room wall & door behind player
      ctx.fillStyle = 'rgba(4, 6, 8, 0.68)';
      ctx.fillRect(0, 0, W, H);
      ctx.fillStyle = '#090a0c';
      ctx.fillRect(142, 46, 78, 224);
      ctx.strokeStyle = 'rgba(130, 145, 155, 0.2)';
      ctx.strokeRect(142, 46, 78, 224);

      // Apparition right behind player's right shoulder!
      if (state.frontGhostVisible && ART) {
        var fFrame = Math.floor(t * 6) % 2;
        var spF = ART.bakePortrait('kuntilanak', fFrame);
        ctx.save();
        ctx.globalAlpha = flashLit ? 0.98 : 0.86;
        ctx.drawImage(spF, 128 + Math.sin(t * 10) * 1.4, 86, 84, 110);
        ctx.restore();
      }

      // Player's dim backlit silhouette looking at phone
      ctx.fillStyle = flashLit ? '#1c242c' : '#090c10';
      ctx.beginPath(); ctx.ellipse(98, 178, 42, 54, 0, 0, Math.PI * 2); ctx.fill();
      ctx.beginPath(); ctx.ellipse(96, 298, 92, 86, 0, Math.PI, Math.PI * 2); ctx.fill();

      // Subtle pale screen reflection & chin uplight on face outline
      var upGlow = ctx.createRadialGradient(98, 224, 6, 98, 200, 68);
      upGlow.addColorStop(0, flashLit ? 'rgba(215, 236, 248, 0.42)' : 'rgba(135, 178, 202, 0.22)');
      upGlow.addColorStop(1, 'rgba(0, 0, 0, 0)');
      ctx.fillStyle = upGlow;
      ctx.fillRect(30, 128, 136, 136);
      ctx.strokeStyle = flashLit ? 'rgba(210, 232, 245, 0.52)' : 'rgba(130, 165, 185, 0.28)';
      ctx.lineWidth = 1.5;
      ctx.beginPath(); ctx.ellipse(98, 178, 40, 52, 0, -0.8, 0.9); ctx.stroke();

      if (ART) {
        ART.updateAndDrawDust(ctx, dustCam, dt, t, W, H, 'rgba(195, 205, 212, 0.34)');
        ART.renderNightPass(camOffCtx, dstCtx, camOutImg, {
          mode: 'crt',
          beamCx: 102,
          beamCy: 176,
          beamRadius: 155,
          beamPower: flashLit ? 1.85 : 0.95,
          ambient: 0.2,
          flash: flashLit ? 0.85 : 0,
          darkBlind: darkAdapt ? (darkAdapt.level || 0) * 0.45 : 0,
          panic: state.frontGhostVisible ? 0.72 : camTension,
          time: t
        });
      } else {
        dstCtx.drawImage(camOff, 0, 0);
      }
    } else {
      // REAR CAMERA (3 DIRECTIONS)
      if (surfPlaster) ctx.drawImage(surfPlaster, 0, 0, W, 272);
      else { ctx.fillStyle = '#202424'; ctx.fillRect(0, 0, W, 272); }
      if (surfTile) ctx.drawImage(surfTile, 0, 272, W, H - 272);
      else { ctx.fillStyle = '#141718'; ctx.fillRect(0, 272, W, H - 272); }

      ctx.strokeStyle = 'rgba(130, 155, 145, 0.24)';
      ctx.lineWidth = 1.5;
      ctx.beginPath(); ctx.moveTo(0, 272); ctx.lineTo(W, 272); ctx.stroke();

      if (state.camDir === 0) {
        // KIRI: Jendela Belakang
        ctx.fillStyle = '#070f17';
        ctx.fillRect(30, 38, 180, 180);
        var sw = Math.sin(t * 2.5) * 4;
        ctx.fillStyle = '#030608';
        ctx.beginPath(); ctx.moveTo(30, 134); ctx.quadraticCurveTo(92, 98 + sw, 142, 132 + sw); ctx.lineTo(30, 174); ctx.fill();
        ctx.strokeStyle = 'rgba(150, 198, 210, 0.2)';
        ctx.lineWidth = 1;
        for (var r = 0; r < 12; r++) {
          var rx = 34 + ((r * 27 + t * 38) % 172);
          var ry = 42 + ((r * 37 + t * 110) % 168);
          ctx.beginPath(); ctx.moveTo(rx, ry); ctx.lineTo(rx - 3, ry + 11); ctx.stroke();
        }
        ctx.strokeStyle = '#261e18';
        ctx.lineWidth = 4;
        ctx.strokeRect(30, 38, 180, 180);
        ctx.lineWidth = 2;
        [72, 118, 164].forEach(function (bx) {
          ctx.beginPath(); ctx.moveTo(bx, 38); ctx.lineTo(bx, 218); ctx.stroke();
        });
        ctx.beginPath(); ctx.moveTo(30, 128); ctx.lineTo(210, 128); ctx.stroke();
      } else if (state.camDir === 1) {
        // TENGAH: Pintu Kamar 07 + Rantai Gembok + Celah Bawah
        if (surfWood) ctx.drawImage(surfWood, 54, 28, 132, 244);
        else { ctx.fillStyle = '#241c17'; ctx.fillRect(54, 28, 132, 244); }
        ctx.strokeStyle = '#120e0b';
        ctx.lineWidth = 3;
        ctx.strokeRect(54, 28, 132, 244);
        ctx.lineWidth = 1.5;
        ctx.strokeRect(70, 48, 100, 86);
        ctx.strokeRect(70, 148, 100, 106);

        // Rusted chain & brass padlock
        ctx.strokeStyle = '#9aa5b0';
        ctx.lineWidth = 2;
        ctx.beginPath(); ctx.moveTo(152, 158); ctx.quadraticCurveTo(168, 170, 186, 156); ctx.stroke();
        ctx.fillStyle = '#b89448';
        ctx.fillRect(162, 154, 11, 17);

        // Cold hallway light bleeding under door gap
        var flick = (haunt.phase === 'active' && haunt.dir === 1 && Math.sin(t * 28) > 0.4) ? 0.15 : 1;
        var gapG = ctx.createLinearGradient(54, 272, 54, 294);
        gapG.addColorStop(0, 'rgba(175, 206, 232, ' + (0.32 * flick) + ')');
        gapG.addColorStop(1, 'rgba(0,0,0,0)');
        ctx.fillStyle = gapG;
        ctx.fillRect(54, 272, 132, 22);
      } else {
        // KANAN: Lemari Kayu (sedikit terbuka) + Cermin Retak
        if (surfWood) ctx.drawImage(surfWood, 16, 32, 104, 240);
        else { ctx.fillStyle = '#1f1814'; ctx.fillRect(16, 32, 104, 240); }
        ctx.strokeStyle = '#0e0b09';
        ctx.lineWidth = 2;
        ctx.strokeRect(16, 32, 104, 240);
        ctx.fillStyle = '#010203';
        ctx.fillRect(82, 34, 9, 236);

        // Mirror with cracks
        ctx.fillStyle = '#16222a';
        ctx.fillRect(136, 52, 86, 162);
        ctx.strokeStyle = '#47525c';
        ctx.lineWidth = 2;
        ctx.strokeRect(136, 52, 86, 162);
        ctx.strokeStyle = 'rgba(218, 232, 240, 0.45)';
        ctx.lineWidth = 1;
        ctx.beginPath();
        ctx.moveTo(182, 122); ctx.lineTo(142, 72);
        ctx.moveTo(182, 122); ctx.lineTo(218, 88);
        ctx.moveTo(182, 122); ctx.lineTo(160, 198);
        ctx.stroke();
      }

      var visibleHere = (haunt.phase === 'active' || haunt.phase === 'warning' || haunt.phase === 'recoil') && haunt.dir === state.camDir;
      if (visibleHere) {
        var prog = haunt.phase === 'warning' ? 0.16 : haunt.approach;
        drawArtisanalCamGhost(ctx, W, H, haunt.ghostType, prog, flashLit, haunt.phase === 'recoil', t);
      }

      if (ART) {
        ART.updateAndDrawDust(ctx, dustCam, dt, t, W, H, 'rgba(186, 208, 196, 0.34)');
        ART.renderNightPass(camOffCtx, dstCtx, camOutImg, {
          mode: flashLit ? 'flashlight' : 'nvg',
          beamCx: W * 0.5 + Math.sin(t * 0.9) * 6,
          beamCy: H * 0.48 + Math.cos(t * 0.7) * 4,
          beamRadius: flashLit ? 220 : 155,
          beamPower: flashLit ? 1.8 : 1.12,
          ambient: flashLit ? 0.36 : 0.14,
          flash: flashLit ? 0.9 : 0,
          darkBlind: darkAdapt ? (darkAdapt.level || 0) * 0.5 : 0,
          panic: camTension,
          time: t
        });
      } else {
        dstCtx.drawImage(camOff, 0, 0);
      }
    }

    // Subtle retinal flash burn-in after hitting ghost
    if (!flashLit && state.flashBurnTimer > 0 && state.flashBurnHit && state.flashBurnDir === state.camDir && state.camMode === 'rear') {
      dstCtx.save();
      dstCtx.globalCompositeOperation = 'difference';
      dstCtx.globalAlpha = Math.min(0.58, state.flashBurnTimer);
      drawArtisanalCamGhost(dstCtx, W, H, state.flashBurnGhostType, state.flashBurnApproach, true, false, t);
      dstCtx.restore();
    }

    // Peripheral psychological flicker
    if (peripheral && state.camMode === 'rear') {
      var lookSide = state.camDir === 0 ? -1 : (state.camDir === 2 ? 1 : 0);
      peripheral.update(dt, camTension, lookSide);
      peripheral.draw(dstCtx, W, H, t);
    }

    // Viewfinder corner brackets & CMOS metadata
    dstCtx.strokeStyle = state.camMode === 'front' ? 'rgba(218, 120, 126, 0.45)' : 'rgba(148, 212, 174, 0.42)';
    dstCtx.lineWidth = 1;
    var b = 14;
    dstCtx.beginPath();
    dstCtx.moveTo(12, 12 + b); dstCtx.lineTo(12, 12); dstCtx.lineTo(12 + b, 12);
    dstCtx.moveTo(W - 12 - b, 12); dstCtx.lineTo(W - 12, 12); dstCtx.lineTo(W - 12, 12 + b);
    dstCtx.moveTo(12, H - 12 - b); dstCtx.lineTo(12, H - 12); dstCtx.lineTo(12 + b, H - 12);
    dstCtx.moveTo(W - 12 - b, H - 12); dstCtx.lineTo(W - 12, H - 12); dstCtx.lineTo(W - 12, H - 12 - b);
    dstCtx.stroke();

    dstCtx.fillStyle = 'rgba(205, 224, 212, 0.72)';
    dstCtx.font = '8px "Courier New", monospace';
    dstCtx.fillText((state.camMode === 'front' ? 'FRONT CMOS  ' : 'ISO 3200  F/1.8  ') + localHHMM(), 16, H - 36);
  }

  // ==================== HAUNTING ENGINE ====================
  function updateHaunting(dt) {
    if (!state.unlocked || state.ended || state.callActive || state.padlockUnlocked || state.scareActive) return;
    var h = state.haunt;
    if (state.flashCooldown > 0) {
      state.flashCooldown = Math.max(0, state.flashCooldown - dt);
      if (state.activeView === 'camera') updateCameraUI();
    }
    if (state.flashRevealTimer > 0) state.flashRevealTimer = Math.max(0, state.flashRevealTimer - dt);
    if (state.flashBurnTimer > 0) state.flashBurnTimer = Math.max(0, state.flashBurnTimer - dt);

    if (h.phase === 'idle') {
      var storyBusy = !!state.voice.playingId || state.activeView === 'door';
      if (!storyBusy) {
        h.timer -= dt;
        if (h.timer <= 0) startHauntWarning();
      }
    } else if (h.phase === 'warning') {
      h.timer -= dt;
      if (h.timer <= 0) {
        h.phase = 'active';
        h.approach = 0.08;
        h.cueTimer = 2.6;
        AUDIO.triggerVacuumSilence(1.1);
        updateHauntUI();
        if (state.activeView === 'camera') updateCameraUI();
      }
    } else if (h.phase === 'active') {
      h.approach += dt / 15.5;
      AUDIO.setTension(0.4 + Math.min(0.6, h.approach * 0.6));
      h.cueTimer -= dt;
      if (h.cueTimer <= 0) {
        h.cueTimer = 2.8 - h.approach * 1.1;
        var pan = DIR_PANS[h.dir];
        var x3d = DIR_HRTF_X[h.dir];
        if (Math.random() < 0.5) {
          AUDIO.playWhisper(pan, 1.0);
          if (proAudio) {
            var vKind = h.ghostType === 'kuntilanak' && Math.random() < 0.5 ? 'kuntilanak_laugh' : 'whisper_close';
            proAudio.playVocalHorror(vKind, x3d, 0, 0.35 - h.approach * 0.55, 0.68 + h.approach * 0.32);
          }
        } else {
          AUDIO.playFootstep(pan, 0.28);
          if (proAudio && Math.random() < 0.65) {
            proAudio.playVocalHorror('distant_sob', x3d, 0, -0.3, 0.55 + h.approach * 0.28);
          }
        }
        if (Math.random() < 0.45) triggerGlitch(140);
      }
      if (h.approach >= 1.0) handleEntityStrike();
    }
  }

  function startHauntWarning() {
    var h = state.haunt;
    h.phase = 'warning';
    h.timer = 4.2;
    h.dir = Math.floor(Math.random() * 3);
    h.ghostType = Math.random() < 0.6 ? 'kuntilanak' : 'pocong';
    h.approach = 0;

    AUDIO.setCrickets(false);
    AUDIO.setTension(0.45);
    var pan = DIR_PANS[h.dir];
    var x3d = DIR_HRTF_X[h.dir];
    if (Math.random() < 0.55) {
      AUDIO.playKnock(pan, 3, 0.27);
      if (proAudio) {
        proAudio.playSpatialKnock(x3d, 0, -0.45, 3, 0.85);
        proAudio.playVocalHorror(h.ghostType === 'kuntilanak' ? 'kuntilanak_laugh' : 'distant_sob', x3d, 0.05, -0.5, 0.78);
      }
    } else {
      AUDIO.playWhisper(pan, 1.3);
      if (proAudio) {
        proAudio.playVocalHorror(h.ghostType === 'kuntilanak' ? 'kuntilanak_laugh' : 'whisper_close', x3d, 0, 0.4, 0.82);
      }
    }
    triggerGlitch(260);
    AUDIO.vibrate([120, 75, 120], 'light');
    updateHauntUI();

    if (state.activeView === 'camera') {
      updateCameraUI();
      dom.camStatusMsg.textContent = 'jangkrik berhenti. cari arahnya lalu tembak flash.';
    } else {
      showPush({
        app: 'KAMAR 07',
        title: 'jangkrik di luar berhenti',
        text: 'sesuatu masuk ke kamar. buka kamera dan tembak flash.',
        urgent: true,
        target: 'camera'
      });
    }
  }

  function handleEntityStrike() {
    var h = state.haunt;
    state.sanity = Math.max(0, state.sanity - 50);
    updateHomeHUD();

    if (state.sanity <= 0) {
      triggerArtisanalScare(h.ghostType || 'kuntilanak', function () {
        triggerEnding('gameover', 'sosok di kamar 07 menyentuh bahumu sebelum cahaya flash sempat menyala. layar ponsel meredup pelan—kini ada satu lagi nama yang tinggal di kamar 07.');
      });
      return;
    }

    AUDIO.playScareImpact();
    triggerGlitch(480);
    h.phase = 'idle';
    h.approach = 0;
    h.timer = 19;
    AUDIO.setCrickets(true);
    AUDIO.setTension(0.28);
    updateHauntUI();
    if (state.activeView === 'camera') updateCameraUI();

    showPush({
      app: 'TENANG MENIPIS',
      title: 'sesuatu barusan menyentuhmu',
      text: 'napasmu tersengal. jangan terlambat membuka kamera lagi.',
      urgent: true,
      target: 'camera'
    });
  }

  // ==================== INCOMING CALLS ====================
  var callScheduleTimer = null;
  var call2ScheduleTimer = null;
  var callScriptTimers = [];

  function scheduleIncomingCallSoon(delayMs) {
    if (state.callTriggered || state.ended) return;
    clearTimeout(callScheduleTimer);
    callScheduleTimer = setTimeout(function () {
      if (state.callTriggered || state.ended || state.padlockUnlocked) return;
      if (state.haunt.phase !== 'idle') { scheduleIncomingCallSoon(5000); return; }
      triggerIncomingCall('raka');
    }, delayMs);
  }

  function scheduleSecondCallSoon(delayMs) {
    if (state.call2Triggered || state.ended) return;
    clearTimeout(call2ScheduleTimer);
    call2ScheduleTimer = setTimeout(function () {
      if (state.call2Triggered || state.ended || state.padlockUnlocked || state.callActive) return;
      if (state.haunt.phase !== 'idle') { scheduleSecondCallSoon(5500); return; }
      triggerIncomingCall('ratna');
    }, delayMs);
  }

  function triggerIncomingCall(type) {
    if (type === 'ratna') state.call2Triggered = true;
    else state.callTriggered = true;
    state.callType = type || 'raka';
    state.callActive = true;
    state.callConnected = false;

    dom.callStatus.textContent = 'panggilan masuk';
    dom.callAvatar.textContent = type === 'ratna' ? 'BR' : '07';
    dom.callName.textContent = type === 'ratna' ? 'bu ratna' : 'raka (kamar 07)';
    dom.callNumber.textContent = type === 'ratna' ? '+62 812-0007-XXXX' : '+62 813-0207-XXXX';
    dom.callCaption.classList.add('hidden');
    dom.callActions.classList.remove('hidden');
    dom.btnCallHangup.classList.add('hidden');
    dom.callOverlay.classList.remove('hidden');

    AUDIO.setCrickets(false);
    AUDIO.startRingtone();
  }

  function closeCallOverlay() {
    AUDIO.stopRingtone();
    callScriptTimers.forEach(clearTimeout);
    callScriptTimers = [];
    state.callActive = false;
    state.callConnected = false;
    dom.callOverlay.classList.add('hidden');
    AUDIO.setCrickets(true);
  }

  dom.btnCallAccept.addEventListener('click', function () {
    if (!state.callActive || state.callConnected) return;
    state.callConnected = true;
    AUDIO.stopRingtone();
    AUDIO.playClick(600);
    dom.callActions.classList.add('hidden');
    dom.btnCallHangup.classList.remove('hidden');
    dom.callCaption.classList.remove('hidden');
    dom.callStatus.textContent = 'terhubung • 00:01';

    var lines = state.callType === 'ratna'
      ? [
          { ms: 200, sec: '00:01', txt: '"halo nak... ini bu ratna. ibu sudah di depan pintu kamar 07."', sfx: 'static' },
          { ms: 2800, sec: '00:04', txt: '"buka saja gemboknya ya. matikan flash kameranya, mataku perih kena lampu."', sfx: 'bedCreak' },
          { ms: 5600, sec: '00:07', txt: '[suara pecah menjadi desis & garukan kayu] "b-bu... ka... pintunya..."', sfx: 'scratchStatic' },
          { ms: 8500, sec: '00:10', txt: '[bisikan dingin dekat mikrofon] "...aku bukan bu ratna."', sfx: 'cutPelog' }
        ]
      : [
          { ms: 200, sec: '00:01', txt: '[statis berat] "halo...? kamu pegang hp-ku ya...?"', sfx: 'static' },
          { ms: 2600, sec: '00:04', txt: '"jangan percaya suara yg manggil dari balik pintu."', sfx: 'whisper' },
          { ms: 5400, sec: '00:07', txt: '"usap semua embun foto galeri. tembak flash ke celah pintu sebelum keluar."', sfx: 'pelog' },
          { ms: 8400, sec: '00:09', txt: '[napas sangat dekat] "...dia sudah di sebelahmu."', sfx: 'cut' }
        ];

    lines.forEach(function (l) {
      var id = setTimeout(function () {
        if (!state.callActive) return;
        dom.callStatus.textContent = 'terhubung • ' + l.sec;
        dom.callCaption.textContent = l.txt;
        if (l.sfx === 'static') AUDIO.playStatic(0.4, 0.16);
        if (l.sfx === 'whisper') {
          AUDIO.playWhisper(-0.5, 1.3);
          if (proAudio) proAudio.playVocalHorror('whisper_close', -0.95, 0, 0.55, 0.85);
        }
        if (l.sfx === 'pelog') {
          AUDIO.playPelog(4, 0.4, 0.14);
          if (proAudio) proAudio.playVocalHorror('distant_sob', 0.6, 0, -0.5, 0.62);
        }
        if (l.sfx === 'bedCreak') {
          AUDIO.playBedCreak(0.3);
          if (proAudio) proAudio.playVocalHorror('distant_sob', 0.45, 0, -0.55, 0.56);
        }
        if (l.sfx === 'scratchStatic') {
          AUDIO.playDoorScratch(0);
          AUDIO.playStatic(0.65, 0.24);
          if (proAudio) proAudio.playVocalHorror('guttural_groan', 0, 0, 0.25, 0.78);
          triggerGlitch(320);
        }
        if (l.sfx === 'cut' || l.sfx === 'cutPelog') {
          if (l.sfx === 'cutPelog') {
            AUDIO.playMusicBox(-0.3);
            if (proAudio) proAudio.playVocalHorror('kuntilanak_laugh', -0.55, 0.1, 0.45, 0.88);
          } else if (proAudio) {
            proAudio.playVocalHorror('whisper_close', 1.0, 0, 0.72, 0.92);
          }
          AUDIO.playStatic(0.45, 0.24);
          triggerGlitch(320);
          var closeId = addRunTimeout(closeCallOverlay, 1200);
          callScriptTimers.push(closeId);
        }
      }, l.ms);
      callScriptTimers.push(id);
    });
  });

  dom.btnCallDecline.addEventListener('click', function () {
    AUDIO.playClick(360);
    var declinedType = state.callType;
    closeCallOverlay();
    addRunTimeout(function () {
      if (state.ended) return;
      AUDIO.playNotif(true);
      AUDIO.playPhoneBuzz('triple');
      var isRatna = declinedType === 'ratna';
      var msg = isRatna
        ? 'kok dimatikan? ibu sudah berdiri persis di depan pintu kamar 07.'
        : 'kenapa ditolak. aku cuma berdiri di balik pintu.';
      var thread = isRatna ? chats.ratna : chats.unknown;
      thread.messages.push({
        from: 'in',
        sender: isRatna ? 'bu ratna' : 'kamar 07',
        text: msg,
        time: localHHMM(),
        creepy: true
      });
      thread.unread++;
      updateHomeHUD();
      showPush({
        app: isRatna ? 'BU RATNA' : 'KAMAR 07',
        title: isRatna ? 'bu ratna' : 'kamar 07',
        text: msg,
        urgent: true,
        target: isRatna ? 'chat:ratna' : 'chat:unknown'
      });
    }, 900);
  });

  dom.btnCallHangup.addEventListener('click', function () {
    AUDIO.playClick(360);
    closeCallOverlay();
  });

  // ==================== CATATAN (WITH FORENSIC CODE UNLOCK) ====================
  function renderNotesScreen() {
    state.notesRead = true;
    updateHomeHUD();
    dom.notesHdrSub.textContent = state.corruptNoteUnlocked
      ? '4 / 4 catatan • berkas rusak terpulihkan'
      : '3 / 4 catatan • 1 berkas terkunci';
    dom.notesList.innerHTML = '';

    DIARY_NOTES.forEach(function (n) {
      var locked = n.corrupted && !state.corruptNoteUnlocked;
      var card = document.createElement('article');
      card.className = 'note-card' + (locked ? ' locked' : (n.corrupted ? ' corrupted' : ''));
      card.innerHTML =
        '<div class="note-date">' + n.date + '</div>' +
        '<div class="note-title">' + (locked ? n.lockedTitle : n.title) + '</div>' +
        '<p class="note-body">' + (locked ? n.lockedBody : n.body) + '</p>';

      if (locked) {
        var row = document.createElement('div');
        row.className = 'note-unlock-row';
        row.innerHTML =
          '<input type="tel" maxlength="4" class="note-code-input" id="note-code-input" placeholder="____" aria-label="Kode catatan">' +
          '<button type="button" class="note-code-btn" id="note-code-btn">BUKA</button>';
        card.appendChild(row);
        var btn = row.querySelector('#note-code-btn');
        var inp = row.querySelector('#note-code-input');
        function tryUnlockNote() {
          if (inp.value.trim() === NOTE_SECRET_CODE) {
            state.corruptNoteUnlocked = true;
            AUDIO.playUnlock();
            triggerGlitch(180);
            renderNotesScreen();
          } else {
            AUDIO.playError();
            inp.value = '';
            inp.placeholder = 'salah';
          }
        }
        btn.addEventListener('click', tryUnlockNote);
        inp.addEventListener('keydown', function (ev) {
          if (ev.key === 'Enter') {
            ev.preventDefault();
            tryUnlockNote();
          }
        });
      }
      dom.notesList.appendChild(card);
    });

    if (state.corruptNoteUnlocked) AUDIO.playStatic(0.2, 0.1);
  }

  dom.notesBack.addEventListener('click', function () {
    AUDIO.playClick(500);
    openView('home');
  });

  // ==================== DOOR PADLOCK & CLIMAX ====================
  function renderDoorScreen() {
    dom.doorPadlockStage.classList.toggle('hidden', state.padlockUnlocked);
    dom.doorClimaxStage.classList.toggle('hidden', !state.padlockUnlocked);

    var items = [
      { label: 'pesan kosan melati', ok: state.clues.chat },
      { label: 'galeri foto (' + state.foundDigits.map(function (d) { return d === null ? '_' : d; }).join('') + ')', ok: state.clues.gallery },
      { label: 'rekaman suara raka', ok: state.clues.voice }
    ];
    dom.doorChecklist.innerHTML = items.map(function (it) {
      return '<div class="dc-item ' + (it.ok ? 'ok' : '') + '"><span>' + it.label + '</span><strong>' + (it.ok ? 'ADA' : '---') + '</strong></div>';
    }).join('');
    updatePadlockDisplay();
  }

  function updatePadlockDisplay() {
    var chars = [];
    for (var i = 0; i < 4; i++) chars.push(state.padlockInput[i] || '_');
    dom.padlockDisplay.textContent = chars.join(' ');
  }

  dom.padlockGrid.addEventListener('click', function (e) {
    var btn = e.target.closest('button');
    if (!btn || state.padlockUnlocked) return;
    var p = btn.dataset.p;
    var pa = btn.dataset.pa;
    if (pa === 'clear') {
      AUDIO.playClick(340);
      state.padlockInput = '';
      dom.padlockFeedback.textContent = '';
      updatePadlockDisplay();
      return;
    }
    if (pa === 'del') {
      AUDIO.playClick(380);
      state.padlockInput = state.padlockInput.slice(0, -1);
      dom.padlockFeedback.textContent = '';
      updatePadlockDisplay();
      return;
    }
    if (p !== undefined && state.padlockInput.length < 4) {
      AUDIO.playPinKey(p);
      AUDIO.vibrate(14);
      state.padlockInput += p;
      updatePadlockDisplay();
      if (state.padlockInput.length === 4) {
        if (state.padlockInput === PADLOCK_CODE) {
          state.padlockUnlocked = true;
          state.haunt.phase = 'idle';
          AUDIO.playPadlockOpen();
          AUDIO.setCrickets(false);
          AUDIO.setTension(0.72);
          AUDIO.playWhisper(0, 1.35);
          updateHauntUI();
          renderDoorScreen();
        } else {
          AUDIO.playError();
          AUDIO.vibrate([60, 40, 60], 'light');
          dom.padlockFeedback.textContent = 'gembok macet — urutkan angka dari 4 foto galeri.';
          addRunTimeout(function () {
            state.padlockInput = '';
            updatePadlockDisplay();
          }, 360);
        }
      }
    }
  });

  dom.btnChoiceFlash.addEventListener('click', function () {
    AUDIO.playFlash();
    triggerFlashPop();
    AUDIO.playRecoil();
    AUDIO.vibrate([70, 50, 140], 'hard');
    addRunTimeout(function () {
      AUDIO.playDawnChord();
      triggerEnding(
        'escape',
        'kilatan flash menembus celah kayu—menampakkan wajah pucat berambut basah yang berdiri persis sejengkal di depan pintu. ia menjerit mundur ke sudut tangga gelap. kamu menerobos keluar lorong kosan melati saat cahaya subuh 04:30 mulai turun. kamu selamat. tapi saat melirik layar ponsel ini di jalan, ada satu foto baru tersimpan: pintu kamar 07, diambil dari dalam.'
      );
    }, 620);
  });

  dom.btnChoiceRun.addEventListener('click', function () {
    triggerArtisanalScare('kuntilanak', function () {
      triggerEnding(
        'trap',
        'kamu membuka pintu lebar dan lari ke lorong gelap tanpa memeriksa dengan flash. langkahmu bergema panjang, tapi ujung koridor justru berujung kembali ke pintu kayu bernomor 07. daun pintu membanting terkunci di belakangmu. di layar ponsel masuk satu pesan baru dari nomormu sendiri: "sekarang giliranmu nunggu yg berikutnya."'
      );
    });
  });

  dom.doorBack.addEventListener('click', function () {
    AUDIO.playClick(500);
    openView('home');
  });

  // ==================== ENDINGS & RESET ====================
  function triggerEnding(type, description) {
    if (state.ended) return;
    state.ended = true;
    closeCallOverlay();
    stopVoiceNote(false);
    clearTimeout(pushTimer);
    dom.pushBanner.classList.remove('show');
    AUDIO.setTension(type === 'escape' ? 0 : 0.35);
    AUDIO.setCrickets(false);
    dom.hauntStrip.classList.add('hidden');
    dom.vignette.classList.remove('danger');

    writeSave(function (d) {
      d.lastSeen = localHHMM();
      if (!Array.isArray(d.endings)) d.endings = normalizeEndings(d.endings);
      if (type === 'escape') {
        if (d.endings.indexOf('escape') === -1) d.endings.push('escape');
        d.wins = (d.wins || 0) + 1;
      } else if (type === 'trap') {
        if (d.endings.indexOf('trap') === -1) d.endings.push('trap');
      } else {
        if (d.endings.indexOf('gameover') === -1) d.endings.push('gameover');
        d.deaths = (d.deaths || 0) + 1;
      }
    });

    var isGood = type === 'escape';
    dom.screenEnding.classList.remove('hidden', 'good');
    dom.screenEnding.classList.add('active');
    if (isGood) dom.screenEnding.classList.add('good');

    if (type === 'escape') {
      dom.endingBadge.textContent = 'ENDING 1/3 • 04:30 WIB (TRUE ENDING)';
      dom.endingTitle.textContent = 'selamat dari kamar 07';
      if (dom.endingTip) {
        dom.endingTip.textContent = '';
        dom.endingTip.classList.add('hidden');
      }
    } else if (type === 'trap') {
      dom.endingBadge.textContent = 'ENDING 2/3 • LORONG BERULANG';
      dom.endingTitle.textContent = 'terjebak di kamar 07';
      if (dom.endingTip) {
        dom.endingTip.textContent = 'catatan bertahan: dengarkan rekaman vn_03 — selalu tembak flash kamera ke celah pintu sebelum melangkah keluar.';
        dom.endingTip.classList.remove('hidden');
      }
    } else {
      dom.endingBadge.textContent = 'ENDING 3/3 • LAYAR PADAM';
      dom.endingTitle.textContent = 'tertelan gelap';
      if (dom.endingTip) {
        dom.endingTip.textContent = 'catatan bertahan: begitu jangkrik berhenti, segera buka kamera, ikuti arah suara/radar merah, lalu tembak flash sebelum sosok mendekat.';
        dom.endingTip.classList.remove('hidden');
      }
    }

    dom.endingDesc.textContent = description;

    var mins = Math.floor(state.elapsedSec / 60);
    var secs = Math.floor(state.elapsedSec % 60);
    var photosFound = state.photosWiped.filter(Boolean).length;
    var voicesHeard = Object.keys(state.voice.heard).length;
    var bonusTag = (state.corruptNoteUnlocked && state.frontCamSeen) ? 'LENGKAP' : (state.frontCamSeen ? 'KAMERA DEPAN' : 'STANDAR');

    dom.endingStats.innerHTML =
      '<div class="stat-cell"><span>WAKTU BERTAHAN</span><strong>' + String(mins).padStart(2, '0') + ':' + String(secs).padStart(2, '0') + '</strong></div>' +
      '<div class="stat-cell"><span>SOSOK DIUSIR</span><strong>' + state.repelled + 'x</strong></div>' +
      '<div class="stat-cell"><span>FOTO DIUSAP</span><strong>' + photosFound + ' / 4</strong></div>' +
      '<div class="stat-cell"><span>REKAMAN</span><strong>' + voicesHeard + ' / 3</strong></div>' +
      '<div class="stat-cell"><span>FORENSIK</span><strong>' + bonusTag + '</strong></div>' +
      '<div class="stat-cell"><span>SISA BATERAI</span><strong>' + Math.round(state.battery) + '%</strong></div>';

    renderEndingCollection();
  }

  function resetGame() {
    runId++;
    clearAllRunTimers();
    closeCallOverlay();
    stopVoiceNote(false);
    AUDIO.resetForNewRun();
    AUDIO.playClick(600);

    state.unlocked = false;
    state.ended = false;
    state.paused = false;
    state.activeView = 'lock';
    state.activeChatId = null;
    state.activePhotoId = null;
    state.battery = 68;
    state.sanity = 100;
    state.elapsedSec = 0;
    state.pinInput = '';
    state.padlockInput = '';
    state.padlockUnlocked = false;
    state.clues = { chat: false, gallery: false, voice: false };
    state.foundDigits = [null, null, null, null];
    state.repelled = 0;
    state.callTriggered = false;
    state.call2Triggered = false;
    state.callType = 'raka';
    state.callActive = false;
    state.callConnected = false;
    state.notesRead = false;
    state.corruptNoteUnlocked = false;
    state.frontCamSeen = false;
    state.frontGhostTimer = 0;
    state.frontGhostVisible = false;
    state.camMode = 'rear';
    state.camDir = 1;
    state.flashCooldown = 0;
    state.flashRevealTimer = 0;
    state.flashBurnTimer = 0;
    state.flashBurnHit = false;
    state.photoAnimAcc = 0;
    state.scareActive = false;
    state.scareElapsed = 0;
    state.scareCallback = null;
    state.autoTypeBusy = false;
    wiping = false;
    lastWipeX = null;
    lastWipeY = null;
    camSwipeX = null;
    batteryAcc = 0;
    batteryLowWarned = false;
    batteryCritWarned = false;
    falseCueTimer = 16 + Math.random() * 10;
    if (peripheral) peripheral.reset();
    if (proAudio) proAudio.setInfrasound(0);
    dom.phoneFrame.classList.remove('damaged');
    dom.pushBanner.classList.remove('show');
    dom.glitch.classList.remove('active');
    dom.flash.classList.remove('pop');
    dom.chatComposer.classList.add('hidden');
    dom.chatTyping.classList.add('hidden');
    dom.hauntStrip.classList.add('hidden');
    dom.vignette.classList.remove('danger');
    state.haunt = { phase: 'idle', timer: 25, dir: 1, approach: 0, ghostType: 'kuntilanak', cueTimer: 0 };
    state.voice = { playingId: null, elapsed: 0, cueIdx: 0, heard: {} };
    state.photosBright = false;
    state.photosWiped = [false, false, false, false];
    state.photoProgress = [0, 0, 0, 0];
    chats = createInitialChats();
    initPhotoGrids();
    updatePinDots();
    dom.pinPrompt.textContent = 'masukkan pin 4 digit';
    dom.pinPrompt.classList.remove('err');
    dom.padlockFeedback.textContent = '';
    dom.screenEnding.classList.add('hidden');
    dom.screenEnding.classList.remove('active', 'good');
    dom.scareCanvas.classList.add('hidden');
    if (dom.endingTip) {
      dom.endingTip.textContent = '';
      dom.endingTip.classList.add('hidden');
    }
    updateHomeHUD();
    updateHauntUI();
    openView('lock');
  }

  // ==================== MAIN 60 FPS GAME LOOP ====================
  var lastFrame = performance.now();
  var batteryAcc = 0;
  var batteryLowWarned = false;
  var batteryCritWarned = false;

  function tick(now) {
    var dt = Math.min(0.05, Math.max(0, (now - lastFrame) / 1000));
    lastFrame = now;
    if (state.paused) {
      requestAnimationFrame(tick);
      return;
    }
    var tSec = now * 0.001;

    renderBackgroundStage(dt, tSec);
    updateScareCanvas(dt);

    if (state.started && !state.ended) {
      if (state.unlocked) {
        state.elapsedSec += dt;
        if (!state.padlockUnlocked && !state.callActive && !state.scareActive) {
          batteryAcc += dt;
          if (batteryAcc >= 15) {
            batteryAcc = 0;
            state.battery = Math.max(0, state.battery - 1);
            updateHomeHUD();
            if (state.battery <= 20 && !batteryLowWarned) {
              batteryLowWarned = true;
              AUDIO.playLowBattery();
              showPush({
                app: 'BATERAI',
                title: 'baterai tinggal 20%',
                text: 'pecahkan kode gembok sebelum layar padam.',
                urgent: true
              });
            } else if (state.battery <= 10 && !batteryCritWarned) {
              batteryCritWarned = true;
              AUDIO.playLowBattery();
              showPush({
                app: 'BATERAI KRITIS',
                title: 'baterai tinggal 10%',
                text: 'layar hampir mati. segera buka pintu kamar 07.',
                urgent: true,
                target: 'door'
              });
            }
            if (state.battery <= 0) {
              triggerArtisanalScare('kuntilanak', function () {
                triggerEnding('gameover', 'baterai ponsel habis total (0%). layar padam seketika, menyisakan gelap pekat di kamar 07 dan suara napas persis di sebelah telingamu.');
              });
            }
          }
        }

        // Psychological false spatial cues when calm
        if (!state.callActive && state.haunt.phase === 'idle' && !state.padlockUnlocked && !state.voice.playingId && state.activeView !== 'camera' && state.activeView !== 'lock') {
          falseCueTimer -= dt;
          if (falseCueTimer <= 0) {
            falseCueTimer = 17 + Math.random() * 14;
            if (proAudio) {
              var cues = ['handle', 'step_behind', 'creak'];
              proAudio.playFalseCue(cues[Math.floor(Math.random() * cues.length)]);
            }
          }
        }

        if (!state.callTriggered && state.elapsedSec > 46 && state.haunt.phase === 'idle') {
          triggerIncomingCall('raka');
        }
        if (state.callTriggered && !state.call2Triggered && state.elapsedSec > 95 && state.haunt.phase === 'idle' && !state.callActive && !state.padlockUnlocked) {
          triggerIncomingCall('ratna');
        }
      }

      if (darkAdapt) darkAdapt.update(dt);
      updateHaunting(dt);
      updateVoicePlayback(dt);
      renderCameraCanvas(dt, tSec);

      // Subtle living 6 FPS animation on wiped forensic photos
      if (state.activeView === 'gallery' && state.activePhotoId !== null && state.photosWiped[state.activePhotoId]) {
        state.photoAnimAcc += dt;
        if (state.photoAnimAcc >= 0.14) {
          state.photoAnimAcc = 0;
          drawHauntedPhoto(dom.photoBaseCanvas.getContext('2d'), state.activePhotoId, state.photosBright, tSec, state.photoInspectX, state.photoInspectY);
        }
      }
    }

    requestAnimationFrame(tick);
  }

  // ==================== BUTTON BINDINGS ====================
  dom.btnPowerOn.addEventListener('click', function () {
    AUDIO.init();
    if (proAudio) {
      proAudio.ensure(AUDIO.ctx, AUDIO.envBus || AUDIO.master);
      proAudio.setMuted(AUDIO.muted);
      proAudio.setInfrasound(1 - state.sanity / 100);
    }
    AUDIO.playUnlock();
    AUDIO.vibrate(40);
    writeSave(function (d) {
      d.plays = (d.plays || 0) + 1;
      d.lastSeen = localHHMM();
    });
    state.started = true;
    dom.screenSplash.classList.remove('active');
    dom.screenSplash.classList.add('hidden');
    dom.osShell.classList.remove('hidden');
    openView('lock');
  });

  dom.btnMute.addEventListener('click', function () {
    var muted = AUDIO.toggleMute();
    if (proAudio) proAudio.setMuted(muted);
    syncMuteIcon();
  });

  dom.hauntStrip.addEventListener('click', function () {
    AUDIO.playClick(740);
    openView('camera');
  });

  document.querySelectorAll('.app-tile').forEach(function (tile) {
    tile.addEventListener('click', function () {
      AUDIO.playClick(640);
      AUDIO.vibrate(14);
      openView(tile.dataset.open);
    });
  });

  dom.btnOpenDoor.addEventListener('click', function () {
    AUDIO.playClick(620);
    openView('door');
  });

  dom.navHome.addEventListener('click', function () {
    if (!state.unlocked || state.ended) return;
    AUDIO.playClick(520);
    openView('home');
  });

  dom.navCam.addEventListener('click', function () {
    if (!state.unlocked || state.ended) return;
    AUDIO.playClick(700);
    openView('camera');
  });

  dom.navBack.addEventListener('click', function () {
    if (!state.unlocked || state.ended) return;
    AUDIO.playClick(460);
    if (state.activeView === 'chat' && state.activeChatId) renderChatList();
    else if (state.activeView === 'gallery' && state.activePhotoId !== null) renderGalleryGrid();
    else if (state.activeView !== 'home') openView('home');
  });

  dom.btnReplay.addEventListener('click', resetGame);

  // Keyboard parity for desktop & accessibility
  document.addEventListener('keydown', function (e) {
    if (state.paused) return;
    var tag = (e.target && e.target.tagName) ? e.target.tagName.toUpperCase() : '';
    var inInput = tag === 'INPUT' || tag === 'TEXTAREA';

    if (!state.started) {
      if (e.key === 'Enter' || e.key === ' ') {
        e.preventDefault();
        dom.btnPowerOn.click();
      }
      return;
    }
    if (state.ended) return;

    if (!inInput && (e.key === 'm' || e.key === 'M')) {
      dom.btnMute.click();
      return;
    }

    if (state.activeView === 'lock' && !state.unlocked) {
      if (/^[0-9]$/.test(e.key)) {
        var pk = dom.pinPad.querySelector('[data-digit="' + e.key + '"]');
        if (pk) pk.click();
      } else if (e.key === 'Backspace') {
        var del = dom.pinPad.querySelector('[data-action="del"]');
        if (del) del.click();
      } else if (e.key === 'Escape' || e.key === 'Delete') {
        var clr = dom.pinPad.querySelector('[data-action="clear"]');
        if (clr) clr.click();
      }
      return;
    }

    if (inInput) return;

    if (state.activeView === 'door' && !state.padlockUnlocked) {
      if (/^[0-9]$/.test(e.key)) {
        var dk = dom.padlockGrid.querySelector('[data-p="' + e.key + '"]');
        if (dk) dk.click();
      } else if (e.key === 'Backspace') {
        var ddel = dom.padlockGrid.querySelector('[data-pa="del"]');
        if (ddel) ddel.click();
      } else if (e.key === 'Delete') {
        var dclr = dom.padlockGrid.querySelector('[data-pa="clear"]');
        if (dclr) dclr.click();
      } else if (e.key === 'Escape') {
        dom.navBack.click();
      }
      return;
    }

    if (state.activeView === 'camera') {
      if (e.key === 'ArrowLeft' || e.key === 'a' || e.key === 'A') {
        e.preventDefault();
        setCameraDir(state.camDir - 1);
      } else if (e.key === 'ArrowRight' || e.key === 'd' || e.key === 'D') {
        e.preventDefault();
        setCameraDir(state.camDir + 1);
      } else if (e.key === ' ' || e.key === 'f' || e.key === 'F') {
        e.preventDefault();
        fireCameraFlash();
      } else if (e.key === 'c' || e.key === 'C') {
        e.preventDefault();
        toggleCameraLens();
      } else if (e.key === 'Escape') {
        dom.navBack.click();
      }
      return;
    }

    if (e.key === 'Escape') {
      dom.navBack.click();
    }
  });

  // WarungIndie parent iframe mute & pause hooks
  if (global.WarungIndieSDK && typeof global.WarungIndieSDK.onParentCommand === 'function') {
    global.WarungIndieSDK.onParentCommand('mute', function (muted) {
      AUDIO.setMuted(!!muted);
      syncMuteIcon();
    });
    global.WarungIndieSDK.onParentCommand('pause', function (paused) {
      state.paused = !!paused;
      AUDIO.setPaused(state.paused);
    });
  }

  setInterval(function () {
    if (!state.unlocked || state.ended || state.paused) return;
    var bars = dom.signalBars.querySelectorAll('.bar');
    var level = state.haunt.phase !== 'idle' ? 0 : (1 + Math.floor(Math.random() * 2));
    bars.forEach(function (b, i) { b.classList.toggle('on', i < level); });
  }, 3500);

  // Non-intrusive QA inspection hook
  global.__G03_TEST__ = {
    getState: function () {
      return {
        started: state.started,
        unlocked: state.unlocked,
        activeView: state.activeView,
        camMode: state.camMode,
        battery: state.battery,
        sanity: state.sanity,
        foundDigits: state.foundDigits.slice(),
        ended: state.ended,
        paused: state.paused,
        pendingTimers: runTimeouts.size + runIntervals.size + voiceCueTimers.length
      };
    },
    triggerHauntNow: function () {
      startHauntWarning();
      state.haunt.timer = 0.05;
    },
    triggerFrontGhostNow: function () {
      state.frontGhostTimer = 0.01;
    },
    triggerScareDemo: function () {
      triggerArtisanalScare('kuntilanak', function () {
        triggerEnding('trap', 'kamu membuka pintu lebar dan lari ke lorong gelap tanpa memeriksa dengan flash. langkahmu bergema panjang, tapi ujung koridor justru berujung kembali ke pintu kayu bernomor 07.');
      });
    }
  };

  initPhotoGrids();
  updateClocks();
  syncMuteIcon();
  setInterval(updateClocks, 5000);
  renderReturningNote();
  updateHomeHUD();
  requestAnimationFrame(tick);
})(window);
