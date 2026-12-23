/* ============================================================================
   ANGKRINGAN 02:00 — Artisanal Midnight Javanese Street-Cart Anomaly Horror
   Full-bleed 240x380 PSX/2005 Night-Camera • HorrorArtisanal Per-Pixel Engine
   Bayer 4x4 Candle Lighting • 6 FPS Chiaroscuro Ghost Portraits • 3 Endings
   ============================================================================ */
(function () {
  'use strict';

  var STORAGE_KEY = 'angkringan_0200_v1';
  var BASE_TITLE = 'ANGKRINGAN 02:00 — Gerobak Pinggir Makam';

  var W = 240;
  var H = 380;

  var MENU_INFO = {
    kopi: { id: 'kopi', name: 'kopi hitam', price: 5000, liquid: '#1f1108', cup: '#d4c9b6' },
    teh:  { id: 'teh',  name: 'teh hangat', price: 4000, liquid: '#853c14', cup: '#d6cfc2' },
    mie:  { id: 'mie',  name: 'mie rebus',  price: 10000, liquid: '#d19a38', cup: '#ddd9ce' },
    jahe: { id: 'jahe', name: 'wedang jahe', price: 6000, liquid: '#b57229', cup: '#ccc2b0' }
  };

  var SHIFT_TIMES_NORMAL = ['00:00', '00:34', '01:08', '01:42', '02:16', '02:50', '03:24', '03:58', '04:30'];
  var SHIFT_TIMES_HARD   = ['00:00', '00:30', '01:00', '01:30', '02:00', '02:32', '03:04', '03:36', '04:05', '04:30'];

  // ==================== AUTHENTIC LOWERCASE INDONESIAN/JAVANESE ROSTER ====================
  var HUMAN_POOL = [
    {
      id: 'h_ojol',
      name: 'mas dedi • ojol malam',
      isGhost: false,
      order: 'kopi',
      dialogue: 'kopi item pahit satu ya mas. baru kelar narik dari ringroad selatan, mata udah sepet banget.',
      followUp: 'tadi pas lewat pagar makam bau melati kenceng bener mas. untung gerobakmu masih nyala.',
      coat: '#1d4429',
      accent: '#2c613b',
      headgear: 'helmet',
      skin: '#b08667',
      feetType: 'sneakers',
      feetNote: 'sepatu kets basah kena gerimis, kedua tumit menapak aspal.',
      moneyType: 'rp10k',
      moneyNote: 'uang Rp10.000 lecek agak lembap keringat. kertasnya asli.'
    },
    {
      id: 'h_satpam',
      name: 'pak slamet • satpam pabrik',
      isGhost: false,
      order: 'jahe',
      dialogue: 'wedang jahe anget satu mas. angin jam segini nusuk sampai ke tulang.',
      followUp: 'ati-ati le jualan mepet kuburan. kalau jangkrik mendadak diem, cek dulu kakinya.',
      coat: '#1a2840',
      accent: '#2d4266',
      headgear: 'cap',
      skin: '#a17758',
      feetType: 'boots',
      feetNote: 'sepatu kerja hitam berdebu, jelas menapak mantap di tanah basah.',
      moneyType: 'rp5k',
      moneyNote: 'lembaran Rp5.000 terlipat rapi. hangat bekas saku.'
    },
    {
      id: 'h_mahasiswa',
      name: 'raka • anak kos begadang',
      isGhost: false,
      order: 'mie',
      dialogue: 'mie rebus kuah panas satu mas. otak buntu ngerjain revisi, laper banget.',
      followUp: 'mas, bohlam gerobaknya kok kadang kedip sendiri ya? akinya udah mau tekor kali.',
      coat: '#363840',
      accent: '#50535e',
      headgear: 'hoodie',
      skin: '#bc9375',
      feetType: 'sandals_blue',
      feetNote: 'sandal jepit biru kotor cipratan hujan, kedua kaki menapak.',
      moneyType: 'rp10k',
      moneyNote: 'uang Rp10.000 agak kusut ditaruh di lepek. asli.'
    },
    {
      id: 'h_truk',
      name: 'bang ujang • sopir truk',
      isGhost: false,
      order: 'kopi',
      dialogue: 'kopi item kental satu bang. mesin truk lagi saya dinginin di pinggir aspal situ.',
      followUp: 'sepi bener jalur sini malam ini. tadi di spion kayak ada yang duduk di bak, pas dicek kosong.',
      coat: '#3d3229',
      accent: '#bfb6a8',
      headgear: 'towel',
      skin: '#946b4d',
      feetType: 'sandals_brown',
      feetNote: 'sandal selop kulit tua, menapak penuh di aspal becek.',
      moneyType: 'rp20k',
      moneyNote: 'uang Rp20.000 sedikit berbau solar truk. rupiah asli.'
    },
    {
      id: 'h_perawat',
      name: 'mbak sari • perawat igd',
      isGhost: false,
      order: 'teh',
      dialogue: 'teh anget tawar aja mas. baru pulang jaga malam, badan rasanya remuk semua.',
      followUp: 'maaf ya mas kalau mukaku agak pucat, udah empat belas jam belum kena kasur.',
      coat: '#28333b',
      accent: '#6f818c',
      headgear: 'hijab_neat',
      skin: '#c29f85',
      feetType: 'flats',
      feetNote: 'sepatu flat putih agak kusam kena lumpur, berdiri wajar di tanah.',
      moneyType: 'rp10k',
      moneyNote: 'uang kertas Rp10.000 bersih terlipat dua. asli.'
    },
    {
      id: 'h_ronda',
      name: 'pak hendro • bapak ronda',
      isGhost: false,
      order: 'jahe',
      dialogue: 'wedang jahe satu le. tadi kentongan pos ujung bunyi sendiri padahal nggak ada orang.',
      followUp: 'syukur warungmu masih buka. tadi dari jauh saya kira di sebelahmu ada yang ikut duduk.',
      coat: '#2e2720',
      accent: '#4f3d2e',
      headgear: 'peci',
      skin: '#9c7356',
      feetType: 'sandals_brown',
      feetNote: 'sandal karet hitam di bawah ujung sarung, menapak tanah.',
      moneyType: 'rp5k',
      moneyNote: 'lembaran Rp5.000 sedikit lecek tapi kering dan asli.'
    },
    {
      id: 'h_pasar',
      name: 'bu lastri • buruh pasar',
      isGhost: false,
      order: 'teh',
      dialogue: 'teh anget satu ya mas. mau lanjut jalan ke pasar sebelum subuh.',
      followUp: 'dingin banget embun malam ini. jangan lupa sedia garam di laci ya le.',
      coat: '#3b2529',
      accent: '#593a40',
      headgear: 'kerudung',
      skin: '#a87f61',
      feetType: 'sandals_red',
      feetNote: 'sandal selop merah tua basah embun, menapak rata di tanah.',
      moneyType: 'rp5k',
      moneyNote: 'uang kertas Rp5.000 terlipat kecil. asli.'
    }
  ];

  var GHOST_POOL = [
    {
      id: 'g_melati',
      name: 'mbak melati • tanpa alamat',
      isGhost: true,
      canCalm: true,
      portraitKind: 'kuntilanak',
      ghostKind: 'kuntilanak',
      order: 'jahe',
      dialogue: 'wedang jahe anget satu mas... gak usah gula, kasih kembang melati aja. di bawah kamboja dingin banget.',
      decoyDialogue: 'wedang jahe satu ya mas... tolong yang panas, badan saya dingin banget kena gerimis.',
      calmLine: 'makasih ya mas... garamnya anget. akhirnya bisa pulang sebelum subuh.',
      coat: '#8d9094',
      accent: '#4f5257',
      headgear: 'long_hair',
      skin: '#949b96',
      feetType: 'floating',
      feetNote: 'kaki telanjang pucat melayang 15 cm di atas aspal basah.',
      moneyType: 'leaf',
      moneyNote: 'bukan uang. selembar daun jati kering berbau tanah makam.'
    },
    {
      id: 'g_kafan',
      name: 'tamu dari belakang gerobak',
      isGhost: true,
      canCalm: false,
      portraitKind: 'pocong',
      ghostKind: 'pocong',
      order: 'kopi',
      dialogue: 'kopi item mas... tapi tolong bukain ikatan tali di leher saya dulu. sesek nunggu di belakang warung sejak jam {CLOCK}.',
      decoyDialogue: 'kopi hitam satu mas... saya cuma numpang berteduh sebentar dari gerimis.',
      coat: '#9e9c90',
      accent: '#635f52',
      headgear: 'shroud_hood',
      skin: '#85877e',
      feetType: 'shroud',
      feetNote: 'tidak ada kaki. ujung kain kafan berlumpur terikat tali mati di kolong.',
      moneyType: 'newspaper',
      moneyNote: 'bukan rupiah. sobekan koran kuning 1984 bertuliskan berita duka.'
    },
    {
      id: 'g_ojol_palsu',
      name: 'mas dimas • jaket robek',
      isGhost: true,
      canCalm: false,
      portraitKind: 'corpse',
      ghostKind: 'peeker_face',
      order: 'mie',
      dialogue: 'mie rebus satu mas... gak usah pakai sendok. jam {CLOCK} begini berani juga kamu jaga sendirian.',
      decoyDialogue: 'mie rebus satu ya mas. laper banget habis muter-muter jalur makam.',
      coat: '#193221',
      accent: '#36271d',
      headgear: 'broken_helmet',
      skin: '#8a9188',
      feetType: 'reversed',
      feetNote: 'kedua telapak kaki terbalik menghadap ke belakang.',
      moneyType: 'grave_money',
      moneyNote: 'uang robek pucat berlumur tanah liat kuburan. dingin seperti es.'
    },
    {
      id: 'g_sinden',
      name: 'ibu sinden pohon beringin',
      isGhost: true,
      canCalm: false,
      portraitKind: 'kuntilanak',
      ghostKind: 'kuntilanak',
      order: 'teh',
      dialogue: 'teh anget ya mas... jangan pakai gula, kembang tujuh rupanya udah manis. dengar gamelan dari balik pagar?',
      decoyDialogue: 'teh hangat satu mas. malam ini sepi sekali ya, nggak ada motor lewat.',
      coat: '#2e2128',
      accent: '#6e5d4c',
      headgear: 'tilted_bun',
      skin: '#929996',
      feetType: 'floating',
      feetNote: 'tumit pucat kotor tanah menggantung diam di udara.',
      moneyType: 'leaf',
      moneyNote: 'bukan uang. daun kering & kelopak melati layu dingin.'
    },
    {
      id: 'g_nisan',
      name: 'sosok bisu nisan tua',
      isGhost: true,
      canCalm: false,
      portraitKind: 'shadow',
      ghostKind: 'shadow_tall',
      order: 'kopi',
      dialogue: 'kopi item mas... kenapa terus nunduk ke kolong? di belakangmu juga ada yang ikut antre sejak jam {CLOCK}.',
      decoyDialogue: 'kopi hitam satu mas. tolong cepat ya, saya buru-buru mau pulang.',
      coat: '#222220',
      accent: '#363530',
      headgear: 'hoodie',
      skin: '#6e726d',
      feetType: 'shroud',
      feetNote: 'ujung kain kafan kotor melayang samar di bawah bangku.',
      moneyType: 'grave_money',
      moneyNote: 'kertas lusuh sobek penuh tanah merah basah.'
    },
    {
      id: 'g_gang',
      name: 'anak kos gang buntu',
      isGhost: true,
      canCalm: false,
      portraitKind: 'corpse',
      ghostKind: 'peeker_face',
      order: 'mie',
      dialogue: 'mie kuah panas mas... biar badan saya nggak kaku lagi. nama saya tertulis di nisan ketiga dari pagar.',
      decoyDialogue: 'mie rebus satu ya mas. kuahnya dibanyakin biar anget.',
      coat: '#25272e',
      accent: '#3b3e48',
      headgear: 'hoodie',
      skin: '#89918f',
      feetType: 'reversed',
      feetNote: 'sepatu robek dengan telapak kaki memutar ke arah belakang.',
      moneyType: 'newspaper',
      moneyNote: 'bukan uang. potongan koran obituari 1984 terlipat rapi.'
    },
    {
      id: 'g_nenek',
      name: 'mbah suro • tengah malam',
      isGhost: true,
      canCalm: true,
      portraitKind: 'old_woman',
      ghostKind: 'kuntilanak',
      order: 'teh',
      dialogue: 'teh anget satu le... gak usah takut ngeliat kolong. kaki mbah emang udah lama gak nyentuh tanah.',
      decoyDialogue: 'teh anget satu nak... mbah cuma numpang duduk sebentar sambil nunggu gerimis reda.',
      calmLine: 'suwun ya le... angetnya sampai sini. mbah pamit dulu.',
      coat: '#242024',
      accent: '#453e43',
      headgear: 'kerudung',
      skin: '#8f938c',
      feetType: 'floating',
      feetNote: 'kaki keriput pucat menggantung 15 cm di atas tanah basah.',
      moneyType: 'leaf',
      moneyNote: 'bukan uang. sehelai daun kering bertulis angka pudar.'
    }
  ];

  // ==================== DOM ELEMENTS ====================
  var $ = function (id) { return document.getElementById(id); };
  var elShell = $('phone-shell');
  var elEdgeWarn = $('edge-warn');
  var elFlash = $('fx-flash');

  var scrStart = $('screen-start');
  var scrOver = $('screen-gameover');
  var scrWin = $('screen-victory');

  var elHudTop = $('hud-top');
  var elEnvStrip = $('env-strip');
  var elCartDeck = $('cart-deck');

  var elStartRealClock = $('start-real-clock');
  var elReturningMsg = $('returning-msg');
  var elStartStats = $('start-stats-line');
  var btnHardMode = $('btn-hard-mode');
  var elHardLbl = $('hard-chip-lbl');
  var btnMicToggle = $('btn-mic-toggle');
  var elMicLbl = $('mic-chip-lbl');
  var btnGyroToggle = $('btn-gyro-toggle');
  var elGyroLbl = $('gyro-chip-lbl');
  var btnStart = $('btn-start');

  var elShiftClock = $('shift-clock');
  var elCustCounter = $('customer-counter');
  var elOmzet = $('omzet-display');
  var elMicLiveDot = $('mic-live-dot');
  var elBarSanity = $('bar-sanity');
  var elBarRep = $('bar-rep');
  var btnMute = $('btn-mute');
  var icoSoundOn = $('ico-sound-on');
  var icoSoundOff = $('ico-sound-off');
  var btnHelp = $('btn-help');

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
  var btnSalt = $('btn-salt');
  var elSaltCount = $('salt-count');
  var btnBanish = $('btn-banish');
  var elTarpSub = $('tarp-sub');
  var elTarpBar = $('tarp-bar');

  var modalHelp = $('modal-help');
  var btnResume = $('btn-resume');
  var btnRestartMid = $('btn-restart-mid');
  var overlayMeta = $('overlay-meta');
  var elMetaMsg = $('meta-message');
  var btnMetaDismiss = $('btn-meta-dismiss');

  var elOverKicker = $('over-kicker');
  var elOverTitle = $('over-title');
  var elOverReason = $('over-reason');
  var elOverTip = $('over-tip');
  var elOverStats = $('over-stats');
  var btnRetryOver = $('btn-retry-over');

  var elWinKicker = $('win-kicker');
  var elWinTitle = $('win-title');
  var elWinDesc = $('win-desc');
  var elWinNoteHead = $('win-note-head');
  var elWinNoteBody = $('win-note-body');
  var elWinEndingsBar = $('win-endings-bar');
  var elWinStats = $('win-stats');
  var btnRetryWin = $('btn-retry-win');

  // ==================== OFFSCREEN ARTISANAL PIPELINE (240x380) ====================
  var sceneCanvas = document.createElement('canvas');
  sceneCanvas.width = W;
  sceneCanvas.height = H;
  var sctx = sceneCanvas.getContext('2d', { willReadFrequently: true });
  var outImg = ctx.createImageData(W, H);

  var HA = window.HorrorArtisanal || null;
  var texWood = HA ? HA.bakeSurface(W, 140, 'wood', 17) : null;
  var texRoad = HA ? HA.bakeSurface(W, 170, 'plaster', 53) : null;
  var texStone = HA ? HA.bakeSurface(96, 96, 'bunker_concrete', 89) : null;
  var dustMotes = HA ? HA.createDustMotes(26, W, H) : [];
  var humanPortraitCache = {};

  function hexToRgb(hex) {
    var h = String(hex || '#444444').replace('#', '');
    if (h.length === 3) h = h[0] + h[0] + h[1] + h[1] + h[2] + h[2];
    var n = parseInt(h, 16) || 0;
    return [(n >> 16) & 255, (n >> 8) & 255, n & 255];
  }

  // Per-pixel anatomical chiaroscuro human customer baker (zero vector ovals!)
  function bakeHumanPortrait(cust, closeup) {
    var key = cust.id + (closeup ? '_cu' : '_mid');
    if (humanPortraitCache[key]) return humanPortraitCache[key];

    var pw = closeup ? 116 : 92;
    var ph = closeup ? 140 : 118;
    var c = document.createElement('canvas');
    c.width = pw;
    c.height = ph;
    var pctx = c.getContext('2d');
    var img = pctx.createImageData(pw, ph);
    var d = img.data;

    var skinRgb = hexToRgb(cust.skin || '#9c7558');
    var coatRgb = hexToRgb(cust.coat || '#242220');
    var accRgb  = hexToRgb(cust.accent || '#36322d');
    // Keep coat albedo realistically muted so tungsten light never blows out
    coatRgb = [Math.min(coatRgb[0], 68), Math.min(coatRgb[1], 68), Math.min(coatRgb[2], 68)];
    accRgb  = [Math.min(accRgb[0], 84), Math.min(accRgb[1], 84), Math.min(accRgb[2], 84)];

    var gear = cust.headgear || 'cap';
    var seed = 0;
    for (var si = 0; si < cust.id.length; si++) seed += cust.id.charCodeAt(si) * 1.7;
    var fbmFn = HA ? HA.fbm : function () { return 0.5; };
    var ssFn = HA ? HA.smoothstep : function (a, b, x) { var t = clamp((x - a) / (b - a), 0, 1); return t * t * (3 - 2 * t); };
    var bayer = HA ? HA.BAYER4 : [0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0];

    for (var y = 0; y < ph; y++) {
      for (var x = 0; x < pw; x++) {
        var nx = (x / pw - 0.5) * 2.0;
        var ny = (y / ph - 0.42) * 2.0 * (ph / pw);

        var r = 0, g = 0, b = 0, alpha = 0;
        var tex = fbmFn(nx * 7.5 + seed, ny * 7.5 + seed);

        // 1. Natural shoulders & draped jacket torso
        var torsoY = ny - 0.52;
        if (torsoY > 0) {
          var shW = 0.40 + Math.min(0.55, Math.sqrt(torsoY) * 0.68);
          if (Math.abs(nx) < shW) {
            var fold = Math.sin(nx * 14 + tex * 3.2) * 0.10;
            var shCyl = Math.sqrt(Math.max(0.05, 1.0 - (nx / shW) * (nx / shW)));
            var topRim = Math.exp(-torsoY * 6.5) * 0.22;
            var shade = clamp(shCyl * 0.68 + topRim + fold - torsoY * 0.25 - tex * 0.14, 0.10, 0.92);
            var isCollar = torsoY < 0.18 && Math.abs(nx) < 0.24;
            var isTowel = gear === 'towel' && torsoY < 0.34 && Math.abs(Math.abs(nx) - 0.24) < 0.11;
            var col = isTowel ? [112, 104, 92] : (isCollar ? accRgb : coatRgb);
            r = col[0] * shade;
            g = col[1] * shade;
            b = col[2] * shade;
            alpha = ssFn(shW, shW - 0.08, Math.abs(nx)) * 255;
          }
        }

        // 2. Neck column
        if (ny > 0.34 && ny < 0.62 && Math.abs(nx) < 0.17) {
          var nShade = clamp(0.45 * Math.sqrt(Math.max(0, 1 - (nx / 0.17) * (nx / 0.17))) - (0.62 - ny) * 0.25, 0.14, 0.52);
          r = skinRgb[0] * nShade;
          g = skinRgb[1] * nShade;
          b = skinRgb[2] * nShade;
          alpha = 250;
        }

        // 3. Sculpted Human Face (height-field brow, cheeks, nose bridge, jaw, tired eyes)
        var headW = ny < 0.02 ? 0.44 : (0.44 - Math.max(0, ny - 0.02) * 0.22);
        var fd = Math.sqrt((nx / Math.max(0.18, headW)) * (nx / Math.max(0.18, headW)) + ((ny + 0.06) / 0.56) * ((ny + 0.06) / 0.56));
        if (fd < 0.96) {
          var z = Math.sqrt(Math.max(0, 1 - (fd / 0.96) * (fd / 0.96)));
          // Brow ridge, nose bridge, cheekbones, chin
          z += 0.11 * Math.exp(-((ny + 0.24) * (ny + 0.24) * 32) - nx * nx * 6);
          z += 0.18 * Math.exp(-(nx * nx * 130) - ((ny + 0.02) * (ny + 0.02) * 22));
          z += 0.10 * Math.exp(-((Math.abs(nx) - 0.21) * (Math.abs(nx) - 0.21) * 34) - ((ny - 0.02) * (ny - 0.02) * 28));
          // Natural tired human eyes (almond eyelids, soft sclera, dark pupil + warm tungsten catchlight)
          var eL = ((nx + 0.16) * (nx + 0.16) * 145) + ((ny + 0.10) * (ny + 0.10) * 380);
          var eR = ((nx - 0.16) * (nx - 0.16) * 145) + ((ny + 0.10) * (ny + 0.10) * 380);
          var browL = ((nx + 0.16) * (nx + 0.16) * 120) + ((ny + 0.19) * (ny + 0.19) * 420);
          var browR = ((nx - 0.16) * (nx - 0.16) * 120) + ((ny + 0.19) * (ny + 0.19) * 420);
          var eyeDark = Math.exp(-eL) + Math.exp(-eR);
          var browDark = Math.exp(-browL) + Math.exp(-browR);
          z -= eyeDark * 0.28 + browDark * 0.16;
          // Subtle mouth crease & nose nostrils
          var mD = (nx * nx * 42) + ((ny - 0.24) * (ny - 0.24) * 320);
          z -= Math.exp(-mD) * 0.26;

          // Overhead tungsten light (top brighter, chin shaded)
          var lit = clamp(z * 0.86 - ny * 0.22 + nx * 0.08 - tex * 0.11, 0.12, 0.96);
          if (browDark > 0.45) lit *= 0.56;
          if (eyeDark > 0.48) lit *= 0.58;

          var fa = ssFn(0.96, 0.78, fd);
          var fr = skinRgb[0] * lit * 0.86;
          var fg = skinRgb[1] * lit * 0.82;
          var fb = skinRgb[2] * lit * 0.78;

          // Almond sclera + living pupil + 1px warm catchlight (contrasts with hollow-eyed ghosts!)
          var scleraL = ((nx + 0.16) * (nx + 0.16) * 280) + ((ny + 0.10) * (ny + 0.10) * 900);
          var scleraR = ((nx - 0.16) * (nx - 0.16) * 280) + ((ny + 0.10) * (ny + 0.10) * 900);
          if (scleraL < 1.0 || scleraR < 1.0) {
            fr = fr * 0.45 + 148 * 0.55;
            fg = fg * 0.45 + 136 * 0.55;
            fb = fb * 0.45 + 122 * 0.55;
          }
          var irisL = ((nx + 0.16) * (nx + 0.16) * 760) + ((ny + 0.10) * (ny + 0.10) * 980);
          var irisR = ((nx - 0.16) * (nx - 0.16) * 760) + ((ny + 0.10) * (ny + 0.10) * 980);
          if (irisL < 0.85 || irisR < 0.85) {
            fr = 24; fg = 19; fb = 16;
          }
          var glintL = ((nx + 0.145) * (nx + 0.145) * 4200) + ((ny + 0.115) * (ny + 0.115) * 4200);
          var glintR = ((nx - 0.175) * (nx - 0.175) * 4200) + ((ny + 0.115) * (ny + 0.115) * 4200);
          if (glintL < 0.9 || glintR < 0.9) {
            fr = 220; fg = 198; fb = 162;
          }

          r = alpha > 20 ? (r * (1 - fa) + fr * fa) : fr;
          g = alpha > 20 ? (g * (1 - fa) + fg * fa) : fg;
          b = alpha > 20 ? (b * (1 - fa) + fb * fa) : fb;
          alpha = Math.max(alpha, fa * 255);
        }

        // 4. Authentic Indonesian Headgear (Ojol helmet, satpam cap, peci, hoodie, hijab, hair)
        if (gear === 'helmet' || gear === 'broken_helmet') {
          var hd = Math.sqrt((nx / 0.54) * (nx / 0.54) + ((ny + 0.20) / 0.52) * ((ny + 0.20) / 0.52));
          if (hd < 1.0 && ny < -0.02) {
            var hSpec = Math.exp(-((nx + 0.15) * (nx + 0.15) * 18) - ((ny + 0.42) * (ny + 0.42) * 24)) * 0.42;
            var hSh = clamp(0.45 * Math.sqrt(Math.max(0, 1 - hd * hd)) + hSpec - tex * 0.08, 0.12, 0.9);
            var isVisor = ny > -0.24 && ny < -0.03 && Math.abs(nx) < 0.44;
            if (isVisor) {
              var vGlint = Math.exp(-((nx + 0.16) * (nx + 0.16) * 28)) * 0.35;
              r = 22 + vGlint * 140; g = 28 + vGlint * 125; b = 30 + vGlint * 95;
            } else {
              r = 24 * hSh; g = 62 * hSh; b = 38 * hSh;
            }
            alpha = 255;
          }
        } else if (gear === 'peci') {
          if (ny > -0.78 && ny < -0.34 && Math.abs(nx) < 0.44) {
            var pRim = Math.exp(-((ny + 0.74) * (ny + 0.74) * 180)) * 0.32;
            var pSh = clamp(0.32 + (1 - Math.abs(nx) / 0.44) * 0.26 + pRim - tex * 0.08, 0.16, 0.74);
            r = 56 * pSh; g = 50 * pSh; b = 54 * pSh;
            alpha = 255;
          }
        } else if (gear === 'cap') {
          var cd = Math.sqrt((nx / 0.48) * (nx / 0.48) + ((ny + 0.32) / 0.38) * ((ny + 0.32) / 0.38));
          if ((cd < 1.0 && ny < -0.26) || (ny >= -0.32 && ny <= -0.21 && Math.abs(nx) < 0.52)) {
            var cSh = clamp(0.42 + (1 - Math.abs(nx)) * 0.25 - tex * 0.10, 0.12, 0.72);
            r = 24 * cSh; g = 38 * cSh; b = 62 * cSh;
            alpha = 255;
          }
        } else if (gear === 'hijab_neat' || gear === 'kerudung') {
          var hjW = 0.54 + Math.max(0, ny + 0.1) * 0.22;
          var inHj = (Math.abs(nx) < hjW && ny > -0.66 + nx * nx * 0.7 && ny < 0.68);
          var faceHole = (nx * nx / (0.34 * 0.34) + (ny + 0.04) * (ny + 0.04) / (0.42 * 0.42)) < 1.0;
          if (inHj && !faceHole) {
            var hjFold = Math.sin(nx * 16 + ny * 4 + tex * 2.5) * 0.12;
            var hjSh = clamp(0.48 - ny * 0.14 + hjFold - tex * 0.14, 0.14, 0.76);
            var hCol = gear === 'kerudung' ? [56, 36, 40] : [42, 54, 62];
            r = hCol[0] * hjSh; g = hCol[1] * hjSh; b = hCol[2] * hjSh;
            alpha = 252;
          }
        } else if (gear === 'hoodie') {
          var hdW = 0.58 + Math.max(0, ny + 0.2) * 0.16;
          var inHd = (Math.abs(nx) < hdW && ny > -0.72 + nx * nx * 0.65 && ny < 0.64);
          var innerFace = (nx * nx / (0.36 * 0.36) + (ny + 0.04) * (ny + 0.04) / (0.46 * 0.46)) < 1.0;
          if (inHd && !innerFace) {
            var hdSh = clamp(0.46 - ny * 0.15 - tex * 0.14, 0.14, 0.74);
            r = coatRgb[0] * hdSh * 1.15; g = coatRgb[1] * hdSh * 1.15; b = coatRgb[2] * hdSh * 1.15;
            alpha = 252;
          }
        } else {
          // Natural dark hair cap
          var hrD = Math.sqrt((nx / 0.47) * (nx / 0.47) + ((ny + 0.28) / 0.42) * ((ny + 0.28) / 0.42));
          if (hrD < 1.0 && ny < -0.22 + (tex - 0.5) * 0.12) {
            var hrSh = clamp(0.16 + (1 - hrD) * 0.14 + (tex - 0.5) * 0.08, 0.06, 0.35);
            r = 28 * hrSh; g = 24 * hrSh; b = 22 * hrSh;
            alpha = 252;
          }
        }

        if (alpha > 8) {
          var bv = bayer[(y & 3) * 4 + (x & 3)] * 10;
          var idx = (y * pw + x) * 4;
          d[idx]     = clamp(Math.round(r + bv), 0, 255);
          d[idx + 1] = clamp(Math.round(g + bv), 0, 255);
          d[idx + 2] = clamp(Math.round(b + bv), 0, 255);
          d[idx + 3] = clamp(Math.round(alpha), 0, 255);
        }
      }
    }

    pctx.putImageData(img, 0, 0);
    humanPortraitCache[key] = c;
    return c;
  }

  // Optional sensors
  var micSensor = (window.HorrorMic && window.HorrorMic.create) ? window.HorrorMic.create() : null;
  var gyroSensor = (window.HorrorGyro && window.HorrorGyro.create) ? window.HorrorGyro.create({ maxDeg: 26 }) : null;

  // Rain streaks & ember sparks
  var rainDrops = [];
  for (var ri = 0; ri < 44; ri++) {
    rainDrops.push({
      x: Math.random() * W,
      y: Math.random() * H,
      len: 7 + Math.random() * 10,
      spd: 145 + Math.random() * 95
    });
  }

  var steamPuffs = [];
  for (var si = 0; si < 14; si++) {
    steamPuffs.push({
      x: 42 + (Math.random() - 0.5) * 8,
      y: 196 - Math.random() * 52,
      vy: 14 + Math.random() * 14,
      r: 2 + Math.random() * 4,
      a: 0.14 + Math.random() * 0.22
    });
  }

  var saltSparks = [];

  // ==================== GAME STATE ====================
  var state = {
    phase: 'start', // 'start' | 'playing' | 'paused' | 'dawning' | 'gameover' | 'victory'
    hardMode: false,
    time: 0,
    sanity: 100,
    rep: 100,
    omzet: 0,
    saltLeft: 3,
    tension: 0.14,
    dawnAmt: 0,

    // Subtle horizontal look sway (-1..1)
    lookX: 0,
    lookTargetX: 0,

    queue: [],
    custIndex: 0,
    totalCustomers: 8,
    current: null,

    // Flow: 'idle' | 'entering' | 'waiting' | 'serving' | 'banishing' | 'dread_beat' | 'scare' | 'leaving'
    flow: 'idle',
    flowTimer: 0,
    enterProgress: 0,
    patience: 1,
    maxPatience: 30,
    servedMenuId: null,
    servedWithSalt: false,

    tarpDrop: 0,
    tarpHoldActive: false,
    tarpHoldProg: 0,

    bulbIntensity: 1,
    bulbFlickerTimer: 0,
    bulbDeadTimer: 0,
    darkBlind: 0,
    flashBoost: 0,
    scareProg: 0,
    scareCause: null,

    // Peripheral cemetery silhouette fake-out
    periphTimer: 9,
    periphVis: 0,
    periphSide: -1,

    // Camera inspection mode: 'normal' | 'feet' | 'money'
    camMode: 'normal',
    inspectedFeet: false,
    inspectedMoney: false,
    moneyStareTime: 0,
    saltRevealTimer: 0,
    whisperCooldown: 5,
    falseCueCooldown: 12,
    followUpShown: false,
    humanFakeFlickerDone: false,

    // Telemetry
    humansServed: 0,
    ghostsBanished: 0,
    ghostsCalmed: 0,
    saltUsedOnGhost: 0,
    wrongOrders: 0,
    ghostsServed: 0,
    falseBanishes: 0
  };

  var toastTimer = null;
  var runTimers = [];
  var lastFrame = 0;

  function scheduleRunTimer(fn, ms) {
    var id = setTimeout(function () {
      var idx = runTimers.indexOf(id);
      if (idx !== -1) runTimers.splice(idx, 1);
      fn();
    }, ms);
    runTimers.push(id);
    return id;
  }

  function clearRunTimers() {
    if (toastTimer) {
      clearTimeout(toastTimer);
      toastTimer = null;
    }
    while (runTimers.length > 0) {
      clearTimeout(runTimers.pop());
    }
  }

  function resetHoldStates() {
    state.tarpHoldActive = false;
    state.tarpHoldProg = 0;
    elTarpBar.style.width = '0%';
    btnBanish.classList.remove('held');
    elTarpSub.textContent = 'tahan • doa';
  }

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
      endings: [],
      lastDeathReason: ''
    };
    try {
      var raw = localStorage.getItem(STORAGE_KEY);
      if (!raw) return def;
      var parsed = JSON.parse(raw);
      var out = Object.assign(def, parsed || {});
      if (!Array.isArray(out.endings)) out.endings = [];
      return out;
    } catch (e) {
      return def;
    }
  }

  function writeSave(data) {
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(data));
    } catch (e) {}
  }

  function pad2(n) { return String(n).padStart(2, '0'); }
  function clamp(v, lo, hi) { return v < lo ? lo : v > hi ? hi : v; }

  function getRealClockStr() {
    var d = new Date();
    return pad2(d.getHours()) + ':' + pad2(d.getMinutes());
  }

  function formatRp(n) {
    return 'Rp' + String(n || 0).replace(/\B(?=(\d{3})+(?!\d))/g, '.');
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

  function refreshStartMeta() {
    var clk = getRealClockStr();
    elStartRealClock.textContent = clk + ' WIB';
    var sv = loadSave();

    if (sv.wins > 0 || sv.deaths > 0) {
      elStartStats.textContent =
        sv.wins + ' subuh • ' + sv.deaths + ' gugur • ' + sv.ghostsBanished + ' arwah ditolak • rekor ' + formatRp(sv.bestOmzet);
      elReturningMsg.hidden = false;
      if (sv.deaths > sv.wins) {
        elReturningMsg.textContent =
          'jam ' + clk + ' dan terpalnya dibuka lagi... sudah ' + sv.deaths + ' malam bohlam di sini pecah sebelum subuh.';
      } else {
        elReturningMsg.textContent =
          'kamu sudah bertahan ' + sv.wins + ' kali sampai subuh. tapi sosok di balik kamboja masih ingat bau ceretmu.';
      }
    } else {
      elReturningMsg.hidden = true;
      elStartStats.textContent = 'cek kaki & bayaran tamu sebelum menyuguhkan • tahan tutup terpal bila bukan manusia';
    }
  }

  function showToast(text, kind, ms) {
    elToast.textContent = text;
    elToast.className = 'toast-banner' + (kind ? ' ' + kind : '');
    elToast.hidden = false;
    if (toastTimer) clearTimeout(toastTimer);
    toastTimer = setTimeout(function () {
      elToast.hidden = true;
    }, ms || 2200);
  }

  function triggerShake(heavy) {
    elShell.classList.remove('shake-light', 'shake-heavy');
    void elShell.offsetWidth;
    elShell.classList.add(heavy ? 'shake-heavy' : 'shake-light');
    if (window.WarungAudio) {
      window.WarungAudio.vibrate(heavy ? [80, 40, 120, 40, 100] : [35]);
    }
  }

  function triggerFlash(kind, ms) {
    elFlash.className = 'fx-flash ' + (kind === 'red' ? 'burst-red' : 'burst-white');
    scheduleRunTimer(function () {
      elFlash.className = 'fx-flash';
    }, ms || 110);
  }

  // ==================== BUILD CUSTOMER QUEUE ====================
  function buildCustomerQueue(hard) {
    var humans = shuffle(HUMAN_POOL);
    var ghosts = shuffle(GHOST_POOL);
    var total = hard ? 9 : 8;
    var ghostCount = hard ? 5 : 4;
    var humanCount = total - ghostCount;

    var pickedHumans = humans.slice(0, humanCount);
    var pickedGhosts = ghosts.slice(0, ghostCount);

    // Ensure at least one calmable mourning spirit appears so True Ending is always reachable!
    var hasCalmable = pickedGhosts.some(function (g) { return g.canCalm; });
    if (!hasCalmable) {
      pickedGhosts[0] = GHOST_POOL[0];
    }

    // Customer #1 is always a tired real human for natural onboarding
    var first = pickedHumans.shift();
    var rest = shuffle(pickedHumans.concat(pickedGhosts));
    var list = [first].concat(rest);

    return list.map(function (tpl, idx) {
      var item = Object.assign({}, tpl);
      item.salted = false;
      if (item.isGhost) {
        if (Math.random() < 0.30 && !item.canCalm) {
          var orders = ['kopi', 'teh', 'mie', 'jahe'];
          item.order = orders[Math.floor(Math.random() * orders.length)];
        }
        item.useDecoyDialogue = hard && (idx > 1) && (Math.random() < 0.55);
        item.hideFeetTell = false;
        item.hideMoneyTell = false;
        if (hard && idx >= 3 && Math.random() < 0.35) {
          if (Math.random() < 0.5) {
            item.hideFeetTell = true;
            item.feetType = 'sandals_brown';
            item.feetNote = 'sandal gelap menapak tanah... tapi terlalu kaku dan dingin. cek bayarannya.';
          } else {
            item.hideMoneyTell = true;
            item.moneyType = 'rp5k';
            item.moneyNote = 'uang Rp5.000 tampak biasa, tapi terasa basah dan dingin. intip kolongnya.';
          }
        }
      }
      return item;
    });
  }

  // ==================== START / RESET SHIFT ====================
  function startShift() {
    clearRunTimers();
    if (window.WarungAudio) {
      window.WarungAudio.ensure();
      window.WarungAudio.setPaused(false);
      window.WarungAudio.resetRun();
      window.WarungAudio.setCricketsSilent(false, false);
      window.WarungAudio.setTension(0.14);
    }

    var sv = loadSave();
    sv.runs += 1;
    writeSave(sv);

    state.phase = 'playing';
    state.sanity = 100;
    state.rep = 100;
    state.omzet = 0;
    state.saltLeft = 3;
    state.tension = 0.14;
    state.dawnAmt = 0;
    state.lookX = 0;
    state.lookTargetX = 0;
    state.periphVis = 0;
    state.periphTimer = 9;
    state.totalCustomers = state.hardMode ? 9 : 8;
    state.queue = buildCustomerQueue(state.hardMode);
    state.custIndex = 0;
    state.current = null;
    state.flow = 'idle';
    state.flowTimer = 1.6;
    state.enterProgress = 0;
    state.tarpDrop = 0;
    state.bulbIntensity = 1;
    state.bulbFlickerTimer = 0;
    state.bulbDeadTimer = 0;
    state.darkBlind = 0;
    state.flashBoost = 0;
    state.scareProg = 0;
    state.scareCause = null;
    state.camMode = 'normal';
    state.inspectedFeet = false;
    state.inspectedMoney = false;
    state.moneyStareTime = 0;
    state.saltRevealTimer = 0;
    state.whisperCooldown = 5;
    state.falseCueCooldown = 12;
    state.followUpShown = false;
    state.humanFakeFlickerDone = false;
    state.humansServed = 0;
    state.ghostsBanished = 0;
    state.ghostsCalmed = 0;
    state.saltUsedOnGhost = 0;
    state.wrongOrders = 0;
    state.ghostsServed = 0;
    state.falseBanishes = 0;
    saltSparks.length = 0;
    lastFrame = performance.now();

    resetHoldStates();
    elShell.classList.remove('shake-light', 'shake-heavy');
    elFlash.className = 'fx-flash';
    elEdgeWarn.classList.remove('active');
    btnBanish.classList.remove('urgent');

    document.title = BASE_TITLE;
    scrStart.hidden = true;
    scrOver.hidden = true;
    scrWin.hidden = true;
    modalHelp.hidden = true;
    overlayMeta.hidden = true;
    elHudTop.hidden = false;
    elEnvStrip.hidden = false;
    elCartDeck.hidden = false;
    elToast.hidden = true;
    elInspectNote.hidden = true;
    elPatienceWrap.hidden = true;

    setCamMode('normal', true);
    updateHUD();
    setControlsEnabled(false);

    elCustName.textContent = 'gerobak dibuka • 00:00 wib';
    elCustOrderTag.hidden = true;
    elCustDialogue.className = 'cust-dialogue';
    elCustDialogue.textContent = 'ceret mulai mendidih di atas anglo. gerimis tipis jatuh di atas terpal biru...';
    elCricketBadge.textContent = 'jangkrik: ramai';
    elCricketBadge.className = 'env-tag nature';
  }

  function updateHUD() {
    var times = state.hardMode ? SHIFT_TIMES_HARD : SHIFT_TIMES_NORMAL;
    var tIdx = clamp(state.custIndex, 0, times.length - 1);
    elShiftClock.textContent = times[tIdx];
    elCustCounter.textContent = Math.min(state.custIndex + (state.current ? 1 : 0), state.totalCustomers) + '/' + state.totalCustomers;
    elOmzet.textContent = formatRp(state.omzet);

    var sPct = Math.round(clamp(state.sanity, 0, 100));
    var rPct = Math.round(clamp(state.rep, 0, 100));
    elBarSanity.style.width = sPct + '%';
    elBarSanity.classList.toggle('low', sPct <= 35);
    elBarRep.style.width = rPct + '%';
    elBarRep.classList.toggle('low', rPct <= 35);

    elSaltCount.textContent = '(' + state.saltLeft + ')';
    elEdgeWarn.classList.toggle('active', sPct <= 35 || (state.current && state.current.isGhost && state.patience < 0.32));

    var urgentTarp = !!(state.current && state.current.isGhost && (state.inspectedFeet || state.inspectedMoney || state.saltRevealTimer > 0));
    btnBanish.classList.toggle('urgent', urgentTarp);
  }

  function setControlsEnabled(enabled) {
    btnCheckFeet.disabled = !enabled;
    btnCheckMoney.disabled = !enabled;
    for (var i = 0; i < menuBtns.length; i++) {
      menuBtns[i].disabled = !enabled;
    }
    btnSalt.disabled = !enabled || state.saltLeft <= 0;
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
      elCamBadge.textContent = 'CEK BAYAR';
    } else {
      elCamBadge.textContent = 'GEROBAK';
    }

    if (!state.current || state.flow !== 'waiting') {
      elInspectNote.hidden = true;
      return;
    }

    var c = state.current;
    if (mode === 'feet') {
      var uncannyFeet = c.isGhost && !c.hideFeetTell;
      elInspectNote.textContent = 'kolong: ' + c.feetNote;
      elInspectNote.className = 'inspect-note' + (uncannyFeet ? ' uncanny' : '');
      elInspectNote.hidden = false;
      if (!silent && window.WarungAudio) {
        window.WarungAudio.playInspectSound('feet', uncannyFeet && !state.inspectedFeet);
      }
      if (uncannyFeet && !state.inspectedFeet) {
        triggerShake(false);
        if (window.WarungAudio) window.WarungAudio.playBulbFlicker(false);
      }
      state.inspectedFeet = true;
      updateHUD();
    } else if (mode === 'money') {
      var uncannyMoney = c.isGhost && !c.hideMoneyTell;
      elInspectNote.textContent = 'lepek: ' + c.moneyNote;
      elInspectNote.className = 'inspect-note' + (uncannyMoney ? ' uncanny' : '');
      elInspectNote.hidden = false;
      if (!silent && window.WarungAudio) {
        window.WarungAudio.playInspectSound('money', uncannyMoney && !state.inspectedMoney);
      }
      if (uncannyMoney && !state.inspectedMoney) {
        triggerShake(false);
        if (window.WarungAudio) {
          window.WarungAudio.playVocal('whisper_close', (Math.random() < 0.5 ? -0.7 : 0.7), 0.1, 0.35, 0.70);
        }
      }
      state.inspectedMoney = true;
      updateHUD();
    } else {
      elInspectNote.hidden = true;
    }
  }

  // ==================== CUSTOMER LIFECYCLE ====================
  function spawnNextCustomer() {
    if (state.custIndex >= state.queue.length) {
      beginDawnSequence();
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
    state.saltRevealTimer = 0;
    state.followUpShown = false;
    state.humanFakeFlickerDone = false;
    state.servedMenuId = null;
    state.servedWithSalt = false;
    state.tarpDrop = 0;
    state.tarpHoldActive = false;
    state.tarpHoldProg = 0;
    elTarpBar.style.width = '0%';

    var basePatience = state.hardMode ? 25 : 32;
    state.maxPatience = Math.max(19, basePatience - state.custIndex * 0.85);
    state.patience = 1;

    setCamMode('normal', true);
    setControlsEnabled(false);
    elInspectNote.hidden = true;
    elPatienceWrap.hidden = true;

    if (cust.isGhost) {
      elCricketBadge.textContent = 'jangkrik: hening';
      elCricketBadge.className = 'env-tag silent';

      if (window.WarungAudio) {
        window.WarungAudio.setCricketsSilent(true, true);
        window.WarungAudio.playApproachFootsteps(true);
        window.WarungAudio.playBulbFlicker(true);
        if (Math.random() < 0.65) {
          window.WarungAudio.playGamelanNote(Math.random() < 0.5 ? -1.4 : 1.4);
        } else {
          window.WarungAudio.playVocal('distant_sob', -1.2, 0.2, -1.6, 0.58);
        }
      }
      elCustName.textContent = 'bayangan dari arah makam...';
      elCustDialogue.className = 'cust-dialogue creepy';
      elCustDialogue.textContent = 'jangkrik mendadak berhenti. bohlam kuning di atas gerobak bergetar pelan...';
    } else {
      elCricketBadge.textContent = 'jangkrik: ramai';
      elCricketBadge.className = 'env-tag nature';

      if (window.WarungAudio) {
        window.WarungAudio.setCricketsSilent(false, false);
        window.WarungAudio.playApproachFootsteps(false);
      }
      elCustName.textContent = 'seseorang mendekat...';
      elCustDialogue.className = 'cust-dialogue';
      elCustDialogue.textContent = 'terdengar langkah sandal di aspal basah mendekati terpal...';
    }

    elCustOrderTag.hidden = true;
    updateHUD();
  }

  function onCustomerSeated() {
    var cust = state.current;
    if (!cust) return;
    state.flow = 'waiting';
    state.flowTimer = 0;

    var clockStr = getRealClockStr();
    var line = cust.useDecoyDialogue ? cust.decoyDialogue : cust.dialogue;
    line = line.replace(/\{CLOCK\}/g, clockStr);

    var menu = MENU_INFO[cust.order];
    elCustName.textContent = cust.name;
    elCustOrderTag.textContent = menu.name;
    elCustOrderTag.hidden = false;
    elCustDialogue.className = 'cust-dialogue' + (cust.isGhost && !cust.useDecoyDialogue ? ' creepy' : '');
    elCustDialogue.textContent = '"' + line + '"';

    elPatienceWrap.hidden = false;
    setControlsEnabled(true);
    state.whisperCooldown = 4.6 + Math.random() * 3.5;

    if (cust.isGhost && window.WarungAudio) {
      window.WarungAudio.playBulbFlicker(false);
    }
  }

  // ==================== PLAYER ACTIONS ====================
  function onUseSalt() {
    if (state.phase !== 'playing' || state.flow !== 'waiting' || !state.current) return;
    if (state.saltLeft <= 0) return;

    var cust = state.current;
    state.saltLeft -= 1;
    cust.salted = true;
    state.flashBoost = 0.28;

    // Spawn bright salt crystals scattering over counter
    for (var i = 0; i < 18; i++) {
      saltSparks.push({
        x: W * 0.5 + (Math.random() - 0.5) * 44,
        y: 192 + (Math.random() - 0.5) * 18,
        vx: (Math.random() - 0.5) * 38,
        vy: -20 - Math.random() * 34,
        life: 0.75 + Math.random() * 0.45
      });
    }

    if (window.WarungAudio) {
      window.WarungAudio.playSaltScatter(cust.isGhost);
    }

    if (cust.isGhost) {
      state.saltUsedOnGhost += 1;
      state.saltRevealTimer = 3.2;
      state.patience = clamp(state.patience + 0.28, 0, 1);
      triggerShake(false);

      if (cust.canCalm) {
        showToast('garam mendesis lembut — arwah ini bisa ditenangkan dengan ' + MENU_INFO[cust.order].name + ' atau tutup terpal', 'safe', 2800);
        elCustDialogue.className = 'cust-dialogue creepy';
        elCustDialogue.textContent = '"...garamnya hangat, mas. kalau boleh, beri aku ' + MENU_INFO[cust.order].name + ' saja sebelum aku pergi."';
      } else {
        showToast('garam menyengat! wujud aslinya tersingkap — segera tutup terpal', 'danger', 2400);
        elCustDialogue.className = 'cust-dialogue creepy';
        elCustDialogue.textContent = '"panas... jangan tabur itu di mejaku..."';
      }
    } else {
      state.rep = clamp(state.rep - 6, 0, 100);
      showToast('warga kebingungan melihat garam ditabur (-6% warga)', '', 2000);
      elCustDialogue.className = 'cust-dialogue';
      elCustDialogue.textContent = '"eh mas, ngapain nabur garam di meja? aku orang beneran lho..."';
    }

    setControlsEnabled(true);
    updateHUD();
  }

  function onServeMenu(menuId) {
    if (state.phase !== 'playing' || state.flow !== 'waiting' || !state.current) return;

    var cust = state.current;
    setCamMode('normal', true);
    setControlsEnabled(false);
    elInspectNote.hidden = true;
    elPatienceWrap.hidden = true;
    state.servedMenuId = menuId;

    if (cust.isGhost) {
      // Secret peaceful passing: Salted + Calmable mourning spirit + Exact requested drink!
      if (cust.salted && cust.canCalm && menuId === cust.order) {
        state.flow = 'serving';
        state.flowTimer = 2.0;
        state.servedWithSalt = true;
        state.ghostsCalmed += 1;
        state.ghostsBanished += 1;
        state.sanity = clamp(state.sanity + 10, 0, 100);
        state.flashBoost = 0.35;

        if (window.WarungAudio) {
          window.WarungAudio.playServeSound(menuId);
          window.WarungAudio.playGamelanNote(0.3);
        }
        elCustDialogue.className = 'cust-dialogue';
        elCustDialogue.textContent = '"' + (cust.calmLine || 'makasih ya mas... akhirnya tenang.') + '"';
        showToast('arwah tenang & berpamitan dengan damai (+10% tenang)', 'safe', 2400);
        updateHUD();
        return;
      }

      // FATAL MISTAKE: Serving an unpurified / hostile ghost -> 0.35s Vacuum Dread-Beat + 3-Frame Lunge!
      state.ghostsServed += 1;
      triggerDreadScare(
        cust,
        state.hardMode ? 48 : 38,
        'kau menyuguhi penghuni makam',
        'saat gelas menyentuh jari dingin ' + cust.name + ', bohlam meledak pecah dan terpal ditarik ke balik nisan.',
        'periksa kolong meja atau uang di lepek sebelum menuang pesanan.'
      );
      return;
    }

    // Genuine Human Customer!
    state.flow = 'serving';
    state.flowTimer = 1.6;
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

      scheduleRunTimer(function () {
        if (window.WarungAudio && state.phase === 'playing') {
          window.WarungAudio.playCashSettle();
        }
      }, 420);

      elCustDialogue.className = 'cust-dialogue';
      elCustDialogue.textContent = '"makasih banyak ya mas, pas banget angetnya. ini uangnya."';
      showToast('pesanan tepat • +' + formatRp(earned), 'safe', 1900);
    } else {
      state.wrongOrders += 1;
      state.rep = clamp(state.rep - 16, 0, 100);
      elCustDialogue.className = 'cust-dialogue';
      elCustDialogue.textContent = '"lho, saya tadi pesan ' + MENU_INFO[cust.order].name + ' mas... kok malah ' + MENU_INFO[menuId].name + '?"';
      showToast('salah pesanan (-16% warga)', 'danger', 2000);
      triggerShake(false);
    }
    updateHUD();

    if (state.rep <= 0) {
      scheduleRunTimer(function () {
        if (state.phase === 'playing') {
          triggerGameOver(
            'gerobak sepi ditinggal warga',
            'kepercayaan warga habis. tidak ada lagi manusia yang singgah—tinggal suara tawa tipis dari balik pohon kamboja.',
            'baca pesanan warga dengan teliti dan jangan salah menyuguhkan.',
            'kuntilanak'
          );
        }
      }, 950);
    }
  }

  function onBanishCustomer() {
    if (state.phase !== 'playing' || state.flow !== 'waiting' || !state.current) return;

    var cust = state.current;
    state.tarpHoldActive = false;
    state.tarpHoldProg = 0;
    elTarpBar.style.width = '0%';
    btnBanish.classList.remove('held');

    setCamMode('normal', true);
    setControlsEnabled(false);
    elInspectNote.hidden = true;
    elPatienceWrap.hidden = true;

    state.flow = 'banishing';
    state.flowTimer = 1.85;
    state.tarpDrop = 0;

    if (cust.isGhost) {
      state.ghostsBanished += 1;
      state.sanity = clamp(state.sanity + 6, 0, 100);
      state.darkBlind = 0.65;
      if (window.WarungAudio) {
        window.WarungAudio.playTarpBanish(true);
        window.WarungAudio.playBulbFlicker(true);
      }
      elCustDialogue.className = 'cust-dialogue';
      elCustDialogue.textContent = 'kau menarik turun terpal biru sambil mengucap doa pelan. hawa dingin perlahan mundur ke arah pagar makam...';
      showToast('arwah ditolak dengan aman (+6% tenang)', 'safe', 2100);
    } else {
      state.falseBanishes += 1;
      var repLoss = state.hardMode ? 28 : 22;
      state.rep = clamp(state.rep - repLoss, 0, 100);
      if (window.WarungAudio) {
        window.WarungAudio.playTarpBanish(false);
      }
      triggerShake(false);
      elCustDialogue.className = 'cust-dialogue';
      elCustDialogue.textContent = '"lho kok terpalnya ditutup mas? saya cuma mau beli ' + MENU_INFO[cust.order].name + ', bukan setan..."';
      showToast('itu warga asli (-' + repLoss + '% warga)', 'danger', 2200);
    }

    updateHUD();

    if (state.rep <= 0) {
      scheduleRunTimer(function () {
        if (state.phase === 'playing') {
          triggerGameOver(
            'gerobak ditinggalkan warga',
            'kamu terlalu ketakutan dan menutup terpal di depan warga yang benar-benar lapar. kini tidak ada lagi manusia yang menemanimu di tepi makam.',
            'jangan panik oleh kedipan bohlam sesaat—selalu cek kolong meja dan uang di lepek.',
            'old_woman'
          );
        }
      }, 1050);
    }
  }

  function triggerDreadScare(cust, dmg, title, reason, tip) {
    resetHoldStates();
    setCamMode('normal', true);
    setControlsEnabled(false);

    // Completely hide HUD, deck, modals & toast during vacuum dread-beat + jumpscare!
    elHudTop.hidden = true;
    elEnvStrip.hidden = true;
    elCartDeck.hidden = true;
    elInspectNote.hidden = true;
    elToast.hidden = true;
    modalHelp.hidden = true;
    overlayMeta.hidden = true;

    state.flow = 'dread_beat';
    state.flowTimer = 0.36; // Exact 0.35s vacuum dread-beat!
    state.bulbDeadTimer = 1.65;
    state.scareProg = 0;
    state.scareCause = {
      dmg: dmg,
      title: title,
      reason: reason,
      tip: tip,
      portraitKind: cust.portraitKind || 'kuntilanak',
      ghostKind: cust.ghostKind || 'kuntilanak'
    };

    if (window.WarungAudio) {
      window.WarungAudio.playDreadBeat();
    }

    elCustDialogue.className = 'cust-dialogue creepy';
    elCustDialogue.textContent = '...bohlam di atasmu mendadak padam.';
  }

  function executeLungingScare() {
    var sc = state.scareCause;
    if (!sc) return;

    state.flow = 'scare';
    state.flowTimer = 1.15;
    state.scareProg = 0;
    state.sanity = clamp(state.sanity - sc.dmg, 0, 100);
    state.darkBlind = 0.92;
    state.flashBoost = 0.85;

    triggerFlash('red', 140);
    triggerShake(true);

    if (window.WarungAudio) {
      window.WarungAudio.playBulbBurstScare();
    }

    elCustDialogue.className = 'cust-dialogue creepy';
    elCustDialogue.textContent = '"...sekarang giliranmu ikut ke belakang gerobak."';
    updateHUD();
  }

  function onPatienceExpired() {
    var cust = state.current;
    if (!cust) return;
    setCamMode('normal', true);
    setControlsEnabled(false);
    elInspectNote.hidden = true;
    elPatienceWrap.hidden = true;

    if (cust.isGhost) {
      triggerDreadScare(
        cust,
        state.hardMode ? 44 : 34,
        'terlambat menutup terpal',
        'kamu membeku terlalu lama di depan ' + cust.name + '. sebelum sempat berdoa, bohlam padam dan tangan dingin menarik kerahmu.',
        'begitu melihat kaki melayang, kafan, atau daun kering—segera tahan tombol tutup terpal.'
      );
    } else {
      state.flow = 'leaving';
      state.flowTimer = 1.2;
      state.rep = clamp(state.rep - 18, 0, 100);
      elCustDialogue.className = 'cust-dialogue';
      elCustDialogue.textContent = '"lama amat mas ngelamun terus... saya cari warung lain aja deh."';
      showToast('pelanggan pergi kecewa (-18% warga)', 'danger', 2000);
      updateHUD();
      if (state.rep <= 0) {
        scheduleRunTimer(function () {
          if (state.phase === 'playing') {
            triggerGameOver(
              'gerobak sepi tak terurus',
              'semua pelanggan malam pergi meninggalkanmu sendirian menghadapi kabut 02:00.',
              'layani warga asli sebelum kesabaran mereka habis.',
              'pocong'
            );
          }
        }, 880);
      }
    }
  }

  function finishCurrentCustomer() {
    var survivedScare = (state.flow === 'scare' && state.scareCause);
    var lastDmg = survivedScare ? state.scareCause.dmg : 0;

    state.current = null;
    state.custIndex += 1;
    state.flow = 'idle';
    state.flowTimer = 1.9 + Math.random() * 0.8;
    state.tarpDrop = 0;

    // Restore HUD if player survived a scare
    if (state.phase === 'playing') {
      elHudTop.hidden = false;
      elEnvStrip.hidden = false;
      elCartDeck.hidden = false;
    }

    if (survivedScare && lastDmg > 0) {
      showToast('bukan manusia! (-' + lastDmg + '% ketenangan)', 'danger', 2300);
    }

    elCricketBadge.textContent = 'jangkrik: ramai';
    elCricketBadge.className = 'env-tag nature';
    if (window.WarungAudio) {
      window.WarungAudio.setCricketsSilent(false, false);
    }

    elCustName.textContent = 'menunggu tamu berikutnya...';
    elCustOrderTag.hidden = true;
    elCustDialogue.className = 'cust-dialogue';
    elCustDialogue.textContent = 'uap ceret mengepul pelan di bawah bohlam. aspal samping makam kembali sepi...';
    updateHUD();

    if (state.custIndex >= state.queue.length) {
      state.flowTimer = 1.1;
    }
  }

  // ==================== ENDINGS ====================
  function beginDawnSequence() {
    if (state.phase !== 'playing') return;
    state.phase = 'dawning';
    state.dawnAmt = 0;
    setControlsEnabled(false);
    elPatienceWrap.hidden = true;
    elInspectNote.hidden = true;
    elCustOrderTag.hidden = true;
    elShiftClock.textContent = '04:30';
    elCustName.textContent = '04:30 wib • fajar tipis';
    elCustDialogue.className = 'cust-dialogue';
    elCustDialogue.textContent = 'gerimis berhenti. suara azan subuh sayup terdengar dari masjid kampung di utara...';

    if (window.WarungAudio) {
      window.WarungAudio.setTension(0.04);
      window.WarungAudio.playSubuhRelief();
    }
  }

  function triggerGameOver(title, reason, tip, portraitKind) {
    if (state.phase === 'gameover' || state.phase === 'victory') return;
    clearRunTimers();
    resetHoldStates();
    state.phase = 'gameover';
    setControlsEnabled(false);
    document.title = 'bohlam padam — ANGKRINGAN 02:00';

    if (window.WarungAudio) {
      window.WarungAudio.setTension(0.22);
      window.WarungAudio.setCricketsSilent(true, false);
    }

    var sv = loadSave();
    sv.deaths += 1;
    sv.ghostsBanished += state.ghostsBanished;
    sv.humansServed += state.humansServed;
    if (state.omzet > sv.bestOmzet) sv.bestOmzet = state.omzet;
    sv.lastDeathReason = title;
    writeSave(sv);

    var times = state.hardMode ? SHIFT_TIMES_HARD : SHIFT_TIMES_NORMAL;
    var reached = times[clamp(state.custIndex, 0, times.length - 1)];

    elOverKicker.textContent = reached + ' WIB — BOHLAM PADAM';
    elOverTitle.textContent = title.toUpperCase();
    elOverReason.textContent = reason;
    elOverTip.textContent = tip || 'cek kolong meja dan uang di lepek sebelum menuang pesanan.';
    elOverStats.textContent =
      'omzet ' + formatRp(state.omzet) + ' • ' + state.humansServed + ' warga • ' + state.ghostsBanished + ' arwah ditolak';

    elHudTop.hidden = true;
    elEnvStrip.hidden = true;
    elCartDeck.hidden = true;
    scrOver.hidden = false;
    refreshStartMeta();
  }

  function triggerVictory() {
    if (state.phase === 'victory' || state.phase === 'gameover') return;
    clearRunTimers();
    resetHoldStates();
    state.phase = 'victory';
    setControlsEnabled(false);
    document.title = 'subuh 04:30 — ANGKRINGAN 02:00';

    var sv = loadSave();
    sv.wins += 1;
    if (state.hardMode) sv.hardWins += 1;
    sv.ghostsBanished += state.ghostsBanished;
    sv.humansServed += state.humansServed;
    if (state.omzet > sv.bestOmzet) sv.bestOmzet = state.omzet;

    // Determine Ending ID (3 replayable endings!)
    var endingId = 'subuh_selamat';
    if (state.hardMode) {
      endingId = 'malam_kliwon';
    } else if ((state.ghostsCalmed > 0 || state.saltUsedOnGhost > 0) && state.ghostsServed === 0 && state.sanity >= 75) {
      endingId = 'penjaga_garam';
    }

    if (sv.endings.indexOf(endingId) === -1) {
      sv.endings.push(endingId);
    }
    writeSave(sv);

    if (endingId === 'malam_kliwon') {
      elWinKicker.textContent = '04:30 WIB — ENDING KLIWON';
      elWinTitle.textContent = 'SUBUH JUMAT KLIWON';
      elWinDesc.textContent = 'sembilan tamu malam jumat kliwon telah lewat. tidak satu pun penyamaran mereka berhasil menembus gerobakmu.';
      elWinNoteHead.textContent = 'DI BAWAH LEPEK • 04:33';
      elWinNoteBody.textContent = 'kau memadamkan bara anglo dengan sisa air ceret. di atas aspal basah depan bangku, tidak ada satu pun jejak kaki yang tertinggal selain milik warga.';
    } else if (endingId === 'penjaga_garam') {
      elWinKicker.textContent = '04:30 WIB — TRUE ENDING';
      elWinTitle.textContent = 'DOA DI TEPI MAKAM';
      elWinDesc.textContent = 'dengan sejumput garam krosok dan tenang yang tidak goyah, kau bukan hanya selamat—kau mengantar arwah yang gelisah pulang sebelum subuh.';
      elWinNoteHead.textContent = 'SEHELAI MELATI • 04:31';
      elWinNoteBody.textContent = 'saat membereskan gelas, kau menemukan sekuntum melati kering di samping selembar rupiah asli. kabut di balik pagar makam surut jauh lebih cepat dari biasanya.';
    } else {
      elWinKicker.textContent = '04:30 WIB — AZAN SUBUH';
      elWinTitle.textContent = 'KABUT SURUT';
      elWinDesc.textContent = 'langit timur mulai membiru di balik beringin makam. gerobak angkringanmu selamat sampai subuh, dan jalanan kembali ramai suara motor pekerja pasar.';
      elWinNoteHead.textContent = 'CATATAN GEROBAK • 04:32';
      elWinNoteBody.textContent = 'sisa garam krosok masih terbungkus rapi di laci. mungkin besok malam kau bisa mencari tahu siapa yang sebenarnya sekadar ingin didoakan.';
    }

    var allEndings = [
      { id: 'subuh_selamat', lbl: '1. Azan Subuh' },
      { id: 'penjaga_garam', lbl: '2. Doa Garam' },
      { id: 'malam_kliwon',  lbl: '3. Jumat Kliwon' }
    ];
    elWinEndingsBar.innerHTML = allEndings.map(function (e) {
      var got = sv.endings.indexOf(e.id) !== -1;
      return '<span class="ending-chip' + (got ? ' got' : '') + '">' + e.lbl + '</span>';
    }).join('');

    elWinStats.textContent =
      'omzet ' + formatRp(state.omzet) + ' • tenang ' + Math.round(state.sanity) + '% • ' +
      state.humansServed + ' warga • ' + state.ghostsBanished + ' arwah';

    if (window.WarungIndieSDK && window.WarungIndieSDK.trackMedal && state.hardMode) {
      window.WarungIndieSDK.trackMedal('angkringan_kliwon', 'Penjaga Angkringan Jumat Kliwon');
    }

    elHudTop.hidden = true;
    elEnvStrip.hidden = true;
    elCartDeck.hidden = true;
    scrWin.hidden = false;
    refreshStartMeta();
  }

  // ==================== UPDATE LOOP (Runs on Start Screen & Gameplay!) ====================
  function updateParticles(dt) {
    // Rain drizzle streaks
    for (var i = 0; i < rainDrops.length; i++) {
      var r = rainDrops[i];
      r.y += r.spd * dt;
      r.x -= r.spd * 0.16 * dt;
      if (r.y > H) { r.y = -12; r.x = Math.random() * (W + 40); }
      if (r.x < -10) r.x = W + 10;
    }

    // Rising kettle steam
    for (var j = 0; j < steamPuffs.length; j++) {
      var p = steamPuffs[j];
      p.y -= p.vy * dt;
      p.x += Math.sin(state.time * 2.1 + j) * 5 * dt;
      if (p.y < 138) {
        p.y = 198;
        p.x = 42 + (Math.random() - 0.5) * 7;
        p.a = 0.16 + Math.random() * 0.22;
      }
    }

    // Salt scatter sparks
    for (var k = saltSparks.length - 1; k >= 0; k--) {
      var sp = saltSparks[k];
      sp.x += sp.vx * dt;
      sp.y += sp.vy * dt;
      sp.vy += 84 * dt;
      sp.life -= dt;
      if (sp.life <= 0) saltSparks.splice(k, 1);
    }
  }

  function update(dt) {
    state.time += dt;
    updateParticles(dt);

    // Gyro subtle look sway
    if (gyroSensor && gyroSensor.isEnabled && gyroSensor.isEnabled()) {
      var g = gyroSensor.sample();
      state.lookTargetX = clamp(g.x * 1.1, -1, 1);
    }
    state.lookX += (state.lookTargetX - state.lookX) * Math.min(1, dt * 6);

    if (state.darkBlind > 0) state.darkBlind = Math.max(0, state.darkBlind - dt * 0.42);
    if (state.flashBoost > 0) state.flashBoost = Math.max(0, state.flashBoost - dt * 2.8);
    if (state.saltRevealTimer > 0) state.saltRevealTimer = Math.max(0, state.saltRevealTimer - dt);

    if (state.phase === 'dawning') {
      state.dawnAmt = clamp(state.dawnAmt + dt * 0.42, 0, 1);
      if (state.dawnAmt >= 1) {
        triggerVictory();
      }
      return;
    }

    if (state.phase !== 'playing') {
      // Gentle start-screen idle ambience bulb sway
      state.bulbIntensity = 0.92 + Math.sin(state.time * 3.1) * 0.05;
      return;
    }

    // Hold-to-Pull Tarp progress (with setPointerCapture)
    if (state.tarpHoldActive && state.flow === 'waiting') {
      state.tarpHoldProg = clamp(state.tarpHoldProg + dt / 0.34, 0, 1);
      elTarpBar.style.width = (state.tarpHoldProg * 100).toFixed(0) + '%';
      if (state.tarpHoldProg >= 1) {
        onBanishCustomer();
        return;
      }
    } else if (state.tarpHoldProg > 0) {
      state.tarpHoldProg = Math.max(0, state.tarpHoldProg - dt * 3.5);
      elTarpBar.style.width = (state.tarpHoldProg * 100).toFixed(0) + '%';
    }

    // Optional Microphone Sensor: loud sound agitates ghost customers!
    if (micSensor && micSensor.isEnabled && micSensor.isEnabled()) {
      var ms = micSensor.sample(dt);
      elMicLiveDot.hidden = false;
      elMicLiveDot.classList.toggle('hot', ms.spiked || ms.level > 0.42);
      if (ms.spiked && state.flow === 'waiting' && state.current && state.current.isGhost) {
        state.patience = clamp(state.patience - 0.14, 0, 1);
        triggerShake(false);
        showToast('suaramu terdengar... ia mencondongkan kepala lebih dekat', 'danger', 1600);
        if (window.WarungAudio) window.WarungAudio.playBulbFlicker(true);
      }
    }

    // Dynamic tension calculation
    var targetTension = 0.14 + (state.custIndex / state.totalCustomers) * 0.24;
    if (state.current && state.current.isGhost) {
      targetTension += 0.34 + (1 - state.patience) * 0.28;
      if (state.camMode !== 'normal') targetTension += 0.12;
    }
    if (state.sanity < 45) targetTension += 0.22;
    state.tension += (clamp(targetTension, 0, 1) - state.tension) * Math.min(1, dt * 3);

    if (window.WarungAudio) {
      window.WarungAudio.setTension(state.tension);
      window.WarungAudio.updateHeartbeat(dt, state.tension);
    }

    // Peripheral cemetery shadow fake-out
    state.periphTimer -= dt;
    if (state.periphTimer <= 0) {
      state.periphTimer = 9 + Math.random() * 11;
      if (state.tension > 0.25 && state.camMode === 'normal') {
        state.periphVis = 1.0;
        state.periphSide = Math.random() < 0.5 ? -1 : 1;
      }
    }
    if (state.periphVis > 0) {
      state.periphVis = Math.max(0, state.periphVis - dt * 0.55);
    }

    // Bulb flickering logic
    if (state.bulbDeadTimer > 0) {
      state.bulbDeadTimer = Math.max(0, state.bulbDeadTimer - dt);
      state.bulbIntensity = 0.03;
    } else if (state.current && state.current.isGhost && (state.flow === 'entering' || state.flow === 'waiting')) {
      state.bulbFlickerTimer -= dt;
      if (state.bulbFlickerTimer <= 0) {
        state.bulbFlickerTimer = 0.09 + Math.random() * 0.34;
        state.bulbIntensity = Math.random() < 0.34 ? (0.16 + Math.random() * 0.34) : (0.76 + Math.random() * 0.24);
        if (state.bulbIntensity < 0.30 && Math.random() < 0.32 && window.WarungAudio) {
          window.WarungAudio.playBulbFlicker(false);
        }
      }
    } else {
      // Psychological fake-out: occasional single wind-flicker even for tired humans!
      if (state.current && !state.current.isGhost && !state.humanFakeFlickerDone && state.flow === 'waiting' && state.patience < 0.78 && Math.random() < 0.015) {
        state.humanFakeFlickerDone = true;
        state.bulbIntensity = 0.34;
        if (window.WarungAudio) window.WarungAudio.playBulbFlicker(false);
      } else {
        state.bulbIntensity += (1 - state.bulbIntensity) * Math.min(1, dt * 6);
      }
    }

    // False paranoia acoustic cues behind the cart
    state.falseCueCooldown -= dt;
    if (state.falseCueCooldown <= 0) {
      state.falseCueCooldown = 14 + Math.random() * 14;
      if (state.tension > 0.30 && window.WarungAudio) {
        var kinds = ['step_behind', 'creak', 'handle'];
        window.WarungAudio.playFalseCue(kinds[Math.floor(Math.random() * kinds.length)]);
      }
    }

    // Customer flow state machine
    if (state.flow === 'idle') {
      state.flowTimer -= dt;
      if (state.flowTimer <= 0) {
        spawnNextCustomer();
      }
    } else if (state.flow === 'entering') {
      state.enterProgress = clamp(state.enterProgress + dt * 0.78, 0, 1);
      if (state.enterProgress >= 1) {
        onCustomerSeated();
      }
    } else if (state.flow === 'waiting') {
      state.patience = clamp(state.patience - dt / state.maxPatience, 0, 1);
      elPatienceFill.style.width = (state.patience * 100).toFixed(1) + '%';

      if (!state.followUpShown && state.patience < 0.60 && state.current && !state.current.isGhost && state.current.followUp) {
        state.followUpShown = true;
        elCustDialogue.textContent = '"' + state.current.followUp + '"';
      }

      if (state.current && state.current.isGhost) {
        state.whisperCooldown -= dt;
        if (state.whisperCooldown <= 0) {
          state.whisperCooldown = 5.2 + Math.random() * 4.2;
          if (window.WarungAudio) {
            var vKind = state.current.portraitKind === 'kuntilanak'
              ? (Math.random() < 0.45 ? 'kuntilanak_laugh' : 'whisper_close')
              : (Math.random() < 0.5 ? 'whisper_close' : 'guttural_groan');
            window.WarungAudio.playVocal(vKind, (Math.random() * 1.6) - 0.8, 0.1, 0.3, 0.65);
          }
        }
        // Staring closely at ghost face slowly drains sanity after 2.6s
        if (state.camMode === 'money') {
          state.moneyStareTime += dt;
          if (state.moneyStareTime > 2.6) {
            state.sanity = clamp(state.sanity - dt * 3.6, 0, 100);
            updateHUD();
            if (state.sanity <= 0) {
              triggerGameOver(
                'terhipnotis tatapan kosong',
                'kamu terlalu lama menatap wajah ' + state.current.name + ' dari dekat sampai lupa berkedip.',
                'setelah melihat uang yang ganjil, segera kembali dan tutup terpal.',
                state.current.portraitKind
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
      var p = 1 - clamp(state.flowTimer / 1.85, 0, 1);
      if (p < 0.34) state.tarpDrop = p / 0.34;
      else if (p < 0.72) state.tarpDrop = 1;
      else state.tarpDrop = 1 - ((p - 0.72) / 0.28);
      if (state.flowTimer <= 0) {
        finishCurrentCustomer();
      }
    } else if (state.flow === 'dread_beat') {
      state.flowTimer -= dt;
      if (state.flowTimer <= 0) {
        executeLungingScare();
      }
    } else if (state.flow === 'scare') {
      state.flowTimer -= dt;
      state.scareProg = clamp(1 - (state.flowTimer / 1.15), 0, 1);
      if (state.flowTimer <= 0) {
        if (state.sanity <= 0 && state.scareCause) {
          triggerGameOver(
            state.scareCause.title,
            state.scareCause.reason,
            state.scareCause.tip,
            state.scareCause.portraitKind
          );
        } else {
          finishCurrentCustomer();
        }
      }
    } else if (state.flow === 'leaving') {
      state.flowTimer -= dt;
      state.enterProgress = clamp(state.enterProgress - dt * 0.9, 0, 1);
      if (state.flowTimer <= 0) {
        finishCurrentCustomer();
      }
    }
  }

  // ==================== ARTISANAL PER-PIXEL RENDERER (240x380) ====================
  function render() {
    var t = state.time;

    // 3-Frame Lunging Jumpscare directly on display canvas!
    if (state.flow === 'scare' && HA && HA.drawLungingScare) {
      var kind = (state.scareCause && state.scareCause.portraitKind) || 'kuntilanak';
      HA.drawLungingScare(ctx, W, H, kind, state.scareProg);
      return;
    }

    sctx.clearRect(0, 0, W, H);

    var light = clamp(state.bulbIntensity, 0.04, 1);
    var bulbSway = Math.sin(t * 1.38) * 11;
    var camPan = state.lookX * 14;
    var beamCx = W * 0.5 + bulbSway * 0.7 - camPan * 0.4;
    var beamCy = state.phase === 'start' ? 186 : 162;
    var beamRadius = 184;
    var beamPower = 1.06 * light;
    var ambient = 0.16 + state.dawnAmt * 0.36;
    var emissiveBoxes = null;

    if (state.camMode === 'feet') {
      drawFeetScene(sctx, t, camPan);
      beamCx = W * 0.5 + Math.sin(t * 2.0) * 6 - camPan * 0.6;
      beamCy = 182;
      beamRadius = 124;
      beamPower = 0.96;
      ambient = 0.09;
    } else if (state.camMode === 'money') {
      drawMoneyFaceScene(sctx, t, light, camPan);
      beamCx = W * 0.5 + bulbSway * 0.4;
      beamCy = 172;
      beamRadius = 152;
      beamPower = 1.04 * light;
      ambient = 0.12;
    } else {
      drawCounterScene(sctx, t, light, bulbSway, camPan);
      // Tight emissive cores strictly inside charcoal mouth & filament (zero visible square box!)
      emissiveBoxes = [
        { x: 31, y: 216, w: 21, h: 7, boost: 0.65 + Math.sin(t * 5.2) * 0.16 },
        { x: Math.round(W * 0.5 + bulbSway - camPan * 0.2 - 3), y: 53, w: 6, h: 6, boost: 0.85 * light }
      ];
    }

    // Blue tarpaulin drop curtain when banishing
    if (state.tarpDrop > 0.01) {
      drawTarpCurtain(sctx, t, state.tarpDrop);
      beamPower *= (1 - state.tarpDrop * 0.55);
    }

    // 0.35s Vacuum Dread-Beat: pitch black cart with two faint glinting eyes right across the counter!
    if (state.flow === 'dread_beat') {
      sctx.fillStyle = 'rgba(2, 2, 3, 0.90)';
      sctx.fillRect(0, 0, W, H);
      sctx.fillStyle = '#f2ede4';
      sctx.fillRect(W * 0.5 - 11, 114, 2, 2);
      sctx.fillRect(W * 0.5 + 9, 114, 2, 2);
      beamPower = 0.06;
      ambient = 0.03;
      emissiveBoxes = [{ x: W * 0.5 - 18, y: 106, w: 36, h: 18, boost: 0.85 }];
    }

    // Volumetric floating dust / ember ash motes
    if (HA && HA.updateAndDrawDust && state.flow !== 'dread_beat') {
      HA.updateAndDrawDust(sctx, dustMotes, 0.016, t, W, H, 'rgba(232, 198, 146, 0.42)');
    }

    // Per-pixel Artisanal Night Pass (Warm candle/tungsten gerobak glow + Bayer 4x4 dither + RGB chroma!)
    if (HA && HA.renderNightPass) {
      var panic = clamp((100 - state.sanity) / 100 * 0.55 + state.tension * 0.55, 0, 1);
      var chroma = state.flow === 'dread_beat' ? 2 : (state.saltRevealTimer > 0 || panic > 0.60 ? 1 : 0);
      HA.renderNightPass(sctx, ctx, outImg, {
        mode: state.dawnAmt > 0.45 ? 'flashlight' : 'candle',
        beamCx: beamCx,
        beamCy: beamCy,
        beamRadius: beamRadius,
        beamPower: beamPower,
        ambient: ambient,
        flash: state.flashBoost,
        darkBlind: state.darkBlind,
        panic: panic,
        chromaShift: chroma,
        time: t,
        emissiveBoxes: emissiveBoxes
      });
    } else {
      ctx.drawImage(sceneCanvas, 0, 0);
    }
  }

  // ==================== 1. MAIN COUNTER POV (240 x 380) ====================
  function drawCounterScene(g, t, light, bulbSway, camPan) {
    // Sky & misty Jogja roadside backdrop (shifts to predawn blue-amber at 04:30)
    var sky = g.createLinearGradient(0, 0, 0, 220);
    if (state.dawnAmt > 0.01) {
      var d = state.dawnAmt;
      sky.addColorStop(0, 'rgb(' + Math.round(14 + d * 36) + ',' + Math.round(18 + d * 54) + ',' + Math.round(28 + d * 78) + ')');
      sky.addColorStop(0.65, 'rgb(' + Math.round(24 + d * 68) + ',' + Math.round(28 + d * 66) + ',' + Math.round(34 + d * 58) + ')');
      sky.addColorStop(1, '#181412');
    } else {
      sky.addColorStop(0, '#0a0d14');
      sky.addColorStop(0.55, '#171d24');
      sky.addColorStop(1, '#16120e');
    }
    g.fillStyle = sky;
    g.fillRect(0, 0, W, H);

    // Distant dim yellow roadside streetlight in the drizzle
    var lampX = 198 - camPan * 0.5;
    var lampG = g.createRadialGradient(lampX, 74, 2, lampX, 74, 48);
    lampG.addColorStop(0, 'rgba(235, 184, 96, 0.34)');
    lampG.addColorStop(1, 'rgba(20, 18, 14, 0)');
    g.fillStyle = lampG;
    g.fillRect(lampX - 50, 24, 100, 100);
    g.fillStyle = '#1b1d20';
    g.fillRect(lampX - 1, 74, 2, 118);

    // Crumbling cemetery wall & mossy tombstones (nisan) behind the road
    var sway = Math.sin(t * 0.7) * 2.5;
    g.fillStyle = '#14171a';
    g.fillRect(0, 152, W, 42);
    if (texStone) {
      g.save();
      g.globalAlpha = 0.22;
      g.drawImage(texStone, 0, 152, W, 42);
      g.restore();
    }

    // Crooked old Javanese nisan silhouettes
    var nisans = [
      { x: 34, y: 136, w: 10, h: 24, r: -0.09 },
      { x: 64, y: 142, w: 9, h: 18, r: 0.08 },
      { x: 174, y: 140, w: 10, h: 20, r: -0.06 },
      { x: 206, y: 134, w: 11, h: 26, r: 0.10 }
    ];
    g.fillStyle = '#252b30';
    for (var n = 0; n < nisans.length; n++) {
      var ns = nisans[n];
      g.save();
      g.translate(ns.x - camPan * 0.35, ns.y);
      g.rotate(ns.r);
      g.beginPath();
      g.moveTo(-ns.w * 0.5, ns.h);
      g.lineTo(-ns.w * 0.45, 4);
      g.quadraticCurveTo(0, -5, ns.w * 0.45, 4);
      g.lineTo(ns.w * 0.5, ns.h);
      g.closePath();
      g.fill();
      g.restore();
    }

    // Gnarled kamboja (left) & beringin canopy (right)
    g.fillStyle = '#090c0f';
    g.beginPath();
    g.moveTo(8 - camPan * 0.4, 192);
    g.lineTo(18 - camPan * 0.4, 108);
    g.lineTo(0, 74);
    g.lineTo(24 - camPan * 0.4, 92);
    g.lineTo(42 + sway - camPan * 0.4, 54);
    g.lineTo(34 - camPan * 0.4, 106);
    g.lineTo(54 + sway - camPan * 0.4, 92);
    g.lineTo(30 - camPan * 0.4, 128);
    g.lineTo(28 - camPan * 0.4, 192);
    g.closePath();
    g.fill();

    g.beginPath();
    g.moveTo(W - 22 - camPan * 0.4, 192);
    g.lineTo(W - 20 - camPan * 0.4, 102);
    g.quadraticCurveTo(W - 64 + sway - camPan * 0.4, 70, W - 56 - camPan * 0.4, 34);
    g.lineTo(W, 28);
    g.lineTo(W, 192);
    g.closePath();
    g.fill();

    // Peripheral fleeting figure standing by cemetery tree outside the tarp!
    if (state.periphVis > 0.05 && HA && HA.bakePortrait) {
      var pSpr = HA.bakePortrait('shadow', Math.floor(t * 6) % 2, { w: 64, h: 84 });
      var px = state.periphSide < 0 ? 22 : W - 74;
      g.save();
      g.globalAlpha = state.periphVis * 0.62;
      g.drawImage(pSpr, px - camPan * 0.4, 106, 52, 68);
      g.restore();
    }

    // Slanting drizzle streaks outside the tarpaulin
    g.strokeStyle = 'rgba(182, 196, 212, 0.24)';
    g.lineWidth = 1;
    g.beginPath();
    for (var ri = 0; ri < rainDrops.length; ri++) {
      var rd = rainDrops[ri];
      if (rd.y < 194) {
        g.moveTo(rd.x, rd.y);
        g.lineTo(rd.x - rd.len * 0.16, rd.y + rd.len);
      }
    }
    g.stroke();

    // Low cemetery mist band
    var mistG = g.createLinearGradient(0, 146, 0, 196);
    mistG.addColorStop(0, 'rgba(154, 168, 178, 0)');
    mistG.addColorStop(0.55, 'rgba(154, 168, 178, 0.14)');
    mistG.addColorStop(1, 'rgba(18, 14, 10, 0.35)');
    g.fillStyle = mistG;
    g.fillRect(0, 146, W, 50);

    // Side wooden gerobak posts
    g.fillStyle = '#362314';
    g.fillRect(0, 26, 12, H);
    g.fillRect(W - 12, 26, 12, H);
    if (texWood) {
      g.save();
      g.globalAlpha = 0.55;
      g.drawImage(texWood, 0, 0, 12, 140, 0, 26, 12, 240);
      g.drawImage(texWood, 20, 0, 12, 140, W - 12, 26, 12, 240);
      g.restore();
    }

    // Customer standing/seated right across the wooden counter!
    if (state.current && state.enterProgress > 0.02) {
      drawCustomerAtCounter(g, t, state.current, light, camPan);
    }

    // Blue-orange striped plastic tarpaulin awning overhead (Terpal)
    drawTopTarpAwning(g, t, light);

    // Swaying hanging 5-watt tungsten bulb cord & filament
    var bulbX = W * 0.5 + bulbSway - camPan * 0.2;
    var bulbY = 56;
    g.strokeStyle = '#181410';
    g.lineWidth = 1.5;
    g.beginPath();
    g.moveTo(W * 0.5 - camPan * 0.2, 26);
    g.quadraticCurveTo(W * 0.5 + bulbSway * 0.4 - camPan * 0.2, 40, bulbX, bulbY - 5);
    g.stroke();

    g.fillStyle = '#382f26';
    g.fillRect(bulbX - 3, bulbY - 8, 6, 5);
    g.fillStyle = light > 0.2 ? '#ffe59e' : '#3a3026';
    g.beginPath();
    g.arc(bulbX, bulbY, 5, 0, Math.PI * 2);
    g.fill();
    if (light > 0.3) {
      g.fillStyle = '#fffaf0';
      g.beginPath();
      g.arc(bulbX, bulbY, 2.2, 0, Math.PI * 2);
      g.fill();
    }

    // Foreground Wooden Gerobak Counter + Charcoal Anglo + Ceret + Nasi Kucing + Sate + Saucer + Jars
    drawGerobakForeground(g, t, light, camPan);
  }

  function drawTopTarpAwning(g, t, light) {
    var ripple = Math.sin(t * 2.2) * 2.2;
    var grad = g.createLinearGradient(0, 0, 0, 40);
    grad.addColorStop(0, '#143252');
    grad.addColorStop(0.65, '#255c8f');
    grad.addColorStop(1, '#163554');
    g.fillStyle = grad;
    g.beginPath();
    g.moveTo(0, 0);
    g.lineTo(W, 0);
    g.lineTo(W, 33 + ripple);
    g.quadraticCurveTo(W * 0.72, 41 - ripple, W * 0.5, 34 + ripple * 0.6);
    g.quadraticCurveTo(W * 0.26, 28 + ripple, 0, 36 - ripple * 0.5);
    g.closePath();
    g.fill();

    // Subtle weathered orange plastic trim stripe along tarp edge (authentic Javanese terpal!)
    g.strokeStyle = 'rgba(218, 114, 42, 0.52)';
    g.lineWidth = 2;
    g.beginPath();
    g.moveTo(0, 35 - ripple * 0.5);
    g.quadraticCurveTo(W * 0.26, 27 + ripple, W * 0.5, 33 + ripple * 0.6);
    g.quadraticCurveTo(W * 0.72, 40 - ripple, W, 32 + ripple);
    g.stroke();
  }

  function drawCustomerAtCounter(g, t, cust, light, camPan) {
    var cx = W * 0.52 - camPan * 0.55;
    var slideX = (1 - state.enterProgress) * -78;
    var baseY = 194;
    var breath = Math.sin(t * (cust.isGhost ? 1.1 : 2.3)) * 1.4;

    // Supernatural customer true nature flickers through in 2-frame 6 FPS chiaroscuro!
    var trueFormAlpha = 0;
    if (cust.isGhost) {
      if (state.saltRevealTimer > 0) {
        trueFormAlpha = 0.96;
      } else if (light < 0.36) {
        trueFormAlpha = 0.90;
      } else if (state.inspectedFeet || state.inspectedMoney) {
        trueFormAlpha = 0.45 + (Math.sin(t * 7.0) > 0.5 ? 0.38 : 0);
      } else {
        var swingPeak = Math.abs(Math.sin(t * 1.38));
        trueFormAlpha = swingPeak > 0.90 ? 0.48 : 0.16;
      }
    }

    g.save();
    g.translate(cx + slideX, baseY + breath);
    if (cust.isGhost) {
      var stut = Math.floor(t * 6) / 6;
      g.rotate(0.042 + Math.sin(stut * 3.1) * 0.022);
    }

    if (cust.isGhost && trueFormAlpha > 0.42 && HA && HA.bakePortrait) {
      // Shaded dark shoulders supporting the 6 FPS chiaroscuro ghost portrait
      g.fillStyle = '#141212';
      g.beginPath();
      g.moveTo(-36, 12);
      g.quadraticCurveTo(-32, -32, -14, -40);
      g.lineTo(14, -40);
      g.quadraticCurveTo(32, -32, 36, 12);
      g.closePath();
      g.fill();

      var frame = Math.floor(t * 6) % 2;
      var pSp = HA.bakePortrait(cust.portraitKind || 'kuntilanak', frame, { w: 96, h: 124 });
      g.save();
      g.globalAlpha = clamp(trueFormAlpha, 0, 1);
      g.drawImage(pSp, -44, -114, 88, 112);
      g.restore();
    } else {
      // Per-pixel anatomical chiaroscuro human / disguised guest portrait!
      var hSp = bakeHumanPortrait(cust, false);
      g.drawImage(hSp, -46, -108, 92, 118);

      // Subtle uncanny 6 FPS ghost overlay bleeding through disguise!
      if (cust.isGhost && HA && HA.bakePortrait) {
        var fSub = Math.floor(t * 6) % 2;
        var spSub = HA.bakePortrait(cust.portraitKind || 'kuntilanak', fSub, { w: 96, h: 124 });
        g.save();
        g.globalAlpha = trueFormAlpha;
        g.drawImage(spSub, -42, -112, 84, 108);
        g.restore();
      }
    }

    // Cold breath vapor in midnight drizzle for real humans!
    if (!cust.isGhost && Math.sin(t * 1.6) > 0.35) {
      var brA = (Math.sin(t * 1.6) - 0.35) * 0.22;
      g.fillStyle = 'rgba(218, 224, 228, ' + brA.toFixed(3) + ')';
      g.beginPath();
      g.arc(3, -52 - (Math.sin(t * 1.6) * 5), 4.5, 0, Math.PI * 2);
      g.fill();
    }

    g.restore();
  }

  function drawGerobakForeground(g, t, light, camPan) {
    var topY = 192;

    // Baked wood plank gerobak counter top & apron
    if (texWood) {
      g.drawImage(texWood, 0, 0, W, 140, 0, topY, W, H - topY);
    } else {
      g.fillStyle = '#3b2615';
      g.fillRect(0, topY, W, H - topY);
    }

    // Depth shading on counter surface
    var wg = g.createLinearGradient(0, topY, 0, H);
    wg.addColorStop(0, 'rgba(240, 178, 92, ' + (0.16 * light).toFixed(2) + ')');
    wg.addColorStop(0.16, 'rgba(18, 11, 6, 0.25)');
    wg.addColorStop(0.45, 'rgba(8, 5, 3, 0.72)');
    wg.addColorStop(1, 'rgba(2, 2, 2, 0.96)');
    g.fillStyle = wg;
    g.fillRect(0, topY, W, H - topY);

    // Counter wood trim lip & plank seam
    g.fillStyle = 'rgba(248, 198, 116, ' + (0.28 * light).toFixed(2) + ')';
    g.fillRect(0, topY, W, 2);
    g.fillStyle = '#120b06';
    g.fillRect(0, topY + 46, W, 3);

    // LEFT: Glowing Charcoal Brazier (Anglo Arang) + Blackened Kettle (Ceret)
    var emberPulse = 0.74 + 0.26 * Math.sin(t * 5.2);
    var emberG = g.createRadialGradient(42, topY + 26, 2, 42, topY + 26, 30);
    emberG.addColorStop(0, 'rgba(255, 118, 36, ' + (0.9 * emberPulse).toFixed(2) + ')');
    emberG.addColorStop(0.55, 'rgba(218, 68, 18, ' + (0.36 * emberPulse).toFixed(2) + ')');
    emberG.addColorStop(1, 'rgba(255, 60, 10, 0)');
    g.fillStyle = emberG;
    g.fillRect(10, topY - 2, 68, 58);

    // Clay anglo stove
    g.fillStyle = '#3d281f';
    g.fillRect(24, topY + 14, 36, 24);
    g.fillStyle = '#1d120d';
    g.fillRect(30, topY + 23, 24, 9);
    // Hot glowing charcoal chunks inside anglo mouth
    g.fillStyle = 'rgba(255, 132, 42, ' + (0.92 * emberPulse).toFixed(2) + ')';
    g.fillRect(32, topY + 25, 8, 5);
    g.fillStyle = 'rgba(255, 188, 74, ' + (0.85 * emberPulse).toFixed(2) + ')';
    g.fillRect(42, topY + 26, 9, 4);

    // Soot-blackened aluminum kettle (Ceret)
    var ketG = g.createLinearGradient(28, topY - 4, 56, topY + 14);
    ketG.addColorStop(0, '#9ba2a8');
    ketG.addColorStop(0.55, '#595d62');
    ketG.addColorStop(1, '#1d1c1b');
    g.fillStyle = ketG;
    g.beginPath();
    g.ellipse(42, topY + 7, 16, 10, 0, 0, Math.PI * 2);
    g.fill();
    g.fillStyle = '#8b9198';
    g.fillRect(34, topY - 5, 16, 5);
    // Kettle spout
    g.strokeStyle = '#7e848a';
    g.lineWidth = 3;
    g.beginPath();
    g.moveTo(56, topY + 6);
    g.lineTo(65, topY - 3);
    g.stroke();

    // Rising kettle steam wisps
    for (var i = 0; i < steamPuffs.length; i++) {
      var p = steamPuffs[i];
      var a = clamp((p.y - 138) / 60, 0, 1) * p.a;
      g.fillStyle = 'rgba(232, 226, 214, ' + a.toFixed(3) + ')';
      g.beginPath();
      g.arc(p.x, p.y, p.r, 0, Math.PI * 2);
      g.fill();
    }

    // CENTER-LEFT: Authentic Angkringan Banana-Leaf Nasi Kucing & Sate Usus Tray!
    g.fillStyle = 'rgba(0, 0, 0, 0.42)';
    g.fillRect(79, topY + 24, 55, 19);
    g.fillStyle = '#4f3a22';
    g.fillRect(78, topY + 22, 54, 18);
    g.strokeStyle = '#261a0e';
    g.strokeRect(78, topY + 22, 54, 18);
    // Wrapped banana-leaf nasi kucing packets
    g.fillStyle = '#38522d';
    g.fillRect(82, topY + 16, 18, 12);
    g.fillRect(102, topY + 17, 18, 11);
    g.fillStyle = '#527042';
    g.fillRect(84, topY + 17, 14, 3);
    g.fillRect(104, topY + 18, 14, 3);
    // Skewers of sate usus / telur puyuh
    g.strokeStyle = '#b59a6e';
    g.lineWidth = 1;
    for (var sk = 0; sk < 3; sk++) {
      g.beginPath();
      g.moveTo(82 + sk * 15, topY + 36);
      g.lineTo(94 + sk * 15, topY + 29);
      g.stroke();
      g.fillStyle = '#7d4420';
      g.fillRect(85 + sk * 15, topY + 31, 6, 4);
    }

    // RIGHT: Grounding shadows + Two glass kerupuk jars (Toples Kerupuk)
    g.fillStyle = 'rgba(0, 0, 0, 0.44)';
    g.fillRect(W - 55, topY + 6, 22, 4);
    g.fillRect(W - 31, topY + 6, 20, 4);
    drawKerupukJar(g, W - 54, topY - 22, 20, 30, '#a83430');
    drawKerupukJar(g, W - 30, topY - 18, 18, 26, '#23598c');

    // CENTER-RIGHT: Chipped enamel payment saucer when customer is seated
    if (state.current && (state.flow === 'waiting' || state.flow === 'serving')) {
      g.fillStyle = 'rgba(0, 0, 0, 0.45)';
      g.beginPath();
      g.ellipse(155, topY + 24, 20, 6.5, 0, 0, Math.PI * 2);
      g.fill();
      g.fillStyle = '#261d16';
      g.beginPath();
      g.ellipse(154, topY + 22, 19, 6, 0, 0, Math.PI * 2);
      g.fill();
      g.strokeStyle = '#6c7c74';
      g.lineWidth = 1;
      g.beginPath();
      g.ellipse(154, topY + 21, 17, 5, 0, 0, Math.PI * 2);
      g.stroke();

      // Tiny muted silhouette of payment (must press CEK BAYAR to inspect!)
      g.fillStyle = state.current.moneyType === 'leaf'
        ? '#594724'
        : (state.current.moneyType === 'newspaper' ? '#8c8369' : '#657363');
      g.fillRect(144, topY + 18, 20, 6);
    }

    // CENTER: Served warm glass / mie bowl sliding across counter
    if (state.flow === 'serving' && state.servedMenuId) {
      var m = MENU_INFO[state.servedMenuId];
      var prog = clamp(1 - (state.flowTimer / 1.65), 0, 1);
      var cupY = topY + 34 - prog * 18;
      g.fillStyle = 'rgba(0, 0, 0, 0.46)';
      g.beginPath();
      g.ellipse(123, cupY + 4, 11, 3.5, 0, 0, Math.PI * 2);
      g.fill();
      g.fillStyle = m.cup;
      g.fillRect(114, cupY - 12, 18, 16);
      g.fillStyle = state.servedWithSalt ? '#9bd4cc' : m.liquid;
      g.fillRect(116, cupY - 10, 14, 4);
    }

    // Salt scatter glowing sparks
    for (var s = 0; s < saltSparks.length; s++) {
      var sp = saltSparks[s];
      g.fillStyle = 'rgba(246, 238, 214, ' + clamp(sp.life, 0, 1).toFixed(2) + ')';
      g.fillRect(sp.x | 0, sp.y | 0, 2, 2);
    }
  }

  function drawKerupukJar(g, x, y, w, h, lidColor) {
    g.fillStyle = 'rgba(205, 220, 228, 0.16)';
    g.fillRect(x, y + 5, w, h - 5);
    g.fillStyle = 'rgba(218, 198, 162, 0.45)';
    g.beginPath();
    g.arc(x + w * 0.38, y + h - 8, 4, 0, Math.PI * 2);
    g.arc(x + w * 0.66, y + h - 12, 3.8, 0, Math.PI * 2);
    g.arc(x + w * 0.48, y + h - 17, 3.5, 0, Math.PI * 2);
    g.fill();
    g.fillStyle = lidColor;
    g.fillRect(x + 1, y, w - 2, 5);
    g.strokeStyle = 'rgba(255, 255, 255, 0.2)';
    g.strokeRect(x, y + 5, w, h - 5);
  }

  // ==================== 2. INTIP KOLONG MEJA (Under-Counter Feet View) ====================
  function drawFeetScene(g, t, camPan) {
    g.fillStyle = '#070605';
    g.fillRect(0, 0, W, H);

    // Top underside wooden planks of counter
    if (texWood) {
      g.drawImage(texWood, 0, 0, W, 74, 0, 0, W, 74);
    } else {
      g.fillStyle = '#24170e';
      g.fillRect(0, 0, W, 74);
    }
    g.fillStyle = 'rgba(5, 3, 2, 0.62)';
    g.fillRect(0, 0, W, 74);

    // Wet roadside asphalt & muddy soil
    var groundY = 204;
    if (texRoad) {
      g.drawImage(texRoad, 0, 0, W, 170, 0, groundY - 22, W, H - groundY + 22);
    }
    var gGrad = g.createLinearGradient(0, groundY - 24, 0, H);
    gGrad.addColorStop(0, 'rgba(10, 9, 8, 0.92)');
    gGrad.addColorStop(0.28, 'rgba(24, 21, 18, 0.46)');
    gGrad.addColorStop(1, 'rgba(4, 3, 3, 0.95)');
    g.fillStyle = gGrad;
    g.fillRect(0, groundY - 24, W, H - groundY + 24);

    // Wooden bench legs & crossbar framing view
    g.fillStyle = '#2e1e12';
    g.fillRect(20, 62, 16, 168);
    g.fillRect(W - 36, 62, 16, 168);
    g.fillRect(16, 86, W - 32, 12);

    // Wet ground horizon sheen line
    g.strokeStyle = 'rgba(196, 172, 134, 0.24)';
    g.lineWidth = 1;
    g.beginPath();
    g.moveTo(26, groundY + 12);
    g.lineTo(W - 26, groundY + 12);
    g.stroke();

    if (!state.current) return;
    var cust = state.current;
    var fType = cust.feetType;
    var cx = W * 0.5 - camPan * 0.45;

    if (fType === 'floating') {
      // 6 FPS eerie hovering gaunt pale legs & toes 15cm above wet asphalt!
      var stut = Math.floor(t * 6) / 6;
      var hoverY = Math.sin(stut * 3.8) * 3.5;
      var footY = groundY - 34 + hoverY;

      // Empty diffuse shadow far below floating feet
      g.fillStyle = 'rgba(0, 0, 0, 0.56)';
      g.beginPath();
      g.ellipse(cx, groundY + 14, 30, 5.5, 0, 0, Math.PI * 2);
      g.fill();

      // Organic draped tattered kebaya/gown hem with chiaroscuro folds
      var hemG = g.createLinearGradient(cx - 38, 68, cx + 38, 122);
      hemG.addColorStop(0, '#1f2224');
      hemG.addColorStop(0.45, '#4e5256');
      hemG.addColorStop(0.85, '#2b2e30');
      hemG.addColorStop(1, '#141618');
      g.fillStyle = hemG;
      g.beginPath();
      g.moveTo(cx - 34, 68);
      g.lineTo(cx + 34, 68);
      g.lineTo(cx + 40, 114);
      g.lineTo(cx + 26, 120);
      g.lineTo(cx + 14, 111);
      g.lineTo(cx + 2, 122);
      g.lineTo(cx - 12, 112);
      g.lineTo(cx - 24, 121);
      g.lineTo(cx - 38, 113);
      g.closePath();
      g.fill();

      // Deep vertical cloth pleats
      g.fillStyle = 'rgba(6, 6, 8, 0.42)';
      g.fillRect(cx - 20, 72, 5, 44);
      g.fillRect(cx - 3, 72, 6, 46);
      g.fillRect(cx + 15, 72, 5, 42);

      // Anatomically tapered shaded pale gaunt calves, ankles & dangling bare feet!
      function drawFloatingLeg(lx, sign) {
        var lg = g.createLinearGradient(lx - 7, 112, lx + 7, footY + 10);
        lg.addColorStop(0, '#2a2d2b');
        lg.addColorStop(0.35, '#727873');
        lg.addColorStop(0.75, '#595e5a');
        lg.addColorStop(1, '#3b3e3b');
        g.fillStyle = lg;
        g.beginPath();
        g.moveTo(lx - 6, 110);
        g.quadraticCurveTo(lx - 7, 134, lx - 4, footY - 8);
        g.lineTo(lx - 6 + sign * 2, footY + 6);
        g.quadraticCurveTo(lx + sign * 3, footY + 15, lx + 6 + sign * 2, footY + 6);
        g.lineTo(lx + 4, footY - 8);
        g.quadraticCurveTo(lx + 7, 134, lx + 6, 110);
        g.closePath();
        g.fill();

        // Muddy grave dirt streaks on ankles & dangling toes
        g.fillStyle = 'rgba(28, 22, 16, 0.55)';
        g.fillRect(lx - 4, footY - 2, 8, 7);
        // Subtle toe notches
        g.fillStyle = '#202220';
        g.fillRect(lx - 3 + sign, footY + 9, 1, 3);
        g.fillRect(lx + sign, footY + 10, 1, 3);
        g.fillRect(lx + 3 + sign, footY + 9, 1, 3);
      }

      drawFloatingLeg(cx - 14, -1);
      drawFloatingLeg(cx + 14, 1);

      // Subtle dark gap ruler cue between hanging toes and wet asphalt
      g.strokeStyle = 'rgba(205, 58, 66, 0.42)';
      g.setLineDash([3, 3]);
      g.beginPath();
      g.moveTo(cx - 42, footY + 14);
      g.lineTo(cx - 42, groundY + 12);
      g.stroke();
      g.setLineDash([]);

    } else if (fType === 'shroud') {
      var stutS = Math.floor(t * 6) / 6;
      var swayS = Math.sin(stutS * 2.8) * 2.5;
      g.save();
      g.translate(cx + swayS, 0);
      var shG = g.createLinearGradient(-24, 70, 24, 184);
      shG.addColorStop(0, '#a6a394');
      shG.addColorStop(0.65, '#6b6556');
      shG.addColorStop(1, '#362d20');
      g.fillStyle = shG;
      g.beginPath();
      g.moveTo(-26, 68);
      g.quadraticCurveTo(-30, 128, -12, 166);
      g.lineTo(-19, 186);
      g.lineTo(0, 178);
      g.lineTo(19, 186);
      g.lineTo(12, 166);
      g.quadraticCurveTo(30, 128, 26, 68);
      g.closePath();
      g.fill();

      // Tight burial rope tie (tali pocong)
      g.strokeStyle = '#1b150e';
      g.lineWidth = 3.5;
      g.beginPath();
      g.moveTo(-15, 165);
      g.lineTo(15, 165);
      g.stroke();

      // Grave mud stains
      g.fillStyle = 'rgba(46, 26, 14, 0.58)';
      g.fillRect(-14, 124, 28, 36);
      g.restore();

    } else if (fType === 'reversed') {
      // Dark trousers
      g.fillStyle = '#202229';
      g.fillRect(cx - 26, 68, 18, 128);
      g.fillRect(cx + 8, 68, 18, 128);

      // Ground shadows
      g.fillStyle = 'rgba(0, 0, 0, 0.65)';
      g.beginPath();
      g.ellipse(cx - 17, groundY + 12, 18, 5, 0, 0, Math.PI * 2);
      g.ellipse(cx + 17, groundY + 12, 18, 5, 0, 0, Math.PI * 2);
      g.fill();

      // Toes receding backward into dark, blunt shoe heels facing forward!
      g.fillStyle = '#7e8680';
      g.beginPath();
      g.ellipse(cx - 17, groundY - 3, 12, 6, 0, 0, Math.PI * 2);
      g.ellipse(cx + 17, groundY - 3, 12, 6, 0, 0, Math.PI * 2);
      g.fill();
      g.fillStyle = '#382a23';
      g.fillRect(cx - 26, groundY - 1, 18, 14);
      g.fillRect(cx + 8, groundY - 1, 18, 14);
      g.strokeStyle = '#c4464e';
      g.lineWidth = 1.4;
      g.beginPath();
      g.moveTo(cx - 17, groundY); g.lineTo(cx - 17, groundY + 12);
      g.moveTo(cx + 17, groundY); g.lineTo(cx + 17, groundY + 12);
      g.stroke();

    } else {
      // Genuine human shoes / sandals firmly resting on wet asphalt!
      g.fillStyle = '#25211d';
      g.fillRect(cx - 28, 68, 18, 130);
      g.fillRect(cx + 10, 68, 18, 130);

      g.fillStyle = 'rgba(0, 0, 0, 0.72)';
      g.beginPath();
      g.ellipse(cx - 19, groundY + 13, 20, 5, 0, 0, Math.PI * 2);
      g.ellipse(cx + 19, groundY + 13, 20, 5, 0, 0, Math.PI * 2);
      g.fill();

      var shoeColor = '#2c2926';
      var soleColor = '#9b968c';
      if (fType === 'sandals_blue') { shoeColor = '#2864a8'; soleColor = '#cfd4d8'; }
      else if (fType === 'sandals_red') { shoeColor = '#8a2b2b'; soleColor = '#401818'; }
      else if (fType === 'flats') { shoeColor = '#beb8ae'; soleColor = '#4a4642'; }
      else if (fType === 'boots') { shoeColor = '#161618'; soleColor = '#2f2e32'; }
      else if (fType === 'sandals_brown') { shoeColor = '#4d3520'; soleColor = '#24180e'; }

      drawNormalShoe(g, cx - 19, groundY + 2, shoeColor, soleColor, fType.indexOf('sandals') === 0);
      drawNormalShoe(g, cx + 19, groundY + 2, shoeColor, soleColor, fType.indexOf('sandals') === 0);
    }
  }

  function drawNormalShoe(g, x, y, col, sole, isSandal) {
    if (isSandal) {
      g.fillStyle = '#a88162';
      g.beginPath();
      g.ellipse(x, y + 4, 11, 8, 0, 0, Math.PI * 2);
      g.fill();
      g.strokeStyle = col;
      g.lineWidth = 3.5;
      g.beginPath();
      g.moveTo(x - 9, y + 3);
      g.quadraticCurveTo(x, y - 4, x + 9, y + 3);
      g.stroke();
      g.fillStyle = sole;
      g.fillRect(x - 13, y + 8, 26, 3.5);
    } else {
      g.fillStyle = col;
      g.beginPath();
      g.ellipse(x, y + 4, 14, 8, 0, 0, Math.PI * 2);
      g.fill();
      g.fillStyle = sole;
      g.fillRect(x - 14, y + 8, 28, 3.5);
    }
  }

  // ==================== 3. CEK BAYAR & WAJAH (Close-Up Payment + Portrait) ====================
  function drawMoneyFaceScene(g, t, light, camPan) {
    g.fillStyle = '#070606';
    g.fillRect(0, 0, W, H);

    var cust = state.current;
    if (cust) {
      if (cust.isGhost && HA && HA.bakePortrait) {
        // Close-up 2-frame 6 FPS anatomical chiaroscuro ghost portrait!
        var fr = state.moneyStareTime > 2.2 ? 2 : (Math.floor(t * 6) % 2);
        var pSp = HA.bakePortrait(cust.portraitKind || 'kuntilanak', fr, { w: 120, h: 150 });
        g.drawImage(pSp, W * 0.5 - 58 - camPan * 0.35, 34, 116, 145);
      } else {
        // Tired human close-up per-pixel chiaroscuro portrait!
        var hCu = bakeHumanPortrait(cust, true);
        g.drawImage(hCu, W * 0.5 - 58 - camPan * 0.35, 36, 116, 140);
      }
    }

    // Wooden counter slab in middle-lower frame (fully above cart deck!)
    var slabY = 160;
    if (texWood) {
      g.drawImage(texWood, 0, 0, W, 140, 0, slabY, W, H - slabY);
    } else {
      g.fillStyle = '#3a2515';
      g.fillRect(0, slabY, W, H - slabY);
    }
    g.fillStyle = 'rgba(10, 6, 4, 0.45)';
    g.fillRect(0, slabY, W, H - slabY);
    g.fillStyle = 'rgba(245, 194, 108, ' + (0.3 * light).toFixed(2) + ')';
    g.fillRect(0, slabY, W, 2);

    if (cust) {
      drawZoomedPayment(g, W * 0.5, slabY + 46, cust.moneyType, t);
    }
  }

  function drawZoomedPayment(g, cx, cy, mType, t) {
    g.save();
    g.translate(cx, cy);

    // Chipped enamel saucer rim beneath payment
    g.fillStyle = '#242926';
    g.beginPath();
    g.ellipse(0, 4, 68, 26, 0, 0, Math.PI * 2);
    g.fill();
    g.strokeStyle = 'rgba(148, 172, 160, 0.36)';
    g.lineWidth = 1.5;
    g.beginPath();
    g.ellipse(0, 3, 64, 23, 0, 0, Math.PI * 2);
    g.stroke();

    // Soft elliptical drop shadow under payment object
    g.fillStyle = 'rgba(0, 0, 0, 0.48)';
    g.beginPath();
    g.ellipse(2, 5, 52, 19, 0, 0, Math.PI * 2);
    g.fill();

    if (mType === 'leaf') {
      // Dry veined DAUN JATI / NANGKA KERING
      g.rotate(-0.07);
      var lg = g.createLinearGradient(-52, -16, 52, 18);
      lg.addColorStop(0, '#785e2c');
      lg.addColorStop(0.55, '#4d3b19');
      lg.addColorStop(1, '#2b200d');
      g.fillStyle = lg;
      g.beginPath();
      g.moveTo(-58, 2);
      g.quadraticCurveTo(-18, -30, 34, -17);
      g.quadraticCurveTo(58, -6, 54, 7);
      g.quadraticCurveTo(28, 29, -18, 24);
      g.quadraticCurveTo(-46, 17, -58, 2);
      g.closePath();
      g.fill();

      g.strokeStyle = '#24190a';
      g.lineWidth = 1.8;
      g.beginPath();
      g.moveTo(-64, 3);
      g.lineTo(50, 3);
      g.stroke();
      g.lineWidth = 1;
      for (var v = -32; v <= 32; v += 16) {
        g.beginPath();
        g.moveTo(v, 3); g.lineTo(v + 10, -13);
        g.moveTo(v, 3); g.lineTo(v + 8, 16);
        g.stroke();
      }
      g.fillStyle = 'rgba(28, 18, 12, 0.65)';
      g.fillRect(-12, -6, 14, 9);
      g.fillRect(14, 3, 12, 7);

    } else if (mType === 'newspaper') {
      // Yellowed 1984 obituary newspaper clipping
      g.rotate(0.05);
      g.fillStyle = '#aba082';
      g.beginPath();
      g.moveTo(-54, -22);
      g.lineTo(52, -20);
      g.lineTo(56, 19);
      g.lineTo(32, 23);
      g.lineTo(8, 19);
      g.lineTo(-22, 24);
      g.lineTo(-52, 20);
      g.closePath();
      g.fill();

      g.fillStyle = '#241f18';
      g.font = 'bold 9px "Courier New", monospace';
      g.fillText('BERITA DUKA 1984', -46, -8);
      g.fillRect(-46, -3, 92, 1.5);
      g.font = '7.5px "Courier New", monospace';
      g.fillText('DIMAKAMKAN DI TPU', -46, 8);
      g.fillText('BELAKANG WARUNG', -46, 17);

    } else if (mType === 'grave_money') {
      // Pale torn bill smeared with wet red grave clay
      g.rotate(-0.04);
      g.fillStyle = '#787a72';
      g.fillRect(-54, -21, 108, 42);
      g.strokeStyle = '#383834';
      g.lineWidth = 1.5;
      g.strokeRect(-49, -16, 98, 32);
      g.fillStyle = '#383a36';
      g.font = 'bold 11px "Courier New", monospace';
      g.fillText('Rp ???', -40, 3);

      g.fillStyle = 'rgba(78, 28, 16, 0.84)';
      g.beginPath();
      g.ellipse(14, 3, 26, 14, 0.2, 0, Math.PI * 2);
      g.ellipse(-22, -9, 14, 8, -0.3, 0, Math.PI * 2);
      g.fill();
      g.strokeStyle = '#b2725e';
      g.lineWidth = 1.3;
      g.beginPath();
      g.moveTo(6, 2);
      g.quadraticCurveTo(14, 2 + Math.sin(t * 9) * 3.5, 22, 5);
      g.stroke();

    } else {
      // Authentic Rupiah banknote
      var bg = '#7d6b4e';
      var label = 'Rp5.000';
      if (mType === 'rp10k') { bg = '#6b5575'; label = 'Rp10.000'; }
      else if (mType === 'rp20k') { bg = '#486e56'; label = 'Rp20.000'; }

      g.fillStyle = bg;
      g.fillRect(-54, -21, 108, 42);
      g.strokeStyle = 'rgba(245, 236, 215, 0.45)';
      g.lineWidth = 1.4;
      g.strokeRect(-49, -16, 98, 32);
      g.strokeStyle = 'rgba(0, 0, 0, 0.24)';
      g.beginPath();
      g.moveTo(0, -21); g.lineTo(0, 21);
      g.stroke();

      g.fillStyle = '#f2e8d6';
      g.font = 'bold 12px "Courier New", monospace';
      g.fillText(label, -42, 3);
      g.font = '7.5px "Courier New", monospace';
      g.fillStyle = 'rgba(240, 232, 216, 0.8)';
      g.fillText('BANK INDONESIA', -42, 13);
    }

    g.restore();
  }

  function drawTarpCurtain(g, t, drop01) {
    var h = Math.round(280 * clamp(drop01, 0, 1));
    var grad = g.createLinearGradient(0, 0, 0, h);
    grad.addColorStop(0, '#102945');
    grad.addColorStop(0.6, '#1f4e7e');
    grad.addColorStop(1, '#10263f');
    g.fillStyle = grad;
    g.fillRect(0, 0, W, h);
    // Vertical tarp crease shadows
    g.fillStyle = 'rgba(0, 0, 0, 0.16)';
    for (var x = 24; x < W; x += 36) {
      g.fillRect(x, 0, 6, h);
    }
    // Bottom weighted bamboo rod
    g.fillStyle = '#472d18';
    g.fillRect(0, h - 6, W, 6);
  }

  // ==================== ANIMATION LOOP ====================
  function loop(now) {
    if (!lastFrame) lastFrame = now;
    var dt = Math.min((now - lastFrame) * 0.001, 0.05);
    lastFrame = now;

    if (state.phase !== 'paused') {
      update(dt);
      render();
    }
    requestAnimationFrame(loop);
  }

  // ==================== TACTILE POINTER CAPTURE BINDINGS ====================
  function bindInspectButton(btn, mode) {
    var downAt = 0;
    var wasActive = false;

    btn.addEventListener('pointerdown', function (e) {
      if (btn.disabled) return;
      e.preventDefault();
      try { btn.setPointerCapture(e.pointerId); } catch (err) {}
      downAt = performance.now();
      wasActive = (state.camMode === mode);
      if (!wasActive) {
        setCamMode(mode, false);
      }
    });

    function handleRelease(e) {
      if (!downAt) return;
      try { if (btn.hasPointerCapture && btn.hasPointerCapture(e.pointerId)) btn.releasePointerCapture(e.pointerId); } catch (err) {}
      var heldMs = performance.now() - downAt;
      downAt = 0;
      if (wasActive) {
        setCamMode('normal', true);
      } else if (heldMs > 350) {
        setCamMode('normal', true);
      }
    }

    btn.addEventListener('pointerup', handleRelease);
    btn.addEventListener('pointercancel', handleRelease);
    btn.addEventListener('lostpointercapture', handleRelease);
  }

  function bindTarpHoldButton(btn) {
    var downAt = 0;

    btn.addEventListener('pointerdown', function (e) {
      if (btn.disabled || state.flow !== 'waiting') return;
      e.preventDefault();
      try { btn.setPointerCapture(e.pointerId); } catch (err) {}
      downAt = performance.now();
      state.tarpHoldActive = true;
      btn.classList.add('held');
      elTarpSub.textContent = 'menarik...';
    });

    function release(e) {
      if (!downAt) return;
      try { if (btn.hasPointerCapture && btn.hasPointerCapture(e.pointerId)) btn.releasePointerCapture(e.pointerId); } catch (err) {}
      var heldMs = performance.now() - downAt;
      downAt = 0;
      state.tarpHoldActive = false;
      btn.classList.remove('held');
      elTarpSub.textContent = 'tahan • doa';
      if (state.flow === 'waiting' && heldMs < 320 && e.type !== 'lostpointercapture') {
        showToast('tahan sebentar tombol tutup terpal untuk menurunkan terpal', '', 1500);
      }
    }

    btn.addEventListener('pointerup', release);
    btn.addEventListener('pointercancel', release);
    btn.addEventListener('lostpointercapture', release);
  }

  // ==================== PAUSE / MUTE / SENSORS / EVENTS ====================
  function setPaused(paused) {
    if (paused && state.phase === 'playing') {
      resetHoldStates();
      state.phase = 'paused';
      modalHelp.hidden = false;
      if (window.WarungAudio && window.WarungAudio.setPaused) {
        window.WarungAudio.setPaused(true);
      }
    } else if (!paused && state.phase === 'paused') {
      state.phase = 'playing';
      lastFrame = performance.now();
      modalHelp.hidden = true;
      overlayMeta.hidden = true;
      if (window.WarungAudio && window.WarungAudio.setPaused) {
        window.WarungAudio.setPaused(false);
      }
    }
  }

  function applyMute(isMuted) {
    if (window.WarungAudio) {
      window.WarungAudio.setMuted(isMuted);
    }
    icoSoundOn.hidden = !!isMuted;
    icoSoundOff.hidden = !isMuted;
    btnMute.setAttribute('aria-pressed', isMuted ? 'true' : 'false');
  }

  function wireEvents() {
    // Subtle look drag across stage canvas
    var dragging = false;
    var dragStartX = 0;
    canvas.addEventListener('pointerdown', function (e) {
      dragging = true;
      dragStartX = e.clientX;
    });
    window.addEventListener('pointermove', function (e) {
      if (!dragging) return;
      state.lookTargetX = clamp((e.clientX - dragStartX) / 110, -1, 1);
    });
    window.addEventListener('pointerup', function () {
      dragging = false;
      state.lookTargetX = 0;
    });

    btnHardMode.addEventListener('click', function () {
      state.hardMode = !state.hardMode;
      btnHardMode.setAttribute('aria-pressed', state.hardMode ? 'true' : 'false');
      btnHardMode.classList.toggle('hard-on', state.hardMode);
      elHardLbl.textContent = state.hardMode ? 'Kliwon: Aktif' : 'Kliwon: Mati';
    });

    if (btnMicToggle && micSensor) {
      btnMicToggle.addEventListener('click', function () {
        if (micSensor.isEnabled && micSensor.isEnabled()) {
          micSensor.disable();
          btnMicToggle.classList.remove('active');
          btnMicToggle.setAttribute('aria-pressed', 'false');
          elMicLbl.textContent = 'Mic';
          elMicLiveDot.hidden = true;
        } else {
          micSensor.enable().then(function (res) {
            if (res && res.ok) {
              btnMicToggle.classList.add('active');
              btnMicToggle.setAttribute('aria-pressed', 'true');
              elMicLbl.textContent = 'Mic: On';
            } else {
              btnMicToggle.classList.add('denied');
              elMicLbl.textContent = 'Mic: Off';
            }
          });
        }
      });
    }

    if (btnGyroToggle && gyroSensor) {
      btnGyroToggle.addEventListener('click', function () {
        if (gyroSensor.isEnabled && gyroSensor.isEnabled()) {
          gyroSensor.disable();
          btnGyroToggle.classList.remove('active');
          btnGyroToggle.setAttribute('aria-pressed', 'false');
          elGyroLbl.textContent = 'Gyro';
        } else {
          gyroSensor.enable().then(function (res) {
            if (res && res.ok) {
              btnGyroToggle.classList.add('active');
              btnGyroToggle.setAttribute('aria-pressed', 'true');
              elGyroLbl.textContent = 'Gyro: On';
            } else {
              btnGyroToggle.classList.add('denied');
              elGyroLbl.textContent = 'Gyro: Off';
            }
          });
        }
      });
    }

    btnStart.addEventListener('click', startShift);
    btnRetryOver.addEventListener('click', startShift);
    btnRetryWin.addEventListener('click', startShift);
    btnRestartMid.addEventListener('click', startShift);

    btnHelp.addEventListener('click', function () {
      setPaused(state.phase === 'playing');
    });
    btnResume.addEventListener('click', function () { setPaused(false); });
    btnMetaDismiss.addEventListener('click', function () {
      overlayMeta.hidden = true;
      setPaused(false);
    });

    btnMute.addEventListener('click', function () {
      var next = window.WarungAudio ? !window.WarungAudio.isMuted() : false;
      applyMute(next);
    });

    bindInspectButton(btnCheckFeet, 'feet');
    bindInspectButton(btnCheckMoney, 'money');
    bindTarpHoldButton(btnBanish);
    btnSalt.addEventListener('click', onUseSalt);

    menuBtns.forEach(function (b) {
      b.addEventListener('click', function () {
        onServeMenu(b.getAttribute('data-menu'));
      });
    });

    // Desktop keyboard shortcuts
    document.addEventListener('keydown', function (e) {
      if (state.phase === 'paused' && e.key === 'Escape') { setPaused(false); return; }
      if (state.phase !== 'playing') return;
      if (e.key === 'Escape') setPaused(true);
      else if (e.key === 'm' || e.key === 'M') {
        var nextMute = window.WarungAudio ? !window.WarungAudio.isMuted() : false;
        applyMute(nextMute);
      } else if (state.flow === 'waiting') {
        if (e.key === '1' || e.key === 'f' || e.key === 'F') setCamMode(state.camMode === 'feet' ? 'normal' : 'feet', false);
        else if (e.key === '2' || e.key === 'u' || e.key === 'U') setCamMode(state.camMode === 'money' ? 'normal' : 'money', false);
        else if (e.key === 'q' || e.key === 'Q') onServeMenu('kopi');
        else if (e.key === 'w' || e.key === 'W') onServeMenu('teh');
        else if (e.key === 'e' || e.key === 'E') onServeMenu('mie');
        else if (e.key === 'r' || e.key === 'R') onServeMenu('jahe');
        else if (e.key === 'g' || e.key === 'G') onUseSalt();
        else if (e.key === ' ' || e.key === 'b' || e.key === 'B') {
          e.preventDefault();
          onBanishCustomer();
        }
      }
    });

    // Meta-Horror Tab Switch Detection
    document.addEventListener('visibilitychange', function () {
      if (document.hidden) {
        if (state.phase === 'playing') {
          resetHoldStates();
          document.title = 'jangan tinggalkan gerobak...';
          state.phase = 'paused';
          overlayMeta.hidden = false;
          elMetaMsg.textContent = 'kamu sempat meninggalkan gerobak. bangku kayu di depan tadi masih terasa hangat.';
          if (window.WarungAudio && window.WarungAudio.setPaused) {
            window.WarungAudio.setPaused(true);
          }
        } else {
          document.title = 'ada yang duduk di bangkumu...';
        }
      } else {
        document.title = BASE_TITLE;
        if (!overlayMeta.hidden && window.WarungAudio) {
          if (window.WarungAudio.setPaused) window.WarungAudio.setPaused(false);
          window.WarungAudio.playFalseCue('step_behind');
        }
        refreshStartMeta();
      }
    });

    // WarungIndieSDK Parent Commands
    if (window.WarungIndieSDK && window.WarungIndieSDK.onParentCommand) {
      window.WarungIndieSDK.onParentCommand('mute', function (m) { applyMute(m); });
      window.WarungIndieSDK.onParentCommand('pause', function (p) { setPaused(p); });
    }

    // HorrorShare Auto-Attach
    if (window.HorrorShare && window.HorrorShare.attachAuto) {
      window.HorrorShare.attachAuto({
        title: 'ANGKRINGAN 02:00',
        code: 'ARSIP #15',
        ghostKind: 'kuntilanak',
        storageKey: STORAGE_KEY
      });
    }

    // Read-only diagnostic helper for automated verification
    window.__G15 = {
      getState: function () {
        return {
          phase: state.phase,
          flow: state.flow,
          camMode: state.camMode,
          custIndex: state.custIndex,
          sanity: state.sanity,
          rep: state.rep,
          saltLeft: state.saltLeft,
          current: state.current ? {
            id: state.current.id,
            name: state.current.name,
            isGhost: state.current.isGhost,
            order: state.current.order,
            feetType: state.current.feetType,
            moneyType: state.current.moneyType
          } : null
        };
      },
      forceGhostNext: function () {
        if (state.phase !== 'playing') return false;
        var gIdx = -1;
        for (var i = state.custIndex; i < state.queue.length; i++) {
          if (state.queue[i].isGhost) { gIdx = i; break; }
        }
        if (gIdx === -1) return false;
        var g = state.queue.splice(gIdx, 1)[0];
        state.queue.splice(state.custIndex, 0, g);
        spawnNextCustomer();
        state.enterProgress = 1;
        onCustomerSeated();
        return true;
      },
      fastForwardFlow: function () {
        if (state.phase === 'dawning') {
          state.dawnAmt = 0.99;
          return true;
        }
        if (state.phase !== 'playing') return false;
        if (state.flow === 'idle') {
          spawnNextCustomer();
          if (state.phase === 'playing' && state.current) {
            state.enterProgress = 1;
            onCustomerSeated();
          }
          return true;
        }
        if (state.flow === 'entering') {
          state.enterProgress = 1;
          onCustomerSeated();
          return true;
        }
        if (state.flow === 'serving' || state.flow === 'banishing' || state.flow === 'leaving') {
          state.flowTimer = 0.01;
          return true;
        }
        if (state.flow === 'dread_beat' || state.flow === 'scare') {
          state.flowTimer = 0.01;
          return true;
        }
        return false;
      }
    };
  }

  // ==================== BOOT ====================
  elTarpSub.textContent = 'tahan • doa';
  refreshStartMeta();
  setInterval(refreshStartMeta, 20000);
  wireEvents();
  requestAnimationFrame(loop);
})();
