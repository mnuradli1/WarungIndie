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
  var outImg = ctx ? ctx.createImageData(W, H) : null;
  if (ctx && window.HorrorArtisanal && window.HorrorArtisanal.fitCamera) {
    window.HorrorArtisanal.fitCamera(sctx, ctx, outImg);
  }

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
    // A ghost borrowing a face must use the same coat, skin, hair and
    // portrait cache as the previous guest, even after restarting a shift.
    cust=cust.disguise || cust;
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

    // A face in raking light. The height field supplies a real surface normal
    // for the brow, alae, nasolabial fold and lower lip in both camera views.
    var slim=gear==='hoodie'||gear==='hijab_neat', broad=gear==='towel'||gear==='kerudung';
    var faceScale=slim?.9:broad?1.08:gear==='peci'?.95:1;
    var jaw=gear==='cap'?.09:gear==='helmet'?.15:slim?.28:.22;
    var nose=gear==='towel'?1.23:gear==='peci'?1.12:slim?.88:1;
    var smile=gear==='kerudung'?-.058:gear==='towel'?.036:gear==='hijab_neat'?-.032:.006;
    function relief(u, v) {
      var a = Math.abs(u);
      function mound(cx,cy,w,h) {
        var dx = (a-cx)/w, dy = (v-cy)/h;
        return Math.exp(-dx*dx-dy*dy);
      }
      return .35*Math.sqrt(Math.max(.01,1-u*u*4.6-(v+.06)*(v+.06)*2.9))
        + .044*mound(.16,-.18-.17*a,.14,.058)
        - .055*mound(.165,-.1,.123,.061)
        + .056*mound(.205,.012,.125,.092)
        - (slim?.017:.024)*mound(.251,.137,.075,.104)
        + .094*mound(0,-.03,.052,.18)
        + .096*mound(0,.072,.066*nose,.064)
        + .056*mound(.067,.093,.033,.042)
        - .025*mound(.055,.116,.021,.021)
        - (slim?.008:.016)*mound(.096+(v-.084)*.48,.173,.021,.087)
        + .025*mound(.047,.211,.09,.024)
        + .036*mound(0,.255,.109,.025)
        + .06*mound(0,.349,.125,.061);
    }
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
            var isCollar = torsoY < .35 && Math.abs(Math.abs(nx)-(.26-torsoY*.62))<.062;
            if (Math.abs(nx) < .23-torsoY*.45) shade *= .31;
            if (Math.abs(Math.abs(nx)-(.40+torsoY*.18))<.05) shade *= .55;
            var isTowel = gear === 'towel' && torsoY < 0.34 && Math.abs(Math.abs(nx) - 0.24) < 0.11;
            var col = isTowel ? [112, 104, 92] : (isCollar ? accRgb : coatRgb);
            r = col[0] * shade;
            g = col[1] * shade;
            b = col[2] * shade;
            alpha = ssFn(shW, shW - 0.08, Math.abs(nx)) * 255;
          }
        }

        // 2. Neck column
        if (ny > 0.34 && ny < 0.71 - Math.abs(nx)*.98 && Math.abs(nx) < 0.17) {
          var nShade = clamp(0.45 * Math.sqrt(Math.max(0, 1 - (nx / 0.17) * (nx / 0.17))) - (0.62 - ny) * 0.25, 0.14, 0.52);
          r = skinRgb[0] * nShade;
          g = skinRgb[1] * nShade;
          b = skinRgb[2] * nShade;
          alpha = 250;
        }

        // 3. Sculpted Human Face (height-field brow, cheeks, nose bridge, jaw, tired eyes)
        var headW = faceScale*(.44-Math.max(0,ny-.02)*jaw);
        var fd = Math.sqrt((nx / Math.max(0.18, headW)) * (nx / Math.max(0.18, headW)) + ((ny + 0.06) / 0.56) * ((ny + 0.06) / 0.56));
        if (fd < 0.96) {
          var u = (nx + .027*Math.sin(seed) + .12*nx*nx)/faceScale;
          var v = ny + nx*.065*Math.sin(seed*7);
          var a = Math.abs(u);
          var dx = (relief(u-.011,v)-relief(u+.011,v))/.022;
          var dy = (relief(u,v-.011)-relief(u,v+.011))/.022;
          var light = (.41 + .56*dx - .71*dy)/Math.sqrt(1+dx*dx+dy*dy);
          var lit = .315 + Math.max(0, light)*.74 + (tex-.5)*.19;
          var eye = a-.164;
          var lid = v+.093+eye*.12;
          var eyeMask = eye*eye*115 + lid*lid*1120;
          lit *= .52+.48*ssFn(.15,1.6,eye*eye*50+lid*lid*118);
          if (Math.abs(v+.184+.025*Math.cos(eye*20)) < .025 && Math.abs(eye)<.118) lit *= .27;
          if (Math.abs(v-.106)<.018 && Math.abs(a-.058)<.026) lit *= .19;
          if (Math.abs(v-.232-.009*Math.sin(a*14)-smile*a*6) < .013 && a<.157) lit *= .13;
          if (v>.24 && gear==='cap') lit *= .69 + tex*.16;
          if (v<-.115 && (gear==='helmet'||gear==='cap')) lit *= .83;
          var fa = ssFn(.96,.83,fd);
          var fr = skinRgb[0]*lit*.88;
          var fg = skinRgb[1]*lit*.90;
          var fb = skinRgb[2]*lit*.95;
          if (eyeMask < 1) {
            var glint = Math.abs(eye + .012) < .011 && Math.abs(lid + .009)<.011;
            var white = Math.abs(eye)>.037 ? 53 : glint ? 144 : 9;
            fr=white; fg=white*.92; fb=white*.83;
          }
          r = alpha > 20 ? (r * (1 - fa) + fr * fa) : fr;
          g = alpha > 20 ? (g * (1 - fa) + fg * fa) : fg;
          b = alpha > 20 ? (b * (1 - fa) + fb * fa) : fb;
          alpha = Math.max(alpha, fa * 255);
        }

        // 4. Authentic Indonesian Headgear (Ojol helmet, satpam cap, peci, hoodie, hijab, hair)
        if (gear === 'helmet' || gear === 'broken_helmet') {
          var hd = Math.sqrt((nx / 0.54) * (nx / 0.54) + ((ny + 0.20) / 0.52) * ((ny + 0.20) / 0.52));
          if (hd < 1.0 && (ny < -.26+nx*nx*.36 || Math.abs(nx)>.41)) {
            var hSpec = Math.exp(-((nx + 0.15) * (nx + 0.15) * 18) - ((ny + 0.42) * (ny + 0.42) * 24)) * 0.42;
            var hSh = clamp(0.45 * Math.sqrt(Math.max(0, 1 - hd * hd)) + hSpec - tex * 0.08, 0.12, 0.9);
            var isVisor = ny > -.46+nx*nx*.39 && Math.abs(nx)<.44;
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
          var hjW = .495 + Math.max(0, ny + .1) * .15;
          var inHj = (Math.abs(nx) < hjW && ny > -0.66 + nx * nx * 0.7 && ny < .81-.49*Math.abs(nx)+.13*nx);
          var faceHole = (nx * nx / (.357*.357*faceScale*faceScale) + (ny + 0.01) * (ny + 0.01) / (.462*.462)) < 1.0;
          if (inHj && !faceHole) {
            var hjFold = Math.sin(nx * 16 + ny * 4 + tex * 2.5) * 0.12;
            var hjSh = clamp(0.48 - ny * 0.14 + hjFold - tex * 0.14, 0.14, 0.76);
            var hCol = gear === 'kerudung' ? [56, 36, 40] : [42, 54, 62];
            r = hCol[0] * hjSh; g = hCol[1] * hjSh; b = hCol[2] * hjSh;
            alpha = 252;
          }
        } else if (gear === 'hoodie') {
          var hdW = 0.51 + Math.max(0, ny + 0.2) * 0.16;
          var inHd = (Math.abs(nx) < hdW && ny > -0.72 + nx * nx * 0.65 && ny < .41+.6*Math.abs(nx));
          var innerFace = (nx * nx / (0.36 * 0.36) + (ny + 0.04) * (ny + 0.04) / (0.46 * 0.46)) < 1.0;
          if (inHd && !innerFace) {
            var hdSh = clamp(0.46 - ny * 0.15 - tex * 0.14, 0.14, 0.74);
            r = coatRgb[0] * hdSh * 1.15; g = coatRgb[1] * hdSh * 1.15; b = coatRgb[2] * hdSh * 1.15;
            alpha = 252;
          }
        } else {
          // Natural dark hair cap
          var hrD = Math.sqrt((nx / 0.47) * (nx / 0.47) + ((ny + 0.28) / 0.42) * ((ny + 0.28) / 0.42));
          if (hrD < 1.0 && ny < -0.31 + (tex - 0.5) * 0.12+nx*nx*.83) {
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
    // These landmarks live in face space and are cached with each guest.
    // Preserve the borrowed guest's asymmetry when a returnee wears their face.
    pctx.save();pctx.translate(pw*(.5-.0135*Math.sin(seed)),ph*.42);
    pctx.scale(pw*.5,pw*.5);pctx.rotate(-.065*Math.sin(seed*7));
    pctx.lineCap='round';
    var older=['h_satpam','h_pasar','h_ronda','h_truk'].includes(cust.id);
    for(var side=-1;side<=1;side+=2){
      pctx.save();pctx.scale(side,1);
      if(gear!=='helmet'&&gear!=='broken_helmet'){
        pctx.lineWidth=.014;pctx.strokeStyle='rgba(42,19,12,.67)';
        pctx.beginPath();pctx.moveTo(.056,-.10);
        pctx.quadraticCurveTo(.15,-.16,.27,-.105);pctx.stroke();
        pctx.strokeStyle='rgba(211,154,106,.47)';pctx.lineWidth=.009;
        pctx.beginPath();pctx.moveTo(.09,-.061);
        pctx.quadraticCurveTo(.17,-.029,.24,-.077);pctx.stroke();
        pctx.fillStyle='#cdc6a6';pctx.fillRect(.16-side*.016,-.105,.016,.016);
        if(older){
          pctx.strokeStyle='#341d196e';pctx.lineWidth=.013;
          pctx.beginPath();pctx.moveTo(.097,.11);pctx.quadraticCurveTo(.19,.18,.173,.284);pctx.stroke();
          for(var crease=0;crease<3;crease++){
            pctx.beginPath();pctx.moveTo(.25,-.086+crease*.016);
            pctx.lineTo(.308,-.097+crease*.031);pctx.stroke();
          }
        }
      }
      if(gear==='peci'||gear==='towel'||gear==='cap'){
        pctx.strokeStyle='rgba(26,17,15,.7)';pctx.lineWidth=.012;
        for(var hair=0;hair<16;hair++){
          var u=hair*.008;
          pctx.beginPath();pctx.moveTo(u,.16+u*.21+Math.sin(hair*12)*.008);
          pctx.lineTo(u+.028,.19+u*.38);pctx.stroke();
        }
      }
      if(gear==='hoodie'||gear==='peci'){
        pctx.strokeStyle=gear==='peci'?'#907658':'#231f20';pctx.lineWidth=.021;
        pctx.beginPath();pctx.ellipse(.171,-.093,.133,.091,0,0,Math.PI*2);pctx.stroke();
        pctx.fillStyle='rgba(180,211,187,.12)';pctx.fill();
        pctx.strokeStyle='#d0ac83';pctx.lineWidth=.01;
        pctx.beginPath();pctx.moveTo(.085,-.147);pctx.lineTo(.19,-.17);pctx.stroke();
        pctx.fillStyle='#302320';pctx.fillRect(0,-.102,.045,.021);
      }
      pctx.restore();
    }
    pctx.fillStyle='rgba(229,157,119,.6)';pctx.fillRect(-.055,.255,.094,.012);
    pctx.restore();
    guestWardrobe(pctx,gear,pw,ph);
    c.eyeX=pw*(.5-.0135*Math.sin(seed));c.eyeY=ph*.42-.0465*pw;
    c.eyeTilt=-.065*Math.sin(seed*7);c.phase=Math.abs(Math.sin(seed*.379))*3;
    c.faceScale=faceScale;c.smile=smile;c.tilt=.056*Math.sin(seed);
    humanPortraitCache[key]=c;
    return c;
  }

  // Small costume landmarks are drawn once per cached portrait in local
  // coordinates. A revenant wearing a returning guest inherits these too.
  function guestWardrobe(h,gear,width,height){
    h.save();h.translate(width*.5,height*.42);h.scale(width/92,width/92);
    h.lineJoin=h.lineCap='round';
    function patch(color,path){h.fillStyle=color;h.fill(new Path2D(path))}
    function stitch(color,size,path){h.strokeStyle=color;h.lineWidth=size;h.stroke(new Path2D(path))}
    function dot(color,x,y,r){h.fillStyle=color;h.beginPath();h.arc(x,y,r,0,6.29);h.fill()}
    var brass='#937442',thread='#897a65',coal='#181416',steel='#778b86';
    if(gear==='cap'||gear==='towel'||gear==='peci'){
      // Different growth patterns, a clipped moustache, dense whiskers and
      // the older watchman's silver goatee. Leave space for articulation.
      if(gear==='peci'){
        for(var j=-6;j<=6;j++){
          stitch(j%3?'#42352e':'#7a716a',1,'M'+j+' 15l'+(j*.25)+' '+(6-Math.abs(j)*.59));
        }
        stitch('#917665',.7,'M-11 -13Q-1 -15 9 -13 M-10 -11Q-3 -12 6 -11');
      }else{
        var driver=gear==='towel';
        patch('#2b1c18',driver?'M-10 13L-7 8L0 6L8 8L10 14L6 11L0 9L-5 10Z':'M-7 10L-6 7L0 6L6 7L7 10L0 9Z');
        for(j=-6;j<=6;j+=2)stitch('#684d3c',.68,'M'+j+' 7l'+(j*.33)+' 2');
        if(driver) for(j=0;j<36;j++){
          var sx=Math.sin(j*1.83),sy=Math.cos(j*1.83);
          dot('#2f211a9a',sx*(11+j%3),13+sy*(4+j%3),.45);
        }
      }
    }
    if(gear==='helmet'||gear==='broken_helmet'){
      // Water beads on a raised visor, chin strap, wet reflective jacket.
      patch('#245134','M-26 -8Q-24 -36 1 -34Q24 -33 26 -8L23 7L17 7L19 -14Q0 -22 -19 -15L-17 7L-23 7Z');
      stitch('#588866',1.4,'M-22 -13Q-17 -33 3 -32 M18 -24L22 -17');
      patch('#1d292c','M-22 -20Q-1 -29 22 -20L19 -8Q-2 -14 -19 -8Z');
      stitch('#76928c',1.2,'M-19 -9Q0 -14 19 -9 M-14 -20Q-7 -22 -3 -22');
      patch('#88a4a261','M-14 -20L-8 -22L-12 -11L-16 -10Z');
      for(var d=0;d<8;d++)dot('#b2b7a596',-16+d*4,-14-(d*13%7),.45+d%2*.33);
      for(var k of [-1,1]){
        dot(coal,22*k,-7,3.2);dot(steel,22*k,-7,1.35);
        stitch('#171c20',2.3,'M'+19*k+' 4Q'+15*k+' 22 0 22');
        h.save();h.scale(k,1);
        stitch('#789579',2,'M12 31L26 35L28 41');
        stitch('#162324',4,'M1 41L15 25');
        h.restore();
      }
      stitch('#6e7c74',1,'M0 34V60');stitch('#567566',2,'M-14 49L-6 46');
    }else if(gear==='cap'){
      // Embroidered shield, peaked brim and the guard's clipped radio.
      patch('#171c2e','M-23 -12Q-2 -19 20 -12L24 -7Q1 -12 -23 -8Z');
      stitch('#897141',1.25,'M-19 -14Q-2 -19 17 -15');
      patch('#927237','M-6 -27L-1 -29L4 -27L3 -21L-1 -18L-5 -21Z');
      stitch('#e4c682',1,'M-4 -26L-1 -23L2 -26 M-1 -23V-20');
      stitch('#484d56',3,'M-22 26L-12 24 M11 24L22 26');
      patch('#11171c','M-21 35L-9 34L-7 51L-19 53Z');
      stitch(coal,2,'M-18 35L-21 20');
      stitch('#647575',1,'M-17 39H-11 M-17 42H-11 M-16 45H-11');
      dot('#ca7047',-11,36,.9);
      stitch(brass,2,'M7 38L16 39');
    }else if(gear==='towel'){
      patch('#241d19','M-18 -14L-13 -17L-8 -25L2 -23L7 -18L18 -14L11 -14L6 -16L-9 -17Z');
      for(var i=0;i<13;i++){
        var a=i*2.6-16;
        stitch(i%4===0?'#665547':'#403530',.65,'M'+a+' '+(-14-(i*7%4))+'l4 -5');
      }
      stitch('#795f4e',.7,'M-11 -11Q-2 -13 6 -11 M-7 -14Q-1 -15 6 -14');
      patch('#7c715f','M-19 25L-11 21L-9 33L-14 55L-22 53L-18 35Z M10 21L16 24L21 42L12 46L10 34Z');
      stitch('#908570',1.5,'M-16 26L-14 32L-19 49 M13 25L17 41');
      stitch('#70432f',1.4,'M-20 48L-14 50 M-21 51L-14 53 M13 41L19 39');
      stitch('#3e2a21',1,'M0 35V56');
      dot(thread,0,41,1);
    }else if(gear==='hoodie'){
      patch('#170f12','M-16 -9Q-9 -25 1 -23L11 -20L16 -12L10 -14L5 -8L6 -16L-6 -10L-3 -15Z');
      stitch('#7c7469',.9,'M-12 -14L-6 -18 M8 -17L3 -12');
      stitch('#88847e',1,'M-19 -14Q-28 -1 -20 20L-10 32 M18 -17Q25 -4 21 14');
      stitch('#8b806b',1.2,'M-10 30L-13 47 M10 29L9 51');
      stitch(coal,2,'M-13 46V48 M9 51V53');
      stitch('#6f5645',4,'M-21 29L7 55');
      stitch('#8e775f',.8,'M-22 30L5 55');
    }else if(gear==='peci'){
      patch('#211b1b','M-21 -18L-22 -32Q-6 -38 20 -34L19 -17Q3 -20 -21 -18Z');
      stitch('#6f6658',1.2,'M-21 -31Q-8 -36 18 -33 M-19 -20Q-5 -22 18 -19');
      h.save();h.clip(new Path2D('M-16 25L0 38L16 25L25 41L20 65L-21 65L-25 41Z'));
      h.rotate(-.085);
      for(i=-26;i<25;i+=6)stitch('#4d3932',.8,'M'+i+' 25v40');
      for(i=0;i<7;i++)stitch('#50362a',i%2?.8:1.5,'M-28 '+(26+i*6)+'h56');
      h.restore();
      stitch('#181614',2,'M1 33V55');
      dot(thread,1,38,1);dot(thread,1,45,.9);
    }else if(gear==='hijab_neat'||gear==='kerudung'){
      var market=gear==='kerudung';
      stitch(market?'#77463d':'#53626b',1.9,'M-18 -8Q-9 -32 11 -22 M-17 9Q-10 26 14 31 M-22 16Q-9 30 5 34 M19 6Q14 18 5 21');
      stitch(market?'#a47562':'#7b8b8e',.9,'M-20 -5Q-16 -19 -8 -23 M-15 16Q-5 26 9 29');
      if(market){
        for(var side of [-1,1])for(i=0;i<5;i++){
          var u=side*(20+Math.sin(i)*2),v=-13+i*9;
          dot('#704f47',u-1,v,1.2);dot('#865846',u+1,v,1.2);dot('#6e483f',u,v-1.4,1.1);dot(brass,u,v,.65);
        }
        stitch('#765139',4,'M19 27L-6 57');
        stitch('#896747',1,'M20 28L-4 57');
      }else{
        dot('#94a1ab',13,25,2.7);dot('#d1d3c6',12,24,1);
        stitch('#38676d',2.7,'M-14 30L3 45L17 30');
        patch('#a6aca4','M-2 43H8V56H-2Z');
        patch('#42646d','M-2 43H8V46H-2Z M0 48H4V52H0Z');
      }
    }
    h.restore();
  }

  function drawLivingGuest(g,portrait,x,y,t){
    var calm=lowMotion.matches||window.NightOptions?.still;
    var breath=calm?0:Math.sin(t*2.3+portrait.phase);
    var checking=state.camMode==='money',waiting=state.flow==='waiting';
    var frown=waiting?clamp((.52-state.patience)*2.7,0,1):0;
    var served=state.flow==='serving'?clamp(1.6-state.flowTimer,0,.6):0;
    var warm=clamp(state.bulbIntensity,.03,1);
    var blink=calm?0:Math.max(0,1-Math.abs((t+portrait.phase)%(3.1+portrait.phase*.5)-.12)/.105);
    var opening=(1-blink)*(.95-frown*.35-served*.48);
    // Both an ordinary neighbour and a convincing imitation first look at
    // the payment, then lift their eyes just before the spoken-text cue.
    var looking=checking?paymentLook():0;
    var meets=calm?Number(looking>=1.45):clamp((looking-1.1)/.35,0,1);
    var glance=checking?.42*(1-meets):calm?0:Math.sin(t*.78+portrait.phase)*(.45+frown*.65);
    var down=checking?.62-.84*meets:served;
    g.save();g.translate(x+portrait.width*.5,y+portrait.height*.78);
    g.rotate(breath*.014+(calm?0:frown*portrait.tilt));
    g.translate(-portrait.width*.5,-portrait.height*.78);
    g.drawImage(portrait,0,0);
    g.translate(portrait.eyeX,portrait.eyeY);g.rotate(portrait.eyeTilt);
    g.scale(portrait.width*portrait.faceScale/92,portrait.width/92);
    // Thin lower rims stay in shadow while an upper lid descends. Keep
    // tungsten catchlights local to the iris, never glowing in a blackout.
    for(var side=-1;side<=1;side+=2){
      var cx=7.55*side,cy=.25*side+down,aperture=opening*(side===1?1.7:1.45);
      g.fillStyle='#472a20';
      g.beginPath();g.ellipse(cx,cy,4.55,2.06,-side*.06,0,6.29);g.fill();
      if(aperture>.35){
        g.fillStyle='#988575';g.beginPath();g.ellipse(cx,cy,3.85,aperture,-side*.06,0,6.29);g.fill();
        g.fillStyle='#24130f';g.beginPath();g.arc(cx+glance,cy,1.83,0,6.29);g.fill();
        if(warm>.24 && aperture>.95){
          g.fillStyle=warm>.6?'#d4b795':'#ac8663';g.fillRect(cx+glance+.15,cy-.85,1,1);
        }
      }
      g.strokeStyle='#291815';g.lineWidth=1.25;g.beginPath();g.moveTo(cx-4.45,cy+.12);
      g.quadraticCurveTo(cx,cy-3.8*opening, cx+4.3,cy-.2);g.stroke();
      g.strokeStyle='#a57256';g.lineWidth=.72;g.beginPath();g.moveTo(cx-3,cy+1.84);
      g.quadraticCurveTo(cx,cy+2.9,cx+3.6,cy+1.8);g.stroke();
      g.strokeStyle='#2d201b';g.lineWidth=1.8;g.beginPath();g.moveTo(cx-side*4.5,-4+frown*1.84);
      g.quadraticCurveTo(cx,-6.2-side*.66,cx+side*5,-4.9);g.stroke();
    }
    // A brief word of thanks, or a pursed lip if kept waiting.
    var talk=calm?0:served?Math.max(0,Math.sin(served*13)):waiting&&state.patience>.86?Math.max(0,Math.sin(t*13+portrait.phase))*.53:0;
    var corner=portrait.smile*37+frown*1.7-served*3;
    g.strokeStyle='#3f211b';g.lineWidth=1.4;g.beginPath();g.moveTo(-6.8,15+corner);
    g.quadraticCurveTo(0,15.4,6.3,15.2+corner*.85);g.stroke();
    if(talk>.12){
      g.fillStyle='#3a1e19';g.beginPath();g.ellipse(0,15.65,4.5,1.62*talk,.03,0,6.29);g.fill();
    }
    g.restore();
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

  var sideKey=0, tarpOwner=null;
  function resetHoldStates() {
    sideKey=0;
    state.listenTime=0;
    panPointer = null;
    state.lookTargetX = 0;
    releaseTarp();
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
    // At least one worker comes up short before the last customer.
    if (!pickedHumans.some(function (h) { return h.order === 'jahe'; })) {
      pickedHumans[1] = humans.find(function (h) { return h.order === 'jahe'; });
    }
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
    var worker = list.findIndex(function (h) { return !h.isGhost && h.order === 'jahe'; });
    if (worker > 2) list.splice(2, 0, list.splice(worker, 1)[0]);

    return list.map(function (tpl, idx) {
      var item = Object.assign({}, tpl);
      item.salted = false;
      if (item.isGhost) {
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
  // Save only between guests. Do not serialize timers, input or canvas objects.
  var checkpointFields=('queue custIndex totalCustomers sanity rep omzet drawer firstLooks debt forgiven settled saltLeft kettle stolen returnee oldHabit exposed humansServed orderStreak ghostsBanished ghostsCalmed saltUsedOnGhost wrongOrders ghostsServed falseBanishes').split(' ');
  function shiftSlot(){
    return 'malam.shift.2.'+(window.Malam?.easy?'easy.':'')+[!!window.Malam?.nightmare,!!state.hardMode,!!window.Malam?.plus].map(Number).join('')+(window.Malam?.cut?'.cut':'');
  }
  function readShift(){
    try{
      var data=JSON.parse(localStorage.getItem(shiftSlot()));
      if(data && checkpointFields.every(k=>Object.hasOwn(data,k)) && data.queue.length===data.totalCustomers &&
        data.custIndex>0 && data.custIndex<data.totalCustomers && data.queue.every(c=>Object.hasOwn(MENU_INFO,c.order)))return data;
    }catch{}
  }
  function saveShift(){
    try{
      var snapshot={};
      snapshot.gate=state.gate;
      snapshot.fund=state.fund;
      for(var k of checkpointFields)snapshot[k]=state[k]??null;
      localStorage.setItem(shiftSlot(),JSON.stringify(snapshot));
    }catch{}
  }
  function clearShift(){try{localStorage.removeItem(shiftSlot())}catch{}}
  var resume=document.createElement('button');
  resume.className='minimal-link';resume.style.minHeight='44px';
  resume.type='button';btnStart.after(resume);
  function offerShift(){
    var saved=readShift();resume.hidden=!saved;
    if(saved)resume.textContent='Lanjut jaga · tamu '+(saved.custIndex+1)+'/'+saved.totalCustomers;
  }
  resume.onclick=()=>{var saved=readShift();if(saved)startShift(saved);else offerShift()};
  btnHardMode?.addEventListener('click',()=>queueMicrotask(offerShift));
  window.addEventListener('load',()=>queueMicrotask(offerShift));
  window.addEventListener('malam:level',offerShift);
  offerShift();
  function startShift(saved) {
    var continuing=!!saved?.queue;
    state.gate=continuing?saved.gate||null:null;
    state.rollCallErrors=null;
    state.checkRun={feet:0,money:0};
    state.haunt=!!window.Malam?.haunted;
    state.truckHeard=false;state.listenTime=0;state.signalTime=-3;sideKey=0;
    if(!continuing)clearShift();
    window.Malam?.begin();
    state.nightmare = !!window.Malam?.nightmare;
    state.kettle = state.nightmare ? 2 : window.Malam?.easy ? 4 : 3;
    state.fence = 0;
    state.stolen = 0;
    state.returnee = null;
    state.plus=!!window.Malam?.plus;
    state.exposed=0;
    state.ash=0;
    clearRunTimers();
    if (window.WarungAudio) {
      window.WarungAudio.ensure();
      window.WarungAudio.setPaused(false);
      window.WarungAudio.resetRun();
      window.WarungAudio.setCricketsSilent(false, false);
      window.WarungAudio.setTension(0.14);
    }

    var sv = loadSave();
    if(!continuing)sv.runs += 1;
    state.oldHabit=state.plus?sv.firstCheck:'';
    writeSave(sv);

    state.phase = 'playing';
    state.sanity = 100;
    state.rep = 100;
    state.omzet = 0;
    state.drawer = {1:4, 2:4, 5:3};
    state.firstLooks = {money:0, feet:0};
    state.debt = null;
    state.fund=continuing&&saved.fund?saved.fund:{wallet:8000,due:12000,paid:0,
      spent:0,borrowers:[],forged:0,rare:false,charged:0};
    state.forgiven = 0;
    state.settled = 0;
    state.saltLeft = state.nightmare ? 2 : 3;
    state.tension = 0.14;
    state.dawnAmt = 0;
    state.lookX = 0;
    state.dipStarted=-1;
    state.lookTargetX = 0;
    state.periphVis = 0;
    state.periphTimer = 9;
    state.totalCustomers = state.hardMode ? 9 : 8;
    state.queue = buildCustomerQueue(state.hardMode);
    state.queue.forEach(function(c){c.tapSide=Math.random()<.5?-1:1});
    state.custIndex = 0;
    state.rollCall = null;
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
    state.orderStreak = 0;
    state.ghostsBanished = 0;
    state.ghostsCalmed = 0;
    state.saltUsedOnGhost = 0;
    state.wrongOrders = 0;
    state.ghostsServed = 0;
    state.falseBanishes = 0;
    if(continuing){
      for(var field of checkpointFields)state[field]=saved[field];
      // A completed customer's ink survives the same shift's checkpoint.
      if(window.Malam?.carry==='karcis tol' && state.queue.slice(0,state.custIndex).some(c=>c.inked)){
        window.Malam.useCarry();
      }
    }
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
    if(!continuing)window.Malam?.voice?.();
    elCustOrderTag.hidden = true;
    elCustDialogue.className = 'cust-dialogue';
    elCustDialogue.textContent = 'ceret mulai mendidih di atas anglo. gerimis tipis jatuh di atas terpal biru...';
    elCricketBadge.textContent = 'jangkrik: ramai';
    elCricketBadge.className = 'env-tag nature';
    if(state.haunt)elCustDialogue.textContent='Radio mati. Mas Aji masih menyebut nomor derek 714. Dari knalpot mobil kosong, air kopi menetes.';
    if(continuing && window.Malam?.cut && state.custIndex===3 && !state.gate)visitGate();
  }

  function updateHUD() {
    var times = state.hardMode ? SHIFT_TIMES_HARD : SHIFT_TIMES_NORMAL;
    var tIdx = clamp(state.custIndex, 0, times.length - 1);
    elShiftClock.textContent = state.rollCall?'04:29':times[tIdx];
    elCustCounter.textContent = Math.min(state.custIndex + (state.current ? 1 : 0), state.totalCustomers) + '/' + state.totalCustomers;
    window.Malam?.gauge?.(elCustCounter, state.custIndex/state.totalCustomers);
    elOmzet.textContent = formatRp(state.omzet);

    var sPct = Math.round(clamp(state.sanity, 0, 100));
    var rPct = Math.round(clamp(state.rep, 0, 100));
    elBarSanity.style.width = sPct + '%';
    elBarSanity.classList.toggle('low', sPct <= 35);
    elBarRep.style.width = rPct + '%';
    elBarRep.classList.toggle('low', rPct <= 35);

    elSaltCount.textContent = '(' + state.saltLeft + ')';
    elEdgeWarn.classList.toggle('active', sPct <= 35 || (state.current && state.current.isGhost && state.patience < 0.32));

    var urgentTarp = !!(state.current && state.current.isGhost &&
      ((state.inspectedFeet && !state.current.hideFeetTell) || (state.inspectedMoney && !state.current.hideMoneyTell) || state.saltRevealTimer > 0));
    btnBanish.classList.toggle('urgent', urgentTarp);
  }

  function setControlsEnabled(enabled) {
    if (!enabled && state.pot) closeStove();
    if (!enabled && state.bill) closeBill();
    btnCheckFeet.disabled = !enabled;
    btnCheckMoney.disabled = !enabled;
    for (var i = 0; i < menuBtns.length; i++) {
      menuBtns[i].disabled = !enabled;
    }
    btnSalt.disabled = !enabled || state.saltLeft <= 0 || !!(state.current && state.current.salted);
    if(!enabled&&state.tarpHoldActive)releaseTarp();
    btnBanish.disabled = !enabled;
  }

  // ==================== CAMERA / INSPECTION MODES ====================
  function setCamMode(mode, silent) {
    if (state.camMode === mode) return;
    state.camMode = mode;
    if(mode==='feet')state.dipStarted=state.time;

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
    if (mode !== 'normal' && !state.inspectedFeet && !state.inspectedMoney){
      state.firstLooks[mode]++;
      state.checkRun[mode]=window.Malam?.habit?.('periksa-'+mode)||0;
    }
    if (mode === 'feet') {
      var uncannyFeet = c.isGhost && (!c.hideFeetTell || c.salted);
      if (uncannyFeet && c.feetType === 'floating') window.WarungIndieSDK?.achieve?.('ak-leaf-money');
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
      // Ink transfers only on a counterfeit. Inspecting actual customers
      // and revisiting a ghost already revealed by salt do not burn the stub.
      if (!silent && c.isGhost && !c.salted && window.Malam?.carry==='karcis tol' && window.Malam.useCarry()) {
        var original=GHOST_POOL.find(function(g){return g.id===c.id});
        c.inked=true;c.gazeCaught=false;
        c.hideMoneyTell=false;
        if(original){c.moneyType=original.moneyType;c.moneyNote=original.moneyNote}
        state.moneyStareTime=0;
      }
      var uncannyMoney = c.isGhost && (!c.hideMoneyTell || c.salted);
      if (uncannyMoney && c.moneyType === 'leaf') window.WarungIndieSDK?.achieve?.('ak-leaf-money');
      elInspectNote.textContent = c.inked ? 'Tinta karcis luntur. Uang palsu! Tutup terpal.' :
        uncannyMoney ? 'lepek: ' + c.moneyNote :
        'Lepek: ' + ({rp5k:'Rp5.000 terlipat.',rp10k:'Rp10.000 masih hangat.',rp20k:'Rp20.000 bau solar.'}[c.moneyType] || c.moneyNote) +
        (state.inspectedFeet?'':' Cek juga kolong.');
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

  // A real customer can also look up from the saucer. Until the disguise
  // breaks, leave the same time to check under the table in either case.
  function paymentLook(){
    return state.current?.isGhost?state.moneyStareTime:state.politeLook||0;
  }
  function watchPayment(c,dt) {
    var clock=c.isGhost?'moneyStareTime':'politeLook';
    var gaze=state[clock]||0;
    if(state.camMode!=='money'){
      if(gaze)state[clock]=Math.max(0,gaze-dt*(state.camMode==='feet'?3:1.6));
      return;
    }
    gaze=state[clock]=Math.min(4,gaze+dt*(state.nightmare?1.17:window.Malam?.easy?.78:1));
    if(gaze<1.45)return;
    if(c.isGhost && gaze>=2.6){
      var original=GHOST_POOL.find(g=>g.id===c.id);
      c.hideMoneyTell=false;c.gazeCaught=true;
      if(original){c.moneyType=original.moneyType;c.moneyNote=original.moneyNote}
      state.sanity=Math.max(0,state.sanity-3);
      elInspectNote.textContent='Uangnya berubah! −3 tenang. Lepas dan tutup terpal.';
      elInspectNote.className='inspect-note uncanny';
      elCamBadge.textContent='LEPAS SEKARANG';
      window.WarungAudio?.playInspectSound('money',true);
      updateHUD();
      if(!state.sanity)triggerGameOver('terhipnotis tatapan kosong','ia lupa berkedip. kamu juga.',
        'saat dia menatap balik, segera lihat kolong.',c.portraitKind);
    }else if(elCamBadge.textContent!=='JANGAN TATAP BALIK'){
      elCamBadge.textContent='JANGAN TATAP BALIK';
      elInspectNote.textContent='Dia melirikmu. Cepat, lihat kolong!';
    }
  }

  // ==================== CUSTOMER LIFECYCLE ====================
  window.Malam?.dialogueWhen?.(()=>state.phase==='playing' && !state.paused &&
    !state.pot && !state.bill && !state.tarpHoldActive && state.camMode==='normal' &&
    (state.flow==='serving' || state.flow==='banishing' ||
      (state.flow==='waiting' && state.patience>.34 && !state.current?.gazeCaught)));
  window.Malam?.incident?.(function(beat){
    if(state.phase!=='playing'||state.flow!=='waiting'||state.pot||state.bill)return;
    state.ash=beat.rare?3.4:1.65;
    if(beat.rare && state.fund?.due)state.fund.rare=true;
    state.ashSide=beat.side;
    if(beat.index===39)showToast('di bawah anglo ada bon. tanggalnya hari kamu lahir.','danger',2400);
    else if(beat.index%3===1)state.bulbFlickerTimer=.35;
    else state.periphVis=.5;
  });
  // The answers belong to the face at the counter. A returnee can
  // repeat a regular's words and carry their keys, but gets the hand wrong.
  const tableTales={
    h_ojol:'“Dua kali di {s}. Ibu dengar, langsung bungkusin nasi buat saya.”',
    h_satpam:'“Di {s}, dua kali. Kode saya tiap habis keliling pagar.”',
    h_mahasiswa:'“Yang {s}, Mas. Dua kali. Dulu biar Ibu tahu saya mau ngutang.”',
    h_truk:'“Ketuk {s} dua kali, Bang. Aji biasanya nyahut dari pikap.”',
    h_perawat:'“Dua kali di {s}. Ibu langsung tahu saya baru lepas jaga.”',
    h_ronda:'“Sebelah {s}, Le. Tak ketuk ping loro. Ibumu apal.”',
    h_pasar:'“Dua kali di {s}, Nak. Tangan satunya megang bakul.”',
    g_melati:'“Di {s}. Dua kali. Dulu Ibu selalu sisakan satu kuntum.”',
    g_kafan:'“Dua kali… di {s}. Dulu saya harus minta tolong Ibu.”',
    g_ojol_palsu:'“Dua kali di {s}. Kuncinya Ibu titipin di mana, ya?”',
    g_sinden:'“Sebelah {s}, Mas. Dua ketukan buat ambil napas.”',
    g_nisan:'Di embun gelas muncul tulisan tanganmu sendiri. “Dua kali di {s}.”',
    g_gang:'“Dua kali di {s}, Mas. Di rumah juga gitu. Kalau ada yang buka.”',
    g_nenek:'“Yang {s}, Le. Dua kali. Dulu ibumu yang narik kursi buat Mbah.”'
  };
  function tableAnswer(c,heard){
    const face=c.disguise||c,side=face.tapSide===1?'kanan':'kiri';
    const answer=(tableTales[face.id]||'“Dua kali di {s}, Mas.”').replace('{s}',side);
    return c.disguise && heard?answer+' Dua ketukan justru dari '+(side==='kiri'?'kanan':'kiri')+'. Kukunya penuh tanah.':answer;
  }
  elCustOrderTag.onclick=function(){
    var c=state.current;
    if(!c||state.phase!=='playing'||state.flow!=='waiting'||state.pot||state.bill||c.asked||window.Malam?.paused)return;
    // Looking at a note or under the bench hides both hands and dialogue.
    // Bring them back before spending the only question for this guest.
    setCamMode('normal',true);
    c.asked=true;c.askAt=state.time;c.tableBeats=0;elCustOrderTag.disabled=true;
    if(c.order!=='mie')window.Malam?.reply?.(1,c.tapSide===1?.35:-.35);
    state.patience=Math.max(0,state.patience-.06);
    elCustDialogue.textContent=tableAnswer(c);
  };
  function knockOnTable(c){
    if(!c || c.askAt==null || c.tableBeats>=2)return;
    const waited=state.time-c.askAt,face=c.disguise||c;
    // Count physical contacts, so a missed frame cannot eat a beat. A new
    // order may change the caption but must never erase the clue already paid for.
    while(c.tableBeats<2 && waited>=.27*(c.tableBeats+1)){
      const last=++c.tableBeats===2;
      window.WarungAudio?.worktop?.('knuckle',c.tapSide,face.headgear,last);
      if(last && c.disguise && !c.exposed){
        c.exposed=true;state.exposed++;
        state.bulbFlickerTimer=.42;
        if(elCustDialogue.textContent===tableAnswer(c))elCustDialogue.textContent=tableAnswer(c,true);
      }
    }
  }
  function spawnNextCustomer() {
    if (state.custIndex >= state.queue.length) {
      beginDawnSequence();
      return;
    }

    var cust = state.queue[state.custIndex];
    if(cust.isGhost && state.custIndex>1 && Math.max(state.checkRun.money,state.checkRun.feet)>=3){
      state.oldHabit=state.checkRun.money>state.checkRun.feet?'money':'feet';
      cust.remembers=state.oldHabit;
    }
    if (cust.isGhost && state.returnee && state.custIndex >= 3 && !state.debt) {
      var regular = state.returnee;
      cust.disguise = regular;
      cust.name = regular.name;
      cust.coat = regular.coat;
      cust.headgear = regular.headgear;
      cust.useDecoyDialogue = true;
      cust.decoyDialogue = 'saya balik lagi, Mas. tadi ' + MENU_INFO[regular.order].name +
        ' saya tinggal di pagar. bikinin ' + MENU_INFO[cust.order].name + ' buat yang ngikut saya, ya.';
      state.returnee = null;
    }
    // Only one tell may be forged. Reconstruct from the original guest so
    // that a Kliwon disguise can never hide both clues at once.
    if (cust.isGhost && !cust.learned && (state.oldHabit || state.debt || Math.max(state.firstLooks.feet, state.firstLooks.money) >= 2)) {
      var source = GHOST_POOL.find(function (g) { return g.id === cust.id; });
      var hideCash = state.oldHabit ? state.oldHabit==='money' : state.firstLooks.money >= state.firstLooks.feet;
      state.oldHabit='';
      cust.hideMoneyTell = hideCash;
      cust.hideFeetTell = !hideCash;
      cust.moneyType = hideCash ? 'rp10k' : source.moneyType;
      cust.moneyNote = hideCash ? 'lembar Rp10.000 terlipat rapi, masih hangat bekas saku.' : source.moneyNote;
      cust.feetType = hideCash ? source.feetType : 'sandals_brown';
      cust.feetNote = hideCash ? source.feetNote : 'sandal cokelat menapak aspal basah.';
      cust.useDecoyDialogue = true;
      cust.learned = true;
      if (state.debt) cust.decoyDialogue = 'saya yang bayar bon ' + state.debt.name + '. sekalian ' + MENU_INFO[cust.order].name + ' satu.';
    }
    state.current = cust;
    state.listenTime=0;
    state.flow = 'entering';
    state.enterProgress = 0;
    state.flowTimer = 0;
    state.inspectedFeet = false;
    state.inspectedMoney = false;
    state.moneyStareTime = 0;
    state.politeLook = 0;
    state.saltRevealTimer = 0;
    state.followUpShown = false;
    state.humanFakeFlickerDone = false;
    state.servedMenuId = null;
    state.servedWithSalt = false;
    state.tarpDrop = 0;
    releaseTarp();

    var basePatience = state.nightmare ? 23 : state.hardMode ? 28 : window.Malam?.easy ? 49 : 36;
    state.maxPatience = Math.max(19, basePatience - state.custIndex * 0.85);
    state.patience = 1;

    setCamMode('normal', true);
    setControlsEnabled(false);
    elInspectNote.hidden = true;
    elPatienceWrap.hidden = true;

    if (cust.isGhost && !cust.useDecoyDialogue) {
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

  // Someone who took credit can identify a reliable clue. Looking away
  // costs counter time. The bell never resolves or labels a guest.
  function listenOutside(dt){
    var cust=state.current;
    if(state.phase!=='playing'||state.flow!=='waiting'||state.camMode!=='normal'||
       !cust||state.pot||state.bill||state.tarpHoldActive||Math.abs(state.lookX)<.67){
      state.listenTime=0;return;
    }
    var right=state.lookX>0;
    if(right?(!state.debt||cust.bell):(!(state.haunt||state.gate?.safe===false)||state.truckHeard))return;
    state.listenTime=(state.listenTime||0)+dt;
    if(state.listenTime<.49)return;
    state.listenTime=0;
    if(right){
      cust.bell=cust.hideFeetTell?2:cust.hideMoneyTell?1:1+(state.custIndex%2);
      window.WarungAudio?.worktop?.('bell',cust.bell);
      showToast(cust.bell===1?'Bel sekali. “Coba intip kakinya, Mas.”':'Bel dua kali. “Lihat uang di lepek, Mas.”','',2300);
      state.signalTime=state.time;
    }else{
      state.truckHeard=true;
      window.WarungAudio?.worktop?.('truck');
      showToast('Derek 714. Di balik foto Ayah ada bon pertama. '+MENU_INFO[state.queue[0].order].name+'.','danger',3050);
    }
  }

  function onCustomerSeated() {
    var cust = state.current;
    if (!cust) return;
    state.flow = 'waiting';
    state.flowTimer = 0;

    var clockStr = getRealClockStr();
    var line = cust.useDecoyDialogue ? cust.decoyDialogue : cust.dialogue;
    line = line.replace(/\{CLOCK\}/g, clockStr);
    if(cust.remembers && !state.debt)line=(cust.remembers==='money'?'Uangnya sudah saya taruh di situ. Mas selalu pegang dulu, kan? ':'Sandalku baru, Mas. Masih mau lihat kolong? ')+MENU_INFO[cust.order].name+' satu.';
    if(state.gate && state.custIndex===3)line=(state.gate.safe?'“Pak Slamet nitip teh. Gula setengah, kayak biasa.” ':'“Pak Slamet masih di bawah palang. Kok Mas pulang duluan?” ')+line;
    if(state.haunt && state.custIndex===4)line='“Saya Aji. Tadi Mas lihat saya di mobil, kan?” '+line;

    var menu = MENU_INFO[cust.order];
    elCustName.textContent = (state.hardMode || state.debt || cust.learned || Math.max(state.firstLooks.money,state.firstLooks.feet)>=2) ? 'pembeli ' + (state.custIndex + 1) : cust.name;
    elCustOrderTag.textContent = menu.name;
    elCustOrderTag.disabled=false;
    if(cust.disguise)cust.tapSide=-cust.disguise.tapSide;
    elCustOrderTag.hidden = false;
    elCustDialogue.className = 'cust-dialogue' + (cust.isGhost && !cust.useDecoyDialogue ? ' creepy' : '');
    elCustDialogue.textContent = cust.id==='g_nisan'&&!cust.useDecoyDialogue&&!cust.disguise?
      'Bibirmu bergerak sendiri. “'+line+'”':'“'+line+'”';
    if((state.haunt||state.gate?.safe===false)&&!state.truckHeard&&!state.debt&&state.custIndex===4){
      showToast('Di kiri ada pikap. Geser layar ke kiri dan tahan, atau tahan ←.', '', 2600);
    }
    if(state.debt){
      window.WarungAudio?.worktop?.('freewheel');
      showToast('Bel becak. Geser layar ke kanan dan tahan, atau tahan →.', '', 2600);
    }

    elPatienceWrap.hidden = false;
    setControlsEnabled(true);
    state.whisperCooldown = 4.6 + Math.random() * 3.5;

    if (cust.isGhost && !cust.useDecoyDialogue && window.WarungAudio) {
      window.WarungAudio.playBulbFlicker(false);
    }
  }

  // ==================== PLAYER ACTIONS ====================
  function onUseSalt() {
    if (state.phase !== 'playing' || state.flow !== 'waiting' || !state.current) return;
    if (state.saltLeft <= 0 || state.current.salted) return;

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
      var actual=GHOST_POOL.find(g=>g.id===cust.id);
      if(actual){
        for(var field of ['feetType','feetNote','moneyType','moneyNote'])cust[field]=actual[field];
        cust.hideFeetTell=cust.hideMoneyTell=false;
        if(state.camMode!=='normal'){
          elInspectNote.textContent=state.camMode==='feet'?'kolong: '+cust.feetNote:'lepek: '+cust.moneyNote;
          elInspectNote.className='inspect-note uncanny';
        }
      }
      state.saltRevealTimer = 3.2;
      state.moneyStareTime = 0;
      cust.gazeCaught=false;
      if(state.camMode==='money')elCamBadge.textContent='GARAM • AMAN';
      else if(state.camMode==='feet')elCamBadge.textContent='KOLONG MEJA';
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
      state.orderStreak = 0;
      if (!state.rep) {
        triggerGameOver('warga tak lagi percaya', 'garam terakhir menempel di lengan pelanggan. ia pergi tanpa menoleh.', 'periksa kolong dan uang sebelum menabur garam.', 'shadow');
        return;
      }
      showToast('warga kebingungan melihat garam ditabur (-6% warga)', '', 2000);
      elCustDialogue.className = 'cust-dialogue';
      elCustDialogue.textContent = '"eh mas, ngapain nabur garam di meja? aku orang beneran lho..."';
    }

    setControlsEnabled(true);
    updateHUD();
  }

  var stove = document.getElementById('stove');
  var lowMotion = window.matchMedia('(prefers-reduced-motion: reduce)');
  var pour = document.getElementById('pour');
  var fence = document.getElementById('watch-fence');
  var heat = document.getElementById('heat');
  var recipe = document.getElementById('recipe');
  var stoveHint = document.getElementById('stove-hint');
  var brews = {teh:[26,'seduh sebentar'],kopi:[48,'tunggu ampas turun'],jahe:[64,'tunggu wangi jahe'],mie:[78,'tunggu mi mengembang']};
  function closeStove() {
    if(state.current && state.pot)state.current.reachTime=state.fence;
    state.pot = null;
    stove.hidden = true;
    elCartDeck.classList.remove('counting');
  }
  function setHeatBand(pot){
    var band=document.getElementById('target-heat');
    band.style.left=pot.low+'%';
    band.style.width=(pot.high-pot.low)+'%';
    band.style.backgroundImage=(state.plus&&!pot.steeped)||state.current.precise?'none':
      'linear-gradient(to right,transparent 30%,#e7b855 30%,#e7b855 70%,transparent 70%)';
  }
  function middleOfBand(pot){
    return Math.abs(pot.value-(pot.low+pot.high)*.5)<=(pot.high-pot.low)*.2;
  }
  function heatPot(dt) {
    var pot = state.pot;
    if (!pot) return;
    if(pot.retreat>0)pot.retreat=Math.max(0,pot.retreat-dt);
    if (!state.kettle) return;
    pot.clock += dt;
    pot.value = 100 - Math.abs((pot.clock*pot.speed)%200 - 100);
    heat.style.transform = 'translateX('+pot.value+'%)';
    var rising=(pot.clock*pot.speed)%200<100;
    var ready=pot.value>=pot.low && pot.value<=pot.high && (!state.plus || rising!==!!pot.steeped);
    if(pot.ready!==ready){
      pot.ready=ready;
      if(ready)window.WarungAudio?.worktop?.('simmer',state.kettle);
      pour.classList.toggle('ready',ready);
      pour.textContent=(state.plus&&!pot.steeped?'Seduh ↑':state.plus?'Angkat ↓':'Angkat')+(ready?'!':'');
    }
    if (!pot.watched && pot.stalker) {
      var previousReach=state.fence;
      state.fence += dt;
      if(previousReach<=.45 && state.fence>.45){
        window.WarungAudio?.worktop?.('scratch');
        window.WarungAudio?.playVocal?.('whisper_close',.82,.1,.35,.46);
      }
      if (state.fence >= 3.4) {
        state.stolen++;
        if (state.saltLeft > 0) {
          state.saltLeft--;
          showToast('tangan itu menyambar sebungkus garam.', 'danger', 2400);
        } else {
          state.patience = Math.max(0,state.patience-.2);
          showToast('jari panjang mengaduk gelas. sabar −20%.', 'danger', 2200);
        }
        state.fence = 0;
        state.current.watched = pot.watched = true;
        updateHUD();
      }
    }
    var near = state.fence > .45 && !pot.watched;
    fence.classList.toggle('reaching',near);
    if(pot.watched && !fence.disabled){
      fence.disabled=true;fence.textContent='Pagar sepi';
    }
    var sweet=ready && middleOfBand(pot);
    var line = near ? 'Ada jari di pagar. Sorot sekarang!' :
      sweet && (!state.plus || pot.steeped) && !state.current.precise?'Pas di tengah! Angkat buat tambah sabar.' : state.plus ?
      (pot.steeped?'Angkat saat jarum kembali ke kiri.':'Seduh di pita saat jarum ke kanan.') :
      ready ? 'Pas. Angkat sekarang!' : 'Angkat di pita kuning. Jarum akan kembali.';
    if (stoveHint.textContent!==line) stoveHint.textContent=line;
  }
  function onServeMenu(menuId) {
    if (state.phase==='playing' && state.flow==='return' && !state.paused) {
      var roll=state.rollCall;
      if(roll.time<2 || roll.done)return;
      if(menuId===state.queue[0].order){
        if(!state.gate)window.Malam?.fate?.(!roll.errors);
        roll.done=true;
        roll.until=roll.time+2.65;
        setControlsEnabled(false);
        state.sanity=Math.min(100,state.sanity+10);
        elCustDialogue.textContent='“Masih ingat, toh.” Di bawah gelas ada foto Ibu, diambil dari kursi tempatmu duduk.';
        window.WarungAudio?.playCashSettle();
      } else {
        roll.errors++;
        roll.again=roll.time;
        window.WarungAudio?.worktop?.('call',true);
        state.omzet=Math.max(0,state.omzet-1000);
        elCustDialogue.textContent='“Bukan itu, Mas.” Seribu hilang dari laci. Di bon pertama tertulis '+MENU_INFO[state.queue[0].order].name+'.';
        window.WarungAudio?.playBulbFlicker();
        updateHUD();
      }
      return;
    }
    if (state.phase !== 'playing' || state.flow !== 'waiting' || !state.current || state.bill || state.pot) return;
    if (state.current.cooked === menuId) {openBill(menuId);return;}
    setCamMode('normal',true); resetHoldStates(); setControlsEnabled(false);
    var range = state.nightmare ? 13 : state.hardMode ? 17 : 21;
    var target = brews[menuId][0];
    state.pot = {id:menuId,low:target,high:target+range,clock:0,value:0,
      speed:state.nightmare ? 38 : 30, watched:!!state.current.watched,
      stalker:state.custIndex>0 && (state.custIndex%3===2 || state.debt || state.nightmare)};
    state.fence=state.current.reachTime||0;
    pour.classList.remove('ready');
    elCartDeck.classList.add('counting');
    stove.hidden=false;
    recipe.textContent=MENU_INFO[menuId].name+' • '+brews[menuId][1]+' • air '+state.kettle;
    setHeatBand(state.pot);
    heat.style.left='0';
    pour.textContent=state.kettle?'Angkat':'Isi ceret';
    fence.classList.remove('reaching');
    fence.disabled=state.pot.watched;
    fence.textContent=state.pot.watched?'Pagar sepi':'Sorot pagar';
    stoveHint.textContent='Air habis. Isi ceret dulu • sabar −6%';
    heatPot(0);
  }
  fence.onclick=function(){
    if(!state.pot || state.phase!=='playing' || state.pot.watched)return;
    state.flashBoost=.32;
    if(state.fence>.45 && !state.pot.watched){
      state.current.watched=state.pot.watched=true;
      state.pot.reach=state.fence;
      state.pot.retreat=lowMotion.matches||window.NightOptions?.still?0:.32;
      state.fence=0;
      window.WarungAudio?.playBulbFlicker?.(false);
      heatPot(0);
      showToast('tangannya lepas. di pagar tertinggal gelang pasien.', 'safe', 2200);
    }else {
      state.patience=Math.max(0,state.patience-.05);
      showToast('“Mas, kok saya disenter?” • sabar −5%','danger',1100);
    }
  };
  pour.onclick=function(){
    var p=state.pot;
    if(!p || state.phase!=='playing')return;
    if(!state.kettle){
      window.WarungAudio?.worktop?.('refill');
      state.kettle=state.nightmare?2:window.Malam?.easy?4:3;
      state.patience=Math.max(0,state.patience-.06);
      pour.textContent='Angkat';
      recipe.textContent=MENU_INFO[p.id].name+' • '+brews[p.id][1]+' • air '+state.kettle;
      return;
    }
    if(p.value<p.low || p.value>p.high){
      window.WarungAudio?.worktop?.('slip');
      state.patience=Math.max(0,state.patience-.05);
      showToast(p.value<p.low?'belum siap • sabar −5%':'kelewat panas • sabar −5%','danger',900);
      return;
    }
    if(state.plus){
      if(!p.ready){showToast('lihat arah jarum di bawah ceret.', '',1100);return}
      if(!p.steeped){
        p.steeped=true;p.low=12+Math.floor(Math.random()*29);p.high=p.low+(state.nightmare?13:20);
        setHeatBand(p);
        heatPot(0);return;
      }
    }
    // A clean final lift buys time to count change, once per guest.
    if(!state.current.precise && middleOfBand(p)){
      state.current.precise=true;
      state.patience=Math.min(1,state.patience+.12);
      showToast('Pas di tengah. Pelanggan mau menunggu lebih lama.','safe',1600);
      updateHUD();
    }
    state.kettle--;
    state.current.cooked=p.id;
    closeStove();
    openBill(p.id);
  };
  document.getElementById('back-stove').onclick=function(){
    if(state.phase!=='playing')return;
    closeStove();setControlsEnabled(true);
  };
  var cashbook = document.getElementById('cashbook');
  var hint = document.getElementById('cash-hint');
  var handOver = document.getElementById('hand-over');
  var resetCash = document.getElementById('reset-cash');
  var drawer = document.getElementById('change-drawer');
  var bills = drawer.querySelectorAll('[data-bill]');
  var undoNote = $('undo-note');
  function closeBill() {
    state.bill = null;
    cashbook.hidden = true;
    elCartDeck.classList.remove('counting');
  }
  // Omzet records sales, wallet tracks money still available to spend.
  function showFunds() {
    var f=state.fund;
    $('purse').textContent='Kas '+formatRp(f.wallet)+' • utang arang '+formatRp(f.due);
    var c=state.current;
    var due=f.borrowers.map(b=>b.name.split(' •')[0]+' '+formatRp(b.amount)+' (selesai tamu '+b.at+')');
    var chargeAt=state.custIndex+2-state.custIndex%2;
    $('supply-note').textContent=(f.rare&&f.due?'Penagih di pagar memakai wajah Ibu. ':'')+
      (f.due?(chargeAt<=state.totalCustomers?'Bunga +1rb seusai tamu '+chargeAt+'. ':'Tak ada bunga lagi. '):'Arang lunas. ')+
      (due.length?'Bon '+due.join(', ')+'. ':'')+'Jamu +12 tenang.';
    $('purse').classList.toggle('due-now',!!f.due&&chargeAt===state.custIndex+1);
    document.querySelector('[data-buy=pay]').disabled=!f.due||f.wallet<Math.min(4000,f.due);
    document.querySelector('[data-buy=pay]').textContent='Cicil '+Math.min(4000,f.due)/1000+'rb';
    document.querySelector('[data-buy=salt]').disabled=f.wallet<3000||!!c.boughtSalt;
    document.querySelector('[data-buy=tea]').disabled=f.wallet<2000||!!c.boughtTea;
    document.querySelector('[data-buy=credit]').disabled=state.custIndex+2>state.totalCustomers;
    document.querySelector('[data-buy=credit]').textContent=state.custIndex+2>state.totalCustomers?
      'Bon tutup • tamu terakhir':'Bon penuh • cair seusai tamu '+(state.custIndex+2);
  }
  function buyStock(kind) {
    if(!state.bill||state.phase!=='playing'||state.flow!=='waiting')return;
    var f=state.fund,c=state.current;
    if(kind==='credit'){
      var id=state.bill.id;
      if(state.custIndex+2>state.totalCustomers)return;
      closeBill();
      if(!c.isGhost && c.order===id) {
        f.borrowers.push({name:c.name,amount:MENU_INFO[id].price,at:state.custIndex+2});
        state.rep=Math.min(100,state.rep+8);
        c.message='Terima kasih. Nanti adik saya yang antar uangnya. Dia tak pernah pakai payung.';
      }else if(c.isGhost){
        f.forged++;
        state.sanity=Math.max(1,state.sanity-12);
        f.rare=true;
      }
      completeOrder(id,0);
      return;
    }
    var amount=kind==='pay'?Math.min(f.due,4000):kind==='salt'?3000:2000;
    if(!amount||amount>f.wallet)return;
    if(kind==='pay'){
      f.due-=amount;f.paid+=amount;
      if(!f.due){state.sanity=Math.min(100,state.sanity+10);f.rare=false;}
    }else if(kind==='salt'&&!c.boughtSalt){c.boughtSalt=true;state.saltLeft++;}
    else if(kind==='tea'&&!c.boughtTea){c.boughtTea=true;state.sanity=Math.min(100,state.sanity+12);}
    else return;
    f.wallet-=amount;f.spent+=amount;
    window.WarungAudio?.playCashSettle();
    showFunds();updateHUD();
  }
  document.querySelectorAll('[data-buy]').forEach(function(b){b.onclick=function(){buyStock(b.dataset.buy);};});

  function settleAccounts() {
    var f=state.fund;
    if(f.due && state.custIndex%2===0){
      f.due+=1000;f.charged++;
      if(state.custIndex>=4){
        state.sanity=Math.max(1,state.sanity-(f.rare?9:4));
        state.ash=2.5;state.ashSide=-1;
        showToast('Bunga arang +1rb. Penagihnya menunggu di pagar.','danger',2500);
      }
    }
    f.borrowers=f.borrowers.filter(function(b){
      if(b.at>state.custIndex)return true;
      f.wallet+=b.amount;state.omzet+=b.amount;state.settled++;
      showToast('Bon '+b.name.split(' •')[0]+' lunas. Uangnya masih hangat.','safe',2600);
      return false;
    });
  }

  function showCash() {
    var b = state.bill;
    var due = b.paid - MENU_INFO[b.id].price;
    document.getElementById('receipt').textContent = MENU_INFO[b.id].name + ' ' + formatRp(MENU_INFO[b.id].price) +
      ' • ' + (b.paid ? 'bayar ' + formatRp(b.paid) : 'tanpa rupiah');
    drawer.hidden = due <= 0;
    undoNote.disabled=!b.stack.length;
    undoNote.textContent=b.stack.length?'↶ −'+b.stack[b.stack.length-1]+'rb':'↶ Urung';
    cashbook.dataset.balance=due<=0?'':b.change===due?'exact':b.change>due?'over':'short';
    resetCash.hidden = due === 0 || !b.paid;
    resetCash.textContent = due < 0 ? 'Catat bon' : 'Kosongkan';
    handOver.textContent = !b.paid ? 'Beri gratis' : due < 0 ? 'Ikhlaskan' : 'Serahkan';
    bills.forEach(function (btn) {
      var amount = Number(btn.dataset.bill);
      var remaining = state.drawer[amount] - b.used[amount];
      btn.textContent = '+' + amount + 'rb × ' + remaining;
      btn.disabled = remaining <= 0;
    });
    hint.textContent = !b.paid ? 'Tanpa bayaran. Sudah periksa siapa yang duduk?' :
      due < 0 ? 'Kurang ' + formatRp(-due) + '. Ikhlaskan untuk +1 garam, atau tagih lewat warga berikutnya.' :
      due === 0 ? 'Uang pas.' : 'Kembalian di tangan ' + formatRp(b.change) + ' • waktu berjalan';
  }
  function openBill(menuId) {
    if (state.phase !== 'playing' || state.flow !== 'waiting' || !state.current || state.bill) return;
    setCamMode('normal',true);
    resetHoldStates();
    setControlsEnabled(false);
    var paid = {rp5k:5000, rp10k:10000, rp20k:20000}[state.current.moneyType] || 0;
    var due = (paid - MENU_INFO[menuId].price) / 1000;
    var possible = false;
    for (var f = 0; f <= state.drawer[5]; f++) {
      for (var p = 0; p <= state.drawer[2]; p++) {
        var ones = due - f*5 - p*2;
        if (ones >= 0 && ones <= state.drawer[1]) possible = true;
      }
    }
    if (due > 0 && !possible) {
      var split = state.drawer[5] ? 5 : 2;
      if (state.drawer[split]) {
        state.drawer[split]--;
        state.drawer[1] += split;
        state.patience = Math.max(0, state.patience - 0.1);
        showToast('tukar uang kecil ke warung sebelah • sabar −10%', '', 2300);
      }
    }
    state.bill = {id:menuId, paid:paid, used:{1:0,2:0,5:0}, change:0,stack:[]};
    elCartDeck.classList.add('counting');
    $('receipt').dataset.slip='ANGKRINGAN KAMBOJA  •  BON '+String(state.custIndex+1).padStart(2,'0')+'/'+state.totalCustomers;
    cashbook.hidden = false;
    $('supplies').open=false;
    cashbook.scrollTop=0;
    showFunds();
    showCash();
  }
  function checkout(action) {
    if (!state.bill || state.phase !== 'playing' || state.flow !== 'waiting') return;
    var b = state.bill;
    var due = b.paid - MENU_INFO[b.id].price;
    if (action === 'back') { closeBill(); setControlsEnabled(true); return; }
    if (action === 'reset' && due >= 0) {
      b.used = {1:0,2:0,5:0}; b.change = 0;b.stack.length=0; showCash(); return;
    }
    if (due > 0 && b.change !== due) {
      state.patience = Math.max(0, state.patience - 0.08);
      hint.textContent = 'Kembalian ' + (b.change > due ? 'berlebih' : 'kurang') + '. Susun ' + formatRp(due) + ' • sabar −8%';
      return;
    }
    closeBill();
    var c = state.current;
    if (!c.isGhost && c.order === b.id) {
      Object.keys(b.used).forEach(function (key) { state.drawer[key] -= b.used[key]; });
      if (b.paid === 5000) state.drawer[5]++;
      if (state.debt) {
        state.omzet += state.debt.amount;
        state.fund.wallet+=state.debt.amount;
        c.message = 'bon ' + state.debt.name + ' saya lunasi. tadi dia nunggu di luar. katanya dari sini ada dua suara mas.';
        state.debt = null;
        state.settled++;
      }
      if (due < 0) {
        if (action === 'reset') {
          state.debt = {name:c.name.split(' •')[0], amount:-due};
          c.message = 'Saya tunggu di becak, Mas. Sekali bunyi cek kaki, dua kali cek uang.';
        } else {
          state.forgiven++;
          state.saltLeft++;
          c.message = 'makasih, mas. ini garam dari ibu. dulu beliau yang jualan di sini.';
        }
      }
    }
    completeOrder(b.id, Math.min(b.paid, MENU_INFO[b.id].price));
  }
  bills.forEach(function (btn) {
    btn.onclick = function () {
      if (!state.bill || state.phase !== 'playing') return;
      var amount = Number(btn.dataset.bill);
      if (state.bill.used[amount] >= state.drawer[amount]) return;
      state.bill.used[amount]++;
      state.bill.stack.push(amount);
      state.bill.change += 1000 * amount;
      showCash();
    };
  });
  undoNote.onclick=function(){
    var b=state.bill;
    if(!b||!b.stack.length||state.phase!=='playing'||state.flow!=='waiting')return;
    var amount=b.stack.pop();
    b.used[amount]--;b.change-=amount*1000;
    showCash();
  };
  handOver.onclick = function () { checkout('pay'); };
  resetCash.onclick = function () { checkout('reset'); };
  document.getElementById('put-back').onclick = function () { checkout('back'); };

  function completeOrder(menuId, revenue) {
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
      state.orderStreak = 0;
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
      var tip = state.patience > 0.55 && revenue === menu.price ? 2000 : 0;
      var earned = revenue + tip;
      state.omzet += earned;
      state.fund.wallet+=earned;
      state.humansServed += 1;
      if(menuId==='kopi')window.Malam?.reply?.(3,.42);
      if (!state.returnee) state.returnee = cust;
      state.orderStreak++;
      var restocked = state.orderStreak === 3;
      if (restocked) {
        state.orderStreak = 0;
        state.saltLeft++;
      }
      state.sanity = clamp(state.sanity + 7, 0, 100);
      state.rep = clamp(state.rep + 6, 0, 100);

      scheduleRunTimer(function () {
        if (window.WarungAudio && state.phase === 'playing') {
          window.WarungAudio.playCashSettle();
        }
      }, 420);

      elCustDialogue.className = 'cust-dialogue';
      elCustDialogue.textContent = cust.message ? '“' + cust.message + '”' : restocked
        ? '"garam ini dari ibu saya. kalau nanti beliau mampir, jangan kasih tahu saya ke sini."'
        : '"makasih, mas. ini uangnya, taruh saja di lepek."';
      if (cust.message) state.flowTimer = 3.6;
      showToast(restocked ? 'tiga pesanan tepat • warga menitipkan sebungkus garam' : 'pesanan tepat ' + state.orderStreak + '/3 • +' + formatRp(earned) + (tip ? ' termasuk tip' : ''), 'safe', 1900);
    } else {
      state.orderStreak = 0;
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
    releaseTarp();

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
      window.Malam?.reply?.(2,-.63);
      state.darkBlind = 0.65;
      if (window.WarungAudio) {
        window.WarungAudio.playTarpBanish(true);
        window.WarungAudio.playBulbFlicker(true);
      }
      elCustDialogue.className = 'cust-dialogue';
      elCustDialogue.textContent = 'kau menarik turun terpal biru sambil mengucap doa pelan. hawa dingin perlahan mundur ke arah pagar makam...';
      showToast('arwah ditolak dengan aman (+6% tenang)', 'safe', 2100);
    } else {
      state.orderStreak = 0;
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

  function triggerDreadScare(cust, dmg, title, reason, tip, cause) {
    state.scareStyle=cause;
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
    state.orderStreak = 0;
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
        'begitu melihat kaki melayang, kafan, atau daun kering—segera tahan tombol tutup terpal.',
        'tarp'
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
    settleAccounts();
    if(state.custIndex<state.queue.length)saveShift();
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

    if (state.custIndex===3 && window.Malam?.cut && !state.gate)visitGate();
    if (state.custIndex >= state.queue.length) {
      state.flow='return';
      state.rollCall={time:0,errors:0,done:false};
      setControlsEnabled(false);
      setCamMode('normal',true);
      elCustName.textContent='04.29 • kursi panjang';
      elShiftClock.textContent='04:29';
      window.WarungAudio?.playLastOrders?.();
      elCustDialogue.textContent=state.gate?'Semuanya kembali. Bahkan yang tadi kamu usir. Mereka duduk sesuai urutan datang.':'Pak Slamet terjepit palang. “Mas, kalau bon pertama salah, saya nggak bisa pulang.” Semua tamu kembali.';
      window.WarungAudio?.playApproachFootsteps(true);
    }
  }

  function visitGate(){
    resetHoldStates();setControlsEnabled(false);
    state.phase='gate';
    window.posParkir(function(result){
      state.gate=result;state.phase='playing';
      state.omzet=Math.max(0,state.omzet-result.faults*1000);
      window.Malam.fate(result.safe);
      if(result.safe){
        state.rep=Math.min(100,state.rep+12);
        window.WarungAudio?.playBulbFlicker(true);
        elCustDialogue.textContent='Atap ambruk. Pak Slamet lolos. Tinggal cahaya anglo untuk mengenali wajah pembeli.';
      }else{
        state.sanity=Math.max(5,state.sanity-12);
        window.WarungAudio?.playLastOrders?.();
        elCustDialogue.textContent='Bohlam tetap terang. Ada peluit satpam di dasar gelasmu. Dari makam terdengar peluit yang sama.';
      }
      if(!result.safe)window.WarungAudio?.worktop?.('whistle');
      state.flowTimer=3.8;lastFrame=performance.now();saveShift();updateHUD();
    });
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
    clearShift();
    window.Malam?.end();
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
    sv.firstCheck=state.firstLooks.money>state.firstLooks.feet?'money':'feet';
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
    if(state.debt)elOverReason.textContent+=' Di buku bon, '+state.debt.name+' sudah lunas. Namamu pindah ke kolom jaminan.';
    else if(state.forgiven)elOverReason.textContent+=' Dari balik terpal ada yang membela kamu. “Masnya baik, Bu. Tadi saya boleh makan.”';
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
    clearShift();
    window.Malam?.end();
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

    if (!state.hardMode && state.humansServed === 4 && !state.debt &&
        state.ghostsCalmed && !state.ghostsServed && (state.forgiven || state.settled)) endingId = 'piring_kelima';
    sv.firstCheck=state.firstLooks.money>state.firstLooks.feet?'money':'feet';
    if(state.plus && state.exposed && !state.ghostsServed && !state.stolen)endingId='tangan';
    if (sv.endings.indexOf(endingId) === -1) {
      sv.endings.push(endingId);
    }
    writeSave(sv);

    if(endingId==='tangan'){
      elWinKicker.textContent='04:31 WIB • ENDING V';
      elWinTitle.textContent='KETUKAN IBU';
      elWinDesc.textContent='ada dua ketukan dari bawah meja. kamu balas pakai tangan kiri. di balik terpal, ibu menurunkan tangan kanannya dan tersenyum.';
      elWinNoteHead.textContent='KAIN LAP • JAHITAN TANGAN';
      elWinNoteBody.textContent='“besok kalau ada yang pakai wajah ibu lagi, suruh dia cuci piring. ibu sudah capek.”';
    }else if (endingId === 'piring_kelima') {
      elWinKicker.textContent = '04:30 WIB • ENDING IV';
      elWinTitle.textContent = 'PIRING KELIMA';
      elWinDesc.textContent = 'empat warga sudah pulang. di rak ada lima piring kotor. yang paling kecil bergambar kelinci, piringmu waktu ibu masih jaga angkringan.';
      elWinNoteHead.textContent = 'BUKU BON • HALAMAN BELAKANG';
      elWinNoteBody.textContent = state.forgiven
        ? 'di bawah tulisan tanganmu ada kalimat baru. “ibu dulu juga sering kurang seribu. terima kasih sudah kasih dia makan.”'
        : 'di halaman yang lunas, ada cap jempol ibu. di balik gerobak, seseorang mengikatkan celemek ke pinggangmu untuk terakhir kali.';
    } else if (endingId === 'malam_kliwon') {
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

    if (state.debt) elWinNoteBody.textContent = 'nama ' + state.debt.name + ' belum dicoret. dari dalam laci, suaranya terus menawar harga wedang. lacinya tak bisa dibuka.';
    if (state.stolen) elWinNoteBody.textContent += ' di pagar, ada ' + state.stolen + ' gelang pasien Bangsal 13. semuanya pakai namamu.';
    if(state.gate)elWinNoteBody.textContent+=state.gate.safe?' Pak Slamet datang bawa bohlam. “Lho, siapa yang pesen teh? Sejak gula saya naik, saya cuma minum air putih.”':' Di bon terakhir tertulis upah jaga Pak Slamet. Tanggalnya besok malam.';
    else if(state.rollCallErrors!=null)elWinNoteBody.textContent+=state.rollCallErrors?' Peluit Pak Slamet terus berbunyi di bawah palang.':' Pak Slamet sudah di seberang jalan. Ia mengangkat bon pertamamu.';
    if(state.fund)elWinNoteBody.textContent+=state.fund.due?
      ' Kas tersisa '+formatRp(state.fund.wallet)+'. Di buku arang, utang '+formatRp(state.fund.due)+' ditagihkan atas nama Ibu.':
      ' Utang arang lunas. Penagih di pagar meninggalkan sandal Ibu. Kas tersisa '+formatRp(state.fund.wallet)+'.';
    var allEndings = [
      { id: 'subuh_selamat', lbl: '1. Azan Subuh' },
      { id: 'penjaga_garam', lbl: '2. Doa Garam' },
      { id: 'malam_kliwon',  lbl: '3. Jumat Kliwon' },
      { id: 'piring_kelima', lbl: '4. Piring Kelima' },
      { id: 'tangan', lbl: '5. Ketukan Ibu' }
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
    if(state.phase==='gate')return;
    if(state.ash>0)state.ash-=dt;
    state.time += dt;
    updateParticles(dt);

    // Manual inspection temporarily takes priority over the phone tilt.
    if(sideKey)state.lookTargetX=sideKey;
    else if (panPointer===null && gyroSensor && gyroSensor.isEnabled && gyroSensor.isEnabled()) {
      state.lookTargetX = clamp(gyroSensor.getNormX() * 1.1, -1, 1);
    }
    state.lookX += (state.lookTargetX - state.lookX) * Math.min(1, dt * 6);
    listenOutside(dt);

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
    } else if (state.current && state.current.isGhost && !state.current.useDecoyDialogue && (state.flow === 'entering' || state.flow === 'waiting')) {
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
    if(state.flow==='return'){
      var roll=state.rollCall;
      var before=roll.time;
      roll.time+=dt;
      if(before<2 && roll.time>=2){
        window.WarungAudio?.worktop?.('call',false);
        for(var mb of menuBtns)mb.disabled=false;
        elCustName.textContent='bon pertama • pilih menu';
        elCustDialogue.textContent='Tamu paling kiri mengetuk meja. “Yang tadi lagi, Mas. Ingat pesanan pertama malam ini?”';
        window.WarungAudio?.playBulbFlicker();
      }
      if(!roll.done && !roll.errors && before<10 && roll.time>=10)
        elCustDialogue.textContent='Bon pertama terselip di saku celemek. Tintanya luntur, masih terbaca '+MENU_INFO[state.queue[0].order].name+'.';
      if(roll.done && roll.time>roll.until){state.rollCallErrors=roll.errors;state.flow='idle';state.rollCall=null;beginDawnSequence()}
    } else if (state.flow === 'idle') {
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
      // Let the actual side of the table answer the question. Crossing
      // times use the simulation clock so neither knock leaks through pause.
      knockOnTable(state.current);
      heatPot(dt);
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
        // A sustained look gets noticed. Looking under the bench breaks eye contact faster.
        if(state.current.hideMoneyTell && !state.current.salted && !state.current.inked){
          watchPayment(state.current,dt);
          if(state.phase!=='playing')return;
        }else if(state.camMode!=='money'){
          var under=state.camMode==='feet';
          state.moneyStareTime=Math.max(0,state.moneyStareTime-dt*(under?3:1.6));
          // Once it has seen the player, a quick glance away is not a reset.
          // The customer's fingers loosen in time with the quicker decay below.
          if(state.current.gazeCaught){
            var remaining=state.moneyStareTime;
            var recovery=remaining>0?'LEPAS '+(Math.ceil(remaining*10/(under?3:1.6))/10).toFixed(1)+' dtk':
              under?'KOLONG MEJA':'GEROBAK';
            if(elCamBadge.textContent!==recovery)elCamBadge.textContent=recovery;
            if(!remaining)state.current.gazeCaught=false;
          }
        }else{
          var before=state.moneyStareTime;
          var safe=state.saltRevealTimer>0 || state.current.inked;
          if(!safe)state.moneyStareTime=Math.min(4,before+dt*(state.nightmare?1.17:window.Malam?.easy?.78:1));
          var gaze=state.moneyStareTime;
          var warning=state.current.inked?'KARCIS • PALSU':safe?'GARAM • AMAN':gaze>=2.6?'LEPAS SEKARANG':
            gaze>=1.45?'DIA MENATAP BALIK':state.current.gazeCaught?'MASIH MENATAP':'CEK BAYAR';
          if(elCamBadge.textContent!==warning)elCamBadge.textContent=warning;
          if(before<1.45 && gaze>=1.45){
            state.current.gazeCaught=true;
            if(window.WarungAudio)window.WarungAudio.playInspectSound('money',true);
            elInspectNote.textContent='Matanya ikut bergerak. Lepas atau lihat kolong.';
            elInspectNote.className='inspect-note uncanny';
          }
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
      }else if(state.current)watchPayment(state.current,dt);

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
    if(state.phase==='gate')return;
    if (window.AngkringanHD?.present(canvas, state)) return;
    if (document.body.classList.contains('hd-full')) document.body.classList.remove('hd-full', 'night-wide');
    var t = state.time;

    // 3-Frame Lunging Jumpscare directly on display canvas!
    if (state.flow === 'scare' && HA && HA.drawLungingScare) {
      var kind = (state.scareCause && state.scareCause.portraitKind) || 'kuntilanak';
      HA.drawLungingScare(ctx, W, H, kind, state.scareProg,state.scareStyle);
      return;
    }

    sctx.clearRect(0, 0, W, H);

    var light = clamp(state.bulbIntensity, 0.04, 1);
    if(state.gate?.safe && state.camMode==='normal')light*=.72;
    var bulbSway = Math.sin(t * 1.38) * 11;
    var camPan = state.lookX * 14;
    var beamCx = W * 0.5 + bulbSway * 0.7 - camPan * 0.4;
    var beamCy = state.phase === 'start' ? 186 : 162;
    var beamRadius = 184;
    var beamPower = 1.06 * light;
    var ambient = 0.16 + state.dawnAmt * 0.36;
    var emissiveBoxes = null;

    if (state.camMode === 'feet') {
      // Lean under the counter, settle past centre, then brace. Clues
      // remain interactive from the first frame, including quick taps.
      var dip=lowMotion.matches||window.NightOptions?.still?1:clamp((t-state.dipStarted)/.34,0,1);
      var residual=(1-dip)*(1-dip);
      var pitch=residual*Math.cos(dip*5.6);
      sctx.fillStyle='#070605';sctx.fillRect(0,0,W,H);
      sctx.save();sctx.translate(W*.5,H*.5+pitch*23);
      sctx.rotate(-.034*residual);sctx.scale(1+.16*residual,1+.16*residual);
      sctx.translate(-W*.5,-H*.5);
      drawFeetScene(sctx, t, camPan);sctx.restore();
      beamCx = W * 0.5 + Math.sin(t * 2.0) * 6 - camPan * 0.6;
      beamCy = 182-60*pitch;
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

    // A pool of cold light beyond the tarp and the rusted gate in front of it.
    g.save();
    var lamp = g.createRadialGradient(177,89,1,177,103,74);
    lamp.addColorStop(0,'#f5e8b4'); lamp.addColorStop(.09,'#8eaa9e');
    lamp.addColorStop(.46,'rgba(83,131,142,.58)'); lamp.addColorStop(1,'rgba(42,68,83,0)');
    g.fillStyle=lamp; g.fillRect(95,24,145,166);
    g.fillStyle='#111a20'; g.fillRect(193,80,3,78);
    g.fillRect(172,80,24,3); g.fillRect(170,82,14,4);
    g.fillStyle='#ffedc0'; g.fillRect(172,86,10,2);
    g.strokeStyle='#11171b';
    for (var cable=0;cable<3;cable++) {
      g.beginPath(); g.moveTo(18,52+cable*6); g.quadraticCurveTo(91,103+cable*7,194,77+cable*4); g.stroke();
    }
    g.translate(-camPan*.4,0);
    g.fillStyle='#090e12';
    for (var bar=0;bar<23;bar++) {
      var bx=8+bar*10;
      var by=123+Math.sin(bar*.7)*4;
      g.fillRect(bx,by,1.6,155-by);
      g.beginPath();g.moveTo(bx-1,by);g.lineTo(bx+.6,by-6);g.lineTo(bx+3,by);g.fill();
    }
    g.fillRect(0,130,240,2);g.fillRect(0,148,240,2);
    for (var gl=0; gl<49; gl++) {
      g.fillStyle=gl%3?'rgba(175,222,219,.24)':'rgba(237,194,127,.36)';
      g.fillRect(161+gl*11%28+4*Math.sin(t+gl),154+gl*17%38,2+(gl%6),1);
    }
    // Someone behind the bars draws closer when the bulb fades.
    if (state.custIndex>0) {
      g.translate(166+Math.sin(t*.33)*3,102);
      g.globalAlpha = .3 + (1-light)*.45;
      g.fillStyle = '#060b12';
      g.beginPath(); g.ellipse(0,0,4,6,.27,0,6.29);g.fill();
      g.beginPath(); g.moveTo(-2,3);g.quadraticCurveTo(-11,8,-8,48);
      g.lineTo(7,48);g.quadraticCurveTo(11,7,2,3);g.fill();
    }
    g.restore();

    if(state.ash>0){
      g.save();g.globalAlpha=Math.min(1,state.ash)*.8;
      for(var a=0;a<23;a++){
        g.fillStyle=a%4?'#b69b7d':'#fd9941';
        g.fillRect(108+state.ashSide*(19+a*11%73)+Math.sin(t+a)*7,188-(a*17+state.ash*41)%105,1,2);
      }
      g.restore();
    }
    if (state.pot && (state.pot.retreat>0 || state.fence>.45 && !state.pot.watched)) {
      g.save();
      g.translate(181,129);
      var withdrawal=state.pot.retreat>0?1-state.pot.retreat/.32:0;
      var reach=withdrawal?(state.pot.reach*8)*(1-withdrawal)-withdrawal*12:state.fence*8;
      g.globalAlpha*=1-withdrawal;
      for(var finger=0;finger<4;finger++){
        var fx=finger*4, fy=reach+Math.sin(finger)*4;
        var bend=lowMotion.matches?2:2+Math.sin(state.fence*5-finger)*2;
        g.beginPath();g.moveTo(fx,-7);g.lineTo(fx+2,fy*.52);g.lineTo(fx-bend,fy-2);
        g.strokeStyle='#bbaa91';g.lineWidth=3;g.lineCap='round';g.stroke();
        g.strokeStyle='#6c493c';g.lineWidth=1;g.stroke();
        g.fillStyle='#30201e';g.fillRect(fx-bend-1,fy-4,2,5);
      }
      g.restore();
    }
    // The becak by the gate has been waiting for a fare all night.
    // A passenger sits under the hood only while the stall still owes money.
    g.save();
    g.translate(44-camPan*.56,185);
    for(var wheel=-17;wheel<=17;wheel+=34){
      g.strokeStyle='#686b63';g.lineWidth=1.4;
      g.beginPath();g.arc(wheel,-6,10,0,6.29);g.stroke();
      g.strokeStyle='#343e41';g.lineWidth=.8;g.beginPath();
      for(var spoke=0;spoke<8;spoke++){
        g.moveTo(wheel,-6);
        g.lineTo(wheel+Math.sin(spoke*.785)*10,-6+Math.cos(spoke*.785)*10);
      }
      g.stroke();
    }
    g.strokeStyle='#84624a';g.lineWidth=1.5;
    g.beginPath();g.moveTo(-17,-6);g.lineTo(-10,-24);g.lineTo(-4,-6);
    g.lineTo(17,-6);g.lineTo(3,-39);g.moveTo(-4,-6);g.lineTo(-17,-6);g.stroke();
    g.fillStyle='#0a1015';g.fillRect(-15,-24,10,3);
    g.beginPath();g.moveTo(-2,-22);g.lineTo(-1,-40);
    g.quadraticCurveTo(12,-54,29,-37);g.lineTo(10,-36);g.lineTo(8,-22);g.fill();
    if(state.debt){
      g.fillStyle='#111118';g.beginPath();g.ellipse(17,-31,4,6,-.24,0,6.29);g.fill();
      g.fillRect(12,-27,9,10);g.fillStyle='#a3927a';g.fillRect(19,-31,1,2);
    }
    g.fillStyle='#562721';g.fillRect(5,-22,21,8);
    g.fillStyle='#c69b63';g.fillRect(6,-22,20,1);g.fillRect(25,-18,2,3);
    g.fillStyle='rgba(196,154,97,.42)';
    for(var wet=0;wet<4;wet++)g.fillRect(20+Math.sin(t*3+wet)*4,4+wet,5,1);
    g.restore();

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

    if(state.fund?.due && (state.fund.rare||state.fund.charged>=2) && state.phase==='playing'){
      var bill=state.fund;
      var scale=1+bill.charged*.14;
      g.save();g.translate(33+Math.sin(t*1.6)*6,118+Math.sin(t*3)*2);
      g.scale(scale,scale);g.rotate(Math.sin(t*.75)*.18);
      g.globalAlpha=bill.rare ? .9 : .56;
      var skin=HA?.bakePortrait('old_woman',Math.floor(t*4)%2,{w:64,h:84});
      if(skin)g.drawImage(skin,-25,-36,50,66);
      g.fillStyle='#b8a781';g.fillRect(-13,8,30,32);
      g.fillStyle='#571a14';g.font='bold 8px monospace';g.textAlign='center';
      g.fillText(bill.due/1000+'rb',1,20);
      for(var tip=0;tip<5;tip++) {
        g.save();g.translate(15,17+tip*3);g.rotate(-.18+Math.sin(t*4+tip)*.25);
        g.fillStyle='#705748';g.fillRect(-8,0,18,2);
        g.translate(-8,0);g.rotate(Math.sin(t*3+tip)*.7);g.fillRect(-5,0,6,1.8);g.restore();
      }
      g.restore();
    }
    if(state.rollCall)drawLastOrders(g,state.rollCall);
    if(state.haunt || state.gate?.safe===false){
      g.save();g.translate(68+Math.sin(t*.26)*13,145);
      g.fillStyle='#111116';g.fillRect(-34,-12,68,27);g.fillRect(-23,-25,46,15);
      g.fillStyle='#374245';g.fillRect(-21,-22,42,10);
      if(Math.sin(t*1.8)>.14){
        var face=HA?.bakePortrait('corpse',1,{w:64,h:84});
        if(face)g.drawImage(face,2,-27,14,19);
      }
      g.fillStyle='#c6a46c';g.fillRect(-30,-8,10,3);g.fillRect(20,-8,10,3);
      g.font='6px monospace';g.textAlign='center';g.fillText('714',0,5);g.restore();
    }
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

    // Linked sachets flutter along the timber bar when the tarpaulin lifts.
    g.save();
    g.translate(23-camPan*.9,33);
    for(var strip=0;strip<3;strip++) {
      g.save();
      g.translate(strip*15,0);
      for(var pack=0;pack<5-strip;pack++) {
        g.rotate(.02+.028*Math.sin(t*2+strip+pack*.46)+state.tarpDrop*.09);
        g.fillStyle='#1a1613';g.fillRect(-6,1,14,18);
        var foil=g.createLinearGradient(-6,0,7,0);
        foil.addColorStop(0,'#231a18');foil.addColorStop(.32,['#8a3424','#3f6042','#997441'][strip]);
        foil.addColorStop(.78,['#5c1b16','#1f392d','#6c522a'][strip]);foil.addColorStop(1,'#28221e');
        g.fillStyle=foil;g.fillRect(-7,0,14,17);
        g.fillStyle='#b39974';g.fillRect(-6,1,12,.7);g.fillRect(-6,15,12,.7);
        g.fillRect(-4,4,8,1.6);g.fillStyle='#d5b78b';g.fillRect(-3,9,6,3);
        g.fillStyle='#38221b';g.fillRect(-3,8,6,1);
        g.translate(0,17);
      }
      g.restore();
    }
    g.restore();

    // Swaying hanging 5-watt tungsten bulb cord & filament
    var bulbX = W * 0.5 + bulbSway - camPan * 0.2;
    var bulbY = 56;
    if(state.gate?.safe){
      g.fillStyle='#171410';g.fillRect(bulbX-3,25,5,32);
      g.strokeStyle='#aca898';g.beginPath();g.moveTo(bulbX-4,56);g.lineTo(bulbX-5,62);g.lineTo(bulbX,57);g.lineTo(bulbX+3,60);g.stroke();
      g.fillStyle='#080605';g.beginPath();g.moveTo(0,18);g.lineTo(0,72);g.lineTo(130,22);g.fill();
      drawGerobakForeground(g,t,light,camPan);return;
    }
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

  function drawLastOrders(g,roll){
    var count=state.queue.length, gap=210/count;
    g.save();
    g.fillStyle='#130f0c';g.fillRect(9,173,222,9);
    g.fillStyle='#865f3e';g.fillRect(9,173,222,1);
    for(var i=0;i<count;i++){
      var guest=state.queue[i], rise=clamp((roll.time-i*.16)*1.8,0,1);
      if(!rise)continue;
      var turn=clamp((roll.time-1.45-i*.08)*4,0,1);
      var tilt=lowMotion.matches?0:Math.sin(i*13+roll.errors)*(.6-.55*turn);
      var h=118+i*13%12+(1-rise)*26;
      g.save();g.translate(15+gap*(i+.5),h);
      g.globalAlpha=rise*(roll.done?clamp((roll.until-roll.time)*.8-i*.07,0,1):1);
      var shirt=g.createLinearGradient(-13,0,13,0);
      shirt.addColorStop(0,'#0b0908');shirt.addColorStop(.65,['#382821','#1a2928','#24221e','#1c1515'][i%4]);shirt.addColorStop(1,'#0c0c0d');
      g.fillStyle=shirt;g.beginPath();g.ellipse(0,156-h,14,26,0,0,7);g.fill();
      g.fillStyle='#2d221e';g.fillRect(-3,5,6,134-h);
      g.save();g.rotate(tilt);
      var head=guest.isGhost && HA ? HA.bakePortrait(guest.portraitKind||'kuntilanak',roll.errors?2:0,{w:96,h:124}):bakeHumanPortrait(guest,false);
      g.drawImage(head,-14,-17,28,36);
      g.restore();
      g.strokeStyle=i?'#3b2e25':'#997556';g.lineWidth=3;g.lineCap='round';
      var reach=i?0:Math.max(0,Math.sin(roll.time*6))*9;
      var s=i%3===1?-1:1, elbow=158-h+Math.sin(i*2)*5;
      g.beginPath();g.moveTo(s*11,elbow);g.lineTo(s*(i%5-4),164-h-reach);g.stroke();
      g.strokeStyle=shirt;g.lineWidth=6;
      g.beginPath();g.moveTo(s*7,141-h);g.lineTo(s*11,elbow);g.stroke();
      if(!i){
        g.fillStyle='#ae8e65';g.fillRect(-5,163-h-reach,5,3);
        g.fillStyle='#bdae91';g.fillRect(-7,165-h,6,6);
      }
      g.restore();
    }
    g.fillStyle='#170f0a';g.fillRect(5,171,230,10);
    g.fillStyle='#705036';g.fillRect(5,171,230,1);
    g.restore();
  }

  // At a third of their patience the customer checks their watch. Keep
  // the same gesture on borrowed faces so it never gives away a mimic.
  function checkWatch(){
    if(state.flow!=='waiting' || lowMotion.matches || window.NightOptions?.still)return 0;
    var progress=clamp((.48-state.patience)/.31,0,1);
    return Math.sin(progress*Math.PI)**2;
  }

  function drawCustomerAtCounter(g, t, cust, light, camPan) {
    var cx = W * 0.52 - camPan * 0.55;
    var quiet=lowMotion.matches||window.NightOptions?.still;
    var walk=state.enterProgress,arriving=state.flow==='entering'&&!quiet;
    var slideX = -78*(1-walk)*(1-walk*.45);
    var leaving=state.flow==='leaving'&&!quiet;
    var seat=arriving||leaving?clamp((walk-.68)/.32,0,1):1;
    var leanIn=Math.sin(seat*Math.PI);
    // An impatient guest pushes up from the stool before walking away.
    if(leaving)slideX*=1-seat;
    var step=(78+slideX)*Math.PI/19.5;
    var baseY = 194;
    var breath = quiet?0:Math.sin(t * (cust.isGhost ? 1.1 : 2.3)) * 1.4;
    baseY-=(1-seat)*(14+Math.abs(Math.sin(step))*3);
    baseY+=leanIn*4;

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
    if(arriving||leaving)g.rotate(Math.sin(step)*.046*(1-seat)+leanIn*(leaving?-.17:.095));
    if(arriving||leaving){
      // The torso used to stop in mid-air at the lower edge of the portrait.
      g.fillStyle='#141719';g.beginPath();g.moveTo(-29,-8);g.lineTo(29,-8);
      g.lineTo(25,25);g.lineTo(-25,25);g.fill();
      g.fillStyle='#0a0909';g.fillRect(-27,10,55,5);
      g.fillStyle='#755741';g.fillRect(-4,10,8,4);
    }
    if(state.flow==='serving'){
      if(cust.isGhost){
        var peace=clamp(1-state.flowTimer/2,0,1);
        g.globalAlpha*=1-peace*peace;
        if(!quiet)g.translate(0,-peace*peace*19);
      }else if(!quiet){
        var nod=Math.sin(Math.PI*clamp((1.6-state.flowTimer)/.62,0,1));
        g.translate(0,nod*5);g.rotate(-nod*.052);
      }
    }
    if (cust.isGhost) {
      var stut = Math.floor(t * 6) / 6;
      g.rotate(0.042 + Math.sin(stut * 3.1) * 0.022);
    }

    if (cust.useDecoyDialogue && !cust.salted && state.patience > 0.45 &&
        !(state.inspectedFeet && !cust.hideFeetTell) && !(state.inspectedMoney && !cust.hideMoneyTell)) {
      trueFormAlpha = 0;
    }
    if(cust.exposed)trueFormAlpha=.95;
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

      var lean=lowMotion.matches||window.NightOptions?.still?0:clamp(Math.max((.55-state.patience)*3,state.moneyStareTime*.34),0,1);
      var frame = lean>.87 && !cust.canCalm ? 2 : cust.salted ? 1 : 0;
      var pSp = HA.bakePortrait(cust.portraitKind || 'kuntilanak', frame, { w: 96, h: 124 });
      g.save();
      g.globalAlpha *= clamp(trueFormAlpha, 0, 1);
      var neckTilt = cust.salted ? -.21 : lean*.27+(lowMotion.matches?0:.04*Math.sin(t*2));
      var flinch=quiet?0:Math.sin(Math.PI*clamp((3.2-state.saltRevealTimer)/.48,0,1));
      g.translate(lean*4+flinch*6,-36+lean*9-flinch*8);g.rotate(neckTilt-flinch*.18);
      g.scale(1+lean*.18,1+lean*.18);
      g.drawImage(pSp,-44,-78,88,112);
      if(cust.canCalm) {
        // A jasmine garland identifies those who can still be sent home.
        for(var bloom=0;bloom<13;bloom++){
          var garlandX=(bloom-6)*3.1;
          var garlandY=17-garlandX*garlandX*.033;
          g.fillStyle=bloom%3?'#bba176':'#7b634a';
          g.beginPath();g.ellipse(garlandX,garlandY,2.2,2.7,bloom,0,6.29);g.fill();
          g.fillStyle='#514630';g.fillRect(garlandX-1,garlandY-1,1,1);
        }
      }
      g.restore();
    } else {
      // Per-pixel anatomical chiaroscuro human / disguised guest portrait!
      var hSp = bakeHumanPortrait(cust, false);
      var glance=checkWatch();
      g.save();g.translate(-glance*3,glance*5);g.rotate(-glance*.09);
      drawLivingGuest(g,hSp,-46,-108,t);
      g.restore();

      // Subtle uncanny 6 FPS ghost overlay bleeding through disguise!
      if (cust.isGhost && HA && HA.bakePortrait) {
        var fSub = Math.floor(t * 6) % 2;
        var spSub = HA.bakePortrait(cust.portraitKind || 'kuntilanak', fSub, { w: 96, h: 124 });
        g.save();
        g.globalAlpha *= trueFormAlpha;
        g.drawImage(spSub, -42, -112, 84, 108);
        g.restore();
      }
    }

    // Cold breath vapor in midnight drizzle for real humans!
    if (!cust.isGhost && Math.sin(t * 1.6) > 0.35) {
      var brA = (Math.sin(t * 1.6) - 0.35) * 0.22;
      g.fillStyle = 'rgba(218, 224, 228, ' + brA.toFixed(3) + ')';
      g.beginPath();
      for(var w=0;w<5;w++){
        var mistPhase=(t*.65+w*.16)%1;
        g.fillStyle='rgba(223,234,240,'+(brA*(1-mistPhase))+')';
        g.beginPath();g.ellipse(-1+mistPhase*14,-49-10*mistPhase,2+mistPhase*8,1+4*mistPhase,-.32,0,6.29);g.fill();
      }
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

    if(!stoveStock)stoveStock=packCounter();
    g.drawImage(stoveStock,0,topY-30,W,78);
    g.save();g.translate(42,topY);
    g.fillStyle='rgba(255,123,29,'+(.25*emberPulse)+')';
    g.beginPath();g.ellipse(0,27,10,4,0,0,6.29);g.fill();
    for(var cup=0;cup<(state.kettle??3);cup++){
      g.fillStyle='#f0cf93';g.fillRect(-6+cup*3,2,2,4);
    }
    g.restore();

    // Rising kettle steam wisps stop when the water runs out.
    for (var i = 0; state.kettle!==0 && i < steamPuffs.length; i++) {
      var p = steamPuffs[i];
      var a = clamp((p.y - 138) / 60, 0, 1) * p.a;
      g.fillStyle = 'rgba(232, 226, 214, ' + a.toFixed(3) + ')';
      g.beginPath();
      g.arc(p.x, p.y, p.r, 0, Math.PI * 2);
      g.fill();
    }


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

    // Reaching hands cast their shadows on the counter. Supernatural fingers
    // move another joint closer as patience drains, until salt breaks the spell.
    if(state.current && (state.flow==='waiting' || state.flow==='serving')) {
      var guest=state.current;
      var uncanny=guest.isGhost && !guest.salted && (guest.exposed || !guest.useDecoyDialogue || state.patience<.45);
      var reach=uncanny ? (1-state.patience)*12 : 0;
      if(guest.exposed && state.flow==='waiting'){
        g.save();g.translate(W*.52-camPan*.55+guest.tapSide*26,topY+1);
        g.scale(guest.tapSide,1);
        const drag=lowMotion.matches?1:clamp((state.time-guest.askAt-.54)*3.4,0,1);
        for(let j=0;j<4;j++){
          const x=3.8*j-6,y=8+reach+drag*[7,10,9,4][j];
          g.strokeStyle='#1d0e09';g.lineWidth=2.4;
          g.beginPath();g.moveTo(x,6);g.lineTo(x+1,y);g.stroke();
          g.fillStyle='#bd8755';g.fillRect(x+1,y-2,.9,1.2);
          g.fillStyle='#100807';g.fillRect(x-1.7,y+2+j%2,1.7,1.3);
        }
        g.restore();
      }
      var slide=state.flow==='serving'?clamp(1-state.flowTimer/1.6,0,1):0;
      for(var hand=-1;hand<=1;hand+=2) {
        g.save();
        var check=hand<0?checkWatch():0;
        var palmX=W*.52-camPan*.55+hand*(26-slide*13);
        var palmY=topY+1+reach*.38+slide*4;
        g.translate(palmX,palmY);g.scale(hand,1);
        g.fillStyle='rgba(8,6,4,'+(.6-check*.45)+')';
        g.beginPath();g.ellipse(1-check*9,7,12+check*4,4+reach*.3,0,0,6.29);g.fill();
        if(check>.01){
          g.beginPath();g.moveTo(-4,-25);g.lineTo(7,-1);
          g.lineTo(2-check*15,-4-check*18);g.lineJoin='round';g.lineCap='round';
          g.strokeStyle='#15120d';g.lineWidth=17;g.stroke();
          var weave=g.createLinearGradient(0,-26,5,0);
          weave.addColorStop(0,guest.coat||'#483733');weave.addColorStop(.7,'#352a20');weave.addColorStop(1,'#15100f');
          g.strokeStyle=weave;g.lineWidth=14;g.stroke();
          g.strokeStyle='#be9d756b';g.lineWidth=1;g.stroke();
          g.translate(-check*23,-check*26);
        }
        g.rotate(hand*.03+(lowMotion.matches||window.NightOptions?.still?0:Math.sin(t*.72)*.06)+check*1.97);
        var flesh=g.createLinearGradient(-9,0,11,0);
        flesh.addColorStop(0,uncanny?'#aaa898':'#bc8e6a');
        flesh.addColorStop(.55,uncanny?'#686657':'#815036');
        flesh.addColorStop(1,'#211614');
        var cuff=g.createLinearGradient(-8,0,11,0);
        cuff.addColorStop(0,'#181517');cuff.addColorStop(.45,guest.isGhost?'#383134':guest.coat);
        cuff.addColorStop(1,'#111116');g.fillStyle=cuff;
        g.beginPath();g.moveTo(-8,-24+check*12);g.quadraticCurveTo(4,-26+check*11,9,-14);g.lineTo(11,-5);g.lineTo(-5,-4);g.fill();
        g.fillStyle='#16110e';g.fillRect(-6,-9,17,4);
        if(hand<0){
          g.fillStyle='#766656';g.beginPath();g.arc(1,-7,5,0,6.29);g.fill();
          g.fillStyle='#191d19';g.beginPath();g.arc(1,-7,4,0,6.29);g.fill();
          g.strokeStyle='#f4ddb0';g.lineWidth=.92;g.beginPath();
          g.moveTo(1,-10);g.lineTo(1,-7);g.lineTo(-1,-6);g.stroke();
          g.fillStyle='#fff8d8';g.fillRect(3,-9,1.2,1);
        }
        g.fillStyle=flesh;g.beginPath();g.ellipse(1,0,8,6,-.2,0,6.29);g.fill();
        g.lineCap='round';
        for(var f=0;f<5;f++) {
          var pair=guest.askAt!=null?t-guest.askAt:t%2.6;
          var tap=!lowMotion.matches && hand===guest.tapSide && pair<.54 ? Math.abs(Math.sin(pair*Math.PI/.27))*(f===1?7:3) : 0;
          var x=f*3.7-7;
          var len=[4,9,11,9,6][f]+reach-tap-check*(f===1?1:4);
          g.beginPath();g.moveTo(x*.8,0);g.lineTo(x*1.06,len*.48);g.lineTo(x-1,len);
          g.lineWidth=3.9;g.strokeStyle='#2b1a14';g.stroke();
          g.lineWidth=3;g.strokeStyle=flesh;g.stroke();
          g.fillStyle=uncanny?'#362729':'#bc8665';g.fillRect(x-2,len-1.8,2,uncanny?4:2);
        }
        if(hand>0 && !uncanny) {
          g.fillStyle='#be995c';g.fillRect(2.5,3,3,.9);
        }
        g.restore();
      }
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

    // Tea steam curls upward. A pacified spirit draws it back into the cup.
    if (state.flow === 'serving' && state.servedMenuId) {
      g.save();
      for (var wisp = 0; wisp < 3; wisp++) {
        var vapor = (t * 0.8 + wisp / 3) % 1;
        if (state.servedWithSalt) vapor = 1 - vapor;
        g.strokeStyle = state.servedWithSalt ? '#c2ffe8' : '#ffdaa9';
        g.globalAlpha = Math.sin(vapor * Math.PI) * 0.6;
        var vx = 118 + wisp * 5;
        var vy = cupY - 11 - 23 * vapor;
        g.beginPath();
        g.moveTo(vx, vy);
        g.bezierCurveTo(vx + 8, vy - 6, vx - 7, vy - 9, vx + Math.sin(t * 4) * 3, vy - 14);
        g.stroke();
      }
      g.restore();
    }

    // Enamel rim chips, old tea rings and a tarnished spoon on the board.
    g.save();
    g.translate(101,225); g.scale(1,.42);
    g.lineWidth=2; g.strokeStyle='rgba(17,9,4,.58)';
    g.beginPath();g.arc(0,0,14,.36,5.8);g.stroke();
    g.strokeStyle='#614432';g.beginPath();g.arc(-3,3,14,1,5);g.stroke();
    g.rotate(-.4);g.fillStyle='#655f51'; g.fillRect(-14,16,32,3);
    g.beginPath();g.ellipse(17,17,6,5,0,0,6.29);g.fill();
    g.fillStyle='#ccb084';g.fillRect(-14,16,28,1);
    g.restore();

    // Salt scatter glowing sparks
    for (var s = 0; s < saltSparks.length; s++) {
      var sp = saltSparks[s];
      g.fillStyle = 'rgba(246, 238, 214, ' + clamp(sp.life, 0, 1).toFixed(2) + ')';
      g.fillRect(sp.x | 0, sp.y | 0, 2, 2);
    }
  }

  var stoveStock;
  function packCounter(){
    var c=document.createElement('canvas');c.width=W*2;c.height=156;
    var b=c.getContext('2d');b.scale(2,2);b.translate(0,30);
    function oval(x,y,w,h,tone,a){
      b.fillStyle=tone;b.beginPath();b.ellipse(x,y,w,h,a||0,0,6.29);b.fill();
    }
    function cast(x,w,...colors){
      var r=b.createLinearGradient(x,0,x+w,0);
      colors.forEach((v,i)=>r.addColorStop(i/(colors.length-1),v));return r;
    }
    function path(fill,...xy){
      b.beginPath();for(var i=0;i<xy.length;i+=2)b.lineTo(xy[i],xy[i+1]);
      b.closePath();b.fillStyle=fill;b.fill();
    }
    // Terracotta anglo and ember bed, cracked through the front opening.
    b.save();b.translate(42,0);
    oval(1,40,25,6,'#100b0ad4');
    path(cast(-20,40,'#301814','#9a4529','#662a16','#270e09'),-19,13,19,13,14,39,6,42,-12,41,-16,38);
    oval(0,15,20,6,'#27100b');oval(0,14,20,5,'#a44921');oval(0,14,18,4,'#150c08');
    path('#240c09',-12,34,-11,25,-6,22,6,22,11,25,12,34);
    for(var a=0;a<18;a++){
      var x=(a*7%19)-9,y=26+(a*5%7);
      oval(x,y,2.6,1.7,['#441309','#fb6622','#b53716','#ffb649'][a%4],a*.9);
      b.fillStyle='#1b0d09';b.fillRect(x-1,y-1,2,1.2);
    }
    b.fillStyle='#cf582b';b.fillRect(-12,34,24,1);
    // The lid and its beaten lower rim mirror the fire, the upper shell
    // reflects only the gap in the awning.
    b.lineWidth=2.5;b.strokeStyle='#181514';b.beginPath();b.moveTo(-14,3);
    b.bezierCurveTo(-22,-29,19,-28,14,3);b.stroke();
    b.fillStyle='#8d5526';b.fillRect(-9,-21,17,5);
    for(var wrap=-8;wrap<8;wrap+=2){b.fillStyle='#c2824d';b.fillRect(wrap,-21,.85,4)}
    path('#36251c',9,3,18,2,23,-6,27,-5,21,7,10,12);
    path('#a3a297',11,3,17,2,23,-6,26,-6,19,5,10,8);
    oval(25,-6,3,1.3,'#201815',.15);
    var body=cast(-17,34,'#251d1b','#61574b','#a09b86','#514e43','#252422','#514337','#161210');
    oval(0,6,17,11,body);oval(0,2,15,10,body);
    oval(0,-5,12,4,'#353533');oval(0,-6,12,3,body);
    b.fillStyle='#cfbfa4';b.fillRect(-11,-6,19,.7);oval(0,-10,4,2,'#201813');
    for(var d=0;d<44;d++){
      b.fillStyle='#231d1b65';b.fillRect((d*13%26)-13,6+(d*d%8),1+d%3,1.3);
    }
    b.lineWidth=1;b.strokeStyle='#e3b478';b.beginPath();b.ellipse(0,5,16,5,0,.12,2.7);b.stroke();
    b.strokeStyle='#d15320';b.beginPath();b.ellipse(0,10,15,6,0,.1,2.94);b.stroke();
    b.fillStyle='#211916';b.fillRect(-7,1,14,6);
    b.restore();
    // Woven tray, three nasi kucing parcels, bamboo skewers of sate usus.
    oval(104,35,38,11,'#17100ca8');
    path('#341e13',72,24,132,24,138,42,71,42);
    path('#b38340',74,19,132,19,137,38,70,38);
    path('#3b2918',76,21,130,21,134,36,73,36);
    for(var i=0;i<3;i++){
      b.save();b.translate(84+i*18,20-(i%2)*3);b.rotate((i-1)*.12);
      path('#222312',-10,-3,-4,-8,6,-8,10,-3,9,9,-9,9);
      path('#58733a',-10,-4,6,-8,10,-4,9,5,-9,7);
      path('#6b8a4b',-10,-4,1,-1,9,-5,-6,-8);
      path('#314921',-9,-3,-5,1,9,4,-9,7);
      b.fillStyle='#a39062';b.fillRect(1,-6,1,14);b.fillRect(-2,-2,7,.75);
      b.fillStyle='#20361d';b.fillRect(-7,1,6,1);b.fillRect(3,3,4,1);b.restore();
    }
    for(var sk=0;sk<4;sk++){
      b.save();b.translate(76+sk*13,36);b.rotate(-.46);
      b.fillStyle='#d7b674';b.fillRect(-1,0,24,1.1);
      for(var egg=0;egg<3;egg++){
        oval(3+egg*5,0,3.2,2.8,sk%2?'#743717':'#915422');
        oval(2+egg*5,-1,1.3,.8,'#ecae6b');
        b.fillStyle='#381907';b.fillRect(4+egg*5,1,1.2,1.2);
      }
      b.restore();
    }
    // Stacked crackers visible through scratched jars.
    for(var jar=0;jar<2;jar++){
      b.save();b.translate(jar?220:196,jar?8:7);if(jar)b.scale(.92,.88);
      oval(0,1,13,3,'#180e0be0');
      b.beginPath();b.roundRect(-10,-27,20,27,3);b.fillStyle='#6d655888';b.fill();
      for(var j=0;j<9;j++){
        var tx=j%2?4:-4,ty=-5-j*2.1;
        oval(tx,ty,5,3.6,j%3?'#b09364':'#7e6239',j);
        b.strokeStyle='#6f4f2d';b.lineWidth=.7;b.beginPath();b.ellipse(tx,ty,3,1.8,j,0,6.29);b.stroke();
      }
      b.fillStyle=cast(-10,20,'#372e27bc','#f7f6d431','#12212b44','#221e2299');b.fillRect(-10,-25,20,23);
      b.fillStyle='#f7eacc9c';b.fillRect(-8,-22,1.4,15);b.fillRect(8,-13,.8,10);b.fillRect(-7,-2,11,.7);
      b.fillStyle='#403929';b.fillRect(-9,-16,18,8);
      b.fillStyle='#b9a578';b.fillRect(-9,-16,18,.7);b.fillRect(-9,-9,18,.7);
      b.font='bold 5px monospace';b.textAlign='center';b.fillText(jar?'UDANG':'BAWANG',0,-11);
      b.fillStyle=jar?cast(-11,22,'#183347','#48828a','#172d3b'):cast(-11,22,'#49161b','#b83025','#661b1b');
      b.fillRect(-11,-31,22,5);oval(0,-31,11,1.8,jar?'#548896':'#c05136');
      b.restore();
    }
    return c;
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
    if(cust.isGhost && cust.gazeCaught && state.moneyStareTime>0){
      var clutch=clamp(state.moneyStareTime/2.6,0,1);
      var curl=(lowMotion.matches||window.NightOptions?.still) ? .65 : clutch;
      g.save();g.translate(180,80);
      g.scale(.77,.77);g.rotate(-.16);
      g.globalAlpha=Math.min(1,clutch*4);
      HA?.grip?.(g,curl,false);
      g.restore();
    }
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
      if (cust.isGhost && (!cust.hideMoneyTell || cust.salted) && HA && HA.bakePortrait) {
        // Close-up 2-frame 6 FPS anatomical chiaroscuro ghost portrait!
        var fr = state.moneyStareTime > 2.2 ? 2 : (Math.floor(t * 6) % 2);
        var pSp = HA.bakePortrait(cust.portraitKind || 'kuntilanak', fr, { w: 120, h: 150 });
        // The guest first mirrors your head, then cuts across your line of sight.
        var lock=clamp((state.moneyStareTime-.45)/2.15,0,1);
        var reach=lock*lock*(3-2*lock);
        var still=lowMotion.matches||window.NightOptions?.still;
        var recoil=clamp((state.saltRevealTimer-2.55)/.65,0,1);
        var turn=cust.portraitKind==='pocong'?0:cust.canCalm?-1:1;
        g.save();
        g.translate(120-camPan*.35+(still?0:camPan*reach*.82),158);
        if(!still){
          var scale=1+reach*(cust.canCalm?.19:.34)-recoil*.17;
          g.scale(scale,scale);
          g.rotate(turn*(reach*.115-recoil*.14));
        }
        g.drawImage(pSp,-58,-124,116,145);
        g.restore();
      } else {
        // Tired human close-up per-pixel chiaroscuro portrait!
        var hCu = bakeHumanPortrait(cust, true);
        drawLivingGuest(g,hCu,W*.5-58-camPan*.35,36,t);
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
      if(cust.inked){
        g.save();g.translate(W*.5+48,slabY+53);g.rotate(.18);
        g.fillStyle='#e6cf98';g.fillRect(-15,-25,30,49);
        g.fillStyle='#3b2b21';
        for(var cut=0;cut<11;cut++)g.fillRect(-12+cut*2,-20,cut%3===0?2:1,7);
        g.font='bold 8px monospace';g.textAlign='center';g.fillText('KM 10',0,-4);
        g.fillStyle='#941c16';g.fillRect(-27,1,35,2);g.fillRect(-9,2,3,14);g.fillRect(3,2,1,9);
        g.beginPath();g.arc(-19,2,5,0,Math.PI*2);g.fill();g.restore();
      }
      // Fingers creep over the counter from opposite sides of the payment.
      if(cust.isGhost && !cust.hideMoneyTell && state.moneyStareTime>1.1 && !state.saltRevealTimer){
        var bend=clamp((state.moneyStareTime-1.1)/1.65,0,1);
        if(lowMotion.matches||window.NightOptions?.still)bend=.62;
        for(var side=-1;side<=1;side+=2){
          g.save();g.translate(120+side*(62-16*bend),slabY-4);g.scale(side,1);
          g.rotate(.35*bend);
          g.globalAlpha=clamp(bend*4,0,1);
          g.beginPath();g.rect(-50,-9,100,55);g.clip();
          HA?.grip?.(g,clamp(bend+(side===1?0:-.13),0,1),false);
          g.restore();
        }
      }
    }
  }

  // Wet coffee rings keep the outline of the previous cup. In the salt
  // window a crust of coarse grains crawls over the enamel and tarnishes.
  function drawSaucer(g,t){
    var salted=state.saltRevealTimer>0;
    var wet=clamp(paymentLook()/2.6,0,1);
    g.save();
    g.lineWidth=2.5;g.strokeStyle='#201208b3';
    g.beginPath();g.ellipse(-69,9,32,14,-.12,1.3,5.7);g.stroke();
    g.strokeStyle='#ba82505e';g.lineWidth=.9;
    g.beginPath();g.ellipse(-68,11,32,14,-.12,2,4.5);g.stroke();
    var metal=g.createLinearGradient(0,-22,0,31);
    metal.addColorStop(0,'#aac1ae');metal.addColorStop(.13,'#3a5952');
    metal.addColorStop(.37,'#131e1a');metal.addColorStop(.8,'#344539');metal.addColorStop(1,'#839886');
    g.fillStyle=metal;g.beginPath();g.ellipse(0,1,68,25,0,0,6.29);g.fill();
    g.strokeStyle='#c9d0ba';g.lineWidth=1.1;
    g.beginPath();g.ellipse(0,2,65,24,0,.45,2.42);g.stroke();
    for(var i=0;i<22;i++){
      var angle=i*.286;
      var x=Math.cos(angle)*64,y=1+Math.sin(angle)*23;
      g.fillStyle=i%4?'#212d26':'#9d663a';
      g.fillRect(x-2,y,3+i%3,1.8);
    }
    if(salted){
      var still=lowMotion.matches||window.NightOptions?.still;
      var progress=still?1:clamp((3.2-state.saltRevealTimer)/.58,0,1);
      for(var j=0;j<44;j++){
        var a=j*1.67,r=1+(j%7)*.037;
        var sx=Math.cos(a)*65*r,sy=3+Math.sin(a)*25*r;
        sy-=Math.abs(Math.cos(j*9))*24*(1-progress);
        g.fillStyle='#17130d';g.fillRect(sx+1,sy+1,3,2);
        g.fillStyle=j%3?'#b9b5a0':'#f8f5d9';g.fillRect(sx,sy,1.7+j%2,1.8);
      }
    }else if(wet>0){
      g.strokeStyle='#2d0b06';g.lineWidth=2;
      for(var k=-1;k<=1;k+=2){
        g.beginPath();g.ellipse(0,2,62,21,0,1.57+k*1.4,1.57+k*(1.4-1.3*wet),k>0);g.stroke();
      }
    }
    g.restore();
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

    drawSaucer(g,t);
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
    if (window.Malam?.frame && !window.Malam.frame(now)) { requestAnimationFrame(loop); return; }
    if (!lastFrame) lastFrame = now;
    if (state.phase==='gameover'||state.phase==='victory'||(state.phase==='start' && now-lastFrame<65)){
      requestAnimationFrame(loop);return;
    }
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
    var previousView = 'normal';

    btn.addEventListener('pointerdown', function (e) {
      if (btn.disabled) return;
      e.preventDefault();
      try { btn.setPointerCapture(e.pointerId); } catch (err) {}
      downAt = performance.now();
      previousView = state.camMode;
      if (previousView !== mode) {
        setCamMode(mode, false);
      }
    });

    function handleRelease(e) {
      if (!downAt) return;
      try { if (btn.hasPointerCapture && btn.hasPointerCapture(e.pointerId)) btn.releasePointerCapture(e.pointerId); } catch (err) {}
      var heldMs = performance.now() - downAt;
      downAt = 0;
      if (state.camMode !== mode || state.phase !== 'playing') return;
      if (e.type !== 'pointerup') {
        setCamMode(previousView, true);
      } else if (previousView === mode || heldMs > 350) {
        setCamMode('normal', true);
      }
    }

    btn.addEventListener('pointerup', handleRelease);
    btn.addEventListener('pointercancel', handleRelease);
    btn.addEventListener('lostpointercapture', handleRelease);
    btn.addEventListener('click', function(e) {
      if (e.detail === 0 && !btn.disabled && state.phase === 'playing' && state.flow === 'waiting') {
        setCamMode(state.camMode === mode ? 'normal' : mode, false);
      }
    });
  }

  // One uninterrupted pull, measured by the simulation for every device.
  // A second finger or keyboard auto-repeat cannot complete a cancelled pull.
  function pullTarp(source){
    if(tarpOwner!==null||btnBanish.disabled||state.phase!=='playing'||state.flow!=='waiting'||
       state.pot||state.bill||window.Malam?.paused)return;
    tarpOwner=source;
    state.tarpHoldActive=true;
    btnBanish.classList.add('held');
    elTarpSub.textContent='menarik...';
  }
  function releaseTarp(source,feedback){
    if(source!==undefined&&source!==tarpOwner)return;
    const early=state.tarpHoldActive&&state.tarpHoldProg<1;
    tarpOwner=null;
    state.tarpHoldActive=false;
    state.tarpHoldProg=0;
    elTarpBar.style.width='0%';
    btnBanish.classList.remove('held');
    elTarpSub.textContent='tahan • doa';
    if(early&&feedback&&state.phase==='playing'&&state.flow==='waiting')
      showToast('Tahan sampai terpal turun. Lepaskan kalau ragu.', '', 1500);
  }
  function bindTarpHoldButton(btn) {
    btn.addEventListener('pointerdown', e=>{
      if(btn.disabled||tarpOwner!==null)return;
      e.preventDefault();
      try {btn.setPointerCapture(e.pointerId)} catch {}
      pullTarp(e.pointerId);
    });
    for(const event of ['pointerup','pointercancel','lostpointercapture'])
      btn.addEventListener(event,e=>releaseTarp(e.pointerId,event==='pointerup'));
    btn.addEventListener('blur',()=>{
      if(tarpOwner==='enter'||tarpOwner===' ')releaseTarp();
    });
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

  var panPointer = null;
  function wireEvents() {
    // Subtle look drag across stage canvas
    var dragStartX = 0;
    var worldTap = null;
    canvas.addEventListener('pointerdown', function (e) {
      if (state.phase !== 'playing' || panPointer !== null) return;
      panPointer = e.pointerId;
      worldTap = state.flow === 'waiting' && window.AngkringanHD?.live ?
        {x:e.clientX,y:e.clientY,customer:state.current,mode:state.camMode} : null;
      try { canvas.setPointerCapture(panPointer); } catch (err) {}
      dragStartX = e.clientX;
    });
    window.addEventListener('pointermove', function (e) {
      if (e.pointerId !== panPointer) return;
      if (worldTap && Math.hypot(e.clientX-worldTap.x,e.clientY-worldTap.y)>9) worldTap=null;
      state.lookTargetX = clamp((e.clientX - dragStartX) / 110, -1, 1);
    });
    function endPan(e) {
      if (panPointer === null || (e.type !== 'blur' && e.pointerId !== panPointer)) return;
      panPointer = null;
      state.lookTargetX = 0;
      var tap=worldTap;
      worldTap=null;
      if (!tap || e.type !== 'pointerup' || state.phase !== 'playing' || state.flow !== 'waiting' ||
          tap.customer!==state.current || tap.mode!==state.camMode || Math.hypot(e.clientX-tap.x,e.clientY-tap.y)>9) return;
      if (state.camMode!=='normal') return setCamMode('normal',true);
      var action=window.AngkringanHD?.targetAt(canvas,e.clientX,e.clientY);
      if(state.pot){
        if(action==='pour')pour.click();
        else if(action==='watch-fence')fence.click();
        return;
      }
      if(state.bill)return;
      if(action==='btn-salt')onUseSalt();
      else if(action==='btn-check-money')setCamMode('money',false);
      else if(action==='btn-check-feet')setCamMode('feet',false);
    }
    canvas.addEventListener('pointermove',function(e){
      if(e.pointerType!=='mouse' || panPointer!==null)return;
      var active=state.phase==='playing' && state.flow==='waiting' && window.AngkringanHD?.live;
      canvas.style.cursor=active && (state.camMode!=='normal'||window.AngkringanHD.targetAt(canvas,e.clientX,e.clientY))?'pointer':'';
    });
    window.addEventListener('pointerup', endPan);
    window.addEventListener('pointercancel', endPan);
    canvas.addEventListener('lostpointercapture', endPan);
    window.addEventListener('blur', endPan);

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
    document.addEventListener('keyup',function(e){
      releaseTarp(e.key.toLowerCase(),true);
      if(sideKey&&e.key===(sideKey>0?'ArrowRight':'ArrowLeft')){
        sideKey=0;state.lookTargetX=0;
      }
    },true);
    window.addEventListener('blur',resetHoldStates);
    document.addEventListener('keydown', function (e) {
      if(e.altKey||e.ctrlKey||e.metaKey||e.defaultPrevented||e.target?.matches?.('input,select,textarea,[contenteditable]'))return;
      if(e.repeat){
        if(e.key===' '||e.key==='Enter'||e.key.startsWith('Arrow'))e.preventDefault();
        return;
      }
      // Tab + Space should ask, cook or inspect, never dismiss a guest.
      const focused=e.target?.matches?.('button,a[href]');
      if((e.key===' '||e.key==='Enter')&&focused){
        if(e.target===btnBanish){e.preventDefault();pullTarp(e.key.toLowerCase())}
        return;
      }
      if(state.phase==='playing'&&state.flow==='waiting'&&state.camMode==='normal'&&!state.pot&&!state.bill&&
         (e.key==='ArrowLeft'||e.key==='ArrowRight')&&!e.target?.matches?.('input,select,textarea')){
        e.preventDefault();sideKey=e.key==='ArrowRight'?1:-1;return;
      }
      if (state.phase === 'paused' && e.key === 'Escape') { setPaused(false); return; }
      if (state.phase !== 'playing') return;
      if (e.key === 'Escape') setPaused(true);
      else if (e.key === 'm' || e.key === 'M') {
        var nextMute = window.WarungAudio ? !window.WarungAudio.isMuted() : false;
        applyMute(nextMute);
      } else if (state.pot) {
        if(e.key==='Backspace')document.getElementById('back-stove').click();
      } else if (state.bill) {
        if (e.key === 'Backspace') checkout('back');
      } else if (state.flow === 'waiting') {
        if (e.key === '1' || e.key === 'f' || e.key === 'F') setCamMode(state.camMode === 'feet' ? 'normal' : 'feet', false);
        else if (e.key === '2' || e.key === 'u' || e.key === 'U') setCamMode(state.camMode === 'money' ? 'normal' : 'money', false);
        else if (e.key === 'q' || e.key === 'Q') onServeMenu('kopi');
        else if (e.key === 'w' || e.key === 'W') onServeMenu('teh');
        else if (e.key === 'e' || e.key === 'E') onServeMenu('mie');
        else if (e.key === 'r' || e.key === 'R') onServeMenu('jahe');
        else if (e.key === 'g' || e.key === 'G') onUseSalt();
        else if (e.key === 't' || e.key === 'T') elCustOrderTag.click();
        else if (e.key === ' ' || e.key === 'b' || e.key === 'B') {
          e.preventDefault();
          pullTarp(e.key.toLowerCase());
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
      var ownsParentPause = false;
      window.WarungIndieSDK.onParentCommand('pause', function (p) {
        if (p === ownsParentPause || (p && state.phase !== 'playing')) return;
        ownsParentPause = p;
        setPaused(p);
      });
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
