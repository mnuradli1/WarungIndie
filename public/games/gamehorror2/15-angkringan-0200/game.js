/* ============================================================================
   ANGKRINGAN 02:00 — Late-Night Indonesian Roadside Warung Inspection Horror
   Chilla's Art x Papers, Please • Pure Vanilla JS • 60 FPS Potato-Phone Ready
   Integrates HorrorFX, HorrorAudioPro (via WarungAudio), HorrorShare, WarungIndieSDK
   ============================================================================ */
(function () {
  'use strict';

  var STORAGE_KEY = 'angkringan_0200_v1';
  var BASE_TITLE = 'ANGKRINGAN 02:00 — Warung Pinggir Kuburan';

  var MENU_INFO = {
    kopi: { id: 'kopi', name: 'Kopi Hitam', price: 5000, liquid: '#24140b', cup: '#d6cbb8' },
    teh:  { id: 'teh',  name: 'Teh Hangat', price: 4000, liquid: '#8a3e14', cup: '#d6d0c4' },
    mie:  { id: 'mie',  name: 'Mie Rebus',  price: 10000, liquid: '#d9a441', cup: '#e3e0d6' },
    jahe: { id: 'jahe', name: 'Wedang Jahe', price: 6000, liquid: '#b8762c', cup: '#cfc5b4' }
  };

  // Shift timestamps from 00:00 to 04:30 WIB
  var SHIFT_TIMES_NORMAL = ['00:00', '00:34', '01:08', '01:42', '02:16', '02:50', '03:24', '03:58', '04:30'];
  var SHIFT_TIMES_HARD   = ['00:00', '00:30', '01:00', '01:30', '02:00', '02:32', '03:04', '03:36', '04:05', '04:30'];

  // ==================== 14 HANDCRAFTED MIDNIGHT CUSTOMERS ====================
  var HUMAN_POOL = [
    {
      id: 'h_ojol',
      name: 'Mas Dedi (Ojol Malam)',
      isGhost: false,
      order: 'kopi',
      dialogue: 'Kopi hitam pahit satu ya, Mas. Baru kelar narik dari arah selatan, ngantuk banget.',
      followUp: 'Tadi pas lewat pagar makam kok bau melati kenceng ya, Mas? Untung warungmu masih nyala.',
      coat: '#1e4a2b',
      accent: '#2c6b3d',
      headgear: 'helmet',
      skin: '#b88f6e',
      feetType: 'sneakers',
      feetNote: 'Sepatu kets lusuh basah kena embun, menapak mantap di tanah.',
      moneyType: 'rp10k',
      moneyNote: 'Uang kertas Rp10.000 lecek agak lembap keringat. Asli.'
    },
    {
      id: 'h_satpam',
      name: 'Pak Slamet (Satpam Pabrik)',
      isGhost: false,
      order: 'jahe',
      dialogue: 'Wedang jahe panas satu, Mas. Angin jam segini nusuk sampai ke tulang.',
      followUp: 'Hati-hati lho jualan mepet kuburan. Kalau ada yang kakinya nggak nyentuh tanah, langsung tutup terpal aja.',
      coat: '#1c2b46',
      accent: '#30476e',
      headgear: 'cap',
      skin: '#a97f5d',
      feetType: 'boots',
      feetNote: 'Sepatu pantofel kerja hitam berdebu, jelas menapak tanah.',
      moneyType: 'rp5k',
      moneyNote: 'Uang kertas Rp5.000 terlipat rapi. Terasa wajar.'
    },
    {
      id: 'h_mahasiswa',
      name: 'Raka (Mahasiswa Begadang)',
      isGhost: false,
      order: 'mie',
      dialogue: 'Mie rebus kuah panas satu ya, Mas. Otak buntu ngerjain revisi skripsi.',
      followUp: 'Mas, bohlam warungnya kok kadang redup sendiri? Aki-nya udah tekor kali ya.',
      coat: '#3d3f47',
      accent: '#595c66',
      headgear: 'hoodie',
      skin: '#c49b7c',
      feetType: 'sandals_blue',
      feetNote: 'Sandal jepit biru kotor lumpur, kedua tumit menapak tanah.',
      moneyType: 'rp10k',
      moneyNote: 'Uang Rp10.000 agak kusut di atas tatakan kecil. Asli.'
    },
    {
      id: 'h_truk',
      name: 'Bang Ujang (Sopir Truk)',
      isGhost: false,
      order: 'kopi',
      dialogue: 'Kopi hitam kental satu, Bang! Mesin truk lagi saya dinginkan di pinggir jalan situ.',
      followUp: 'Sepi bener jalur sini malam ini. Tadi di spion kayak ada yang bonceng bak belakang, pas dicek kosong.',
      coat: '#42362d',
      accent: '#cfc6b8',
      headgear: 'towel',
      skin: '#9d7252',
      feetType: 'sandals_brown',
      feetNote: 'Sandal selop kulit hitam tua, menapak penuh di tanah becek.',
      moneyType: 'rp20k',
      moneyNote: 'Uang Rp20.000 sedikit berbau solar truk. Uang asli.'
    },
    {
      id: 'h_perawat',
      name: 'Mbak Sari (Perawat Shift Malam)',
      isGhost: false,
      order: 'teh',
      dialogue: 'Teh manis hangat satu ya, Mas. Baru pulang jaga IGD, badan rasanya remuk semua.',
      followUp: 'Maaf ya Mas kalau mukaku agak pucat, udah empat belas jam belum kena kasur.',
      coat: '#2e3a42',
      accent: '#7d8e99',
      headgear: 'hijab_neat',
      skin: '#c9a68b',
      feetType: 'flats',
      feetNote: 'Sepatu flat putih agak kusam, berdiri normal menapak tanah.',
      moneyType: 'rp10k',
      moneyNote: 'Uang kertas Rp10.000 bersih terlipat dua. Asli.'
    },
    {
      id: 'h_ronda',
      name: 'Pak Hendro (Bapak Ronda)',
      isGhost: false,
      order: 'jahe',
      dialogue: 'Wedang jahe satu, Le. Tadi kentongan pos ronda bunyi sendiri padahal nggak ada orang.',
      followUp: 'Alhamdulillah warungmu masih buka. Tadi saya kira di sampingmu ada yang ikut duduk.',
      coat: '#342c24',
      accent: '#594534',
      headgear: 'peci',
      skin: '#a47a5b',
      feetType: 'sandals_brown',
      feetNote: 'Sandal karet hitam biasa di bawah ujung sarung, menapak tanah.',
      moneyType: 'rp5k',
      moneyNote: 'Lembaran Rp5.000 sedikit kusut. Asli dan kering.'
    },
    {
      id: 'h_pasar',
      name: 'Bu Lastri (Buruh Pasar)',
      isGhost: false,
      order: 'teh',
      dialogue: 'Teh hangat tawar aja, Mas. Mau lanjut jalan ke pasar induk sebelum Subuh.',
      followUp: 'Dingin banget embun malam ini. Jangan lupa baca doa kalau jangkrik mendadak diem, Le.',
      coat: '#422a2e',
      accent: '#634147',
      headgear: 'kerudung',
      skin: '#b08666',
      feetType: 'sandals_red',
      feetNote: 'Sandal selop plastik merah tua, menapak mantap di tanah.',
      moneyType: 'rp5k',
      moneyNote: 'Uang kertas Rp5.000 terlipat kecil. Asli.'
    }
  ];

  var GHOST_POOL = [
    {
      id: 'g_melati',
      name: 'Mbak Melati (Tanpa Alamat)',
      isGhost: true,
      ghostKind: 'kuntilanak',
      order: 'kopi',
      dialogue: 'Kopi pahit satu, Mas... dicampur kembang melati ya. Jam {CLOCK} begini dingin sekali di bawah pohon kamboja.',
      decoyDialogue: 'Kopi hitam satu ya, Mas... tolong yang panas, badan saya dingin banget malam ini.',
      coat: '#9c9ea2',
      accent: '#5b5e63',
      headgear: 'long_hair',
      skin: '#9da39e',
      feetType: 'floating',
      feetNote: 'KAKI TELANJANG PUCAT MELAYANG 15 CM DI ATAS TANAH!',
      moneyType: 'leaf',
      moneyNote: 'BUKAN UANG! Selembar DAUN NANGKA KERING berbau tanah kuburan!'
    },
    {
      id: 'g_kafan',
      name: 'Tamu Dari Belakang Warung',
      isGhost: true,
      ghostKind: 'pocong',
      order: 'jahe',
      dialogue: 'Wedang jahe, Mas... tolong lepas ikatan di leher saya dulu. Saya sudah dimakamkan di belakang warung Mas...',
      decoyDialogue: 'Wedang jahe panas satu, Mas... saya cuma sebentar numpang berteduh dari angin.',
      coat: '#aba99d',
      accent: '#6e6a5c',
      headgear: 'shroud_hood',
      skin: '#8f9188',
      feetType: 'shroud',
      feetNote: 'TIDAK ADA KAKI! Ujung KAIN KAFAN kotor lumpur terikat tali mati!',
      moneyType: 'newspaper',
      moneyNote: 'BUKAN UANG! Sobekan KORAN KUNING 1984 bertuliskan berita duka!'
    },
    {
      id: 'g_ojol_palsu',
      name: 'Mas Dimas (Jaket Robek)',
      isGhost: true,
      ghostKind: 'peeker_face',
      order: 'mie',
      dialogue: 'Mie rebus satu, Mas... tidak usah pakai sendok. Tepat jam {CLOCK}, berani sekali kamu jaga sendirian...',
      decoyDialogue: 'Mie rebus satu ya, Mas. Laper banget habis muter-muter daerah makam sini.',
      coat: '#1c3825',
      accent: '#3c2b21',
      headgear: 'broken_helmet',
      skin: '#939990',
      feetType: 'reversed',
      feetNote: 'KEDUA TELAPAK KAKI TERBALIK MENGHADAP KE BELAKANG!',
      moneyType: 'grave_money',
      moneyNote: 'Uang robek pucat BERLUMUR TANAH KUBURAN BASAH & dingin seperti es!'
    },
    {
      id: 'g_sinden',
      name: 'Ibu Sinden Pohon Beringin',
      isGhost: true,
      ghostKind: 'kuntilanak',
      order: 'teh',
      dialogue: 'Teh hangat ya, Mas... jangan pakai gula, kembang tujuh rupanya sudah manis. Dengar gamelan dari makam?',
      decoyDialogue: 'Teh hangat satu ya, Mas. Malam ini sepi sekali jalannya, nggak ada kendaraan lewat.',
      coat: '#35262e',
      accent: '#7a6855',
      headgear: 'tilted_bun',
      skin: '#9ca3a0',
      feetType: 'floating',
      feetNote: 'TUMIT PUCAT BERLUMUR TANAH MELAYANG 18 CM DI UDARA!',
      moneyType: 'leaf',
      moneyNote: 'BUKAN UANG! Daun nangka kering & kelopak melati layu dingin!'
    },
    {
      id: 'g_nisan',
      name: 'Sosok Bisu Nisan Tua',
      isGhost: true,
      ghostKind: 'pocong',
      order: 'kopi',
      dialogue: 'Kopi hitam, Mas... kenapa terus menunduk ke kolong meja? Di belakangmu juga ada yang antre sejak jam {CLOCK}.',
      decoyDialogue: 'Kopi hitam satu, Mas. Buatkan cepat ya, saya buru-buru mau pulang ke rumah.',
      coat: '#7a7970',
      accent: '#46453e',
      headgear: 'shroud_hood',
      skin: '#868a84',
      feetType: 'shroud',
      feetNote: 'BUNGKUSAN KAIN KAFAN KOTOR MELAYANG SAMAR DI KOLONG BANGKU!',
      moneyType: 'grave_money',
      moneyNote: 'Kertas lusuh robek penuh TANAH LIAT MERAH KUBURAN!'
    },
    {
      id: 'g_gang',
      name: 'Anak Kost Gang Buntu',
      isGhost: true,
      ghostKind: 'peeker_face',
      order: 'mie',
      dialogue: 'Mie kuah panas, Mas... biar badan saya tidak kaku lagi. Nama saya tertulis di batu nisan ketiga dari pagar.',
      decoyDialogue: 'Mie rebus satu ya, Mas. Kuahnya dibanyakin biar agak anget badan saya.',
      coat: '#292b33',
      accent: '#414550',
      headgear: 'hoodie',
      skin: '#909896',
      feetType: 'reversed',
      feetNote: 'SEPATU ROBEK DENGAN TELAPAK KAKI TERBALIK KE BELAKANG!',
      moneyType: 'newspaper',
      moneyNote: 'BUKAN UANG! Sobekan KORAN OBITUARI 1984 terlipat rapi!'
    },
    {
      id: 'g_nenek',
      name: 'Nenek Suro (Tengah Malam)',
      isGhost: true,
      ghostKind: 'kuntilanak',
      order: 'jahe',
      dialogue: 'Wedang jahe, Mas... jangan tutup terpalnya. Kalau jam {CLOCK} kamu menoleh ke kiri, jangan kaget ya...',
      decoyDialogue: 'Wedang jahe anget satu, Nak... nenek cuma numpang duduk sebentar.',
      coat: '#262226',
      accent: '#4a4248',
      headgear: 'kerudung',
      skin: '#959992',
      feetType: 'floating',
      feetNote: 'KAKI KERIPUT PUCAT MENGGANTUNG 15 CM DI ATAS TANAH!',
      moneyType: 'leaf',
      moneyNote: 'BUKAN UANG! Sehelai DAUN NANGKA KERING bertulis angka merah!'
    }
  ];

  // ==================== DOM ELEMENTS ====================
  var $ = function (id) { return document.getElementById(id); };
  var elShell = $('app-shell');
  var elEdgeWarn = $('fx-edge-warn');
  var elFlash = $('fx-flash');

  var scrStart = $('screen-start');
  var scrGame = $('screen-game');
  var scrOver = $('screen-gameover');
  var scrWin = $('screen-victory');

  var elStartRealClock = $('start-real-clock');
  var elReturningMsg = $('returning-msg');
  var elStartStats = $('start-stats-line');
  var btnHardMode = $('btn-hard-mode');
  var btnStart = $('btn-start');

  var elStatusPill = $('warung-status-pill');
  var elShiftClock = $('shift-clock');
  var elCustCounter = $('customer-counter');
  var elOmzet = $('omzet-display');
  var btnMute = $('btn-mute');
  var elMuteIcon = $('mute-icon');
  var btnHelp = $('btn-help');

  var elValSanity = $('val-sanity');
  var elBarSanity = $('bar-sanity');
  var elValRep = $('val-rep');
  var elBarRep = $('bar-rep');

  var canvas = $('warung-canvas');
  var ctx = canvas.getContext('2d');
  var elCamBadge = $('cam-mode-badge');
  var elCricketBadge = $('cricket-badge');
  var elPatienceWrap = $('patience-wrap');
  var elPatienceFill = $('patience-fill');
  var elInspectNote = $('inspect-note');
  var elToast = $('toast-banner');

  var elCustName = $('cust-name');
  var elCustOrderTag = $('cust-order-tag');
  var elCustDialogue = $('cust-dialogue');

  var btnCheckFeet = $('btn-check-feet');
  var btnCheckMoney = $('btn-check-money');
  var menuBtns = [
    $('btn-menu-kopi'),
    $('btn-menu-teh'),
    $('btn-menu-mie'),
    $('btn-menu-jahe')
  ];
  var btnBanish = $('btn-banish');

  var modalHelp = $('modal-help');
  var btnResume = $('btn-resume');
  var btnRestartMid = $('btn-restart-mid');

  var elOverTitle = $('over-title');
  var elOverReason = $('over-reason');
  var elOverStats = $('over-stats');
  var btnRetryOver = $('btn-retry-over');

  var elWinTitle = $('win-title');
  var elWinDesc = $('win-desc');
  var elWinStats = $('win-stats');
  var btnRetryWin = $('btn-retry-win');

  // ==================== SHARED FX CONTROLLERS ====================
  var darkAdapt = (window.HorrorFX && window.HorrorFX.createDarkAdaptation)
    ? window.HorrorFX.createDarkAdaptation()
    : { triggerFlash: function () {}, update: function () {}, draw: function () {} };

  var peripheral = (window.HorrorFX && window.HorrorFX.createPeripheralController)
    ? window.HorrorFX.createPeripheralController()
    : { reset: function () {}, update: function () {}, draw: function () {}, isActive: function () { return false; } };

  // ==================== GAME STATE ====================
  var state = {
    phase: 'start', // 'start' | 'playing' | 'paused' | 'gameover' | 'victory'
    hardMode: false,
    time: 0,
    sanity: 100,
    rep: 100,
    omzet: 0,
    tension: 0.12,

    queue: [],
    custIndex: 0,
    totalCustomers: 8,
    current: null, // active customer instance

    // Customer flow states: 'idle' | 'entering' | 'waiting' | 'serving' | 'banishing' | 'scare' | 'leaving'
    flow: 'idle',
    flowTimer: 0,
    enterProgress: 0, // 0..1
    patience: 1,      // 1..0
    maxPatience: 28,
    servedMenuId: null,
    tarpDrop: 0,      // 0..1 blue tarp drop animation
    bulbIntensity: 1,
    bulbFlickerTimer: 0,
    bulbDeadTimer: 0,
    ghostLunge: 0,    // 0..1 lunge animation

    // Camera inspection mode: 'normal' | 'feet' | 'money'
    camMode: 'normal',
    camLerp: 0,
    inspectedFeet: false,
    inspectedMoney: false,
    moneyStareTime: 0,
    whisperCooldown: 4,
    falseCueCooldown: 11,
    followUpShown: false,

    // Run telemetry
    humansServed: 0,
    ghostsBanished: 0,
    wrongOrders: 0,
    ghostsServed: 0,

    // Steam particles
    steam: []
  };

  var toastTimer = null;
  var lastFrame = 0;

  // ==================== PERSISTENCE & CLOCK ====================
  function loadSave() {
    var def = {
      runs: 0,
      wins: 0,
      deaths: 0,
      ghostsBanished: 0,
      humansServed: 0,
      bestOmzet: 0,
      hardWins: 0,
      lastDeathReason: ''
    };
    try {
      var raw = localStorage.getItem(STORAGE_KEY);
      if (!raw) return def;
      var parsed = JSON.parse(raw);
      return Object.assign(def, parsed || {});
    } catch (e) {
      return def;
    }
  }

  function writeSave(data) {
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(data));
    } catch (e) {}
  }

  function pad2(n) {
    return String(n).padStart(2, '0');
  }

  function getRealClockStr() {
    var d = new Date();
    return pad2(d.getHours()) + ':' + pad2(d.getMinutes());
  }

  function formatRp(n) {
    return 'Rp' + String(n || 0).replace(/\B(?=(\d{3})+(?!\d))/g, '.');
  }

  function refreshStartMeta() {
    var clk = getRealClockStr();
    elStartRealClock.textContent = 'WAKTU LOKAL ' + clk;
    var sv = loadSave();
    elStartStats.textContent =
      'Catatan Warung: ' + sv.wins + ' Subuh • ' + sv.deaths + ' Gugur • ' + sv.ghostsBanished + ' Arwah Ditolak';

    if (sv.deaths > 0 || sv.wins > 0) {
      elReturningMsg.classList.remove('hidden');
      if (sv.deaths > sv.wins) {
        elReturningMsg.textContent =
          'Jam ' + clk + ' dan kamu kembali membuka terpal lagi... Catatan warung merekam ' + sv.deaths +
          ' malam saat bohlammu pecah sebelum Subuh.';
      } else {
        elReturningMsg.textContent =
          'Kamu sudah selamat ' + sv.wins + ' kali hingga Subuh (rekor omzet ' + formatRp(sv.bestOmzet) +
          '). Tapi sosok di balik pohon kamboja masih mengingat wajahmu jam ' + clk + ' ini.';
      }
    } else {
      elReturningMsg.classList.add('hidden');
    }
  }

  // ==================== HELPERS ====================
  function clamp(v, lo, hi) {
    return v < lo ? lo : v > hi ? hi : v;
  }

  function shuffle(arr) {
    var a = arr.slice();
    for (var i = a.length - 1; i > 0; i--) {
      var j = Math.floor(Math.random() * (i + 1));
      var tmp = a[i];
      a[i] = a[j];
      a[j] = tmp;
    }
    return a;
  }

  function showScreen(target) {
    [scrStart, scrGame, scrOver, scrWin].forEach(function (s) {
      s.classList.toggle('active', s === target);
    });
  }

  function showToast(text, kind, ms) {
    elToast.textContent = text;
    elToast.className = 'toast-banner' + (kind ? ' ' + kind : '');
    if (toastTimer) clearTimeout(toastTimer);
    toastTimer = setTimeout(function () {
      elToast.classList.add('hidden');
    }, ms || 2200);
  }

  function triggerShake(heavy) {
    elShell.classList.remove('shake-light', 'shake-heavy');
    void elShell.offsetWidth;
    elShell.classList.add(heavy ? 'shake-heavy' : 'shake-light');
    if (window.WarungAudio) {
      window.WarungAudio.vibrate(heavy ? [90, 40, 140, 50, 120] : [40]);
    }
  }

  function triggerFlash(kind, ms) {
    elFlash.className = 'fx-flash ' + (kind === 'red' ? 'burst-red' : 'burst-white');
    setTimeout(function () {
      elFlash.className = 'fx-flash';
    }, ms || 120);
  }

  // ==================== BUILD NIGHT CUSTOMER QUEUE ====================
  function buildCustomerQueue(hard) {
    var humans = shuffle(HUMAN_POOL);
    var ghosts = shuffle(GHOST_POOL);
    var total = hard ? 9 : 8;
    var ghostCount = hard ? 5 : 4;
    var humanCount = total - ghostCount;

    var pickedHumans = humans.slice(0, humanCount);
    var pickedGhosts = ghosts.slice(0, ghostCount);

    // Guarantee customer #1 is human (smooth onboarding), then shuffle rest!
    var first = pickedHumans.shift();
    var rest = shuffle(pickedHumans.concat(pickedGhosts));
    var list = [first].concat(rest);

    // Randomize multi-layered tells for ghosts so every shift stays unpredictable
    return list.map(function (tpl, idx) {
      var item = Object.assign({}, tpl);
      if (item.isGhost) {
        // Occasionally randomize order to keep players reading closely
        if (Math.random() < 0.35) {
          var orders = ['kopi', 'teh', 'mie', 'jahe'];
          item.order = orders[Math.floor(Math.random() * orders.length)];
        }
        // In Hard Mode, 50% of ghosts use deceptive normal-sounding dialogue!
        // And 30% hide ONE inspection tell (either normal-looking shoes OR normal bill) while the OTHER tell is always unmistakably supernatural!
        item.useDecoyDialogue = hard && (idx > 1) && (Math.random() < 0.55);
        item.hideFeetTell = false;
        item.hideMoneyTell = false;
        if (hard && idx >= 3 && Math.random() < 0.32) {
          if (Math.random() < 0.5) {
            item.hideFeetTell = true;
            item.feetType = 'sandals_brown';
            item.feetNote = 'Sandal gelap menapak tanah... tapi terlalu kaku dan dingin. Cek uangnya!';
          } else {
            item.hideMoneyTell = true;
            item.moneyType = 'rp5k';
            item.moneyNote = 'Uang Rp5.000 terlihat biasa, tapi terasa basah dan dingin. Cek kolong meja!';
          }
        }
      }
      return item;
    });
  }

  // ==================== START / RESET SHIFT ====================
  function startShift() {
    if (window.WarungAudio) {
      window.WarungAudio.ensure();
      window.WarungAudio.setCricketsSilent(false, false);
      window.WarungAudio.setTension(0.12);
    }

    var sv = loadSave();
    sv.runs += 1;
    writeSave(sv);

    state.phase = 'playing';
    state.time = 0;
    state.sanity = 100;
    state.rep = 100;
    state.omzet = 0;
    state.tension = 0.14;
    state.totalCustomers = state.hardMode ? 9 : 8;
    state.queue = buildCustomerQueue(state.hardMode);
    state.custIndex = 0;
    state.current = null;
    state.flow = 'idle';
    state.flowTimer = 1.9;
    state.enterProgress = 0;
    state.tarpDrop = 0;
    state.bulbIntensity = 1;
    state.bulbDeadTimer = 0;
    state.ghostLunge = 0;
    state.camMode = 'normal';
    state.inspectedFeet = false;
    state.inspectedMoney = false;
    state.moneyStareTime = 0;
    state.humansServed = 0;
    state.ghostsBanished = 0;
    state.wrongOrders = 0;
    state.ghostsServed = 0;
    state.steam = [];
    for (var i = 0; i < 12; i++) {
      state.steam.push({
        x: 66 + (Math.random() - 0.5) * 10,
        y: 196 - Math.random() * 44,
        vy: 14 + Math.random() * 14,
        r: 3 + Math.random() * 5,
        a: Math.random() * 0.4
      });
    }

    peripheral.reset();
    document.title = BASE_TITLE;
    modalHelp.classList.add('hidden');
    showScreen(scrGame);
    setCamMode('normal', true);
    updateHUD();
    setControlsEnabled(false);

    elCustName.textContent = 'Warung Baru Dibuka • 00:00 WIB';
    elCustOrderTag.classList.add('hidden');
    elCustDialogue.className = 'cust-dialogue';
    elCustDialogue.textContent = 'Ceret mulai mendidih di atas anglo. Cahaya bohlam mengayun pelan di tepi makam...';
    elCricketBadge.textContent = 'JANGKRIK: RAMAI';
    elCricketBadge.className = 'cricket-badge';
    elPatienceWrap.classList.add('hidden');
    elInspectNote.classList.add('hidden');
  }

  function updateHUD() {
    var times = state.hardMode ? SHIFT_TIMES_HARD : SHIFT_TIMES_NORMAL;
    var tIdx = clamp(state.custIndex, 0, times.length - 1);
    elShiftClock.textContent = times[tIdx];
    elCustCounter.textContent = 'TAMU ' + Math.min(state.custIndex + (state.current ? 1 : 0), state.totalCustomers) + '/' + state.totalCustomers;
    elOmzet.textContent = formatRp(state.omzet);

    var sPct = Math.round(clamp(state.sanity, 0, 100));
    var rPct = Math.round(clamp(state.rep, 0, 100));
    elValSanity.textContent = sPct + '%';
    elBarSanity.style.width = sPct + '%';
    elBarSanity.classList.toggle('low', sPct <= 35);

    elValRep.textContent = rPct + '%';
    elBarRep.style.width = rPct + '%';
    elBarRep.classList.toggle('low', rPct <= 35);

    elEdgeWarn.classList.toggle('active', sPct <= 35 || (state.current && state.current.isGhost && state.patience < 0.35));
  }

  function setControlsEnabled(enabled) {
    btnCheckFeet.disabled = !enabled;
    btnCheckMoney.disabled = !enabled;
    for (var i = 0; i < menuBtns.length; i++) {
      menuBtns[i].disabled = !enabled;
    }
    btnBanish.disabled = !enabled;
  }

  // ==================== CAMERA / INSPECTION MODES ====================
  function setCamMode(mode, silent) {
    if (state.camMode === mode) return;
    state.camMode = mode;

    btnCheckFeet.classList.toggle('active', mode === 'feet');
    btnCheckFeet.setAttribute('aria-pressed', mode === 'feet' ? 'true' : 'false');
    btnCheckMoney.classList.toggle('active', mode === 'money');
    btnCheckMoney.setAttribute('aria-pressed', mode === 'money' ? 'true' : 'false');

    if (mode === 'feet') {
      elCamBadge.textContent = 'KOLONG MEJA';
    } else if (mode === 'money') {
      elCamBadge.textContent = 'CEK UANG & WAJAH';
    } else {
      elCamBadge.textContent = 'GEROBAK DEPAN';
    }

    if (!state.current || state.flow !== 'waiting') {
      elInspectNote.classList.add('hidden');
      return;
    }

    var c = state.current;
    if (mode === 'feet') {
      var uncannyFeet = c.isGhost && !c.hideFeetTell;
      elInspectNote.textContent = 'KOLONG: ' + c.feetNote;
      elInspectNote.className = 'inspect-note' + (uncannyFeet ? ' uncanny' : '');
      if (!silent && window.WarungAudio) {
        window.WarungAudio.playInspectSound('feet', uncannyFeet && !state.inspectedFeet);
      }
      if (uncannyFeet && !state.inspectedFeet) {
        triggerShake(false);
        if (window.WarungAudio) window.WarungAudio.playBulbFlicker(false);
      }
      state.inspectedFeet = true;
    } else if (mode === 'money') {
      var uncannyMoney = c.isGhost && !c.hideMoneyTell;
      elInspectNote.textContent = 'BAYAR: ' + c.moneyNote;
      elInspectNote.className = 'inspect-note' + (uncannyMoney ? ' uncanny' : '');
      if (!silent && window.WarungAudio) {
        window.WarungAudio.playInspectSound('money', uncannyMoney && !state.inspectedMoney);
      }
      if (uncannyMoney && !state.inspectedMoney) {
        triggerShake(false);
        if (window.WarungAudio) {
          window.WarungAudio.playVocal('whisper_close', (Math.random() < 0.5 ? -0.7 : 0.7), 0.1, 0.35, 0.72);
        }
      }
      state.inspectedMoney = true;
    } else {
      elInspectNote.classList.add('hidden');
    }
  }

  // ==================== CUSTOMER LIFECYCLE ====================
  function spawnNextCustomer() {
    if (state.custIndex >= state.queue.length) {
      triggerVictory();
      return;
    }

    var cust = state.queue[state.custIndex];
    state.current = cust;
    state.flow = 'entering';
    state.enterProgress = 0;
    state.flowTimer = 0;
    state.inspectedFeet = false;
    state.inspectedMoney = false;
    state.moneyStareTime = 0;
    state.followUpShown = false;
    state.servedMenuId = null;
    state.ghostLunge = 0;
    state.tarpDrop = 0;

    // Patience scales down slightly as night deepens (fair & generous enough to inspect both tools!)
    var basePatience = state.hardMode ? 24 : 31;
    state.maxPatience = Math.max(18, basePatience - state.custIndex * 0.9);
    state.patience = 1;

    setCamMode('normal', true);
    setControlsEnabled(false);
    elInspectNote.classList.add('hidden');
    elPatienceWrap.classList.add('hidden');

    if (cust.isGhost) {
      // Telegraphing! Crickets cut to DEAD SILENCE + bulb flicker + distant gamelan/whisper
      elCricketBadge.textContent = 'JANGKRIK: HENING';
      elCricketBadge.className = 'cricket-badge silent';
      elStatusPill.textContent = 'WASPADA';
      elStatusPill.className = 'status-pill alert';

      if (window.WarungAudio) {
        window.WarungAudio.setCricketsSilent(true, true);
        window.WarungAudio.playApproachFootsteps(true);
        window.WarungAudio.playBulbFlicker(true);
        if (Math.random() < 0.65) {
          window.WarungAudio.playGamelanNote(Math.random() < 0.5 ? -1.4 : 1.4);
        } else {
          window.WarungAudio.playVocal('distant_sob', -1.2, 0.2, -1.6, 0.62);
        }
      }
      elCustName.textContent = 'Langkah samar dari arah makam...';
      elCustDialogue.className = 'cust-dialogue creepy';
      elCustDialogue.textContent = 'Jangkrik mendadak bungkam. Bohlam di atas gerobak berkedip dingin...';
    } else {
      elCricketBadge.textContent = 'JANGKRIK: RAMAI';
      elCricketBadge.className = 'cricket-badge';
      elStatusPill.textContent = 'BUKA';
      elStatusPill.className = 'status-pill open';

      if (window.WarungAudio) {
        window.WarungAudio.setCricketsSilent(false, false);
        window.WarungAudio.playApproachFootsteps(false);
      }
      elCustName.textContent = 'Seseorang mendekati gerobak...';
      elCustDialogue.className = 'cust-dialogue';
      elCustDialogue.textContent = 'Terdengar langkah sandal di kerikil pinggir jalan...';
    }

    elCustOrderTag.classList.add('hidden');
    updateHUD();
  }

  function onCustomerSeated() {
    var cust = state.current;
    state.flow = 'waiting';
    state.flowTimer = 0;

    var clockStr = getRealClockStr();
    var line = cust.useDecoyDialogue ? cust.decoyDialogue : cust.dialogue;
    line = line.replace(/\{CLOCK\}/g, clockStr);

    var menu = MENU_INFO[cust.order];
    elCustName.textContent = cust.name;
    elCustOrderTag.textContent = 'PESAN: ' + menu.name.toUpperCase();
    elCustOrderTag.classList.remove('hidden');
    elCustDialogue.className = 'cust-dialogue' + (cust.isGhost && !cust.useDecoyDialogue ? ' creepy' : '');
    elCustDialogue.textContent = '"' + line + '"';

    elPatienceWrap.classList.remove('hidden');
    setControlsEnabled(true);
    state.whisperCooldown = 4.5 + Math.random() * 3.5;

    if (cust.isGhost && window.WarungAudio) {
      window.WarungAudio.playBulbFlicker(false);
    }
  }

  // ==================== PLAYER ACTIONS ====================
  function onServeMenu(menuId) {
    if (state.phase !== 'playing' || state.flow !== 'waiting' || !state.current) return;

    var cust = state.current;
    setCamMode('normal', true);
    setControlsEnabled(false);
    elInspectNote.classList.add('hidden');
    elPatienceWrap.classList.add('hidden');
    state.servedMenuId = menuId;

    if (cust.isGhost) {
      // FATAL MISTAKE: Serving a Ghost Customer!
      state.ghostsServed += 1;
      state.flow = 'scare';
      state.flowTimer = 1.45;
      state.ghostLunge = 0;
      state.bulbDeadTimer = 1.4;

      var dmg = state.hardMode ? 48 : 38;
      state.sanity = clamp(state.sanity - dmg, 0, 100);
      darkAdapt.triggerFlash(1.0);
      triggerFlash('red', 160);
      triggerShake(true);

      if (window.WarungAudio) {
        window.WarungAudio.playBulbBurstScare();
      }

      elCustDialogue.className = 'cust-dialogue creepy';
      elCustDialogue.textContent = '"TERIMA KASIH... SEKARANG GILIRANMU IKUT KE BELAKANG WARUNG!"';
      showToast('BUKAN MANUSIA! BOHLAM MELEDAK! (-' + dmg + '% KEWARASAN)', 'danger', 2400);
      updateHUD();

      if (state.sanity <= 0) {
        setTimeout(function () {
          if (state.phase === 'playing') {
            triggerGameOver(
              'KAU MENYUGUHI PENGHUNI MAKAM',
              'Saat gelas menyentuh tangan dingin ' + cust.name + ', bohlam meledak pecah dan terpal ditarik paksa ke kegelapan nisan.',
              cust.ghostKind
            );
          }
        }, 620);
      }
      return;
    }

    // Genuine Human Customer!
    state.flow = 'serving';
    state.flowTimer = 1.65;
    if (window.WarungAudio) {
      window.WarungAudio.playServeSound(menuId);
    }

    if (menuId === cust.order) {
      var menu = MENU_INFO[menuId];
      var tip = state.patience > 0.55 ? 2000 : 0;
      var earned = menu.price + tip;
      state.omzet += earned;
      state.humansServed += 1;
      state.sanity = clamp(state.sanity + 7, 0, 100);
      state.rep = clamp(state.rep + 6, 0, 100);

      setTimeout(function () {
        if (window.WarungAudio && state.phase === 'playing') {
          window.WarungAudio.playCashChime();
        }
      }, 420);

      elCustDialogue.className = 'cust-dialogue';
      elCustDialogue.textContent = '"Makasih banyak ya, Mas! Pas banget angetnya. Ini uangnya."';
      showToast('PESANAN TEPAT! +' + formatRp(earned) + ' • +Ketenangan', 'safe', 2000);
    } else {
      state.wrongOrders += 1;
      state.rep = clamp(state.rep - 16, 0, 100);
      elCustDialogue.className = 'cust-dialogue';
      elCustDialogue.textContent = '"Lho, saya tadi pesan ' + MENU_INFO[cust.order].name + ', Mas... kok malah ' + MENU_INFO[menuId].name + '?"';
      showToast('SALAH PESANAN! (-16% PELANGGAN)', 'danger', 2100);
      triggerShake(false);
    }
    updateHUD();

    if (state.rep <= 0) {
      setTimeout(function () {
        if (state.phase === 'playing') {
          triggerGameOver(
            'WARUNG SEPI DITINGGAL WARGA',
            'Kepercayaan warga habis. Tak ada lagi manusia yang singgah ke gerobakmu—hanya suara tawa lirih dari balik pohon kamboja.',
            'kuntilanak'
          );
        }
      }, 950);
    }
  }

  function onBanishCustomer() {
    if (state.phase !== 'playing' || state.flow !== 'waiting' || !state.current) return;

    var cust = state.current;
    setCamMode('normal', true);
    setControlsEnabled(false);
    elInspectNote.classList.add('hidden');
    elPatienceWrap.classList.add('hidden');

    state.flow = 'banishing';
    state.flowTimer = 1.9;
    state.tarpDrop = 0;

    elStatusPill.textContent = 'TERPAL TUTUP';
    elStatusPill.className = 'status-pill tarp-closed';

    if (cust.isGhost) {
      state.ghostsBanished += 1;
      state.sanity = clamp(state.sanity + 5, 0, 100);
      darkAdapt.triggerFlash(0.72);
      if (window.WarungAudio) {
        window.WarungAudio.playTarpBanish(true);
        window.WarungAudio.playBulbFlicker(true);
      }
      elCustDialogue.className = 'cust-dialogue';
      elCustDialogue.textContent = 'Kau menurunkan terpal biru sambil mengucap doa. Hawa dingin menjauh kembali ke balik pagar makam...';
      showToast('ARWAH BERHASIL DIUSIR! +5% KEWARASAN', 'safe', 2200);
    } else {
      var repLoss = state.hardMode ? 28 : 22;
      state.rep = clamp(state.rep - repLoss, 0, 100);
      if (window.WarungAudio) {
        window.WarungAudio.playTarpBanish(false);
      }
      triggerShake(false);
      elCustDialogue.className = 'cust-dialogue';
      elCustDialogue.textContent = '"Lho, kok terpalnya ditutup Mas?! Saya cuma mau beli ' + MENU_INFO[cust.order].name + ', bukan hantu!"';
      showToast('ITU MANUSIA ASLI! (-' + repLoss + '% PELANGGAN)', 'danger', 2300);
    }

    updateHUD();

    if (state.rep <= 0) {
      setTimeout(function () {
        if (state.phase === 'playing') {
          triggerGameOver(
            'WARUNG DITUTUP PAKSA WARGA',
            'Kamu terlalu paranoid mengusir warga yang benar-benar lapar. Kini tidak ada lagi manusia yang menemanimu di pinggir makam.',
            'peeker_face'
          );
        }
      }, 1100);
    }
  }

  function onPatienceExpired() {
    var cust = state.current;
    if (!cust) return;
    setCamMode('normal', true);
    setControlsEnabled(false);
    elInspectNote.classList.add('hidden');
    elPatienceWrap.classList.add('hidden');

    if (cust.isGhost) {
      state.flow = 'scare';
      state.flowTimer = 1.45;
      state.bulbDeadTimer = 1.2;
      var dmg = state.hardMode ? 42 : 34;
      state.sanity = clamp(state.sanity - dmg, 0, 100);
      darkAdapt.triggerFlash(0.95);
      triggerFlash('red', 150);
      triggerShake(true);
      if (window.WarungAudio) window.WarungAudio.playBulbBurstScare();

      elCustDialogue.className = 'cust-dialogue creepy';
      elCustDialogue.textContent = '"KELAMAAN MENATAPKU, MAS...!"';
      showToast('ARWAH MENYERANG KARENA TERLALU LAMA! (-' + dmg + '% KEWARASAN)', 'danger', 2400);
      updateHUD();

      if (state.sanity <= 0) {
        setTimeout(function () {
          if (state.phase === 'playing') {
            triggerGameOver(
              'TERLAMBAT MENUTUP TERPAL',
              'Kamu membeku terlalu lama di hadapan ' + cust.name + '. Sebelum sempat berdoa, bohlam padam dan tangan dingin mencengkeram kerahmu.',
              cust.ghostKind
            );
          }
        }, 600);
      }
    } else {
      state.flow = 'leaving';
      state.flowTimer = 1.25;
      state.rep = clamp(state.rep - 18, 0, 100);
      elCustDialogue.className = 'cust-dialogue';
      elCustDialogue.textContent = '"Lama amat sih Mas ngelamun terus... saya cari warkop lain aja deh."';
      showToast('PELANGGAN PERGI KECEWA (-18% PELANGGAN)', 'danger', 2000);
      updateHUD();
      if (state.rep <= 0) {
        setTimeout(function () {
          if (state.phase === 'playing') {
            triggerGameOver(
              'WARUNG SEPI TAK TERURUS',
              'Semua pelanggan malam pergi meninggalkan gerobakmu sendirian menghadapi kabut 02:00.',
              'pocong'
            );
          }
        }, 900);
      }
    }
  }

  function finishCurrentCustomer() {
    state.current = null;
    state.custIndex += 1;
    state.flow = 'idle';
    state.flowTimer = 2.1 + Math.random() * 0.9;
    state.tarpDrop = 0;

    elStatusPill.textContent = 'BUKA';
    elStatusPill.className = 'status-pill open';
    elCricketBadge.textContent = 'JANGKRIK: RAMAI';
    elCricketBadge.className = 'cricket-badge';
    if (window.WarungAudio) {
      window.WarungAudio.setCricketsSilent(false, false);
    }

    elCustName.textContent = 'Menunggu tamu berikutnya...';
    elCustOrderTag.classList.add('hidden');
    elCustDialogue.className = 'cust-dialogue';
    elCustDialogue.textContent = 'Uap ceret mengepul di bawah cahaya bohlam. Jalanan samping makam kembali hening...';
    updateHUD();

    if (state.custIndex >= state.queue.length) {
      state.flowTimer = 1.4;
    }
  }

  // ==================== ENDINGS ====================
  function triggerGameOver(title, reason, ghostKind) {
    if (state.phase === 'gameover' || state.phase === 'victory') return;
    state.phase = 'gameover';
    setControlsEnabled(false);
    document.title = 'BOHLAM PADAM — ANGKRINGAN 02:00';

    if (window.WarungAudio) {
      window.WarungAudio.setTension(0.25);
      window.WarungAudio.setCricketsSilent(true, false);
    }

    var sv = loadSave();
    sv.deaths += 1;
    sv.ghostsBanished += state.ghostsBanished;
    sv.humansServed += state.humansServed;
    if (state.omzet > sv.bestOmzet) sv.bestOmzet = state.omzet;
    sv.lastDeathReason = title;
    writeSave(sv);

    var showOverUI = function () {
      elOverTitle.textContent = title;
      elOverReason.textContent = reason;
      var times = state.hardMode ? SHIFT_TIMES_HARD : SHIFT_TIMES_NORMAL;
      var reached = times[clamp(state.custIndex, 0, times.length - 1)];
      elOverStats.innerHTML =
        '<div class="stat-box"><span class="stat-k">BERTAHAN HINGGA</span><span class="stat-v">' + reached + ' WIB</span></div>' +
        '<div class="stat-box"><span class="stat-k">OMZET MALAM</span><span class="stat-v">' + formatRp(state.omzet) + '</span></div>' +
        '<div class="stat-box"><span class="stat-k">WARGA DILAYANI</span><span class="stat-v">' + state.humansServed + ' Orang</span></div>' +
        '<div class="stat-box"><span class="stat-k">ARWAH DITOLAK</span><span class="stat-v">' + state.ghostsBanished + ' Sosok</span></div>';
      showScreen(scrOver);
      refreshStartMeta();
    };

    if (window.HorrorFX && window.HorrorFX.triggerCinematicScare) {
      window.HorrorFX.triggerCinematicScare({
        kind: ghostKind || 'kuntilanak',
        durationMs: 820,
        onDone: showOverUI
      });
    } else {
      showOverUI();
    }
  }

  function triggerVictory() {
    if (state.phase === 'victory' || state.phase === 'gameover') return;
    state.phase = 'victory';
    setControlsEnabled(false);
    document.title = 'SUBUH 04:30 — ANGKRINGAN 02:00';

    if (window.WarungAudio) {
      window.WarungAudio.setTension(0.05);
      window.WarungAudio.playSubuhRelief();
    }

    var sv = loadSave();
    sv.wins += 1;
    if (state.hardMode) sv.hardWins += 1;
    sv.ghostsBanished += state.ghostsBanished;
    sv.humansServed += state.humansServed;
    if (state.omzet > sv.bestOmzet) sv.bestOmzet = state.omzet;
    writeSave(sv);

    elWinTitle.textContent = state.hardMode
      ? 'SUBUH DI MALAM JUMAT KLIWON!'
      : 'AZAN SUBUH BERKUMANDANG • 04:30';
    elWinDesc.textContent = state.hardMode
      ? 'Luar biasa! Kamu berhasil menyaring 9 tamu gaib & warga di Malam Jumat Kliwon tanpa kehilangan kewarasan. Kabut makam akhirnya surut saat fajar menyingsing.'
      : 'Langit timur mulai membiru di balik pepohonan makam. Gerobak angkringanmu selamat sampai 04:30 WIB, dan para penumpang gelap kembali ke tanah.';

    elWinStats.innerHTML =
      '<div class="stat-box"><span class="stat-k">TOTAL OMZET</span><span class="stat-v">' + formatRp(state.omzet) + '</span></div>' +
      '<div class="stat-box"><span class="stat-k">SISA KEWARASAN</span><span class="stat-v">' + Math.round(state.sanity) + '%</span></div>' +
      '<div class="stat-box"><span class="stat-k">WARGA DILAYANI</span><span class="stat-v">' + state.humansServed + ' Orang</span></div>' +
      '<div class="stat-box"><span class="stat-k">ARWAH DITOLAK</span><span class="stat-v">' + state.ghostsBanished + ' Sosok</span></div>';

    if (window.WarungIndieSDK && window.WarungIndieSDK.trackMedal && state.hardMode) {
      window.WarungIndieSDK.trackMedal('angkringan_kliwon', 'Penjaga Angkringan Jumat Kliwon');
    }

    showScreen(scrWin);
    refreshStartMeta();
  }

  // ==================== MAIN UPDATE LOOP ====================
  function update(dt) {
    if (state.phase !== 'playing') return;
    state.time += dt;

    // Update kettle steam particles
    for (var i = 0; i < state.steam.length; i++) {
      var p = state.steam[i];
      p.y -= p.vy * dt;
      p.x += Math.sin(state.time * 2.2 + i) * 6 * dt;
      if (p.y < 132) {
        p.y = 196;
        p.x = 64 + (Math.random() - 0.5) * 8;
        p.a = 0.25 + Math.random() * 0.25;
      }
    }

    darkAdapt.update(dt);

    // Dynamic tension calculation
    var targetTension = 0.14 + (state.custIndex / state.totalCustomers) * 0.24;
    if (state.current && state.current.isGhost) {
      targetTension += 0.36 + (1 - state.patience) * 0.26;
      if (state.camMode === 'money' || state.camMode === 'feet') targetTension += 0.12;
    }
    if (state.sanity < 45) targetTension += 0.2;
    state.tension += (clamp(targetTension, 0, 1) - state.tension) * Math.min(1, dt * 3);

    if (window.WarungAudio) {
      window.WarungAudio.setTension(state.tension);
      window.WarungAudio.updateHeartbeat(dt, state.tension);
    }

    // Peripheral cemetery peeker updates
    var lookDir = state.camMode === 'normal' ? 0 : (state.camMode === 'feet' ? -1 : 1);
    peripheral.update(dt, state.tension, lookDir);

    // Bulb lighting & ghost flicker
    if (state.bulbDeadTimer > 0) {
      state.bulbDeadTimer = Math.max(0, state.bulbDeadTimer - dt);
      state.bulbIntensity = 0.05;
    } else if (state.current && state.current.isGhost && (state.flow === 'entering' || state.flow === 'waiting')) {
      state.bulbFlickerTimer -= dt;
      if (state.bulbFlickerTimer <= 0) {
        state.bulbFlickerTimer = 0.09 + Math.random() * 0.32;
        state.bulbIntensity = Math.random() < 0.35 ? (0.18 + Math.random() * 0.35) : (0.78 + Math.random() * 0.22);
        if (state.bulbIntensity < 0.35 && Math.random() < 0.35 && window.WarungAudio) {
          window.WarungAudio.playBulbFlicker(false);
        }
      }
    } else {
      state.bulbIntensity += (1 - state.bulbIntensity) * Math.min(1, dt * 6);
    }

    // False paranoia acoustic cues behind the player
    state.falseCueCooldown -= dt;
    if (state.falseCueCooldown <= 0) {
      state.falseCueCooldown = 14 + Math.random() * 14;
      if (state.tension > 0.32 && window.WarungAudio) {
        var kinds = ['step_behind', 'creak', 'handle'];
        window.WarungAudio.playFalseCue(kinds[Math.floor(Math.random() * kinds.length)]);
      }
    }

    // State machine for customer flow
    if (state.flow === 'idle') {
      state.flowTimer -= dt;
      if (state.flowTimer <= 0) {
        spawnNextCustomer();
      }
    } else if (state.flow === 'entering') {
      state.enterProgress = clamp(state.enterProgress + dt * 0.72, 0, 1);
      if (state.enterProgress >= 1) {
        onCustomerSeated();
      }
    } else if (state.flow === 'waiting') {
      state.patience = clamp(state.patience - dt / state.maxPatience, 0, 1);
      elPatienceFill.style.width = (state.patience * 100).toFixed(1) + '%';

      // Show human follow-up flavor chatter midway through wait
      if (!state.followUpShown && state.patience < 0.62 && state.current && !state.current.isGhost && state.current.followUp) {
        state.followUpShown = true;
        elCustDialogue.textContent = '"' + state.current.followUp + '"';
      }

      // Ghost atmospheric whispers & close-up stare drain
      if (state.current && state.current.isGhost) {
        state.whisperCooldown -= dt;
        if (state.whisperCooldown <= 0) {
          state.whisperCooldown = 5.5 + Math.random() * 4.5;
          if (window.WarungAudio) {
            var vKind = state.current.ghostKind === 'kuntilanak'
              ? (Math.random() < 0.45 ? 'kuntilanak_laugh' : 'whisper_close')
              : (Math.random() < 0.5 ? 'whisper_close' : 'guttural_groan');
            window.WarungAudio.playVocal(vKind, (Math.random() * 1.8) - 0.9, 0.1, 0.3, 0.68);
          }
        }
        // Staring at an exposed ghost in close-up slowly drains sanity after 2.5s
        if (state.camMode === 'money') {
          state.moneyStareTime += dt;
          if (state.moneyStareTime > 2.4) {
            state.sanity = clamp(state.sanity - dt * 3.8, 0, 100);
            updateHUD();
            if (state.sanity <= 0) {
              triggerGameOver(
                'TERHIPNOTIS TATAPAN KOSONG',
                'Kamu terlalu lama menatap wajah ' + state.current.name + ' dari dekat sampai lupa berkedip.',
                state.current.ghostKind
              );
              return;
            }
          }
        }
      }

      if (state.patience <= 0) {
        onPatienceExpired();
      }
    } else if (state.flow === 'serving') {
      state.flowTimer -= dt;
      if (state.flowTimer <= 0) {
        finishCurrentCustomer();
      }
    } else if (state.flow === 'banishing') {
      state.flowTimer -= dt;
      var p = 1 - clamp(state.flowTimer / 1.9, 0, 1);
      // Tarp drops smoothly down then lifts back up!
      if (p < 0.35) {
        state.tarpDrop = p / 0.35;
      } else if (p < 0.72) {
        state.tarpDrop = 1;
      } else {
        state.tarpDrop = 1 - ((p - 0.72) / 0.28);
      }
      if (state.flowTimer <= 0) {
        finishCurrentCustomer();
      }
    } else if (state.flow === 'scare') {
      state.flowTimer -= dt;
      state.ghostLunge = clamp(state.ghostLunge + dt * 3.8, 0, 1);
      if (state.flowTimer <= 0 && state.sanity > 0) {
        finishCurrentCustomer();
      }
    } else if (state.flow === 'leaving') {
      state.flowTimer -= dt;
      state.enterProgress = clamp(state.enterProgress - dt * 0.9, 0, 1);
      if (state.flowTimer <= 0) {
        finishCurrentCustomer();
      }
    }
  }

  // ==================== CANVAS RENDERER (360 x 270) ====================
  function render() {
    var W = canvas.width;
    var H = canvas.height;
    var t = state.time;

    ctx.clearRect(0, 0, W, H);

    if (state.camMode === 'feet') {
      drawFeetView(W, H, t);
    } else if (state.camMode === 'money') {
      drawMoneyFaceView(W, H, t);
    } else {
      drawCounterView(W, H, t);
    }

    // Blue tarp drop curtain overlay when banishing
    if (state.tarpDrop > 0.01) {
      drawTarpCurtain(W, H, t, state.tarpDrop);
    }

    // VHS / Chiaroscuro post-pass + Dark Adaptation
    if (window.HorrorFX && window.HorrorFX.drawPostFX) {
      window.HorrorFX.drawPostFX(ctx, W, H, t, state.tension, 'vhs');
    }
    darkAdapt.draw(ctx, W, H);
  }

  // 1. MAIN COUNTER VIEW
  function drawCounterView(W, H, t) {
    var bulbSway = Math.sin(t * 1.45) * 9;
    var bulbX = W * 0.5 + bulbSway;
    var bulbY = 44;
    var light = clamp(state.bulbIntensity, 0.04, 1);

    // Night sky + cemetery mist backdrop
    var sky = ctx.createLinearGradient(0, 0, 0, H);
    sky.addColorStop(0, '#05070b');
    sky.addColorStop(0.52, '#0c1118');
    sky.addColorStop(1, '#090706');
    ctx.fillStyle = sky;
    ctx.fillRect(0, 0, W, H);

    // Subtle moon haze behind cemetery trees
    var moonG = ctx.createRadialGradient(W * 0.82, 48, 4, W * 0.82, 48, 84);
    moonG.addColorStop(0, 'rgba(170, 194, 214, 0.16)');
    moonG.addColorStop(1, 'rgba(10, 14, 20, 0)');
    ctx.fillStyle = moonG;
    ctx.fillRect(0, 0, W, 160);

    // Cemetery trees (beringin & kamboja silhouettes)
    var treeSway = Math.sin(t * 0.8) * 3;
    ctx.fillStyle = '#06090c';
    // Left gnarled kamboja
    ctx.beginPath();
    ctx.moveTo(18, 195);
    ctx.lineTo(28, 115);
    ctx.lineTo(4, 72);
    ctx.lineTo(34, 96);
    ctx.lineTo(54 + treeSway, 56);
    ctx.lineTo(46, 112);
    ctx.lineTo(74 + treeSway, 95);
    ctx.lineTo(44, 130);
    ctx.lineTo(42, 195);
    ctx.closePath();
    ctx.fill();

    // Right massive beringin canopy
    ctx.beginPath();
    ctx.moveTo(W - 44, 195);
    ctx.lineTo(W - 36, 110);
    ctx.quadraticCurveTo(W - 88 + treeSway, 75, W - 78, 38);
    ctx.lineTo(W, 32);
    ctx.lineTo(W, 195);
    ctx.closePath();
    ctx.fill();

    // Old crooked tombstones (nisan) visible in mist behind counter
    ctx.fillStyle = '#151c22';
    var nisanPos = [
      { x: 52, y: 158, w: 12, h: 24, r: -0.09 },
      { x: 96, y: 162, w: 10, h: 19, r: 0.08 },
      { x: 258, y: 160, w: 12, h: 22, r: -0.06 },
      { x: 306, y: 154, w: 13, h: 26, r: 0.11 }
    ];
    for (var n = 0; n < nisanPos.length; n++) {
      var ns = nisanPos[n];
      ctx.save();
      ctx.translate(ns.x, ns.y);
      ctx.rotate(ns.r);
      ctx.beginPath();
      ctx.moveTo(-ns.w * 0.5, ns.h);
      ctx.lineTo(-ns.w * 0.45, 4);
      ctx.quadraticCurveTo(0, -6, ns.w * 0.45, 4);
      ctx.lineTo(ns.w * 0.5, ns.h);
      ctx.closePath();
      ctx.fill();
      ctx.restore();
    }

    // Cemetery low drifting mist
    var mistX = Math.sin(t * 0.35) * 24;
    var mistG = ctx.createLinearGradient(0, 145, 0, 200);
    mistG.addColorStop(0, 'rgba(130, 152, 168, 0)');
    mistG.addColorStop(0.55, 'rgba(130, 152, 168, 0.09)');
    mistG.addColorStop(1, 'rgba(10, 10, 12, 0.25)');
    ctx.fillStyle = mistG;
    ctx.fillRect(-30 + mistX, 145, W + 60, 56);

    // Peripheral "Did I Just See That?!" peeking from behind cemetery trees
    peripheral.draw(ctx, W, H, t);

    // Wooden vertical bamboo/gerobak side posts
    ctx.fillStyle = '#24180f';
    ctx.fillRect(0, 22, 16, H);
    ctx.fillRect(W - 16, 22, 16, H);
    if (window.HorrorFX && window.HorrorFX.applyGrunge) {
      window.HorrorFX.applyGrunge(ctx, 0, 22, 16, H, 'wood', 0.45, 11);
      window.HorrorFX.applyGrunge(ctx, W - 16, 22, 16, H, 'wood', 0.45, 19);
    }

    // Warm Tungsten Cone Light illuminating counter & customer
    var cone = ctx.createRadialGradient(bulbX, bulbY + 8, 6, bulbX, bulbY + 88, 198);
    cone.addColorStop(0, 'rgba(255, 212, 126, ' + (0.48 * light).toFixed(3) + ')');
    cone.addColorStop(0.45, 'rgba(222, 144, 54, ' + (0.2 * light).toFixed(3) + ')');
    cone.addColorStop(1, 'rgba(0, 0, 0, 0)');
    ctx.fillStyle = cone;
    ctx.fillRect(0, 18, W, H - 18);

    // Draw Customer across the wooden counter!
    if (state.current && state.enterProgress > 0.02) {
      drawCustomerAtCounter(W, H, t, state.current, light);
    }

    // Blue plastic tarp awning (Terpal Biru) across top
    drawTopTarpAwning(W, t, light);

    // Hanging tungsten bulb cord + glowing filament
    ctx.strokeStyle = '#141210';
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.moveTo(W * 0.5, 0);
    ctx.quadraticCurveTo(W * 0.5 + bulbSway * 0.4, 22, bulbX, bulbY - 6);
    ctx.stroke();

    // Bulb socket & glass
    ctx.fillStyle = '#2d2620';
    ctx.fillRect(bulbX - 4, bulbY - 9, 8, 6);
    ctx.fillStyle = light > 0.2 ? ('rgba(255, 228, 152, ' + (0.45 + 0.55 * light).toFixed(2) + ')') : '#29221b';
    ctx.beginPath();
    ctx.arc(bulbX, bulbY + 1, 6.5, 0, Math.PI * 2);
    ctx.fill();
    if (light > 0.35) {
      ctx.fillStyle = '#fff9e6';
      ctx.beginPath();
      ctx.arc(bulbX, bulbY + 1, 2.8, 0, Math.PI * 2);
      ctx.fill();
    }

    // Foreground Wooden Gerobak Counter + Kettle + Kerupuk Jars + Payment Plate
    drawGerobakForeground(W, H, t, light);
  }

  function drawTopTarpAwning(W, t, light) {
    var ripple = Math.sin(t * 2.1) * 2.2;
    var grad = ctx.createLinearGradient(0, 0, 0, 34);
    grad.addColorStop(0, '#122c4a');
    grad.addColorStop(0.65, '#1d4a7a');
    grad.addColorStop(1, '#0f233b');
    ctx.fillStyle = grad;
    ctx.beginPath();
    ctx.moveTo(0, 0);
    ctx.lineTo(W, 0);
    ctx.lineTo(W, 25 + ripple);
    ctx.quadraticCurveTo(W * 0.75, 34 - ripple, W * 0.5, 27 + ripple * 0.6);
    ctx.quadraticCurveTo(W * 0.25, 21 + ripple, 0, 29 - ripple * 0.5);
    ctx.closePath();
    ctx.fill();

    if (window.HorrorFX && window.HorrorFX.applyGrunge) {
      window.HorrorFX.applyGrunge(ctx, 0, 0, W, 34, 'fabric', 0.36, 42);
    }

    // Subtle tungsten edge highlight under tarp lip
    ctx.strokeStyle = 'rgba(240, 179, 84, ' + (0.28 * light).toFixed(2) + ')';
    ctx.lineWidth = 1.4;
    ctx.beginPath();
    ctx.moveTo(0, 28 - ripple * 0.5);
    ctx.quadraticCurveTo(W * 0.25, 21 + ripple, W * 0.5, 27 + ripple * 0.6);
    ctx.quadraticCurveTo(W * 0.75, 34 - ripple, W, 25 + ripple);
    ctx.stroke();
  }

  function drawCustomerAtCounter(W, H, t, cust, light) {
    var cx = W * 0.52;
    var slideX = (1 - state.enterProgress) * -95;
    var baseY = 192;
    var breath = Math.sin(t * (cust.isGhost ? 1.1 : 2.3)) * 1.6;
    var lungeScale = 1 + state.ghostLunge * 0.85;
    var lungeY = state.ghostLunge * 26;

    // If ghost is lunging OR momentarily flickering in chiaroscuro form!
    var ghostGlitch = cust.isGhost && (
      state.flow === 'scare' ||
      (state.inspectedMoney && Math.sin(t * 7.5) > 0.74) ||
      (light < 0.32 && Math.sin(t * 13) > 0.4)
    );

    if (ghostGlitch && window.HorrorFX && window.HorrorFX.drawChiaroscuroGhost) {
      window.HorrorFX.drawChiaroscuroGhost(
        ctx,
        cx + slideX,
        baseY - 46 + lungeY,
        1.25 * lungeScale,
        cust.ghostKind,
        t,
        0.95,
        { scream: state.flow === 'scare', hands: true, fps: 6, eyeColor: '#ff3848' }
      );
      return;
    }

    ctx.save();
    ctx.translate(cx + slideX, baseY + breath);
    ctx.scale(lungeScale, lungeScale);
    if (cust.isGhost) {
      // Uncanny subtle neck/body tilt on ghosts
      var ut = window.HorrorFX ? window.HorrorFX.uncannyTime(t, 6) : t;
      ctx.rotate(0.055 + Math.sin(ut * 3.1) * 0.025);
    }

    // Shoulders / torso
    ctx.fillStyle = cust.coat;
    ctx.beginPath();
    ctx.moveTo(-42, 16);
    ctx.quadraticCurveTo(-40, -34, -18, -44);
    ctx.lineTo(18, -44);
    ctx.quadraticCurveTo(40, -34, 42, 16);
    ctx.closePath();
    ctx.fill();

    // Coat collar / accent detail
    ctx.fillStyle = cust.accent;
    ctx.fillRect(-14, -44, 28, 12);

    // Apply subtle fabric texture on coat
    if (window.HorrorFX && window.HorrorFX.applyGrunge) {
      window.HorrorFX.applyGrunge(ctx, -40, -44, 80, 60, 'fabric', 0.3, 88);
    }

    // Head
    var headY = -68;
    ctx.fillStyle = cust.skin;
    ctx.beginPath();
    ctx.ellipse(0, headY, 17, 21, 0, 0, Math.PI * 2);
    ctx.fill();

    // Deep chiaroscuro face shadow (top-lit by tungsten bulb!)
    var fSh = ctx.createLinearGradient(0, headY - 22, 0, headY + 22);
    fSh.addColorStop(0, 'rgba(255, 204, 120, ' + (0.18 * light).toFixed(2) + ')');
    fSh.addColorStop(0.42, 'rgba(10, 8, 8, 0.36)');
    fSh.addColorStop(1, 'rgba(4, 3, 4, 0.78)');
    ctx.fillStyle = fSh;
    ctx.beginPath();
    ctx.ellipse(0, headY, 17, 21, 0, 0, Math.PI * 2);
    ctx.fill();

    // Eyes (subtle shadowed eyes — ghosts have deeper sunken dark hollows!)
    ctx.fillStyle = cust.isGhost ? '#050406' : '#1b1410';
    if (cust.isGhost) {
      ctx.beginPath();
      ctx.ellipse(-6, headY - 2, 4.2, 3.2, -0.1, 0, Math.PI * 2);
      ctx.ellipse(6, headY - 1, 4.2, 3.4, 0.1, 0, Math.PI * 2);
      ctx.fill();
      // Faint unnatural cold pinpoint glint
      ctx.fillStyle = 'rgba(215, 232, 228, 0.55)';
      ctx.fillRect(-6.5, headY - 2.5, 1.4, 1.4);
      ctx.fillRect(5.5, headY - 1.5, 1.4, 1.4);
    } else {
      ctx.fillRect(-8, headY - 2, 4, 2);
      ctx.fillRect(4, headY - 2, 4, 2);
    }

    // Headgear / hair
    ctx.fillStyle = '#121010';
    if (cust.headgear === 'helmet' || cust.headgear === 'broken_helmet') {
      ctx.fillStyle = '#173822';
      ctx.beginPath();
      ctx.arc(0, headY - 5, 20, Math.PI, Math.PI * 2);
      ctx.lineTo(20, headY + 3);
      ctx.lineTo(-20, headY + 3);
      ctx.closePath();
      ctx.fill();
      // Visor
      ctx.fillStyle = 'rgba(18, 22, 26, 0.75)';
      ctx.fillRect(-17, headY - 9, 34, 8);
    } else if (cust.headgear === 'cap') {
      ctx.fillStyle = '#142036';
      ctx.beginPath();
      ctx.arc(0, headY - 7, 18, Math.PI, Math.PI * 2);
      ctx.fill();
      ctx.fillRect(-19, headY - 9, 38, 4);
    } else if (cust.headgear === 'peci') {
      ctx.fillStyle = '#111014';
      ctx.fillRect(-16, headY - 25, 32, 13);
    } else if (cust.headgear === 'hoodie' || cust.headgear === 'shroud_hood') {
      ctx.fillStyle = cust.headgear === 'shroud_hood' ? '#9e9b8f' : '#2c2e36';
      ctx.beginPath();
      ctx.arc(0, headY - 2, 22, Math.PI * 0.85, Math.PI * 2.15);
      ctx.lineTo(20, headY + 24);
      ctx.lineTo(13, headY + 14);
      ctx.lineTo(13, headY - 14);
      ctx.lineTo(-13, headY - 14);
      ctx.lineTo(-13, headY + 14);
      ctx.lineTo(-20, headY + 24);
      ctx.closePath();
      ctx.fill();
    } else if (cust.headgear === 'long_hair') {
      ctx.fillStyle = '#09090d';
      ctx.beginPath();
      ctx.arc(0, headY - 4, 21, Math.PI * 0.9, Math.PI * 2.1);
      ctx.lineTo(23, headY + 42);
      ctx.lineTo(13, headY + 36);
      ctx.lineTo(12, headY - 10);
      ctx.lineTo(-12, headY - 10);
      ctx.lineTo(-13, headY + 36);
      ctx.lineTo(-23, headY + 42);
      ctx.closePath();
      ctx.fill();
    } else if (cust.headgear === 'hijab_neat' || cust.headgear === 'kerudung') {
      ctx.fillStyle = cust.headgear === 'kerudung' ? '#2c1e22' : '#232e36';
      ctx.beginPath();
      ctx.arc(0, headY - 3, 21, Math.PI * 0.85, Math.PI * 2.15);
      ctx.lineTo(22, headY + 26);
      ctx.lineTo(-22, headY + 26);
      ctx.closePath();
      ctx.fill();
      // Re-draw face oval inside hijab opening
      ctx.fillStyle = cust.skin;
      ctx.beginPath();
      ctx.ellipse(0, headY, 13, 16, 0, 0, Math.PI * 2);
      ctx.fill();
      ctx.fillStyle = fSh;
      ctx.fill();
    } else {
      // Short hair / bun
      ctx.beginPath();
      ctx.arc(0, headY - 7, 17, Math.PI, Math.PI * 2);
      ctx.fill();
    }

    // Warm rim light on shoulders
    ctx.strokeStyle = 'rgba(245, 190, 96, ' + (0.26 * light).toFixed(2) + ')';
    ctx.lineWidth = 1.5;
    ctx.beginPath();
    ctx.arc(0, headY, 18, Math.PI * 1.15, Math.PI * 1.85);
    ctx.stroke();

    ctx.restore();
  }

  function drawGerobakForeground(W, H, t, light) {
    var topY = 196;

    // Wooden counter top surface
    var woodG = ctx.createLinearGradient(0, topY, 0, H);
    woodG.addColorStop(0, '#4f351f');
    woodG.addColorStop(0.18, '#362314');
    woodG.addColorStop(1, '#180f08');
    ctx.fillStyle = woodG;
    ctx.fillRect(0, topY, W, H - topY);

    // Counter edge bevel
    ctx.fillStyle = 'rgba(245, 192, 102, ' + (0.22 * light).toFixed(2) + ')';
    ctx.fillRect(0, topY, W, 2);
    ctx.fillStyle = '#140c06';
    ctx.fillRect(0, topY + 24, W, 3);

    if (window.HorrorFX && window.HorrorFX.applyGrunge) {
      window.HorrorFX.applyGrunge(ctx, 0, topY, W, H - topY, 'wood', 0.48, 77);
    }

    // LEFT: Glowing charcoal anglo + Steaming aluminum Kettle (Ceret)
    // Charcoal ember glow
    var emberPulse = 0.72 + 0.28 * Math.sin(t * 5.2);
    var emberG = ctx.createRadialGradient(64, topY + 22, 2, 64, topY + 22, 28);
    emberG.addColorStop(0, 'rgba(255, 108, 34, ' + (0.75 * emberPulse).toFixed(2) + ')');
    emberG.addColorStop(1, 'rgba(255, 60, 10, 0)');
    ctx.fillStyle = emberG;
    ctx.fillRect(34, topY - 4, 62, 54);

    // Anglo clay stove base
    ctx.fillStyle = '#38251d';
    ctx.fillRect(46, topY + 12, 36, 22);
    ctx.fillStyle = 'rgba(255, 126, 42, ' + (0.85 * emberPulse).toFixed(2) + ')';
    ctx.fillRect(54, topY + 22, 20, 7);

    // Steaming Aluminum Ceret (Kettle)
    ctx.fillStyle = '#7c8187';
    ctx.beginPath();
    ctx.ellipse(64, topY + 4, 18, 12, 0, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = '#a4abb3';
    ctx.fillRect(54, topY - 8, 20, 6);
    // Spout
    ctx.strokeStyle = '#92989e';
    ctx.lineWidth = 4;
    ctx.beginPath();
    ctx.moveTo(79, topY + 4);
    ctx.lineTo(90, topY - 6);
    ctx.stroke();

    // Rising wispy steam particles
    for (var i = 0; i < state.steam.length; i++) {
      var p = state.steam[i];
      var alpha = clamp((p.y - 132) / 64, 0, 1) * p.a;
      ctx.fillStyle = 'rgba(225, 222, 215, ' + alpha.toFixed(3) + ')';
      ctx.beginPath();
      ctx.arc(p.x, p.y, p.r, 0, Math.PI * 2);
      ctx.fill();
    }

    // RIGHT: Two glass jars of kerupuk (Toples Kerupuk)
    drawKerupukJar(W - 78, topY - 26, 26, 36, '#d9534f');
    drawKerupukJar(W - 44, topY - 22, 24, 32, '#2c6fb8');

    // CENTER-RIGHT: Customer payment resting on saucer if seated
    if (state.current && (state.flow === 'waiting' || state.flow === 'serving')) {
      ctx.fillStyle = '#291c12';
      ctx.beginPath();
      ctx.ellipse(W * 0.56, topY + 12, 22, 7, 0, 0, Math.PI * 2);
      ctx.fill();

      // Tiny preview of payment on counter (must inspect closely to be sure!)
      ctx.fillStyle = state.current.moneyType === 'leaf'
        ? '#5b4b28'
        : (state.current.moneyType === 'newspaper' ? '#8c8369' : '#6f7c6c');
      ctx.fillRect(W * 0.56 - 12, topY + 8, 24, 7);
    }

    // CENTER: Served drink / mie bowl animation
    if (state.flow === 'serving' && state.servedMenuId) {
      var m = MENU_INFO[state.servedMenuId];
      var prog = clamp(1 - (state.flowTimer / 1.65), 0, 1);
      var cupY = topY + 26 - prog * 18;
      ctx.fillStyle = m.cup;
      ctx.fillRect(W * 0.42 - 11, cupY - 12, 22, 18);
      ctx.fillStyle = m.liquid;
      ctx.fillRect(W * 0.42 - 9, cupY - 10, 18, 5);
    }
  }

  function drawKerupukJar(x, y, w, h, lidColor) {
    // Glass jar body
    ctx.fillStyle = 'rgba(205, 220, 228, 0.14)';
    ctx.fillRect(x, y + 6, w, h - 6);
    // Kerupuk shapes inside
    ctx.fillStyle = 'rgba(224, 206, 172, 0.48)';
    ctx.beginPath();
    ctx.arc(x + w * 0.35, y + h - 10, 5.5, 0, Math.PI * 2);
    ctx.arc(x + w * 0.65, y + h - 14, 5, 0, Math.PI * 2);
    ctx.arc(x + w * 0.48, y + h - 20, 4.8, 0, Math.PI * 2);
    ctx.fill();
    // Plastic screw lid
    ctx.fillStyle = lidColor;
    ctx.fillRect(x + 2, y, w - 4, 7);
    ctx.strokeStyle = 'rgba(255, 255, 255, 0.2)';
    ctx.lineWidth = 1;
    ctx.strokeRect(x, y + 6, w, h - 6);
  }

  // 2. INTIP KOLONG MEJA VIEW (Under wooden bench feet inspection!)
  function drawFeetView(W, H, t) {
    // Dark cramped underside of gerobak & bench
    ctx.fillStyle = '#070606';
    ctx.fillRect(0, 0, W, H);

    // Top underside wooden planks of counter
    ctx.fillStyle = '#24170e';
    ctx.fillRect(0, 0, W, 56);
    if (window.HorrorFX && window.HorrorFX.applyGrunge) {
      window.HorrorFX.applyGrunge(ctx, 0, 0, W, 56, 'wood', 0.55, 21);
    }

    // Wet roadside earth / gravel ground
    var groundY = 196;
    var gGrad = ctx.createLinearGradient(0, groundY - 24, 0, H);
    gGrad.addColorStop(0, '#0d0c0b');
    gGrad.addColorStop(0.35, '#191613');
    gGrad.addColorStop(1, '#090807');
    ctx.fillStyle = gGrad;
    ctx.fillRect(0, groundY - 24, W, H - groundY + 24);
    if (window.HorrorFX && window.HorrorFX.applyGrunge) {
      window.HorrorFX.applyGrunge(ctx, 0, groundY - 24, W, H - groundY + 24, 'plaster', 0.52, 91);
    }

    // Wooden bench legs framing left and right
    ctx.fillStyle = '#2d1d11';
    ctx.fillRect(36, 48, 20, 166);
    ctx.fillRect(W - 56, 48, 20, 166);
    ctx.fillRect(32, 74, W - 64, 14); // horizontal bench crossbar

    // Warm torch spill cone centered under bench
    var sway = Math.sin(t * 2.1) * 4;
    var beam = ctx.createRadialGradient(W * 0.5 + sway, 175, 14, W * 0.5 + sway, 175, 145);
    beam.addColorStop(0, 'rgba(240, 188, 102, 0.34)');
    beam.addColorStop(0.6, 'rgba(140, 96, 44, 0.14)');
    beam.addColorStop(1, 'rgba(0, 0, 0, 0)');
    ctx.fillStyle = beam;
    ctx.fillRect(0, 48, W, H - 48);

    // Ground horizon line indicator
    ctx.strokeStyle = 'rgba(180, 152, 118, 0.18)';
    ctx.lineWidth = 1;
    ctx.beginPath();
    ctx.moveTo(40, groundY + 12);
    ctx.lineTo(W - 40, groundY + 12);
    ctx.stroke();

    if (!state.current) return;
    var cust = state.current;
    var fType = cust.feetType;
    var cx = W * 0.5;

    // Draw legs & feet based on customer type!
    if (fType === 'floating') {
      var ut = window.HorrorFX ? window.HorrorFX.uncannyTime(t, 6) : t;
      var hoverY = Math.sin(ut * 3.6) * 4;
      var footBottomY = groundY - 34 + hoverY; // CLEAR 15cm GAP ABOVE GROUND!

      // Eerie faint empty shadow far below floating feet
      ctx.fillStyle = 'rgba(0, 0, 0, 0.42)';
      ctx.beginPath();
      ctx.ellipse(cx, groundY + 14, 34, 6, 0, 0, Math.PI * 2);
      ctx.fill();

      // Highlight gap ruler subtly with dashed eerie glow
      ctx.strokeStyle = 'rgba(235, 68, 76, 0.45)';
      ctx.setLineDash([4, 4]);
      ctx.beginPath();
      ctx.moveTo(cx - 56, footBottomY + 6);
      ctx.lineTo(cx - 56, groundY + 12);
      ctx.stroke();
      ctx.setLineDash([]);

      // Ragged gown hem
      ctx.fillStyle = '#8b9094';
      ctx.fillRect(cx - 42, 56, 84, 52);

      // Pale bare dangling legs & toes pointing downward
      ctx.fillStyle = '#aeb5b0';
      ctx.fillRect(cx - 24, 104, 14, footBottomY - 104);
      ctx.fillRect(cx + 10, 104, 14, footBottomY - 104);
      // Dangling pale feet
      ctx.beginPath();
      ctx.ellipse(cx - 17, footBottomY + 2, 10, 13, 0.18, 0, Math.PI * 2);
      ctx.ellipse(cx + 17, footBottomY + 2, 10, 13, -0.18, 0, Math.PI * 2);
      ctx.fill();

    } else if (fType === 'shroud') {
      var utS = window.HorrorFX ? window.HorrorFX.uncannyTime(t, 6) : t;
      var swayS = Math.sin(utS * 2.8) * 3;
      // Grave-stained knotted kain kafan bundle hovering slightly above wet soil
      ctx.save();
      ctx.translate(cx + swayS, 0);
      var shG = ctx.createLinearGradient(-28, 60, 28, 178);
      shG.addColorStop(0, '#a6a496');
      shG.addColorStop(0.65, '#6e6858');
      shG.addColorStop(1, '#3b3326');
      ctx.fillStyle = shG;
      ctx.beginPath();
      ctx.moveTo(-30, 56);
      ctx.quadraticCurveTo(-34, 120, -14, 162);
      ctx.lineTo(-22, 182);
      ctx.lineTo(0, 174);
      ctx.lineTo(22, 182);
      ctx.lineTo(14, 162);
      ctx.quadraticCurveTo(34, 120, 30, 56);
      ctx.closePath();
      ctx.fill();

      // Tali pocong tight knot around bottom
      ctx.strokeStyle = '#1f1912';
      ctx.lineWidth = 4;
      ctx.beginPath();
      ctx.moveTo(-18, 160);
      ctx.lineTo(18, 160);
      ctx.stroke();

      // Mud blotches
      ctx.fillStyle = 'rgba(42, 26, 14, 0.55)';
      ctx.fillRect(-16, 122, 32, 34);
      ctx.restore();

    } else if (fType === 'reversed') {
      // Legs in dark trousers
      ctx.fillStyle = '#202229';
      ctx.fillRect(cx - 32, 56, 22, 132);
      ctx.fillRect(cx + 10, 56, 22, 132);

      // Ground shadow
      ctx.fillStyle = 'rgba(0, 0, 0, 0.6)';
      ctx.beginPath();
      ctx.ellipse(cx - 22, groundY + 12, 22, 6, 0, 0, Math.PI * 2);
      ctx.ellipse(cx + 22, groundY + 12, 22, 6, 0, 0, Math.PI * 2);
      ctx.fill();

      // REVERSED FEET — heels facing camera, toes pointing BACKWARD into the dark!
      ctx.fillStyle = '#8b928c';
      // Back-facing toes receding behind ankle
      ctx.beginPath();
      ctx.ellipse(cx - 21, groundY - 4, 14, 7, 0, 0, Math.PI * 2);
      ctx.ellipse(cx + 21, groundY - 4, 14, 7, 0, 0, Math.PI * 2);
      ctx.fill();
      // Prominent round heels facing straight forward toward player!
      ctx.fillStyle = '#382a24';
      ctx.beginPath();
      ctx.roundRect ? ctx.roundRect(cx - 32, groundY - 2, 22, 16, 6) : ctx.fillRect(cx - 32, groundY - 2, 22, 16);
      ctx.fill();
      ctx.beginPath();
      ctx.roundRect ? ctx.roundRect(cx + 10, groundY - 2, 22, 16, 6) : ctx.fillRect(cx + 10, groundY - 2, 22, 16);
      ctx.fill();
      // Shoe heel seam facing front (unmistakable backward shoe!)
      ctx.strokeStyle = '#d44850';
      ctx.lineWidth = 1.5;
      ctx.beginPath();
      ctx.moveTo(cx - 21, groundY); ctx.lineTo(cx - 21, groundY + 13);
      ctx.moveTo(cx + 21, groundY); ctx.lineTo(cx + 21, groundY + 13);
      ctx.stroke();

    } else {
      // NORMAL HUMAN FEET FIRMLY ON WET GROUND!
      ctx.fillStyle = '#25211e';
      ctx.fillRect(cx - 34, 56, 22, 134);
      ctx.fillRect(cx + 12, 56, 22, 134);

      // Solid contact shadows right under shoes
      ctx.fillStyle = 'rgba(0, 0, 0, 0.72)';
      ctx.beginPath();
      ctx.ellipse(cx - 23, groundY + 14, 24, 6, 0, 0, Math.PI * 2);
      ctx.ellipse(cx + 23, groundY + 14, 24, 6, 0, 0, Math.PI * 2);
      ctx.fill();

      var shoeColor = '#2b2826';
      var soleColor = '#9b968c';
      if (fType === 'sandals_blue') { shoeColor = '#2864a8'; soleColor = '#d8dce0'; }
      else if (fType === 'sandals_red') { shoeColor = '#8a2b2b'; soleColor = '#401818'; }
      else if (fType === 'flats') { shoeColor = '#c2bcb2'; soleColor = '#4a4642'; }
      else if (fType === 'boots') { shoeColor = '#161618'; soleColor = '#2f2e32'; }
      else if (fType === 'sandals_brown') { shoeColor = '#4a321e'; soleColor = '#24180e'; }

      // Left & Right shoes facing forward naturally
      drawNormalShoe(cx - 23, groundY + 2, shoeColor, soleColor, fType.indexOf('sandals') === 0);
      drawNormalShoe(cx + 23, groundY + 2, shoeColor, soleColor, fType.indexOf('sandals') === 0);
    }
  }

  function drawNormalShoe(x, y, col, sole, isSandal) {
    if (isSandal) {
      // Foot skin inside sandal
      ctx.fillStyle = '#a88162';
      ctx.beginPath();
      ctx.ellipse(x, y + 4, 13, 9, 0, 0, Math.PI * 2);
      ctx.fill();
      // Sandal strap
      ctx.strokeStyle = col;
      ctx.lineWidth = 4;
      ctx.beginPath();
      ctx.moveTo(x - 11, y + 3);
      ctx.quadraticCurveTo(x, y - 5, x + 11, y + 3);
      ctx.stroke();
      // Sole touching ground
      ctx.fillStyle = sole;
      ctx.fillRect(x - 15, y + 9, 30, 4);
    } else {
      ctx.fillStyle = col;
      ctx.beginPath();
      ctx.ellipse(x, y + 4, 16, 9, 0, 0, Math.PI * 2);
      ctx.fill();
      ctx.fillStyle = sole;
      ctx.fillRect(x - 16, y + 9, 32, 4);
    }
  }

  // 3. CEK UANG & WAJAH VIEW (Close-up Payment + Uncanny Face Inspection!)
  function drawMoneyFaceView(W, H, t) {
    var light = clamp(state.bulbIntensity, 0.1, 1);

    // Dark moody backdrop behind close-up face
    ctx.fillStyle = '#060506';
    ctx.fillRect(0, 0, W, H);

    // Warm tungsten highlight from above
    var topG = ctx.createRadialGradient(W * 0.5, 24, 12, W * 0.5, 110, 210);
    topG.addColorStop(0, 'rgba(240, 186, 96, ' + (0.3 * light).toFixed(2) + ')');
    topG.addColorStop(1, 'rgba(0, 0, 0, 0)');
    ctx.fillStyle = topG;
    ctx.fillRect(0, 0, W, H);

    var cust = state.current;
    if (cust) {
      if (cust.isGhost && window.HorrorFX && window.HorrorFX.drawChiaroscuroGhost) {
        // Close-up 6 FPS chiaroscuro ghost face peering right across counter!
        window.HorrorFX.drawChiaroscuroGhost(
          ctx,
          W * 0.5,
          92,
          1.75,
          cust.ghostKind,
          t,
          0.92,
          { scream: state.moneyStareTime > 2.2, hands: false, fps: 6, eyeColor: '#e2ece8' }
        );
      } else {
        // Tired human face close-up in warm amber light
        ctx.save();
        ctx.translate(W * 0.5, 86);
        ctx.fillStyle = cust.coat;
        ctx.fillRect(-70, 26, 140, 56);
        ctx.fillStyle = cust.skin;
        ctx.beginPath();
        ctx.ellipse(0, 0, 32, 40, 0, 0, Math.PI * 2);
        ctx.fill();
        var sh = ctx.createLinearGradient(0, -40, 0, 40);
        sh.addColorStop(0, 'rgba(255, 210, 130, 0.16)');
        sh.addColorStop(1, 'rgba(8, 5, 4, 0.65)');
        ctx.fillStyle = sh;
        ctx.fill();
        // Tired human eyes + subtle under-eye bags
        ctx.fillStyle = '#1f1611';
        ctx.fillRect(-15, -4, 9, 3);
        ctx.fillRect(6, -4, 9, 3);
        ctx.fillStyle = 'rgba(40, 22, 16, 0.35)';
        ctx.fillRect(-16, 1, 10, 3);
        ctx.fillRect(6, 1, 10, 3);
        // Relaxed slight mouth
        ctx.strokeStyle = '#332018';
        ctx.lineWidth = 2;
        ctx.beginPath();
        ctx.moveTo(-8, 17);
        ctx.quadraticCurveTo(0, 20, 8, 17);
        ctx.stroke();
        ctx.restore();
      }
    }

    // Close-up Wooden Counter Slab in lower half
    var slabY = 148;
    ctx.fillStyle = '#3a2515';
    ctx.fillRect(0, slabY, W, H - slabY);
    if (window.HorrorFX && window.HorrorFX.applyGrunge) {
      window.HorrorFX.applyGrunge(ctx, 0, slabY, W, H - slabY, 'wood', 0.55, 33);
    }
    ctx.fillStyle = 'rgba(240, 185, 92, 0.25)';
    ctx.fillRect(0, slabY, W, 2);

    // Draw zoomed payment object on counter
    if (cust) {
      drawZoomedPayment(W * 0.5, slabY + 56, cust.moneyType, t);
    }
  }

  function drawZoomedPayment(cx, cy, mType, t) {
    ctx.save();
    ctx.translate(cx, cy);

    // Drop shadow under object
    ctx.fillStyle = 'rgba(0, 0, 0, 0.52)';
    ctx.fillRect(-68, -26, 140, 60);

    if (mType === 'leaf') {
      // Dry veined DAUN NANGKA KERING
      ctx.rotate(-0.08);
      var lg = ctx.createLinearGradient(-64, -22, 64, 24);
      lg.addColorStop(0, '#6e5628');
      lg.addColorStop(0.55, '#4a3818');
      lg.addColorStop(1, '#2b200d');
      ctx.fillStyle = lg;
      ctx.beginPath();
      ctx.moveTo(-72, 2);
      ctx.quadraticCurveTo(-24, -38, 42, -22);
      ctx.quadraticCurveTo(72, -8, 68, 8);
      ctx.quadraticCurveTo(36, 36, -24, 30);
      ctx.quadraticCurveTo(-58, 22, -72, 2);
      ctx.closePath();
      ctx.fill();
      // Leaf stem & dry veins
      ctx.strokeStyle = '#241a0a';
      ctx.lineWidth = 2.2;
      ctx.beginPath();
      ctx.moveTo(-82, 4);
      ctx.lineTo(64, 4);
      ctx.stroke();
      ctx.lineWidth = 1.2;
      for (var v = -40; v <= 40; v += 20) {
        ctx.beginPath();
        ctx.moveTo(v, 4); ctx.lineTo(v + 12, -16);
        ctx.moveTo(v, 4); ctx.lineTo(v + 10, 20);
        ctx.stroke();
      }
      // Grave dirt specks
      ctx.fillStyle = 'rgba(28, 18, 12, 0.65)';
      ctx.fillRect(-14, -8, 18, 11);
      ctx.fillRect(16, 4, 14, 9);

    } else if (mType === 'newspaper') {
      // Yellowed torn KORAN 1984 obituary clipping
      ctx.rotate(0.05);
      ctx.fillStyle = '#aba082';
      ctx.beginPath();
      ctx.moveTo(-68, -30);
      ctx.lineTo(64, -28);
      ctx.lineTo(70, 24);
      ctx.lineTo(42, 30);
      ctx.lineTo(12, 25);
      ctx.lineTo(-28, 32);
      ctx.lineTo(-66, 26);
      ctx.closePath();
      ctx.fill();

      ctx.fillStyle = '#241f18';
      ctx.font = 'bold 11px "Courier New", monospace';
      ctx.fillText('BERITA DUKA • 1984', -58, -11);
      ctx.fillRect(-58, -4, 112, 2);
      ctx.font = '9px "Courier New", monospace';
      ctx.fillText('TELAH DIMAKAMKAN DI', -58, 9);
      ctx.fillText('TPU BELAKANG WARUNG', -58, 20);

    } else if (mType === 'grave_money') {
      // Torn pale bill smeared with wet red-brown grave mud
      ctx.rotate(-0.04);
      ctx.fillStyle = '#7b7c74';
      ctx.fillRect(-68, -28, 136, 56);
      ctx.strokeStyle = '#383834';
      ctx.lineWidth = 2;
      ctx.strokeRect(-62, -22, 124, 44);
      ctx.fillStyle = '#3d3e3a';
      ctx.font = 'bold 14px "Courier New", monospace';
      ctx.fillText('Rp ???', -50, 4);

      // Wet dark grave soil & red clay smears
      ctx.fillStyle = 'rgba(72, 28, 16, 0.82)';
      ctx.beginPath();
      ctx.ellipse(16, 4, 34, 18, 0.2, 0, Math.PI * 2);
      ctx.ellipse(-28, -12, 18, 10, -0.3, 0, Math.PI * 2);
      ctx.fill();
      // Tiny wriggling smudge
      ctx.strokeStyle = '#a86b58';
      ctx.lineWidth = 1.6;
      ctx.beginPath();
      ctx.moveTo(8, 2);
      ctx.quadraticCurveTo(18, 2 + Math.sin(t * 9) * 4, 28, 6);
      ctx.stroke();

    } else {
      // Genuine Rupiah banknote (Rp5.000 / Rp10.000 / Rp20.000)
      var bg = '#7d6b4e';
      var label = 'Rp5.000';
      if (mType === 'rp10k') { bg = '#6b5575'; label = 'Rp10.000'; }
      else if (mType === 'rp20k') { bg = '#486e56'; label = 'Rp20.000'; }

      ctx.fillStyle = bg;
      ctx.fillRect(-68, -28, 136, 56);
      ctx.strokeStyle = 'rgba(245, 236, 215, 0.45)';
      ctx.lineWidth = 1.8;
      ctx.strokeRect(-62, -22, 124, 44);
      // Fold crease line
      ctx.strokeStyle = 'rgba(0, 0, 0, 0.25)';
      ctx.beginPath();
      ctx.moveTo(0, -28); ctx.lineTo(0, 28);
      ctx.stroke();

      ctx.fillStyle = '#efe5d2';
      ctx.font = 'bold 15px "Courier New", monospace';
      ctx.fillText(label, -52, 4);
      ctx.font = '9px "Courier New", monospace';
      ctx.fillStyle = 'rgba(240, 232, 216, 0.78)';
      ctx.fillText('BANK INDONESIA', -52, 17);
    }

    ctx.restore();
  }

  function drawTarpCurtain(W, H, t, drop01) {
    var h = H * clamp(drop01, 0, 1);
    var g = ctx.createLinearGradient(0, 0, 0, h);
    g.addColorStop(0, '#102945');
    g.addColorStop(0.55, '#1c4775');
    g.addColorStop(1, '#0e223a');
    ctx.fillStyle = g;
    ctx.fillRect(0, 0, W, h);
    if (window.HorrorFX && window.HorrorFX.applyGrunge) {
      window.HorrorFX.applyGrunge(ctx, 0, 0, W, h, 'fabric', 0.42, 55);
    }
    // Bottom weighted wooden rod
    ctx.fillStyle = '#3a2514';
    ctx.fillRect(0, h - 6, W, 6);
  }

  // ==================== ANIMATION LOOP ====================
  function loop(now) {
    if (!lastFrame) lastFrame = now;
    var dt = Math.min((now - lastFrame) * 0.001, 0.05);
    lastFrame = now;

    if (state.phase === 'playing') {
      update(dt);
      render();
    }
    requestAnimationFrame(loop);
  }

  // ==================== HYBRID HOLD / TAP-TOGGLE BINDING ====================
  function bindInspectButton(btn, mode) {
    var downAt = 0;
    var wasActive = false;

    btn.addEventListener('pointerdown', function (e) {
      if (btn.disabled) return;
      e.preventDefault();
      downAt = performance.now();
      wasActive = (state.camMode === mode);
      if (!wasActive) {
        setCamMode(mode, false);
      }
    });

    function handleRelease() {
      if (!downAt) return;
      var heldMs = performance.now() - downAt;
      downAt = 0;
      if (wasActive) {
        setCamMode('normal', true);
      } else if (heldMs > 360) {
        // Player held the button down to peek -> snap back smoothly on release!
        setCamMode('normal', true);
      }
      // If quick tap (<= 360ms), stays toggled ON until tapped again or action taken!
    }

    btn.addEventListener('pointerup', handleRelease);
    btn.addEventListener('pointercancel', handleRelease);
  }

  // ==================== PAUSE / HELP / MUTE / META EVENTS ====================
  function setPaused(paused) {
    if (paused && state.phase === 'playing') {
      state.phase = 'paused';
      modalHelp.classList.remove('hidden');
    } else if (!paused && state.phase === 'paused') {
      state.phase = 'playing';
      lastFrame = performance.now();
      modalHelp.classList.add('hidden');
    }
  }

  function applyMute(isMuted) {
    if (window.WarungAudio) {
      window.WarungAudio.setMuted(isMuted);
    }
    elMuteIcon.innerHTML = isMuted ? '&#128263;' : '&#128266;';
    btnMute.setAttribute('aria-pressed', isMuted ? 'true' : 'false');
  }

  function wireEvents() {
    btnHardMode.addEventListener('click', function () {
      state.hardMode = !state.hardMode;
      btnHardMode.setAttribute('aria-pressed', state.hardMode ? 'true' : 'false');
    });

    btnStart.addEventListener('click', startShift);
    btnRetryOver.addEventListener('click', startShift);
    btnRetryWin.addEventListener('click', startShift);
    btnRestartMid.addEventListener('click', startShift);

    btnHelp.addEventListener('click', function () {
      setPaused(state.phase === 'playing');
    });

    btnResume.addEventListener('click', function () {
      setPaused(false);
    });

    btnMute.addEventListener('click', function () {
      var next = window.WarungAudio ? !window.WarungAudio.isMuted() : false;
      applyMute(next);
    });

    bindInspectButton(btnCheckFeet, 'feet');
    bindInspectButton(btnCheckMoney, 'money');

    menuBtns.forEach(function (b) {
      b.addEventListener('click', function () {
        onServeMenu(b.getAttribute('data-menu'));
      });
    });

    btnBanish.addEventListener('click', onBanishCustomer);

    // Optional Desktop Keyboard Shortcuts
    document.addEventListener('keydown', function (e) {
      if (state.phase === 'paused' && e.key === 'Escape') {
        setPaused(false);
        return;
      }
      if (state.phase !== 'playing') return;
      if (e.key === 'Escape') {
        setPaused(true);
      } else if (e.key === '1' || e.key === 'f' || e.key === 'F') {
        setCamMode(state.camMode === 'feet' ? 'normal' : 'feet', false);
      } else if (e.key === '2' || e.key === 'u' || e.key === 'U') {
        setCamMode(state.camMode === 'money' ? 'normal' : 'money', false);
      } else if (e.key === 'q' || e.key === 'Q') {
        onServeMenu('kopi');
      } else if (e.key === 'w' || e.key === 'W') {
        onServeMenu('teh');
      } else if (e.key === 'e' || e.key === 'E') {
        onServeMenu('mie');
      } else if (e.key === 'r' || e.key === 'R') {
        onServeMenu('jahe');
      } else if (e.key === ' ' || e.key === 'b' || e.key === 'B') {
        e.preventDefault();
        onBanishCustomer();
      }
    });

    // Meta-Horror Tab Switch / Minimize Detection
    document.addEventListener('visibilitychange', function () {
      if (document.hidden) {
        if (state.phase === 'playing') {
          document.title = 'JANGAN TINGGALKAN GEROBAK...';
          setPaused(true);
        } else {
          document.title = 'ADA YANG DUDUK DI BANGKUMU...';
        }
      } else {
        document.title = BASE_TITLE;
        if (state.phase === 'paused') {
          showToast('Kamu sempat pergi... tapi di bangku tadi terasa masih hangat.', 'danger', 2600);
          if (window.WarungAudio) {
            window.WarungAudio.playFalseCue('step_behind');
          }
        }
        refreshStartMeta();
      }
    });

    // WarungIndieSDK Parent Commands
    if (window.WarungIndieSDK && window.WarungIndieSDK.onParentCommand) {
      window.WarungIndieSDK.onParentCommand('mute', function (m) { applyMute(m); });
      window.WarungIndieSDK.onParentCommand('pause', function (p) { setPaused(p); });
    }

    // HorrorShare Auto-Attach Sertifikat Nyali PNG button on Game Over & Victory
    if (window.HorrorShare && window.HorrorShare.attachAuto) {
      window.HorrorShare.attachAuto({
        title: 'ANGKRINGAN 02:00',
        code: 'ARSIP #15',
        ghostKind: 'kuntilanak',
        storageKey: STORAGE_KEY
      });
    }
  }

  // ==================== BOOT ====================
  refreshStartMeta();
  setInterval(refreshStartMeta, 20000);
  wireEvents();
  requestAnimationFrame(loop);
})();
