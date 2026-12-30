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
  var DIR_OBJECTS = ['jendela','pintu','cermin'];
  var DIR_HRTF_X = [-1.25, 0, 1.25];

  var falseCueTimer = 16 + Math.random() * 10;
  var runId = 0;
  var runTimeouts = new Set();
  var runIntervals = new Set();
  var voiceCueTimers = [];

  // Keep the remaining time of each notification and each syllable when
  // the player locks the handset. Nothing should arrive in a burst on wake.
  function armTimer(task){
    if(state.paused)return;
    task.due=performance.now()+task.left;
    task.handle=setTimeout(function(){
      if(task.run!==runId||!task.group.has(task))return;
      if(!task.period)task.group.delete(task);
      task.fn();
      if(task.period&&task.group.has(task)){
        task.left=task.period;
        armTimer(task);
      }
    },task.left);
  }
  function addTimer(fn,ms,period){
    var group=period?runIntervals:runTimeouts;
    var task={fn:fn,group:group,run:runId,left:ms,period:period||0,handle:null};
    group.add(task);armTimer(task);
    return task;
  }
  function addRunTimeout(fn,ms){return addTimer(fn,ms,0)}
  function addRunInterval(fn,ms){return addTimer(fn,ms,ms)}
  function cancelTimer(task){
    if(!task)return;
    clearTimeout(task.handle);task.group.delete(task);
  }
  function suspendTimers(freeze){
    var now=performance.now();
    for(var group of [runTimeouts,runIntervals])for(var task of group){
      if(!freeze)armTimer(task);
      else{
        clearTimeout(task.handle);
        if(task.due!=null)task.left=Math.max(0,task.due-now);
      }
    }
  }

  function clearVoiceCueTimers() {
    while (voiceCueTimers.length) cancelTimer(voiceCueTimers.pop());
  }

  function addVoiceCueTimeout(fn, ms) {
    var expectedRun = runId;
    var id = addRunTimeout(function () {
      var idx = voiceCueTimers.indexOf(id);
      if (idx !== -1) voiceCueTimers.splice(idx, 1);
      if (expectedRun !== runId || !state.voice.playingId || state.ended) return;
      fn();
    }, ms);
    voiceCueTimers.push(id);
    return id;
  }

  function clearAllRunTimers() {
    runTimeouts.forEach(cancelTimer);
    runIntervals.forEach(cancelTimer);
    clearVoiceCueTimers();
    pushTimer = null;
    callScheduleTimer = null;
    call2ScheduleTimer = null;
    callScriptTimers = [];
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
    account:newAccount(),
    timeline: {order:null,next:0,errors:0},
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
      lockedBody: 'catatan terakhir terkunci embun. susun ulang empat foto malam 7 november di galeri atau masukkan jam foto jendela, empat angka tanpa titik dua.',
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
  window.HorrorArtisanal?.fitCamera?.(bgOffCtx,dom.bgCanvas.getContext('2d'),bgOutImg);
  window.HorrorArtisanal?.fitCamera?.(camOffCtx,dom.camCanvas.getContext('2d'),camOutImg);

  function normalizeEndings(rawEndings) {
    var list = [];
    if (Array.isArray(rawEndings)) {
      ['escape', 'trap', 'gameover','archive'].forEach(function (k) {
        if (rawEndings.indexOf(k) !== -1) list.push(k);
      });
    } else if (rawEndings && typeof rawEndings === 'object') {
      ['escape', 'trap', 'gameover','archive'].forEach(function (k) {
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
    var archive=hasEnding(save,'archive');
    var count = (archive?1:0) + (hasEsc ? 1 : 0) + (hasTrap ? 1 : 0) + (hasOver ? 1 : 0);
    var html =
      '<span class="es-pill ' + (hasEsc ? 'unlocked' : '') + '">' + (hasEsc ? 'selamat' : '---') + '</span>' +
      '<span class="es-pill ' + (hasTrap ? 'unlocked trap' : '') + '">' + (hasTrap ? 'terjebak' : '---') + '</span>' +
      '<span class="es-pill ' + (hasOver ? 'unlocked bad' : '') + '">' + (hasOver ? 'padam' : '---') + '</span>';
    html+='<span class="es-pill '+(archive?'unlocked':'')+'">'+(archive?'arsip':'---')+'</span>';
    if (dom.splashEndCount) dom.splashEndCount.textContent = count + ' / 4';
    if (dom.splashEndPills) dom.splashEndPills.innerHTML = html;
    if (dom.endingEndCount) dom.endingEndCount.textContent = count + ' / 4';
    if (dom.endingEndPills) dom.endingEndPills.innerHTML = html;
  }

  function renderReturningNote() {
    renderEndingCollection();
    var save = loadSave();
    if (!save.plays) return;
    var msg = '';
    if (save.sariMissing) {
      msg='Sari (k.05) mengirim pin lokasi dari kamar 07. Di foto profilnya, bangku halte itu kosong.';
    } else if (hasEnding(save, 'archive')) {
      msg='Sari mengirim lampiran. Isinya rekaman layar saat kamu menghapus akun Laras.';
    } else if (hasEnding(save, 'escape')) {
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
    dom.splashClock.textContent = hhmm;
    dom.statusClock.textContent = hhmm;
    dom.lockTime.textContent = hhmm;
    dom.lockDate.textContent = dateStr;
    dom.homeTime.textContent = hhmm;
  }

  function syncMuteIcon() {
    var m = AUDIO.muted;
    dom.icoSndOn.classList.toggle('hidden', m);
    dom.icoSndOff.classList.toggle('hidden', !m);
  }

  // The status-bar lock also freezes calls and recorded messages in progress.
  const pauseCard=document.getElementById('phone-pause');
  let embeddedPause=false,missedMessage=false;
  function syncPhonePause(){
    const freeze=embeddedPause||pauseCard.open||document.hidden;
    if(state.paused!==freeze){
      state.paused=freeze;
      if(freeze){cancelCamSwipe();endWipe()}
      suspendTimers(freeze);
      AUDIO.setPaused(freeze);
      lastFrame=performance.now();
    }
    if(!freeze && missedMessage){
      missedMessage=false;
      if(state.unlocked&&!state.ended)receiveMissedMessage();
    }
  }
  function lockPhone(){
    if(!state.started||state.ended||state.scareActive||window.Saksi?.active)return;
    document.getElementById('sleep-time').textContent=localHHMM();
    document.getElementById('sleep-message').textContent=state.callActive
      ? 'Panggilan ditahan. Lanjutkan saat kamu siap.'
      : state.battery+'% baterai tersisa. Waktu berhenti di sini.';
    if(!pauseCard.open)pauseCard.showModal();
    syncPhonePause();
  }
  function unlockPhone(){
    if(pauseCard.open)pauseCard.close();
    syncPhonePause();
  }
  document.getElementById('sleep-phone').addEventListener('click',lockPhone);
  document.getElementById('wake-phone').addEventListener('click',unlockPhone);
  pauseCard.addEventListener('close',syncPhonePause);
  window.addEventListener('keydown',function(e){
    if(e.code!=='KeyP'||e.repeat||e.ctrlKey||e.altKey||e.metaKey||
       e.target.closest?.('input,textarea,[contenteditable=true]'))return;
    if(pauseCard.open)unlockPhone();else lockPhone();
  });
  document.addEventListener('visibilitychange', function () {
    if (!state.started || state.ended) return;
    if (document.hidden) {
      missedMessage=state.unlocked;
      document.title = 'jangan tinggalkan kamar 07...';
      lockPhone();
    } else document.title = 'HP HILANG: KAMAR NO. 7';
    syncPhonePause();
  });
  function receiveMissedMessage(){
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
    cancelTimer(pushTimer);
    pushTimer = addRunTimeout(function () {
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
    cancelTimer(pushTimer);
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

  var bgFrameAcc = 0, publicWall=-1;
  // The photograph under the cracked glass. Rain, the slit in the door
  // and the inhabitants are separate layers above these fixed furnishings.
  var boardingRoom;
  function bakeBoardingRoom(){
    const c=document.createElement('canvas');c.width=240;c.height=380;
    const g=c.getContext('2d');
    const ctx=g,W=c.width,H=c.height;
    ctx.fillStyle = '#0a0c10';
    ctx.fillRect(0, 0, W, H);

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
    var moonlight = ctx.createLinearGradient(18, 72, 92, 190);
    moonlight.addColorStop(0, '#314b5a');
    moonlight.addColorStop(1, '#101824');
    ctx.fillStyle = moonlight;
    ctx.fillRect(18, 72, 74, 118);
    ctx.strokeStyle = '#1b2026';
    ctx.lineWidth = 3;
    ctx.strokeRect(18, 72, 74, 118);
    ctx.fillStyle = '#101418';
    ctx.fillRect(53, 72, 3, 118);
    ctx.fillRect(18, 128, 74, 3);

    // Door frame on right
    ctx.fillStyle = '#100c0b';
    ctx.fillRect(138, 70, 84, 244);
    ctx.strokeStyle = '#241e1a';
    ctx.lineWidth = 2;
    ctx.strokeRect(138, 70, 84, 244);

    g.lineWidth=1;
    function slab(x,y,w,h,col){g.fillStyle=col;g.fillRect(x,y,w,h)}
    function wire(a,b,x,y,u,v,col){
      g.strokeStyle=col;g.beginPath();g.moveTo(a,b);g.quadraticCurveTo(x,y,u,v);g.stroke();
    }
    const light=g.createRadialGradient(48,140,16,48,140,176);
    light.addColorStop(0,'#7592a13d');light.addColorStop(.4,'#6596a42c');light.addColorStop(1,'#00000000');
    slab(0,0,240,314,light);
    // A sheet-metal awning outside, cut by two rows of security bars.
    for(let i=0;i<9;i++){
      const x=19+i*8;
      slab(x,78,7,6+(i%3),'#19222b');
      wire(x,83,x+1,91,x,121+(i*13)%57,'#b2d4d32b');
    }
    for(const x of [29,44,69,82]){
      slab(x,74,1.5,114,'#10191e');
      slab(x+1.5,75,.7,112,'#8ba9a4');
      for(let y=91;y<=171;y+=40)slab(x-1,y,4,4,'#263331');
    }
    slab(12,190,87,7,'#080e10');slab(11,189,87,2,'#5e7677');
    // Beaded curtain rod, faded batik folds and one broken tie.
    slab(6,62,99,2,'#5d5751');
    for(let i=0;i<7;i++){
      const x=3+i*3;
      wire(x,65,x+Math.sin(i)*7,97,x+7,182+i%3*4,i%2?'#736859':'#343138');
      for(let y=75;y<181;y+=12)slab(x+3,y+i%2*5,2,2,'#9679547a');
    }
    wire(92,63,108,103,94,128,'#b6aba7');slab(92,127,4,6,'#725848');
    wire(110,0,131,48,103,81,'#070909');wire(113,0,134,50,108,86,'#856c50');
    slab(101,82,15,19,'#0e1313');slab(102,82,12,16,'#625749');
    slab(105,84,6,8,'#26292b');slab(106,85,4,3,'#87816d');
    const wood=g.createLinearGradient(140,0,221,0);
    wood.addColorStop(0,'#4e362d');wood.addColorStop(.15,'#251a16');wood.addColorStop(1,'#332117');
    slab(140,72,80,239,wood);
    for(let k=0;k<95;k++)slab(140+k*17%80,73+k*53%190,.6,8+k*7%36,k%3?'#0d090a60':'#b0805738');
    for(const y of [83,193])for(const x of [147,183]){
      slab(x,y,30,95,'#100e0b');slab(x+2,y+3,28,92,'#30221a');
      slab(x-1,y+95,31,1,'#88674a');slab(x-1,y,1,95,'#76533a');
    }
    slab(133,64,95,6,'#4f3c2f');slab(134,70,4,243,'#6f5845');
    slab(142,181,9,20,'#87714e');slab(144,183,6,15,'#241b14');
    slab(145,184,13,3,'#b8a077');slab(146,194,2,4,'#a67f4b');
    // A brass safety chain catches the window light, above the lock.
    slab(129,141,8,9,'#8b795b');slab(131,144,6,3,'#281f18');
    slab(141,136,17,6,'#9b7754');slab(142,138,14,2,'#362a20');
    for(let i=0;i<=12;i++){
      const x=133+i*1.65,y=145+Math.sin(i*Math.PI/12)*12-i*.47;
      slab(x,y,2,3,'#170f09');slab(x,y,1.5,i%2?2:1,'#c5a874');
    }
    // Damp floor tiles converge at the baseboard. Two abandoned sandals.
    slab(0,307,133,6,'#333133');slab(0,315,240,65,'#172028');
    for(let i=-3;i<4;i++)wire(128+i*37,315,128+i*53,347,128+i*69,380,'#060b0e');
    for(const y of [323,337,359])slab(0,y,240,1,'#060b0e');
    for(let i=0;i<2;i++){
      g.save();g.translate(144+24*i,326+14*i);g.rotate(i?.32:-.49);
      g.fillStyle='#070a0a';g.beginPath();g.ellipse(0,0,8,16,0,0,6.29);g.fill();
      wire(-7,0,-2,-13,0,-9,'#bb8658');wire(0,-9,4,-10,7,2,'#8d6040');g.restore();
    }
    return c;
  }
  function renderBackgroundStage(dt, t) {
    // Only render live wallpaper when visible (splash, lock, or home)
    var bgVisible = !state.started || state.activeView === 'lock' || state.activeView === 'home';
    if (!bgVisible) {
      if (state.activeView !== 'camera') global.LarasLens?.hide();
      return;
    }

    bgFrameAcc += dt;
    if (bgFrameAcc < 0.05) return; // 20Hz atmospheric wallpaper saves CPU while staying buttery
    var stepDt = bgFrameAcc;
    bgFrameAcc = 0;

    var W = 240, H = 380;
    var ctx = bgOffCtx;
    var stage = getWallpaperEscalation();
    if (global.LarasLens?.present(dom.bgCanvas, {s:state, pad:PADLOCK_CODE, wallpaper:stage}, 20)) {
      // Reuse only a public wallpaper frame for the store's photo button.
      // The GL canvas is also the live camera and may show a puzzle clue
      // by the time the host reads it on the next animation frame.
      if (publicWall!==stage && !state.corruptNoteUnlocked && !state.timeline?.next) {
        const art=global.LarasLens.surface;
        if(art){
          const out=dom.bgCanvas.getContext('2d');
          out.save();
          out.setTransform(1,0,0,1,0,0);
          out.drawImage(art,0,0,dom.bgCanvas.width,dom.bgCanvas.height);
          out.restore();
          publicWall=stage;
        }
      }
      return;
    }
    if(!boardingRoom)boardingRoom=bakeBoardingRoom();
    ctx.drawImage(boardingRoom,0,0);
    // Rain streaks on glass
    ctx.strokeStyle = 'rgba(170, 200, 220, 0.22)';
    ctx.lineWidth = 1;
    for (var r = 0; r < 10; r++) {
      var rx = 22 + ((r * 19 + t * 18) % 66);
      var ry = 76 + ((r * 29 + t * 55) % 106);
      ctx.beginPath(); ctx.moveTo(rx, ry); ctx.lineTo(rx - 2, ry + 8); ctx.stroke();
    }

    // Brass room number and light leaking beneath the door.
    ctx.fillStyle = '#816a48';
    ctx.fillRect(172, 97, 20, 12);
    ctx.fillStyle = '#100e0a';
    ctx.font = 'bold 10px monospace';
    ctx.fillText('07', 176, 106);
    ctx.fillStyle = stage === 0 ? '#aa8156' : '#6f2724';
    ctx.fillRect(140, 312, 80, 2);
    ctx.fillStyle = 'rgba(188,138,82,0.15)';
    ctx.beginPath();
    ctx.moveTo(140, 314); ctx.lineTo(220, 314);
    ctx.lineTo(207, 380); ctx.lineTo(56, 380); ctx.fill();

    // Sari's contact prints dry under the sill. The same figure walks between exposures.
    ctx.save();
    ctx.strokeStyle='#645749';ctx.lineWidth=1;
    ctx.beginPath();ctx.moveTo(0,193);ctx.quadraticCurveTo(64,220,128,195);ctx.stroke();
    for(var photo=0;photo<4;photo++){
      ctx.save();
      ctx.translate(17+photo*29,photo===0||photo===3?200:206);
      ctx.rotate(.08*Math.sin(t*1.3+photo)-.12+photo*.06);
      ctx.fillStyle='#080a0b';ctx.fillRect(-9,4,22,30);
      ctx.fillStyle=photo===stage?'#999380':'#625e50';ctx.fillRect(-11,0,22,29);
      ctx.fillStyle='#273339';ctx.fillRect(-9,2,18,21);
      ctx.fillStyle='#111517';ctx.fillRect(-9,15,18,8);
      ctx.fillStyle='#07090a';ctx.fillRect(-6,5,7,13);
      if(photo===stage||state.frontCamSeen){
        ctx.fillStyle='#b3a794';ctx.beginPath();ctx.ellipse(3,10,1.8,2.6,0,0,Math.PI*2);ctx.fill();
        ctx.fillRect(1,13,4,9);
      }
      ctx.fillStyle='#795336';ctx.fillRect(-2,-3,4,8);ctx.fillStyle='#bf986f';ctx.fillRect(-2,-2,1,6);
      ctx.restore();
    }
    ctx.restore();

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
  // Move live captions into the free space on the phone. Restoring the
  // original sibling order keeps the speech / journal priority intact.
  const noteSlots=[];
  const compactPhone=matchMedia('(max-width:1039px)');
  const phoneShelf=document.querySelector('#view-home .home-spacer');
  document.documentElement.toggleAttribute('data-hp-lite',global.Malam?.fps===30);
  function dockNotes(view){
    for(const {slot,item} of noteSlots)slot.replaceWith(item);
    noteSlots.length=0;
    const reading=view==='notes';
    if(!reading&&!(view==='home'&&compactPhone.matches))return;
    for(const item of [reading&&dom.pushBanner,$('malam-dialogue'),$('malam-note')]){
      if(!item)continue;
      const slot=document.createComment('phone message');
      item.before(slot);
      noteSlots.push({slot,item});
      if(reading)dom.notesList.before(item);
      else phoneShelf.append(item);
    }
  }
  compactPhone.addEventListener?.('change',()=>{
    if(state.activeView==='home'&&!state.ended)dockNotes('home');
  });

  function openView(viewName) {
    if(state.copyOS?.active)return;
    if(state.reader?.active&&viewName!=='camera')finishReading(false);
    if (state.ended) return;
    if (viewName !== 'lock' && !state.unlocked) return;
    if(viewName==='door'&&window.Malam?.cut&&state.chapter&&!state.chapter.opened&&hasDoorEvidence())hiddenFeed();
    state.activeView = viewName;
    dockNotes(viewName);
    document.querySelectorAll('.os-view').forEach(function (el) {
      el.classList.remove('active');
    });
    var target = $('view-' + viewName);
    if (target) target.classList.add('active');
    dom.pushBanner.classList.toggle('reserve-back',!!target?.querySelector('.hdr-back'));

    if (viewName === 'home') {
      updateHomeHUD();
      if(state.copyOS&&!state.copyOS.done&&state.reader?.done&&!state.callActive&&!state.scareActive&&state.haunt.phase==='idle')cloneApps();
    } else if (viewName === 'chat') {
      if (state.activeChatId) renderChatThread(state.activeChatId);
      else renderChatList();
    } else if (viewName === 'gallery') {
      if (state.activePhotoId !== null) openPhotoViewer(state.activePhotoId);
      else renderGalleryGrid();
    } else if (viewName === 'voice') {
      renderVoiceList();
    } else if (viewName === 'camera') {
      if(pushTarget==='camera')dom.pushBanner.classList.remove('show');
      if(state.haunt.archive)dom.camStatusMsg.textContent='Sari • Cek '+DIR_OBJECTS[state.haunt.dir]+' pakai kamera belakang.';
      updateCameraUI();
      window.WarungIndieSDK?.achieve?.('hp-flash-defense');
    } else if (viewName === 'notes') {
      renderNotesScreen();
    } else if (viewName === 'door') {
      renderDoorScreen();
    }
    updateHauntUI();
  }

  function updateHomeHUD() {
    var count = (state.clues.chat ? 1 : 0) + (state.clues.gallery ? 1 : 0) + (state.clues.voice ? 1 : 0);
    dom.clueCount.textContent = count + '/3';
    dom.pillChat.classList.toggle('done', state.clues.chat);
    dom.pillGallery.classList.toggle('done', state.clues.gallery);
    dom.pillVoice.classList.toggle('done', state.clues.voice);

    dom.codePreview.textContent = photoSequence().map(function(p,i){
      return state.corruptNoteUnlocked || i < state.timeline.next ? p.digit : '_';
    }).join(' ');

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

    dom.btnOpenDoor.classList.toggle('ready', hasDoorEvidence());
    dom.doorCardSub.textContent = doorHint();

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
      const reply=state.copyOS?.reply;
      const text=reply||(stage===2?'Foto ini baru diambil. Siapa yang pegang HP satunya?':
        stage===1?'Tadi pintu di foto ini masih tertutup.':'');
      if(dom.homeTip.textContent!==text)dom.homeTip.textContent=text;
      dom.homeTip.hidden=!text;
    }
  }

  function updateHauntUI() {
    var danger = state.haunt.phase === 'warning' || state.haunt.phase === 'active';
    dom.vignette.classList.toggle('danger', danger);
    dom.tileCamIcon.classList.toggle('danger', danger);
    dom.badgeCamera.classList.toggle('hidden', !danger);
    dom.navCam.classList.toggle('alert', danger && state.activeView !== 'camera');
    dom.statusCarrier.textContent = danger ? 'Tanpa layanan' : '4G';
    dom.statusCarrier.classList.toggle('alert', danger);
    if (dom.camTileSub) {
      dom.camTileSub.textContent = danger
        ? 'Buka sekarang!'
        : 'Flash siap';
    }
    var showStrip = danger && state.unlocked && state.activeView !== 'camera' && !state.callActive;
    dom.hauntStrip.classList.toggle('hidden', !showStrip);
    if (showStrip) {
      dom.hauntStripText.textContent = state.haunt.archive
        ? 'Sari • Cek '+DIR_OBJECTS[state.haunt.dir]+'!'
        : state.haunt.phase === 'active'
        ? 'Sesuatu mendekat • Flash!'
        : 'Jangkrik hening • Cek kamera';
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
          window.WarungIndieSDK?.achieve?.('hp-pin-cracked');
          state.startTimeMs = Date.now();
          state.haunt.timer = 26;
          dom.pinPrompt.textContent = 'Terbuka...';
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
          dom.pinPrompt.textContent = 'PIN salah — cek pesan (0207)';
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
        cancelTimer(typeTimer);
        dom.chatComposer.classList.add('hidden');
        state.autoTypeBusy = false;
        return;
      }
      if (i < phrase.length) {
        dom.chatComposerText.textContent += phrase[i];
        AUDIO.playClick(620 + (i % 4) * 40);
        i++;
      } else {
        cancelTimer(typeTimer);
        addRunTimeout(function () {
          var delTimer = addRunInterval(function () {
            var cur = dom.chatComposerText.textContent;
            if (cur.length > 0 && state.activeView === 'chat') {
              dom.chatComposerText.textContent = cur.slice(0, -1);
            } else {
              cancelTimer(delTimer);
              dom.chatComposer.classList.add('hidden');
              state.autoTypeBusy = false;
            }
          }, 38);
        }, 850);
      }
    }, 85);
  }

  function photoSequence(){
    return state.plus?PHOTOS.slice().reverse():PHOTOS;
  }
  window.Malam?.dialogueWhen?.(()=>state.started && state.unlocked && !state.paused && !state.ended &&
    !state.callActive && !state.voice.playingId && !state.scareActive && !state.autoTypeBusy &&
    state.haunt.phase==='idle' && !state.copyOS?.active && !state.reader?.active &&
    !state.padlockUnlocked && state.activeView!=='door' && state.activeView!=='camera' && state.activeView!=='notes' && !window.Saksi?.active);
  window.Malam?.incident?.(function(ev){
    if(!state.started||!state.unlocked||state.ended||state.callActive||state.haunt.phase!=='idle')return;
    var a=state.account;
    if(ev.rare&&a.lastText){
      chats.unknown.messages.push({from:'in',sender:'kamar 07',time:localHHMM(),creepy:true,
        text:'Pesan dipulihkan dari '+chats[a.lastThread].name+' • “'+a.lastText+'”'});
      chats.unknown.unread++;
      updateHomeHUD();
    }
    if(state.activeView==='gallery'||state.activeView==='chat')triggerGlitch(65+ev.index*3);
  });
  function newAccount(){
    return {lastText:'',lastThread:'',spoof:null,exposed:0,found:false,mail:false,sent:null,leaks:0,err:'',gps:false,verified:false};
  }
  function beginPhone(){
    window.Malam?.begin();
    state.account=newAccount();
    state.reader={active:false,done:false,exposed:false,clock:0};
    state.chapter=window.Saksi.chapter();
    state.copyOS={active:false,done:false,step:0,corrupt:0,age:0,rare:Math.random()<.12||state.chapter.haunted};
    copyShell.hidden=true;
    document.querySelector('#view-home .home-inner').inert=false;
    window.Malam?.voice?.();
    state.plus=!!window.Malam?.plus;
    PADLOCK_CODE=state.plus?'7014':'4107';
    state.danger=window.Malam?.nightmare?2:window.Malam?.hard?1:window.Malam?.easy?-1:0;
  }

  // The synced account is local fiction. No geolocation, email or contacts are accessed.
  function renderMailbox(){
    var a=state.account;
    var box=document.createElement('section');
    box.className='lost-account';
    dom.chatList.prepend(box);
    function row(tag,value){
      var el=document.createElement(tag);
      el.textContent=value;
      box.appendChild(el);
      return el;
    }
    function action(id,label,fn,locked){
      var button=row('button',label);
      button.dataset.mail=id;
      button.type='button';
      button.disabled=!!locked;
      button.onclick=function(){
        if(state.ended||state.callActive||state.activeChatId||state.activeView!=='chat')return;
        fn();
        renderChatList();
        dom.chatList.scrollTop=0;
      };
    }
    if(a.spoof){
      row('strong','Kutipan ganda • '+chats[a.spoof.channel].name);
      row('span','“'+a.spoof.original+'” — ke mana pesan ini pertama kamu kirim?');
      [a.spoof.channel,a.spoof.origin].sort().forEach(function(id){
        action('verify-'+id,chats[id].name,function(){
          if(id===a.spoof.origin){
            a.exposed++;
            a.found=true;
            a.leaks=Math.max(0,a.leaks-1);
            if(state.haunt.phase==='idle')state.haunt.timer+=8;
            a.spoof=null;
          }else{
            if(state.haunt.phase==='idle')state.haunt.timer=Math.min(5,state.haunt.timer);
            a.spoof=null;
            triggerGlitch(260);
          }
        });
      });
    }else if(a.exposed)row('span','Kutipan palsu diblokir. Pengirim terakhir terdeteksi di kamar 07.');
    if(!a.found){
      row('span','Akun lain terkunci • Tanya penghuni lama di grup atau balas Kamar 07.');
      return;
    }
    row('strong','AKUN KEDUA  /  laras.06');
    if(!a.mail){
      action('inbox','Surel masuk • Draf Raka, 02.21',function(){a.mail=true;});
      return;
    }
    if(a.sent){
      if(a.sent==='sari'&&sariMissing())row('span','Sari • Dibaca di perangkat baru. Lokasi masuk terakhir: Kamar 07.');
      else if(state.haunt.archive)row('span','Sari • Kok fotonya gerak? Dia tadi membelakangi kita.');
      else row('span',a.sent==='sari'?'Sari • udah kusimpan. keluar pelan aja. hp-nya tinggal di situ, ya.':'Kamar 07 • Berbagi lokasi aktif. Jarak ke penerima 0 m.');
      return;
    }
    if(!a.verified){
      row('span','“Sari, hp ini nyalin percakapan ke dua tempat. Cocokkan lokasi sama jam foto cermin. Putuskan perangkat yang jauh dari kos. — Rak”');
      action('gps',a.gps?'Tutup riwayat GPS':'Lihat riwayat GPS',function(){a.gps=!a.gps;});
      if(a.gps){
        var ready=state.photosWiped[1];
        row('span',ready?'EXIF • Cermin, 02.11 • Kos Melati':'Bersihkan foto cermin di galeri untuk membaca EXIF.');
        [['solo','02.11 • Solo, 103 km'],['kos','02.11 • Melati, 0 m'],['bali','01.12 • Denpasar, 610 km']].forEach(function(item){
          action(item[0],'Putus • '+item[1],function(){
            if(item[0]==='solo'){
              a.verified=true;
              state.sanity=Math.min(100,state.sanity+12);
              updateHomeHUD();
            }else{
              a.err='Perangkat tersambung lagi. Suara rana dari dalam kamar.';
              a.leaks++;
              if(state.haunt.phase==='idle')state.haunt.timer=Math.min(5,state.haunt.timer);
              triggerGlitch(240);
            }
          },!ready);
        });
        if(a.err)row('span',a.err);
      }
      return;
    }
    row('span','Sinkronisasi terputus. Teruskan arsip Laras ke satu penerima. Pilihan ini permanen.');
    action('sari',sariMissing()?'Sari • perangkat baru di kamar 07':'Sari • simpan bukti di luar kos',function(){
      a.sent='sari';state.clues.chat=true;
      if(sariMissing()){
        a.leaks++;
        if(state.haunt.phase==='idle')state.haunt.timer=Math.min(5,state.haunt.timer);
        triggerGlitch(240);updateHomeHUD();return;
      }
      // On the diary shortcut the first photograph can leave before the first
      // haunting. Let Sari see it. Never replace an encounter already underway.
      if(state.haunt.phase==='idle'){
        if(!state.repelled && !state.haunt.strikeReport && !state.padlockUnlocked)startHauntWarning(true);
        else state.haunt.timer+=12;
      }
      updateHomeHUD();
    });
    action('raka','Kamar 07 • kirim lokasi langsung',function(){
      a.sent='raka';a.leaks+=2;
      if(state.haunt.phase==='idle')state.haunt.timer=2;
      triggerGlitch(360);
    });
  }

  function renderChatList() {
    state.activeChatId = null;
    dom.chatList.classList.remove('hidden');
    dom.chatThread.classList.add('hidden');
    dom.chatHdrTitle.textContent = 'Chat';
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
    renderMailbox();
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

    var a=state.account;
    var echo=a.lastThread && a.lastThread!==chatId && !a.spoof;
    var previous=a.lastText;
    var previousThread=a.lastThread;
    a.lastText=text;
    a.lastThread=chatId;
    var second=text===branch.options[1];
    var replies=branch.replies.slice();
    if(chatId==='grup'&&c.stage===1){
      if(second){
        a.found=true;
        replies[0]={delay:750,sender:'sari (k.05)',text:'Laras. Dulu aku sekamar sama dia. Di atas daftar pesan ada akun keduanya. Coba cek draf surel.'};
      }else{
        a.leaks++;
        replies[0]={delay:850,sender:'dimas (k.03)',text:'Hapus lokasimu, cepet. Ini grup lama. Nomor almarhumah masih masuk sini.'};
      }
    }else if(chatId==='unknown'){
      a.found=true;
      if(c.stage===1 && !second)window.Malam?.reply?.(3,0);
      if(second) a.leaks++;
      if(c.stage===1)replies[0]={delay:800,sender:'kamar 07',text:second?
        'Yang di luar? Kamu. Aku lihat kamu dari lubang kunci.':'Raka keluar dari akun ini 3 hari lalu. Coba lihat surel di akun Laras.',creepy:true,sfx:'whisper'};
    }else if(chatId==='ratna'&&c.stage===1&&second){
      a.leaks++;
      replies[0]={delay:800,sender:'bu ratna',text:'Tunggu Ibu ya. Jangan pindah dari sebelah cermin. Ibu bisa lihat kamu dari sini.',creepy:true};
    }else if(chatId==='grup'&&c.stage===2&&second){
      a.found=true;
      replies[0]={delay:850,sender:'sari (k.05)',text:'Ada draf lama di akun Laras. Balik ke daftar pesan. Raka bilang file aslinya ada jam 02.11.'};
    }
    if(chatId==='ratna'&&c.stage===2&&second){
      replies[0]={delay:900,sender:'bu ratna',text:'Embun di cermin itu dari napas. Coba usap. Kalau ada tulisan, jam fotonya dicatat.'};
      a.found=true;
    }
    if(chatId==='ratna'&&c.stage===3){
      replies[0]={delay:900,sender:'bu ratna',text:second?
        'Coba sebut namamu. Nanti nama di kartu SIM ini Ibu ganti.':
        'Ibu di Solo. Nomor ini Ibu titipkan sama anak yang tinggal di kamarmu.',creepy:true};
      if(second)a.leaks++;
    }
    if(chatId==='grup'&&c.stage===3&&second){
      replies[0]={delay:780,sender:'sari (k.05)',text:'Raka biasa pakai jam foto jendela buat buka catatan. Empat angka, tanpa titik.'};
    }
    if(chatId==='unknown'&&c.stage===2&&!second){
      replies[0]={delay:1020,sender:'kamar 07',text:state.clues.voice?'Itu tadi aku. Raka sudah nggak bisa bicara.':'Belum. Rekaman ketiga aja belum kamu putar.',creepy:true};
    }
    if(chatId==='unknown'&&c.stage===3&&second){
      replies[0]={delay:1100,sender:'kamar 07',text:'Jangan ketinggalan hp-nya. Aku pengin tahu jalan ke rumahmu.',creepy:true};
    }
    // It repeats private words in an unrelated chat before forging the sender.
    if(echo){
      var liar=chatId==='grup'?'sari (k.05)':c.name;
      var stolen={sender:liar,delay:480,creepy:true,
        text:'“'+previous+'” — Kamu tadi bilang ini ke aku, kan? Kirim lokasimu lagi dong.'};
      a.spoof={origin:previousThread,channel:chatId,original:previous};
      a.leaks++;
      replies.unshift(stolen);
    }
    replies.forEach(function (rep, idx) {
      addRunTimeout(function () {
        if (state.ended) return;
        c.messages.push({
          from: 'in',
          sender: rep.sender,
          text: rep.text,
          time: localHHMM(),
          creepy: !!rep.creepy
        });
        if(rep===stolen && chatId==='grup')window.Malam?.reply?.(2,-.22);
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

        var isLast = idx === replies.length - 1;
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

      for (var side=-1;side<=1;side+=2){
        for(var room=0;room<3;room++){
          var n=52+room*20;
          ctx.fillStyle='#17100b';ctx.beginPath();
          ctx.moveTo(120+side*n,122-n*.71);ctx.lineTo(120+side*(n+14),112-n*.71);
          ctx.lineTo(120+side*(n+14),157+n*.92);ctx.lineTo(120+side*n,143+n*.92);ctx.fill();
          ctx.strokeStyle='#73624b';ctx.lineWidth=.9;ctx.stroke();
          ctx.fillStyle='#908362';ctx.fillRect(120+side*n,144,side*3,5);
        }
      }
      var nimbus=ctx.createRadialGradient(120,38,0,120,38,72);
      nimbus.addColorStop(0,'rgba(200,226,231,.5)');nimbus.addColorStop(1,'rgba(111,142,152,0)');
      ctx.fillStyle=nimbus;ctx.fillRect(42,0,156,106);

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
      ctx.beginPath();ctx.moveTo(25,225);ctx.quadraticCurveTo(27,187,66,170);
      ctx.lineTo(65,155);ctx.bezierCurveTo(43,110,88,100,100,123);
      ctx.lineTo(103,139);ctx.lineTo(110,151);ctx.lineTo(102,153);ctx.lineTo(99,164);
      ctx.lineTo(89,167);ctx.lineTo(89,174);ctx.quadraticCurveTo(137,187,132,231);ctx.fill();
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
      ctx.beginPath();ctx.moveTo(27,140);ctx.quadraticCurveTo(58,107,104,126);
      ctx.lineTo(114,144);ctx.lineTo(42,147);ctx.fill();
      for (var crease=0;crease<43;crease++){
        var px=19+crease*4.7;
        ctx.strokeStyle=crease%2?'rgba(158,166,161,.28)':'rgba(12,14,18,.52)';
        ctx.lineWidth=.5+Math.sin(crease)*.35;
        ctx.beginPath();ctx.moveTo(px,143);
        ctx.quadraticCurveTo(px+Math.sin(crease*.53)*13,153,px-5,182);ctx.stroke();
      }

      // Pitch-black underbed void
      ctx.fillStyle = '#020203';
      ctx.fillRect(18, 186, 204, 80);

      // Gnarled pale fingers gripping mattress edge
      ctx.fillStyle = 'rgba(218, 220, 214, 0.85)';
      for (var gf = 0; gf < 4; gf++) {
        for (var hand=-1;hand<=1;hand+=2){
          var knuckle=118+hand*(43+gf*6);
          ctx.lineCap='round';ctx.strokeStyle='#989288';ctx.lineWidth=4.8;
          ctx.beginPath();ctx.moveTo(knuckle+hand*4,192);
          ctx.quadraticCurveTo(knuckle,182+hand*pulse,knuckle-hand*2,173+Math.abs(gf-1)*3);ctx.stroke();
          ctx.strokeStyle='#423e3a';ctx.lineWidth=1.3;ctx.beginPath();
          ctx.moveTo(knuckle-1,183);ctx.lineTo(knuckle+2,182);ctx.stroke();
        }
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

    // Emulsion dragged across each surviving image. The four sets of abrasions are distinct.
    ctx.save();
    for (var mark=0;mark<94;mark++) {
      var ox=(mark*61+id*37)%w,oy=(mark*91+id*43)%h;
      ctx.fillStyle=mark%4?'rgba(214,212,176,.26)':'rgba(8,8,7,.46)';
      ctx.fillRect(ox,oy,.7,mark%12===0?37:2);
    }
    ctx.restore();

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

    // Oily whorls trapped in the fog. Erasing this layer wipes away the prints too.
    for(var print=0;print<3;print++){
      ctx.save();ctx.translate(w*(.24+print*.18),h*(print===1?.27:.36));
      ctx.rotate((print-1)*.32);ctx.scale(.76,1.12);
      ctx.lineWidth=.85;
      for(var ridge=0;ridge<15;ridge++){
        var radius=2+ridge*1.45;
        ctx.strokeStyle=ridge%4===1?'#dae6f12e':'#0b172448';
        ctx.beginPath();
        ctx.ellipse(0,ridge*.26,radius,radius*1.28,.05,1.75+Math.sin(ridge)*.18,7.47);
        ctx.stroke();
      }
      ctx.restore();
    }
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

  // A fifth negative is from the next morning. Trust capture dates, not filenames.
  function renderTimeline() {
    var board=document.createElement('section');
    board.className='negative-strip';
    dom.galGrid.appendChild(board);
    if(state.clues.gallery){
      board.textContent='NEGATIF ASLI • '+PADLOCK_CODE+' • Foto kelima terhapus. Raka berhenti mengetik.';
      return;
    }
    var tape=state.timeline;
    if(!tape.order){
      tape.order=[4,2,0,3,1];
      for(var i=4;i>0;i--){
        var j=Math.floor(Math.random()*(i+1));
        var temp=tape.order[i];tape.order[i]=tape.order[j];tape.order[j]=temp;
      }
    }
    var heading=document.createElement('strong');
    heading.textContent='PULIHKAN DCIM  •  '+tape.next+'/4';
    var status=document.createElement('p');
    status.setAttribute('aria-live','polite');
    status.textContent=state.plus?'Mode pemulihan • pilih empat foto 7 November dari terbaru ke terlama. Baca kode sesuai urutan itu.':'Ketuk empat foto 7 November dari paling awal. Ada satu salinan dari hari lain.';
    if(window.Malam?.carry==='label jenazah'){
      status.textContent='Segel salinan 8 November dulu. Urutkan 7 November dari '+(state.plus?'terbaru.':'terlama.');
    }
    board.append(heading,status);
    tape.order.forEach(function(id){
      var photo=PHOTOS[id===4?2:id];
      var date=id===4?'08/11 02:13':photo.stamp.slice(0,5)+' '+photo.stamp.slice(-5);
      var btn=document.createElement('button');
      btn.type='button';btn.dataset.negative=id;
      btn.disabled=id===4 ? !!tape.sealed : (state.plus?3-id:id)<tape.next;
      btn.textContent=id===4&&tape.sealed?'08/11 · DISEGEL':(btn.disabled?'✓ ':'')+date+'  ·  '+photo.title;
      if(id===4&&tape.sealed)btn.style.cssText='border:1px dashed #bda786;background:#251f19;color:#dbc6a6';
      btn.addEventListener('click',function(){
        if(state.ended||state.callActive||state.activeView!=='gallery'||btn.disabled||state.clues.gallery)return;
        if(id===4 && window.Malam?.carry==='label jenazah' && window.Malam.useCarry()){
          tape.sealed=true;
          AUDIO.playClick(270);
          renderGalleryGrid();
          const board=dom.galGrid.querySelector('.negative-strip');
          board.querySelector('p').textContent='Label Raka, 08/11. Foto besok disegel. Lanjut dari jam yang ditandai.';
          const next=board.querySelector('[data-negative="'+photoSequence()[tape.next].id+'"]');
          next.style.borderColor='#deb778';
          next.textContent='▷ '+next.textContent;
          next.focus({preventScroll:true});
          return;
        }
        if(id!==photoSequence()[tape.next].id){
          tape.errors++;
          status.textContent=id===4?'Tanggal 8 November. Foto ini baru akan diambil besok.':state.plus?'Pilih jam terbaru yang belum dicentang.':'Jamnya melompat. Pilih waktu paling awal yang belum dicentang.';
          AUDIO.playError();
          triggerGlitch(190);
          if(state.haunt.phase==='idle') state.haunt.timer=Math.min(state.haunt.timer,6);
          return;
        }
        AUDIO.playClick();
        tape.next++;
        btn.disabled=true;
        btn.textContent='✓ '+btn.textContent;
        heading.textContent='PULIHKAN DCIM  •  '+tape.next+'/4';
        status.textContent=photo.title+' • angka '+photo.digit+' disalin.';
        if(tape.next===4){
          state.clues.gallery=true;
          state.corruptNoteUnlocked=true;
          state.notesRead=false;
          if(!state.repelled && state.haunt.phase==='idle'){
            startHauntWarning();
            showPush({app:'GALERI',title:'file kelima terbuka sendiri',text:'Wajah di fotonya bergerak. Buka kamera, ikuti tanda merah, lalu tekan flash.',urgent:true,target:'camera'});
          }else if(state.haunt.phase==='idle'||state.haunt.phase==='recoil'){
            if(state.haunt.phase==='idle')state.haunt.timer+=10;
            showPush({app:'GALERI',title:'gembok • '+PADLOCK_CODE,text:'catatan terakhir raka pulih. cek pesan atau VN_03.',target:'door'});
          }
          renderGalleryGrid();
        }
        updateHomeHUD();
      });
      board.appendChild(btn);
    });
  }

  function renderGalleryGrid() {
    state.activePhotoId = null;
    dom.galGrid.classList.remove('hidden');
    dom.galViewer.classList.add('hidden');
    dom.galHdrTitle.textContent = 'Galeri';
    dom.galHdrSub.textContent = 'Kamar_07 • 4 foto';
    dom.galGrid.innerHTML = '';
    if(state.photosWiped.every(Boolean)) renderTimeline();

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
          (done ? 'Digit ' + p.digit : 'Usap embun') +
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
    dom.photoProgress.textContent = pct + '%';
    dom.photoCaption.textContent = done ? p.revealNote : p.caption;
    dom.photoWipeHint.classList.toggle('hidden', pct > 22 || done);
    dom.photoFoundBadge.classList.toggle('hidden', !done);
    dom.photoFoundBadge.textContent = 'DIGIT ' + p.digit;
    dom.btnPhotoBright.classList.toggle('active', state.photosBright);
    dom.btnPhotoBrightTxt.textContent = state.photosBright ? 'EV +1.5 ON' : 'EV +1.5';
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
      if(id===1)window.Malam?.reply?.(1,.4);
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
      if(wipedNow===2 && !state.corruptNoteUnlocked) {
        showPush({app:'DCIM',title:'ada foto bertanggal besok',text:'bersihkan semua foto lalu periksa tanggalnya di galeri.'});
      }
      if (wipedNow >= 3 && state.callTriggered && !state.call2Triggered) {
        scheduleSecondCallSoon(7500);
      }
      if (state.foundDigits.every(function (d) { return d !== null; }) && !state.clues.gallery) {
        showPush({app:'GALERI',title:'empat foto bersih',text:'kembali ke galeri untuk menyusun tanggal dan jam aslinya.'});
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
    dom.vvStatus.textContent = completed ? 'SELESAI' : 'SIAP';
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

  // Paint the idle trace once, then again only after a recording stops.
  var traceIdle=false;
  function updateVoicePlayback(dt) {
    if(!state.voice.playingId && traceIdle)return;
    traceIdle=!state.voice.playingId;
    var canvas = dom.voiceCanvas;
    var ctx = canvas.getContext('2d');
    var w = canvas.width, h = canvas.height;
    ctx.clearRect(0, 0, w, h);
    ctx.strokeStyle = 'rgba(232, 226, 216, 0.08)';
    ctx.beginPath(); ctx.moveTo(0, h / 2); ctx.lineTo(w, h / 2); ctx.stroke();

    if (traceIdle) {
      if(dom.vvTimer.textContent!=='00:00 / 00:00')dom.vvTimer.textContent='00:00 / 00:00';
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
    var counter='00:' + String(cur).padStart(2, '0') + ' / 00:' + String(rec.duration).padStart(2, '0');
    if(dom.vvTimer.textContent!==counter)dom.vvTimer.textContent=counter;

    var bars = 40;
    var step = w / bars;
    var t = performance.now() * 0.009;
    ctx.fillStyle = AUDIO.voiceLevel > 0.65 ? '#d42b35' : '#9e3940';
    for (var i = 0; i < bars; i++) {
      var wave = Math.abs(Math.sin(t + i * 0.42) * Math.cos(t * 0.6 - i * 0.18));
      var amp = (0.12 + wave * (0.44 + AUDIO.voiceLevel * 0.5)) * (h * 0.84);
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
      state.haunt.focus=state.haunt.still=0;
      state.camDir = clamped;
      if(state.haunt.missed && clamped===state.haunt.dir){
        state.haunt.missed=false;
        dom.camStatusMsg.textContent='di '+DIR_OBJECTS[clamped]+'! jangan geser lagi.';
      }
      AUDIO.playClick(520 + clamped * 60);
    }
    updateCameraUI();
  }

  const copyShell=document.createElement('section');
  copyShell.hidden=true;
  copyShell.style.cssText='position:absolute;inset:0;z-index:12;overflow:auto;background:#0a0e12;color:#e3ded7;padding:14px';
  copyShell.setAttribute('aria-label','Ponsel kedua');
  copyShell.innerHTML='<canvas width="270" height="105" style="display:block;width:100%;height:auto;max-height:19vh"></canvas><h3 style="font:18px system-ui;margin:9px 0">Raka • perangkat kedua</h3><p aria-live="polite" style="font:14px/1.4 system-ui;margin:10px 0"></p><div class="app-grid"></div>';
  $('view-home').append(copyShell);
  const duplicateGrid=copyShell.querySelector('.app-grid');
  const copyArt=copyShell.querySelector('canvas');
  const wipeCopy=document.createElement('button');
  wipeCopy.type='button';
  wipeCopy.id='wipe-copy';
  copyShell.insertBefore(wipeCopy,duplicateGrid);
  wipeCopy.onclick=()=>{
    const f=state.copyOS;
    if(!f?.active||f.wiped||!f.corrupt||state.battery<=6||state.paused)return;
    f.wiped=true;f.corrupt--;state.battery-=6;
    state.account.leaks=Math.max(0,state.account.leaks-1);
    updateHomeHUD();cloneApps();
  };
  function cloneApps(){
    const f=state.copyOS;
    f.active=true;copyShell.hidden=false;
    dom.pushBanner.classList.remove('show');
    document.querySelector('#view-home .home-inner').inert=true;
    const names=['Pesan','Galeri','Rekaman','Catatan'];
    let pick=Math.floor(Math.random()*4);
    if(pick===f.correct)pick=(pick+1)%4;
    f.correct=pick;
    const restoreFocus=copyShell.contains(document.activeElement);
    duplicateGrid.replaceChildren();
    wipeCopy.hidden=!f.corrupt||!!f.wiped;
    wipeCopy.disabled=state.battery<=6;
    wipeCopy.textContent=wipeCopy.disabled?'Baterai kurang untuk menghapus salinan':'Hapus 1 salinan · −6% baterai · sekali';
    copyShell.querySelector('p').textContent=(f.corrupt?'Pesan dicuri '+f.corrupt+'/3. ':f.wiped?'Pesan terhapus. Dia masih mengetik. ':'HP asli masih di tanganmu. ')+
      'Pulihkan '+names[f.step]+' milik Raka • 07. '+(f.step+1)+'/'+(state.plus?4:3);
    for(let i=0;i<4;i++){
      const offset=(i-pick+4)%4;
      const n=offset<=1?f.step:(f.step+offset-1)%4;
      const tile=document.querySelector('#view-home .home-inner .app-tile[data-open="'+['chat','gallery','voice','notes'][n]+'"]').cloneNode(true);
      tile.removeAttribute('data-open');tile.dataset.duplicate=i;
      tile.querySelectorAll('[id]').forEach(el=>el.remove());
      const mark=offset===1?'Raka • 70':offset===3?'Raka • 01':'Raka • 07';
      const label=tile.querySelector('.app-label');
      label.textContent=names[n];
      const contact=document.createElement('small');
      contact.textContent=mark;label.append(contact);
      tile.setAttribute('aria-keyshortcuts',String(i+1));
      tile.setAttribute('aria-label',(i+1)+'. '+names[n]+' / '+mark);
      tile.style.cssText='flex-direction:column;min-height:76px;white-space:normal';
      tile.addEventListener('click',()=>{
        if(!f.active||!tile.isConnected||state.paused)return;
        if(i===f.correct){f.step++;AUDIO.playClick(650);}
        else{f.corrupt++;state.account.leaks++;state.sanity=Math.min(state.sanity,Math.max(18,state.sanity-9));triggerGlitch(160);}
        if(f.step>=(state.plus?4:3)||f.corrupt>=3){
          f.active=false;f.done=true;copyShell.hidden=true;
          document.querySelector('#view-home .home-inner').inert=false;
          f.reply=f.corrupt>=3?'Raka • blokir nomorku. dia udah bisa bales chat pakai suaraku.':
            f.wiped?'Raka • tadi kamu hapus apa? ibu barusan dapet pesan kosong.':
            f.corrupt?'Raka • ibuku dapat chat minta dijemput. aku nggak ngirim apa-apa.':
            'Raka • hp satunya udah mati. draf buat ibu masih ada kan?';
          updateHomeHUD();
        }else cloneApps();
      });
      duplicateGrid.append(tile);
    }
    if(restoreFocus)duplicateGrid.firstElementChild.focus({preventScroll:true});
    drawClone(0);
  }
  function drawClone(dt){
    const f=state.copyOS,g=copyArt.getContext('2d');
    f.age+=dt;
    const t=f.age;
    g.fillStyle='#15141b';g.fillRect(0,0,270,105);
    for(let i=0;i<7;i++){
      g.strokeStyle=i===f.step?'#b2dcd1':'#475459';g.strokeRect(143+i*8,4+i*3,111-i*13,100-i*8);
    }
    if(ART){
      g.save();g.translate(200+Math.sin(t*1.7)*6,56);g.rotate(Math.sin(t)*.18);
      g.globalAlpha=.6+Math.sin(t*5)*.16;
      const size=70+f.corrupt*16;
      g.drawImage(ART.bakePortrait(f.rare?'old_woman':'kuntilanak',Math.floor(t*3)%2),-size/2,-size*.6,size,size*1.3);
      g.restore();
    }
    g.fillStyle='#bccfce';g.font='27px monospace';g.fillText('70:20',15,55);g.font='12px monospace';
    g.fillText('07 / SALINAN '+(f.corrupt+1),15,77);
    for(let i=0;i<(state.plus?4:3);i++){
      g.fillStyle=i<f.step?'#91d7be':'#444654';g.fillRect(15+i*27,88,22,3);
    }
    if(f.corrupt||f.wiped){
      const message=f.corrupt===2?'aku di depan pintu':f.corrupt?'boleh aku masuk?':'sudah kubaca.';
      g.fillStyle='#e49b9b';g.fillText(message.slice(0,Math.floor(t*7)%(message.length+12)),15,19);
    }
    for(let i=0;i<7;i++){
      const y=Math.floor((17*i+t*21)%104);g.drawImage(copyArt,0,y,265,2,Math.sin(i+t*4)*9,y,265,2);
    }
  }

  function hiddenFeed(){
    const c=state.chapter;c.opened=true;
    let frame=0,mode='feed',time=false,marker=false,mask=0,bad=0;
    const original=state.plus?3:1;
    const s={tag:'BERKAS SARI  /  VIDEO LOKAL',tint:'#bcb6f1',cracks:0,
      text:c.haunted?'Arsip kamar jenazah terbuka. Di gelang Bu Ratih tertulis nama Sari. “Kok bisa tahu tempatku kerja?”':'Sari • Tolong cek video halte itu. Tadi aku lewat situ sendirian. Sekarang di salinannya ada dua orang.',
      view(){
        let actions;
        if(c.done)actions=[['resume','Kembali ke gembok']];
        else if(mode==='feed')actions=[['meta','Baca metadata'],['map','Buka peta halte'],['film','Putar rekaman']];
        else if(mode==='film')actions=[['prev','← Sebelumnya'],['next','Berikutnya →'],['pick','Bekukan gambar'],['back','Lihat arsip']];
        else if(mode==='mask')actions=[['1','Tutup wajah'],['2','Tutup papan'],['4','Tutup pelat'],['check','Lihat hasil']];
        else actions=[['save','Hapus berkas asli • −8% daya'],['leave','Simpan bukti lengkap']];
        return {place:mode==='film'?'Bingkai '+(frame+1)+' / 5':mode==='mask'?'Samarkan jejak':mode==='choice'?'Satu salinan tersisa':'Halte Pasar Lama',
          hint:mode==='mask'?'Samarkan wajah dan pelat. Biarkan papan halte untuk saksi.':
            (time?'Asli • 02:0'+(original+1):'Periksa waktu asli')+'  /  '+(marker?'Halte 13':'Periksa lokasi'),actions};
      },
      act(id){
        if(id==='meta'){time=true;s.text='Rekaman lokal dibuat pukul 02:0'+(original+1)+'. Waktu di layar bisa sama kalau gambarnya sudah disalin.';}
        if(id==='map'){marker=true;s.text='Sari • Aku di halte tiga belas. Yang di seberang angkanya kebalik. Jangan pakai gambar dari sana.';}
        if(id==='film'||id==='back'){mode=id==='film'?'film':'feed';s.text='Dua klip punya waktu sama. Pilih yang papan haltenya asli.';}
        if(id==='prev'||id==='next'){frame=(frame+(id==='prev'?4:1))%5;s.text=frame===4?'Sari • Kok di situ ada yang megang pundakku?':'Rekaman macet sebentar. Hujannya naik dari tanah.';}
        if(id==='pick'){
          if(!time||!marker){s.text='Periksa metadata dan peta halte di arsip dulu.';return;}
          if(frame!==original){bad++;s.cracks++;triggerGlitch(180);s.text='Sari • Itu bukan halteku. Ada yang ngirim fotoku dari kursi belakang.';}
          else{mode='mask';s.text='Sari • Jangan sampai mereka lihat mukaku sama nomor motor. Polisi masih perlu tahu halte mana.';}
        }
        if(['1','2','4'].includes(id)){mask^=Number(id);s.text='Disamarkan • '+(['wajah','papan','pelat'].filter((_,i)=>mask&(1<<i)).join(', ')||'belum ada');}
        if(id==='check'){
          if(mask!==5){s.text=mask&2?'Petugas kehilangan alamat halte. Buka lagi papannya.':'Sari • Masih kelihatan. Coba cek lagi.';return;}
          mode='choice';s.text='Salinan aman sudah diterima petugas. Berkas asli memuat wajah pelaku dan alamat Sari. Akun asing sedang mengunduhnya.';
        }
        if(id==='save'||id==='leave'){
          c.finish(id==='save');c.damaged=c.saved;
          if(c.saved){s.cracks=4;state.battery=Math.max(1,state.battery-8);state.account.leaks=Math.max(0,state.account.leaks-1);}
          else state.account.leaks+=2;
          updateHomeHUD();
          s.text=c.saved?'Sari • Udah dijemput. Makasih ya. Tapi kenapa file kosongnya sekarang pakai foto kamu?':'Unduhan selesai. Sari • Tadi kukira petugas. Kok dia punya kunci pagar rumahku?';
        }
      },
      paint({rect,line,label,glow,face},t){
        glow(185,52,185,'#746b9877');rect(20,31,276,9,'#78768c');
        for(let x of [29,284])rect(x,38,6,109,'#71717a');
        rect(42,109,224,7,'#7b6b61');rect(61,115,5,28,'#6d594e');
        rect(211,42,52,36,'#b3b3c3');label(frame===original?'13':'31',237,66,'#1c162c',22);
        face(90+frame*7,76,69,.8,'shadow');
        if(frame!==original||c.memory>=3)face(153+Math.sin(t)*4,71,56,.78,'kuntilanak');
        line('#111115',8,111,132,141,110,203,116,264,97,282,125);
        rect(158,105,97,52,'#1d1c1e');
        rect(165,108,89,12,'#762526');glow(210,115,59,'#cc45344d');
        rect(165,124,90,23,'#a8a4a3');label('AB 7001 RT',210,140,'#161317');
        label('02:0'+(frame===4?original+1:frame+1),54,20);
        for(let i=0;i<45;i++){
          let y=(i*23+176-(t*80)%176)%176;
          line('#c2d8e655',1,(i*57)%320,y,(i*57)%320+3,y+11);
        }
        if(mask&1)rect(51+frame*7,39,82,70,'#060609');
        if(mask&2)rect(210,42,54,36,'#060609');
        if(mask&4)rect(165,124,90,23,'#060609');
        if(c.damaged){rect(0,0,320,176,'#06070a');label('0 B  /  BERKAS HILANG',160,96);}
      }
    };window.Saksi.start(s);
  }

  function stealScreen(){
    var r=state.reader;
    if(!r||r.done||r.active||state.ended||state.padlockUnlocked||state.callActive)return;
    r.active=true;
    openView('camera');
    state.camMode='front';
    state.frontGhostVisible=true;
    state.frontCamSeen=true;
    triggerGlitch(220);
    dom.camStatusMsg.textContent='kamera berbalik sendiri. dia ikut membaca kode!';
    AUDIO.playWhisper(.6,1.1);
    updateCameraUI();
  }

  function finishReading(stopped){
    var r=state.reader;
    r.active=false;r.done=true;r.exposed=!stopped;
    state.camMode='rear';state.frontGhostVisible=false;
    if(!stopped){
      state.account.leaks+=2;
      state.haunt.timer=Math.min(9,state.haunt.timer);
      triggerGlitch(270);
      showPush({app:'PESAN',title:'Kamar 07',text:'“'+PADLOCK_CODE+'.” Aku juga bisa membuka rantainya.',target:'chat:unknown'});
    }else{
      state.sanity=Math.min(100,state.sanity+9);
      AUDIO.playRecoil();
      dom.camStatusMsg.textContent='jari di atas bahuku lepas. data di layar masih aman.';
    }
    updateCameraUI();updateHomeHUD();
  }

  function toggleCameraLens() {
    if(state.reader?.active){finishReading(false);return;}
    AUDIO.playClick(620);
    state.haunt.focus=state.haunt.still=0;
    state.camMode = state.camMode === 'rear' ? 'front' : 'rear';
    triggerGlitch(180);
    if (state.camMode === 'front') {
      state.frontGhostTimer = 1.6 + Math.random() * 1.6;
      state.frontGhostVisible = false;
      dom.camStatusMsg.textContent = 'Kamera depan';
    } else {
      dom.camStatusMsg.textContent = 'Geser untuk memindai';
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
      btn.classList.toggle('threat', (isThreatActive || (active && state.haunt.archive)) && d === state.haunt.dir);
    });

    var ready = state.flashCooldown <= 0;
    dom.camFlashState.textContent = ready ? 'SIAP' : state.flashCooldown.toFixed(1) + 's';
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
      dom.camThreatHint.textContent=state.reader?.active?'FLASH sebelum ia hafal kodenya!':'ada sesuatu di belakang bahumu';
    } else if (isFront && active) {
      dom.camThreatHint.classList.remove('hidden');
      dom.camThreatHint.textContent = 'ganti ke kamera belakang';
    } else if (active && state.haunt.dir !== state.camDir) {
      dom.camThreatHint.classList.remove('hidden');
      dom.camThreatHint.textContent = (leftHint?'← ':'')+DIR_LABELS[state.haunt.dir]+(rightHint?' →':'');
    } else if (frontHint) {
      dom.camThreatHint.classList.remove('hidden');
      dom.camThreatHint.textContent = state.flashCooldown>0?'Tunggu kilat terisi':
        state.haunt.archive && !isThreatActive?'Ketemu • FLASH sekarang!':
        state.haunt.still>0?'Fokus terkunci • FLASH 1%':
        state.haunt.pinned||state.haunt.approach>.78?'FLASH sekarang!':'FLASH 2% • tunggu fokus untuk hemat';
    } else {
      dom.camThreatHint.classList.add('hidden');
    }
  }

  function fireCameraFlash() {
    if (state.flashCooldown > 0 || state.ended) return;
    state.flashCooldown = state.chapter?.remember('flash'+state.camDir)>=3?1.9:1.55;
    state.flashRevealTimer = 0.28;
    var sharp=state.camMode==='rear' && state.haunt.phase==='active' &&
      state.camDir===state.haunt.dir && state.haunt.still>0;
    state.battery = Math.max(0, state.battery - (sharp?1:2));
    AUDIO.playFlash();
    triggerFlashPop();
    if (darkAdapt) darkAdapt.triggerFlash(0.85);
    AUDIO.vibrate(40);
    updateHomeHUD();

    if (state.camMode === 'front') {
      if(state.reader?.active){finishReading(true);return;}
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
      const archive=h.archive;
      h.archive=false;
      h.phase = 'recoil';
      h.still=h.focus=0;
      state.repelled++;
      AUDIO.playRecoil();
      AUDIO.setTension(0.2);
      if(archive)updateHauntUI();
      dom.camStatusMsg.textContent = archive?'Sari • Udah lepas. Fotonya diam lagi.':sharp?'di foto, matanya tertutup. aku punya empat detik lagi.':'sosok itu mundur menjauhi kilatan flash.';
      addRunTimeout(function () {
        if (state.ended) return;
        h.phase = 'idle';
        h.approach = 0;
        h.timer = Math.max(15, 25 - state.repelled * 2)+(sharp?4:0)+(archive?12:0);
        AUDIO.setCrickets(true);
        AUDIO.setTension(0.12);
        updateHauntUI();
        updateCameraUI();
        dom.camStatusMsg.textContent = 'sudut kamar sepi lagi. suara jangkrik kembali terdengar.';
        if(state.clues.gallery)stealScreen();
      }, 1100);
    } else if (h.phase === 'active' || h.phase === 'warning') {
      h.missed=true;
      dom.camStatusMsg.textContent = 'ada wajah di tepi foto. geser ke '+DIR_OBJECTS[h.dir]+'.';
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

  var steadyLens=window.matchMedia('(prefers-reduced-motion: reduce)');
  function drawArtisanalCamGhost(ctx, w, h, ghostType, prog, flashLit, recoil, t) {
    var kind = ghostType === 'pocong' ? 'pocong' : 'kuntilanak';
    var frame = recoil || prog > 0.72 ? 2 : (Math.floor(t * 6) % 2);
    var sp = ART ? ART.bakePortrait(kind, frame) : null;
    if (!sp) return;

    var scale = .72+prog*.7+Math.max(0,prog-.35)*.7+Math.max(0,prog-.72)*.4;
    var dw = sp.width * scale;
    var dh = sp.height * scale;
    var jx = Math.sin(t * (recoil ? 26 : 9)) * (recoil ? 11 : (prog > 0.7 ? 4 : 1.5));
    var jy = prog > 0.7 ? Math.cos(t * 14) * 2.5 : 0;
    var alpha = recoil ? 0.94 : (flashLit ? 0.98 : Math.min(0.95, 0.34 + prog * 0.65));

    ctx.save();
    // The apparition approaches the lens at a different angle from its hands.
    var locked=state.haunt.still>0 && !recoil && !flashLit;
    var calm=steadyLens.matches||window.NightOptions?.still;
    // Respect the fading exposure of the camera's secondary retinal image.
    var exposure=ctx.globalAlpha;
    if(locked||calm)t=0;
    var stride=calm?0:Math.sin(prog*32);
    var shoulder=kind==='pocong'?0:stride*4;
    if(calm)jx=jy=0;
    var turn=(recoil ? -.4:.12)+Math.sin(t*1.9)*.09;
    if(locked){turn=-.26;jx=jy=0;alpha=Math.min(1,alpha+.16);}
    if(state.account.spoof){
      // A delayed double image moves against the camera lens.
      ctx.save();
      ctx.globalAlpha=exposure*(.17+.08*Math.sin(t*5));
      ctx.drawImage(sp,w*.5-dw*.5+Math.cos(t*3)*18,(h-dh)*.55,dw,dh);
      ctx.restore();
      turn+=.24*Math.sin(t*3);
    }
    var withdraw=0;
    if(recoil){
      // The neck throws back first. The body recedes into the photograph.
      var travel=1-Math.min(1,state.flashBurnTimer/.68);
      withdraw=calm?0:Math.min(1,Math.max(0,(travel-.12)*2.7));
      withdraw*=withdraw*(3-2*withdraw);
      if(!calm)turn-=Math.sin(travel*Math.PI)*.56;
      dw*=1-.32*travel;
      dh*=1-.32*travel;
      alpha*=1-travel;
    }
    ctx.translate(w*.5+jx+shoulder,(h-dh)*.54+jy+dh*.7-Math.abs(stride)*(kind==='pocong'?14:3));
    ctx.scale(dw/100,dh/125);
    ctx.globalAlpha=exposure*Math.min(1,alpha+(recoil?0:.18));
    var robe=ctx.createLinearGradient(-45,0,45,0);
    robe.addColorStop(0,'#0d0f0e');robe.addColorStop(.52,'#544e41');robe.addColorStop(1,'#090b0a');
    ctx.fillStyle=robe;ctx.beginPath();ctx.moveTo(-16,-24);ctx.lineTo(13,-24);
    ctx.bezierCurveTo(14,3,45,-2,47,32);ctx.lineTo(50,171);ctx.lineTo(-54,171);
    ctx.quadraticCurveTo(-43,2,-16,-8);ctx.fill();
    ctx.save();ctx.clip();
    for(var fold=-8;fold<=8;fold++){
      var sx=fold*5;
      ctx.strokeStyle=fold%3?'#0d0b0b88':'#bfa88a70';ctx.lineWidth=1.06;
      ctx.beginPath();ctx.moveTo(sx*.66,12+Math.abs(fold)+shoulder);
      ctx.bezierCurveTo(sx-shoulder,47,sx*.85,70,sx*1.52-shoulder,135);ctx.stroke();
    }
    if(kind==='pocong'){
      ctx.lineWidth=4;ctx.strokeStyle='#27231d';
      ctx.beginPath();ctx.moveTo(-49,38);ctx.quadraticCurveTo(2,54,52,30);ctx.stroke();
      ctx.lineWidth=1.4;ctx.strokeStyle='#b9a885';ctx.stroke();
    }
    ctx.restore();
    ctx.save();ctx.rotate(turn);ctx.drawImage(sp,-50,-87.5,100,125);ctx.restore();
    if(kind!=='pocong'){
      for(var side=-1;side<=1;side+=2){
        var reach=Math.min(1,Math.max(0,prog*1.6-.15))*(1-.78*withdraw);
        var wristX=side*(49-reach*10+Math.sin(t*2+side)*3)+shoulder;
        var wristY=51-reach*(side===1?77:21)+side*shoulder*2;
        var elbowY=43+side*shoulder*1.4-reach*13;
        ctx.lineCap='round';ctx.strokeStyle='#37372f';ctx.lineWidth=10;
        ctx.beginPath();ctx.moveTo(side*32,16+shoulder*side);ctx.lineTo(side*52,elbowY);ctx.lineTo(wristX,wristY);ctx.stroke();
        ctx.lineWidth=2.4;ctx.strokeStyle='#837665';
        ctx.beginPath();ctx.moveTo(side*52-3,elbowY);ctx.lineTo(wristX-2,wristY);ctx.stroke();
        ctx.save();ctx.translate(wristX,wristY);ctx.rotate(side*((side===1 ? .19:.82)+withdraw*.87));
        ctx.scale(side*(.65+reach*.25),.7+reach*.35);
        var palm=ctx.createLinearGradient(-10,0,10,0);
        palm.addColorStop(0,'#161815');palm.addColorStop(.5,'#817862');palm.addColorStop(1,'#292922');
        ctx.fillStyle=palm;ctx.beginPath();ctx.moveTo(-4,4);ctx.lineTo(-10,-9);
        ctx.lineTo(-6,-15);ctx.lineTo(7,-17);ctx.lineTo(9,-10);ctx.lineTo(4,6);ctx.fill();
        for(var digit=0;digit<5;digit++) {
          var root=digit*3.4-6.7,spread=root*1.54+Math.sin(t*4+digit)*1.7;
          var tip=-37+Math.pow(digit-2,2)*2+(digit===0?9:0)+4*Math.sin(t*3+digit);
          var curl=Math.max(0,withdraw*1.4-digit*.1);
          tip+=curl*8;spread-=curl*root*.43;
          ctx.beginPath();ctx.moveTo(root,-10);ctx.lineTo(spread,tip+10);ctx.lineTo(spread-4,tip+3);ctx.lineTo(spread-5,tip);
          ctx.strokeStyle='#161916';ctx.lineWidth=3.9;ctx.stroke();
          ctx.strokeStyle='#706857';ctx.lineWidth=2.6;ctx.stroke();
          ctx.strokeStyle='#282821';ctx.lineWidth=1.5;ctx.beginPath();ctx.moveTo(spread-5,tip);ctx.lineTo(spread-7,tip-2);ctx.stroke();
        }
        ctx.restore();
      }
    }
    ctx.restore();
  }

  function dressCameraRoom(g,dir,flash,t) {
    g.save();
    // Plaster blisters and nicotine stains held in the same position when the lens switches.
    for(var i=0;i<155;i++){
      var x=(i*47+dir*13)%240;
      var stain=Math.sin(i*97.126);
      g.fillStyle='rgba(12,8,6,'+(.09+.07*stain)+')';
      g.fillRect(x,0,1+i%4,18+Math.pow(stain,4)*84);
      g.fillRect(x,272,2,-(12+Math.pow(stain,6)*27));
    }
    if(dir===0) {
      // A streetlight in the rain outside, refracted along running rivulets.
      var halo=g.createRadialGradient(164,112,2,164,112,77);
      halo.addColorStop(0,'#eef6e5');halo.addColorStop(.055,'#bfd1ac');
      halo.addColorStop(.24,'rgba(87,120,122,.74)');halo.addColorStop(1,'rgba(55,86,99,0)');
      g.fillStyle=halo;g.fillRect(31,39,178,178);
      g.fillStyle='#101516';g.fillRect(176,105,3,113);g.fillRect(158,104,21,3);
      for(var drop=0;drop<69;drop++) {
        var dx=34+drop*53%167,dy=42+(drop*71+t*(3+drop%8))%167;
        g.fillStyle='rgba(174,204,206,.35)';g.fillRect(dx,dy,1,1+drop%6);
        g.fillStyle='rgba(4,9,12,.6)';g.fillRect(dx+1,dy,1,4);
      }
      g.fillStyle='#0e1313';
      for(var bar=0;bar<7;bar++)g.fillRect(39+bar*26,39,2.5,178);
      // Heavy ribbed drapes.
      for(var pleat=0;pleat<19;pleat++){
        var f=pleat%4;
        g.fillStyle=['#39332c','#151719','#4e4137','#262427'][f];
        g.fillRect(pleat*3,29,3,217+Math.sin(pleat*.63)*6);
      }
    } else if (dir===1) {
      g.strokeStyle='#130f0f';g.lineWidth=6;g.strokeRect(50,24,140,251);
      g.strokeStyle='#8f6845';g.lineWidth=1;g.strokeRect(51,25,138,249);
      g.fillStyle='#352e20';g.fillRect(97,76,46,24);
      g.strokeStyle='#b18e5a';g.strokeRect(99,78,42,20);
      g.fillStyle='#dbbe81';g.font='bold 17px serif';g.fillText('07',111,94);
      for(var n=0;n<6;n++){
        g.strokeStyle=n%2?'#291911':'#80533b';g.beginPath();
        g.moveTo(118+n*4,119+n%3*4);
        g.quadraticCurveTo(108+n*6,160,110+n*4,181+n%3*13);g.stroke();
      }
      // A strip of instant prints, taken from the hallway before the door was chained.
      g.save();g.translate(19,111);g.rotate(-.095);
      g.fillStyle='#978974';g.fillRect(-12,-13,29,93);
      g.fillStyle='#5d5140';g.fillRect(-4,-18,11,7);
      for(var iPhoto=0;iPhoto<3;iPhoto++){
        g.fillStyle='#182122';g.fillRect(-9,-10+iPhoto*30,23,26);
        g.fillStyle='#6d776e';g.fillRect(-6,-5+iPhoto*30,13,21);
        g.fillStyle='#191c17';g.fillRect(-4,-4+iPhoto*30,8,20);
        if(ART && iPhoto>0){
          var size=iPhoto===2?22:9;
          g.drawImage(ART.bakePortrait(iPhoto===2?'corpse':'shadow',0),2-size*.5,15+iPhoto*30-size,size,size);
        }
      }
      g.restore();
      // A pull on the opposite side tightens the chain. Only recovered
      // negatives leave legible positions on the four brass wheels.
      var pull=state.haunt.phase==='active'?state.haunt.approach:0;
      var sag=22-16*pull;
      var swing=steadyLens.matches||window.NightOptions?.still?0:Math.sin(t*4)*(1+pull*4+state.flashBurnTimer*9);
      for(var end=0;end<2;end++){
        var anchor=139+end*61;
        g.fillStyle='#100e0c';g.fillRect(anchor-6,139,13,23);
        g.fillStyle='#6b5440';g.fillRect(anchor-5,139,10,21);
        g.fillStyle='#d2ae73';g.fillRect(anchor-5,139,1,19);
        g.fillRect(anchor-1,141,2,2);g.fillRect(anchor-1,156,2,2);
      }
      for(var k=0;k<15;k++){
        var u=k/14,cx=139+61*u,cy=149+sag*4*u*(1-u);
        g.strokeStyle='#0c0d0d';g.lineWidth=3.6;
        g.beginPath();g.ellipse(cx,cy,4,k%2?1.3:3,Math.atan((1-2*u)*4*sag/61),0,7);g.stroke();
        g.strokeStyle=flash?'#fef0ce':k%2?'#997c5e':'#c3ad91';g.lineWidth=1.25;g.stroke();
      }
      g.save();g.translate(169,149+sag);g.rotate(swing*.036);
      g.lineWidth=4;g.strokeStyle='#231d1a';g.beginPath();g.moveTo(-7,11);
      g.bezierCurveTo(-8,-8,8,-8,7,11);g.stroke();g.strokeStyle='#baa584';g.lineWidth=1.6;g.stroke();
      var brass=g.createLinearGradient(-21,0,21,0);
      brass.addColorStop(0,'#513920');brass.addColorStop(.24,'#dfb66b');
      brass.addColorStop(.86,'#866035');brass.addColorStop(1,'#e2c68f');
      g.fillStyle='#140e0a';g.fillRect(-21,8,45,28);
      g.fillStyle=brass;g.fillRect(-21,8,42,25);
      g.fillStyle='#f6d89f';g.fillRect(-20,8,39,1);
      g.textAlign='center';g.font='bold 11px monospace';
      for(var wheel=0;wheel<4;wheel++){
        var wx=wheel*9-13.5;
        var recovered=state.corruptNoteUnlocked||wheel<(state.timeline?.next||0);
        g.fillStyle='#201b16';g.fillRect(wx-4,12,8,16);
        g.fillStyle='#78654d';g.fillRect(wx-4,13,8,1);
        g.fillStyle=recovered?'#ffedc1':'#806f53';
        g.fillText(recovered?PADLOCK_CODE[wheel]:'·',wx,24);
        if(recovered){g.fillStyle='#422812';g.fillRect(wx-2,30,4,1)}
      }
      g.restore();
      g.fillStyle='rgba(5,7,9,.88)';
      var creep=Math.min(1,state.elapsedSec/90);
      g.fillRect(61+creep*31,272,12,11);g.fillRect(156-creep*29,272,13,9);
    } else {
      g.save();g.beginPath();g.rect(137,53,84,160);g.clip();
      var silver=g.createLinearGradient(140,68,200,204);
      silver.addColorStop(0,'#172429');silver.addColorStop(.5,'#485b5f');silver.addColorStop(1,'#12191d');
      g.fillStyle=silver;g.fillRect(136,52,86,162);
      g.fillStyle='#101719';g.fillRect(143,65,43,104);g.fillStyle='#334349';g.fillRect(147,68,34,97);
      g.fillStyle='#0c1215';g.fillRect(160,68,3,98);g.fillRect(147,109,34,3);
      if(ART) {
        g.globalAlpha = flash ? .95 : .58;
        g.drawImage(ART.bakePortrait('corpse',0),179+6*Math.sin(t*.7),97,58,84);
        g.globalAlpha=1;
      }
      for(var shard=0;shard<14;shard++) {
        var a=shard*2.39, len=22+shard*4;
        g.strokeStyle=shard%2?'#111c21':'rgba(189,207,208,.62)';g.lineWidth=.75;
        g.beginPath();g.moveTo(183,122);g.lineTo(183+Math.cos(a)*16,122+Math.sin(a)*19);
        g.lineTo(182+Math.cos(a+.14)*len,120+Math.sin(a+.14)*len);g.stroke();
      }
      g.restore();
    }
    var shade=g.createRadialGradient(116,143,54,116,143,175);
    shade.addColorStop(0,'rgba(0,0,0,0)');shade.addColorStop(1,'rgba(4,6,8,.65)');
    g.fillStyle=shade;g.fillRect(0,0,240,320);
    g.restore();
  }

  function renderCameraCanvas(dt, t) {
    if (state.activeView !== 'camera') return;
    var W = 240, H = 320;
    var ctx = camOffCtx;
    var dstCtx = dom.camCanvas.getContext('2d');
    var flashLit = state.flashRevealTimer > 0;
    var softFlash = window.NightOptions?.dim || steadyLens.matches;
    var adapted = darkAdapt ? darkAdapt.getBlind() * (softFlash ? .22 : 1) : 0;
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
    }

    var visibleHere = (haunt.phase === 'active' || haunt.phase === 'warning' || haunt.phase === 'recoil') && haunt.dir === state.camDir;
    // Draw the same viewfinder, focus lock, afterimage and directional hints
    // on a transparent layer for both camera modes. No second game clock.
    if (global.LarasLens?.available) {
      ctx.clearRect(0, 0, W, H);
      if (state.account?.spoof && state.camMode === 'rear' && visibleHere) {
        ctx.save();
        ctx.globalAlpha=.31;
        ctx.translate(Math.sin(t*1.9)*12-15,2);
        drawArtisanalCamGhost(ctx,W,H,haunt.ghostType,haunt.approach,flashLit,haunt.phase === 'recoil',t);
        ctx.restore();
      }
      indicators(ctx);
      if (global.LarasLens.present(dom.camCanvas, {s:state,pad:PADLOCK_CODE,overlay:camOff,tension:camTension,blind:adapted*.5,soft:softFlash})) return;
    }

    if (state.camMode === 'front') {

      if (surfPlaster) ctx.drawImage(surfPlaster, 0, 0, W, H);
      else { ctx.fillStyle = '#181a1d'; ctx.fillRect(0, 0, W, H); }

      // Dim room wall & door behind player
      ctx.fillStyle = 'rgba(4, 6, 8, 0.68)';
      ctx.fillRect(0, 0, W, H);
      ctx.fillStyle = '#090a0c';
      ctx.fillRect(142, 46, 78, 224);
      ctx.strokeStyle = 'rgba(130, 145, 155, 0.2)';
      ctx.strokeRect(142, 46, 78, 224);

      var stillReader=steadyLens.matches||window.NightOptions?.still;
      if(stillReader)t=0;
      var copying=state.reader?.active?Math.min(1,state.reader.clock/(state.plus?4.8:7)):0;
      // Apparition right behind player's right shoulder!
      if (state.frontGhostVisible && ART) {
        var fFrame = Math.floor(t * 6) % 2;
        var spF = ART.bakePortrait('kuntilanak', fFrame);
        ctx.save();
        ctx.globalAlpha = flashLit ? 0.98 : 0.86;
        var lean=stillReader?.4:Math.sqrt(copying);
        ctx.translate(174+Math.sin(t*5)*2+lean*17,130+lean*25);
        ctx.rotate(lean*(-.47+.08*Math.sin(t*4)));
        ctx.scale(1+lean*.23,1+lean*.23);
        ctx.drawImage(spF,-42,-48,84,110);
        ctx.strokeStyle='#08080a';
        for(var lock=0;lock<18;lock++){
          ctx.beginPath();ctx.moveTo(30-lock*.67,-33);
          ctx.quadraticCurveTo(54-lock,0,14+lock*.9+Math.sin(t*3+lock)*4,87-lock);ctx.stroke();
        }
        ctx.restore();
      }

      // An off-axis profile, partly eclipsing whoever stands behind the player.
      ctx.save();
      ctx.translate(0, Math.sin(t*2)*1.8);
      var rim = ctx.createLinearGradient(103,170,145,224);
      rim.addColorStop(0,'#06090a'); rim.addColorStop(.51,'#13191d');
      rim.addColorStop(.79,flashLit?'#657780':'#364c57'); rim.addColorStop(1,'#142029');
      ctx.fillStyle=rim;
      ctx.beginPath();
      ctx.moveTo(-20,324);ctx.bezierCurveTo(4,248,18,250,63,229);
      ctx.lineTo(65,202);ctx.bezierCurveTo(27,139,62,106,101,113);
      ctx.bezierCurveTo(133,116,142,137,138,165);
      ctx.lineTo(145,172);ctx.lineTo(141,177);ctx.lineTo(151,192);
      ctx.lineTo(141,196);ctx.lineTo(142,203);ctx.lineTo(137,205);
      ctx.lineTo(140,210);ctx.lineTo(135,214);ctx.quadraticCurveTo(136,232,115,227);
      ctx.lineTo(112,239);ctx.bezierCurveTo(165,253,185,257,191,324);
      ctx.closePath();ctx.fill();
      ctx.fillStyle='#040707';ctx.beginPath();ctx.ellipse(93,145,50,37,-.4,0,Math.PI*2);ctx.fill();
      ctx.strokeStyle='#080b0e';ctx.lineWidth=1;
      for(var strand=0;strand<32;strand++) {
        ctx.beginPath();ctx.moveTo(85+strand,122);
        ctx.quadraticCurveTo(131+strand*.6,140,134-strand*2,158+Math.sin(strand)*7);ctx.stroke();
      }
      ctx.strokeStyle='rgba(173,209,220,.42)';
      ctx.beginPath();ctx.moveTo(138,163);ctx.lineTo(140,176);ctx.lineTo(150,191);
      ctx.lineTo(144,194);ctx.moveTo(138,213);ctx.quadraticCurveTo(135,230,119,226);ctx.stroke();
      // A sliver of the screen reflected in the player's eye, above the
      // intruder's fingers as they close around his jaw.
      ctx.lineWidth=1.3;ctx.strokeStyle='#0c1115';ctx.beginPath();ctx.moveTo(117,173);
      ctx.quadraticCurveTo(129,166,137,176);ctx.quadraticCurveTo(131,182,121,179);ctx.stroke();
      ctx.strokeStyle='#688594';ctx.lineWidth=.85;ctx.beginPath();ctx.moveTo(124,178);
      ctx.quadraticCurveTo(130,177,135,175);ctx.stroke();
      ctx.fillStyle='#bddee5';ctx.fillRect(133,175,1.7,1.6);
      ctx.strokeStyle='#080c10';ctx.beginPath();ctx.moveTo(141,204);ctx.lineTo(129,206);ctx.stroke();
      if(copying>0){
        var seize=stillReader?.62:copying*copying*(3-2*copying);
        // Forearm emerges from behind the neck, palm lands first.
        ctx.save();ctx.translate(70+seize*38,249-40*seize);ctx.rotate(-.47+.3*seize);
        var hand=ctx.createLinearGradient(2,-16,-7,16);
        hand.addColorStop(0,'#748995');hand.addColorStop(.24,'#51646a');
        hand.addColorStop(.55,'#2d3e43');hand.addColorStop(1,'#11161c');
        ctx.beginPath();ctx.moveTo(-150,34);ctx.bezierCurveTo(-108,-8,-46,6,-17,-6);
        ctx.quadraticCurveTo(-3,-16,11,-12);ctx.lineTo(12,11);
        ctx.bezierCurveTo(-10,16,-75,7,-150,79);ctx.fillStyle=hand;ctx.fill();
        ctx.strokeStyle='#879ca76b';ctx.lineWidth=.8;ctx.beginPath();
        ctx.moveTo(-46,3);ctx.quadraticCurveTo(-33,2,-23,-3);ctx.stroke();
        ctx.lineCap='round';ctx.lineJoin='round';
        for(var digit=0;digit<4;digit++){
          var rootY=-10+digit*6.8;
          var curl=Math.min(1,Math.max(0,copying*3-1.4-digit*.18));
          var xTip=34+4*Math.sin(digit*1.35)-curl*6;
          var yTip=rootY+(digit-1.5)*3*(1-seize)+curl*4;
          ctx.beginPath();ctx.moveTo(6,rootY);ctx.lineTo(18,rootY-1.6);
          ctx.lineTo(xTip-5,yTip-2);ctx.lineTo(xTip,yTip);
          ctx.strokeStyle='#0d1418';ctx.lineWidth=7;ctx.stroke();
          ctx.strokeStyle=hand;ctx.lineWidth=5.6;ctx.stroke();
          ctx.strokeStyle='#99b4c2';ctx.lineWidth=1;ctx.beginPath();
          ctx.moveTo(10,rootY-2);ctx.lineTo(18,rootY-3.6);ctx.lineTo(xTip-7,yTip-4);ctx.stroke();
          ctx.fillStyle='#879495';ctx.beginPath();ctx.ellipse(xTip-1,yTip-1,3,1.45,.38,0,7);ctx.fill();
          ctx.strokeStyle='#162529';ctx.lineWidth=.86;ctx.beginPath();
          ctx.moveTo(17,rootY-2);ctx.lineTo(18,rootY+.5);ctx.moveTo(6,rootY);
          ctx.quadraticCurveTo(-2,rootY,-20,rootY*.5+1);ctx.stroke();
        }
        ctx.restore();
      }
      ctx.restore();

      if (ART) {
        if(state.reader?.active){
          var read=state.reader.clock/(state.plus?4.8:7);
          ctx.save();
          ctx.translate(177+Math.sin(t*4),240+Math.cos(t*3));ctx.rotate(-.12);
          var glow=ctx.createRadialGradient(0,0,4,0,0,76);
          glow.addColorStop(0,'#b0d8f4ae');glow.addColorStop(1,'#698ba000');
          ctx.fillStyle=glow;ctx.fillRect(-76,-76,152,152);
          ctx.fillStyle='#050708';ctx.fillRect(-24,-32,48,79);
          ctx.fillStyle='#89b0b9';ctx.fillRect(-21,-27,42,64);
          ctx.font='bold 14px monospace';ctx.fillStyle='#112532';ctx.textAlign='center';
          ctx.fillText(PADLOCK_CODE.slice(0,Math.floor(4*read)+1).padEnd(4,'_'),0,-4);
          ctx.fillRect(-18,1,36*read,2);
          ctx.lineCap='round';
          for(var j=0;j<4;j++){
            var bend=Math.sin(t*7-j)*1.6,tip=j===0?-17+32*read:10+j*2;
            for(var edge=0;edge<2;edge++){
              ctx.strokeStyle=edge?'#637075':'#121a1c';ctx.lineWidth=edge?5.3:7;
              ctx.beginPath();ctx.moveTo(66,14+j*5);ctx.quadraticCurveTo(44,8+j*5,33,2+j*7);
              ctx.lineTo(23,5+j*6+bend);ctx.lineTo(tip,5+j*7+bend*1.4);ctx.stroke();
            }
            ctx.fillStyle='#afc7ca';ctx.beginPath();ctx.ellipse(tip+1,4+j*7+bend*1.4,3,1.55,-.17,0,7);ctx.fill();
          }
          ctx.restore();
        }
        ART.updateAndDrawDust(ctx, dustCam, dt, t, W, H, 'rgba(195, 205, 212, 0.34)');
        ART.renderNightPass(camOffCtx, dstCtx, camOutImg, {
          mode: 'crt',
          beamCx: 102,
          beamCy: 176,
          beamRadius: 155,
          beamPower: flashLit ? (softFlash ? 1.08 : 1.85) : 0.95,
          ambient: 0.2,
          flash: flashLit ? 0.85 : 0,
          darkBlind: adapted * .45,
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

        // Iron hasp below the chain.
        ctx.fillStyle='#201916';ctx.fillRect(137,143,9,16);ctx.fillRect(192,143,9,16);
        ctx.fillStyle='#776449';ctx.fillRect(139,145,4,7);ctx.fillRect(194,145,4,7);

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

      dressCameraRoom(ctx,state.camDir,flashLit,t);
      if (visibleHere) {
        var prog = haunt.phase === 'warning' ? 0.16 : haunt.approach;
        drawArtisanalCamGhost(ctx, W, H, haunt.ghostType, prog, flashLit, haunt.phase === 'recoil', t);
      }

      if (ART) {
        ART.updateAndDrawDust(ctx, dustCam, dt, t, W, H, 'rgba(186, 208, 196, 0.34)');
        ART.renderNightPass(camOffCtx, dstCtx, camOutImg, {
          mode: flashLit && !softFlash ? 'flashlight' : 'nvg',
          beamCx: W * 0.5 + Math.sin(t * 0.9) * 6,
          beamCy: H * 0.48 + Math.cos(t * 0.7) * 4,
          beamRadius: flashLit && !softFlash ? 220 : 155,
          beamPower: flashLit ? (softFlash ? 1.22 : 1.8) : 1.12,
          ambient: flashLit && !softFlash ? 0.36 : 0.14,
          flash: flashLit ? 0.9 : 0,
          darkBlind: adapted * .5,
          panic: camTension,
          time: t
        });
      } else {
        dstCtx.drawImage(camOff, 0, 0);
      }
    }

    indicators(dstCtx);
    function indicators(dstCtx) {
      // Subtle retinal flash burn-in after hitting ghost
      if (!flashLit && state.flashBurnTimer > 0 && state.flashBurnHit && state.flashBurnDir === state.camDir && state.camMode === 'rear') {
        dstCtx.save();
        dstCtx.globalCompositeOperation = 'difference';
        dstCtx.globalAlpha = Math.min(softFlash ? .08 : .58, state.flashBurnTimer);
        drawArtisanalCamGhost(dstCtx, W, H, state.flashBurnGhostType, state.flashBurnApproach, true, false, t);
        dstCtx.restore();
      }

      // Light bleeding across the rolling shutter exposes the side of her face.
      // A bad frame is a clue, never a hit. Turning the lens onto her clears it.
      if(haunt.missed && !flashLit && state.flashCooldown>0 && state.camMode==='rear' &&
          state.camDir!==haunt.dir && (haunt.phase==='active'||haunt.phase==='warning')){
        var trace=ART?.bakePortrait(haunt.ghostType,1);
        if(trace){
          var left=haunt.dir<state.camDir;
          var strength=Math.min(1,state.flashCooldown*2);
          dstCtx.save();
          dstCtx.translate(left?0:W,H*.46);
          if(!left)dstCtx.scale(-1,1);
          dstCtx.globalCompositeOperation='screen';
          dstCtx.globalAlpha=strength*(softFlash?.46:.68);
          dstCtx.drawImage(trace,-40,-59,102,130);
          dstCtx.fillStyle='#a5d8c3';
          for(var row=0;row<6;row++){
            dstCtx.globalAlpha=.32*strength;
            dstCtx.fillRect(0,row*9-18,34+row%3*8,1);
          }
          dstCtx.restore();
        }
      }

      // Peripheral psychological flicker
      if (peripheral && state.camMode === 'rear') {
        var lookSide = state.camDir === 0 ? -1 : (state.camDir === 2 ? 1 : 0);
        peripheral.update(dt, camTension, lookSide);
        peripheral.draw(dstCtx, W, H, t);
      }

      // Failed autofocus locks beyond the moving face; the square contracts when it comes close.
      if (state.camMode==='rear' && visibleHere && !flashLit) {
        var focus=haunt.phase==='active'&&(!haunt.pinned||haunt.still>0)?haunt.focus||0:0;
        var focusEase=focus*focus*(3-2*focus);
        var box=(28+haunt.approach*37)*(1-.25*focusEase)+Math.sin(t*7)*4*(1-focus);
        dstCtx.save();dstCtx.translate(W*.5+Math.sin(t*4)*8*(1-focusEase),H*.47);
        dstCtx.strokeStyle=haunt.still>0?'#a1dfc0':'rgba(208,201,134,.56)';dstCtx.lineWidth=.75;
        if(focus>0){
          var fraction=haunt.still>0?haunt.still/1.35:focus;
          dstCtx.lineWidth=haunt.still>0?2:1;
          dstCtx.beginPath();dstCtx.arc(0,0,box*.85,-Math.PI*.5,Math.PI*(2*fraction-.5));dstCtx.stroke();
        }
        for(var corner=0;corner<4;corner++){
          dstCtx.beginPath();dstCtx.moveTo(-box+10,-box);dstCtx.lineTo(-box,-box);dstCtx.lineTo(-box,-box+10);dstCtx.stroke();dstCtx.rotate(Math.PI/2);
        }
        dstCtx.fillStyle='#cfc68c';dstCtx.font='9px monospace';dstCtx.fillText(haunt.still>0?'AF LOCK':haunt.pinned?'AF LOST':'AF ?',-box,-box-4);dstCtx.restore();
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

    if(state.reader?.active){
      state.reader.clock+=dt;
      if(state.reader.clock>(state.plus?4.8:7))finishReading(false);
      return;
    }
    if (h.phase === 'idle') {
      var storyBusy = !!state.voice.playingId || state.activeView === 'door';
      if (!storyBusy) {
        h.timer -= dt*(1+.12*state.danger+Math.min(.45,state.account.leaks*(.1+.05*(window.Malam?.pressure||0))));
        if (h.timer <= 0) startHauntWarning();
      }
    } else if (h.phase === 'warning') {
      h.timer -= dt;
      if (h.timer <= 0) {
        h.phase = 'active';
        h.approach = .16; // Don't teleport backward after the warning frame.
        h.cueTimer = 2.6;
        AUDIO.triggerVacuumSilence(1.1);
        updateHauntUI();
        if (state.activeView === 'camera') updateCameraUI();
      }
    } else if (h.phase === 'active') {
      // Rear camera focus briefly checks her advance. Panning loses the lock.
      const centered=state.activeView==='camera' && state.camMode==='rear' && state.camDir===h.dir;
      // A charging flash cannot fire. Start autofocus once the shot is available.
      h.focus=centered && (h.still>0||(!h.pinned&&!state.flashCooldown))?Math.min(1,(h.focus||0)+dt*2.5):0;
      if(h.focus>=1 && !h.pinned){
        h.pinned=true;
        h.still=1.35;
        AUDIO.vibrate(18);
        AUDIO.playKnock(DIR_PANS[h.dir],1,.2);
        updateCameraUI();
      }
      if(!centered)h.still=0;
      if(h.still>0){
        h.still=Math.max(0,h.still-dt);
        if(!h.still)updateCameraUI();
      }else h.approach += dt / (15.5-2*state.danger);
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

  function startHauntWarning(archive=false) {
    var h = state.haunt;
    h.archive=archive;
    h.phase = 'warning';
    h.missed=false;
    h.pinned=false;h.focus=h.still=0;
    h.timer = window.Malam?.easy ? 6.2 : 4.2-.6*state.danger;
    h.dir = state.account.sent==='raka'||state.chapter?.memory>=3?(state.camDir+1)%3:Math.floor(Math.random()*3);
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
      dom.camStatusMsg.textContent = 'jangkrik berhenti. cek '+DIR_OBJECTS[h.dir]+' lewat kamera belakang.';
    } else if(archive){
      // Sari is already writing in the inbox. Keep her camera shortcut clear.
      dom.pushBanner.classList.remove('show');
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
    h.archive=false;
    var target=DIR_OBJECTS[h.dir];
    var report=state.activeView!=='camera'?'ia masuk dari '+target+'. buka kamera saat sinyal hilang.':
      state.camMode==='front'?'aku malah memotret diriku. pakai kamera belakang!':
      state.camDir!==h.dir?'ia di '+target+', bukan di '+DIR_OBJECTS[state.camDir]+'. ikuti panah.':
      state.flashCooldown>0?'kilat belum terisi. jangan buang jepretan.':
      'sudah pas di '+target+'. tekan FLASH tanpa menunggu fokus.';
    h.strikeReport=report;
    h.missed=false;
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
      text: report,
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
    cancelTimer(callScheduleTimer);
    callScheduleTimer = addRunTimeout(function () {
      if (state.callTriggered || state.ended || state.padlockUnlocked) return;
      if (state.haunt.phase !== 'idle') { scheduleIncomingCallSoon(5000); return; }
      triggerIncomingCall('raka');
    }, delayMs);
  }

  function scheduleSecondCallSoon(delayMs) {
    if (state.call2Triggered || state.ended) return;
    cancelTimer(call2ScheduleTimer);
    call2ScheduleTimer = addRunTimeout(function () {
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
    callScriptTimers.forEach(cancelTimer);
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
      var id = addRunTimeout(function () {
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
      ? '4 catatan'
      : '3 catatan • 1 terkunci';
    dom.notesList.innerHTML = '';

    DIARY_NOTES.forEach(function (n) {
      var locked = n.corrupted && !state.corruptNoteUnlocked;
      var card = document.createElement('article');
      card.className = 'note-card' + (locked ? ' locked' : (n.corrupted ? ' corrupted' : ''));
      card.innerHTML =
        '<div class="note-date">' + n.date + '</div>' +
        '<div class="note-title">' + (locked ? n.lockedTitle : n.title) + '</div>' +
        '<p class="note-body">' + (locked ? n.lockedBody : n.body.replace('4107',PADLOCK_CODE)) + '</p>';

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
  function hasDoorEvidence() {
    // Photographs or the restored diary identify the code. Verify who is outside.
    return (state.clues.gallery || state.corruptNoteUnlocked) && (state.clues.chat || state.clues.voice);
  }

  function doorHint() {
    if (!state.clues.gallery && !state.corruptNoteUnlocked && state.photosWiped.every(Boolean)) return 'Urutkan foto galeri';
    if (!state.clues.gallery && !state.corruptNoteUnlocked) return 'Kode 4 digit';
    if (!state.clues.chat && !state.clues.voice) return 'Cek pesan / VN_03';
    return 'Siap dibuka';
  }

  function renderDoorScreen() {
    dom.padlockFeedback.textContent = hasDoorEvidence() ? '' : doorHint();
    dom.padlockGrid.classList.toggle('unverified', !hasDoorEvidence());
    dom.doorPadlockStage.classList.toggle('hidden', state.padlockUnlocked);
    dom.doorClimaxStage.classList.toggle('hidden', !state.padlockUnlocked);

    var items = [
      { label: 'Chat', ok: state.clues.chat },
      { label: state.corruptNoteUnlocked && !state.clues.gallery ? 'Catatan ' + PADLOCK_CODE : 'Galeri ' + photoSequence().map(function (p,i) {return i<state.timeline.next ? p.digit : '_';}).join(''), ok: state.clues.gallery || state.corruptNoteUnlocked },
      { label: 'Rekaman', ok: state.clues.voice }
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
    if(p!==undefined && (state.haunt.phase==='warning'||state.haunt.phase==='active')){
      dom.padlockFeedback.textContent='Ada tangan menahan rantai. Usir dengan flash di kamera dulu.';
      showPush({app:'KAMERA',title:'rantai bergerak',text:'Ketuk untuk kembali ke kamera. Arahkan flash ke tanda merah.',target:'camera',urgent:true});
      return;
    }
    if (p !== undefined && !hasDoorEvidence()) {
      dom.padlockFeedback.textContent = doorHint();
      AUDIO.playError();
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

  function commitDoorChoice() {
    if (!state.padlockUnlocked || state.choiceLocked) return false;
    state.choiceLocked = true;
    return true;
  }

  dom.btnChoiceFlash.addEventListener('click', function () {
    if (!commitDoorChoice()) return;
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
    if (!commitDoorChoice()) return;
    triggerArtisanalScare('kuntilanak', function () {
      triggerEnding(
        'trap',
        'kamu membuka pintu lebar dan lari ke lorong gelap tanpa memeriksa dengan flash. langkahmu bergema panjang, tapi ujung koridor justru berujung kembali ke pintu kayu bernomor 07. daun pintu membanting terkunci di belakangmu. di layar ponsel masuk satu pesan baru dari nomormu sendiri: "sekarang giliranmu nunggu yg berikutnya."'
      );
    });
  });

  dom.doorBack.addEventListener('click', function () {
    if (state.choiceLocked) return;
    AUDIO.playClick(500);
    openView('home');
  });

  // ==================== ENDINGS & RESET ====================
  function sariMissing(){
    return !!state.chapter?.done && !state.chapter.saved;
  }

  function triggerEnding(type, description) {
    dockNotes(false);
    if (state.ended) return;
    state.ended = true;
    window.Malam?.end();
    closeCallOverlay();
    stopVoiceNote(false);
    cancelTimer(pushTimer);
    dom.pushBanner.classList.remove('show');
    AUDIO.setTension(type === 'escape' ? 0 : 0.35);
    AUDIO.setCrickets(false);
    dom.hauntStrip.classList.add('hidden');
    dom.vignette.classList.remove('danger');

    writeSave(function (d) {
      d.lastSeen = localHHMM();
      if (!Array.isArray(d.endings)) d.endings = normalizeEndings(d.endings);
      if (type === 'escape') {
        d.sariMissing=sariMissing();
        var outcome=state.account.sent==='sari'&&!d.sariMissing?'archive':'escape';
        if (!d.endings.includes(outcome)) d.endings.push(outcome);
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
    // The store achievement asks for any ending, including the loop.
    window.WarungIndieSDK?.achieve?.('hp-truth-found');

    if (type === 'escape') {
      dom.endingBadge.textContent = 'ENDING 1/4 • 04:30 WIB (TRUE ENDING)';
      dom.endingTitle.textContent = 'selamat dari kamar 07';
      if (state.clues.chat && state.clues.voice && state.clues.gallery && state.corruptNoteUnlocked) {
        dom.endingTitle.textContent = 'pesan terakhir raka';
        description = 'kilat kamera membelah lorong. di balik sosok itu ada raka, menahan gagang pintu supaya kamu bisa lewat. saat azan terdengar, ponsel di tanganmu bergetar. empat foto yang kamu bersihkan sudah kosong. di grup kos ada satu pesan dari raka. “makasih udah baca semuanya. sekarang fotoku boleh kamu hapus.”';
      }
      if(state.account.sent==='sari'&&!sariMissing()){
        dom.endingBadge.textContent='ENDING 4/4 • ARSIP LARAS';
        dom.endingTitle.textContent='salinan di luar kos';
        description='Sari menunggumu di warung bubur. Di hp-nya ada dua puluh enam surel dari Laras tentang kunci duplikat. Sari membalik layar. “Ini tulisannya bener. Dulu dia selalu salah nulis namaku jadi Sira.”';
      }else if(state.account.sent==='raka')description+=' Berbagi lokasi masih aktif. Titiknya ikut berhenti tiap kali kau berhenti.';
      if(state.reader?.done)description+=state.reader.exposed?' Di balik pintu, seseorang menyebut keempat angka itu satu demi satu.':' Di foto terakhir, empat jari hitam masih mencengkeram ponselmu.';
      if(state.account.exposed)description+=' Di pesan yang berhasil kau blokir, jam kirim terus maju setiap menit.';
      else if(state.account.spoof)description+=' Satu pesan terkirim tanpa kau sentuh. Isinya alamat rumahmu.';
      if(state.clues.gallery && state.timeline.errors) description += ' Saat layar meredup, foto tanggal 8 November kembali. Kali ini terlihat punggungmu.';
      if (dom.endingTip) {
        dom.endingTip.textContent = '';
        dom.endingTip.classList.add('hidden');
      }
    } else if (type === 'trap') {
      dom.endingBadge.textContent = 'ENDING 2/4 • LORONG BERULANG';
      dom.endingTitle.textContent = 'terjebak di kamar 07';
      if(state.account.sent==='raka')description='Kamu lari ke tangga. Di tiap lantai, ponsel berbunyi. Jarak ke penerima 2 m. 1 m. 0 m. Saat kau menoleh, kamu melihat punggungmu sendiri sedang berlari turun.';
      if (dom.endingTip) {
        dom.endingTip.textContent = 'catatan bertahan: dengarkan rekaman vn_03 — selalu tembak flash kamera ke celah pintu sebelum melangkah keluar.';
        dom.endingTip.classList.remove('hidden');
      }
    } else {
      dom.endingBadge.textContent = 'ENDING 3/4 • LAYAR PADAM';
      dom.endingTitle.textContent = 'tertelan gelap';
      if (dom.endingTip) {
        dom.endingTip.textContent = state.battery<=0 ?
          'baterai habis. tahan bidikan sampai fokus terkunci agar sekali kilat cuma makan 1%.' :
          state.haunt.strikeReport||'begitu sinyal hilang, ikuti panah di kamera belakang lalu tekan FLASH.';
        dom.endingTip.classList.remove('hidden');
      }
    }

    if(sariMissing()&&state.account.sent==='sari'&&type==='escape'){
      dom.endingBadge.textContent='ENDING 1/4 • 04:30 WIB';
      dom.endingTitle.textContent='penerima tak dikenal';
      description='Di warung bubur hanya ada ponsel Sari. Seluruh arsip Laras sudah dibuka oleh orang lain.';
    }
    if(state.chapter?.done)description+=state.chapter.saved?' Sari mengirim foto dari kantor polisi. Di halte itu tinggal bayanganmu.':' Akun Sari mengganti alamat rumahnya menjadi kamar 07.';
    if(state.copyOS?.done){
      const f=state.copyOS;
      description+=f.corrupt>=3?' Ibu Raka menerima pesan suara dari anaknya. Di belakang suaranya terdengar napasmu.':
        f.wiped?' Pesan kosong itu dibalas. “Iya, Nak. Ibu juga kangen.”':
        f.corrupt?' Di lokasi penjemputan, Ibu Raka membagikan foto pintu kamar 07. Diambil dari dalam.':
        ' Di draf terakhir Raka cuma ada dua kata. “Bu, pulang.” Kau mengenali tulisan tanganmu di lampirannya.';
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
    dockNotes(false);
    beginPhone();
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
    state.choiceLocked = false;
    state.clues = { chat: false, gallery: false, voice: false };
    state.timeline = {order:null,next:0,errors:0};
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
    dom.pinPrompt.textContent = 'PIN 4 digit';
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
    if (window.Malam?.frame && !window.Malam.frame(now)) { requestAnimationFrame(tick); return; }
    var dt = Math.min(0.05, Math.max(0, (now - lastFrame) / 1000));
    lastFrame = now;
    if(state.copyOS?.active&&!state.ended&&!state.paused){
      drawClone(dt);requestAnimationFrame(tick);return;
    }
    if (state.paused||window.Saksi.active) {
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

        if (!state.padlockUnlocked && !state.callTriggered && state.elapsedSec > 46 && state.haunt.phase === 'idle') {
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
    beginPhone();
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

    if(state.copyOS?.active){
      if(!e.repeat&&/^[1-4]$/.test(e.key)){
        e.preventDefault();duplicateGrid.children[Number(e.key)-1]?.click();
      }
      return;
    }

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
      if (embeddedPause === paused) return;
      embeddedPause = paused;
      syncPhonePause();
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
        pendingTimers: runTimeouts.size + runIntervals.size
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
