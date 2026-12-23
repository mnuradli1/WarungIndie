import type { Game, GameBundle } from '../types/game';

export const GAMES: Game[] = [
  {
    id: 'kamar-07-ketindihan',
    slug: 'kamar-07-ketindihan',
    title: 'Kamar 07: Ketindihan',
    subtitle: 'Hybrid Found-Phone OS & Sleep Paralysis Horror — Kosan Bu Ratna',
    episodeCode: 'EP. 01 / HYBRID B+E',
    anthology: 'Antologi Malam 02:00',
    sessionSource: '@GameHorror2',
    developer: 'Senju Studio',
    publisher: 'WarungIndie Originals',
    releaseDate: 'Des 2026 (v1.2 Live Dev)',
    status: 'In Development (@GameHorror2)',
    playMode: 'web-free',
    playUrl: '/games/gamehorror2/01-kamar-07-ketindihan/index.html',
    preferredViewport: 'mobile',
    coverImage: '/art/kamar-07-ketindihan.jpg',
    accentColor: 'crimson',
    shortDescription:
      'Kombinasi Found-Phone OS (chat grup kos, DM Ibu Kos, panggilan palsu) dan teror ketindihan kamar gelap dengan senter flash & tahan mata.',
    fullDescription: [
      'Terjebak di Lantai 2 Kosan Bu Ratna antara pukul 02:00 hingga 04:30 Subuh. Ponselmu bergetar terus-menerus—grup WhatsApp kos ramai membicarakan suara langkah di lorong, sementara pesan dari "Kamar 07" masuk padahal kamar itu sudah kosong berbulan-bulan.',
      'Kamar 07: Ketindihan memadukan dua ketegangan sekaligus: membaca petunjuk dan pesan panik di antarmuka smartphone realistis, lalu langsung beralih ke mode Kamar Gelap saat jangkrik tiba-tiba berhenti dan sesuatu mengetuk pintu atau lemari.',
      'Pembaruan terbaru @GameHorror2 menambahkan sistem Multi-Ending epilog chat kos, memori antar-kematian, serta integrasi penuh dengan WarungIndie Bridge untuk telemetri panik & achievement real-time.'
    ],
    rulesOrFeatures: [
      'Jangkrik tiba-tiba diam & ada ketukan? Beralih ke KAMAR, geser layar ke arah suara, lalu tekan FLASH HP.',
      'Terdengar gamelan Pelog & layar memerah? TAHAN PEJAMKAN MATA sampai sunyi. JANGAN FLASH!',
      'Panggilan masuk dari "Kamar 07"? TOLAK SEGERA. Jangan pernah diangkat.',
      'Audio spasial 3D kiri/kanan + Multi-Ending & memori sesi antar-kematian (meta-horror).'
    ],
    genres: ['Horor', 'Psikologis', 'Survival'],
    tags: ['Main di Web', 'Found-Phone', 'Horor Lokal', 'Audio 3D', 'Multi-Ending', '@GameHorror2'],
    priceIdr: 29000,
    originalPriceIdr: 45000,
    discountPercent: 35,
    webPlayFree: true,
    ratingPercent: 97,
    reviewLabel: 'Sangat Positif',
    reviewCount: 342,
    activePlayers: 128,
    estimatedDuration: '12–25 Menit',
    scareLevel: 5,
    difficultyLabel: 'Tinggi',
    endingsLabel: 'Multi-Ending',
    specs: {
      engine: 'Pure HTML5 + DOM OS + Web Audio API 3D',
      size: '< 145 KB (Instan di Browser)',
      controls: 'Sentuh / Mouse Drag + Tab (Pindah HP/Kamar) + Flash & Pejamkan Mata',
      audio: 'Wajib Earphone (Stereo Panning Kiri/Kanan)',
      platforms: ['Web Browser (Main di Tempat)', 'Android/iOS Web', 'Windows/Mac PWA']
    },
    keymaps: [
      { key: 'TAB', action: 'Pindah cepat Mode HP ↔ Mode Kamar' },
      { key: 'A / D / Geser', action: 'Arahkan pandangan ke Pintu, Lemari, Jendela' },
      { key: 'FLASH HP', action: 'Usir sosok saat jangkrik hening & ada ketukan' },
      { key: 'TAHAN MATA', action: 'Pejamkan mata saat gamelan Pelog & layar merah' }
    ],
    achievements: [
      {
        id: 'k07-first-night',
        title: 'Penghuni Baru Lantai 2',
        description: 'Mulai malam pertama di Kamar 07 pukul 02:00.',
        rarity: 'Umum',
        icon: '🚪'
      },
      {
        id: 'k07-flash-master',
        title: 'Cahaya di Balik Gelap',
        description: 'Beralih ke Mode Kamar untuk memeriksa suara mencurigakan.',
        rarity: 'Umum',
        icon: '🔦'
      },
      {
        id: 'k07-past-3am',
        title: 'Lewat Pukul 03:00',
        description: 'Bertahan hidup melewati jam paling sunyi (03:00 WIB).',
        rarity: 'Langka',
        icon: '🕒'
      },
      {
        id: 'k07-dawn-survivor',
        title: 'Selamat Sampai Subuh',
        description: 'Bertahan hingga 04:30 Subuh dan buka epilog Kamar 07.',
        rarity: 'Legendaris',
        icon: '🌅'
      }
    ],
    changelog: [
      {
        version: 'v1.2 (@GameHorror2 + WarungIndie Bridge)',
        date: '23 Des 2026',
        highlights: [
          'Penambahan koleksi Multi-Ending & epilog chat kos.',
          'Perbaikan tata letak teks daftar pantangan di layar awal.',
          'Integrasi telemetri Panik & Baterai live serta 4 Steam Achievement.'
        ]
      }
    ],
    featured: true,
    badgeText: 'REKOMENDASI • LIVE WEB',
    initialReviews: [
      {
        id: 'rev-101',
        author: 'RizkyNusa',
        recommended: true,
        playtimeMinutes: 42,
        date: '23 Des 2026',
        content:
          'Gila sih, pas lagi asyik baca chat Grup Kosan tiba-tiba suara jangkrik mati trus ada panggilan dari Kamar 07. Refleks lempar HP! Wajib pakai earphone.'
      },
      {
        id: 'rev-102',
        author: 'DindaKosan',
        recommended: true,
        playtimeMinutes: 28,
        date: '22 Des 2026',
        content:
          'Enteng banget langsung jalan di browser WarungIndie tanpa loading lama. Atmosfer gamelan Pelog-nya bikin merinding.'
      }
    ]
  },
  {
    id: 'kosan-meteran-mati',
    slug: 'kosan-meteran-mati',
    title: 'Kosan 02:00: Meteran Mati',
    subtitle: 'Survival Top-Down 2D Shadow Raycasting — Token Listrik Sekarat',
    episodeCode: 'EP. 02 / KONSEP A',
    anthology: 'Antologi Malam 02:00',
    sessionSource: '@GameHorror2',
    developer: 'Senju Studio',
    publisher: 'WarungIndie Originals',
    releaseDate: 'Des 2026 (v1.2 Live Dev)',
    status: 'In Development (@GameHorror2)',
    playMode: 'web-free',
    playUrl: '/games/gamehorror2/02-kosan-meteran-mati/index.html',
    preferredViewport: 'mobile',
    coverImage: '/art/kosan-meteran-mati.jpg',
    accentColor: 'crimson',
    shortDescription:
      'Survival top-down ala Darkwood dengan 2D shadow raycasting senter HP. Jaga token listrik prabayar, cek ketukan pintu, dan patuhi pantangan kos.',
    fullDescription: [
      'Hujan gerimis turun di luar kosan. Bunyi "TIT.. TIT.." dari meteran listrik prabayar PLN memekakkan sunyi dini hari—token tinggal beberapa persen lagi, dan saklar pengisian ada di dekat lorong depan.',
      'Terinspirasi ketegangan Darkwood dalam format ultra-ringan, setiap sudut kamar dan lorong diselimuti bayangan dinamis 2D raycasting. Kamu hanya bisa melihat apa yang tersorot kerucut senter HP-mu.',
      'Kelola napas, tutup keran atau gorden yang terbuka sendiri, dan matikan senter seketika saat langkah berat melintas di balik pintu.'
    ],
    rulesOrFeatures: [
      'Meteran PLN: Bunyi TIT.. TIT.. berarti token hampir habis. Isi segera sebelum 0%.',
      'Keran & Gorden: Jika menyala atau terbuka sendiri, segera tutup agar tidak mengundang sosok.',
      'Ketukan 3x & Langkah: Matikan senter & tahan napas. Jangan pernah sorot sosoknya!',
      'Dukungan kontrol 1 jempol di HP serta WASD + Mouse + E + Shift di PC.'
    ],
    genres: ['Horor', 'Survival', 'Top-Down'],
    tags: ['Main di Web', '2D Raycast', 'Darkwood-like', 'Horor Lokal', '@GameHorror2'],
    priceIdr: 25000,
    originalPriceIdr: 39000,
    discountPercent: 35,
    webPlayFree: true,
    ratingPercent: 95,
    reviewLabel: 'Sangat Positif',
    reviewCount: 219,
    activePlayers: 86,
    estimatedDuration: '10–20 Menit',
    scareLevel: 4,
    difficultyLabel: 'Tinggi',
    endingsLabel: 'Survival 04:30',
    specs: {
      engine: 'HTML5 Canvas 2D Shadow Raycaster + Web Audio',
      size: '< 115 KB (Instan di Browser)',
      controls: 'HP: Geser Layar (1 Jempol) • PC: WASD + Mouse + E + Shift',
      audio: 'Audio Prosedural Hujan, Meteran PLN & Langkah',
      platforms: ['Web Browser (Main di Tempat)', 'Mobile & Desktop']
    },
    keymaps: [
      { key: 'WASD / Geser', action: 'Jalan & arahkan kerucut senter HP' },
      { key: 'E / AKSI', action: 'Isi token PLN, tutup keran air & gorden' },
      { key: 'SHIFT / TAHAN', action: 'Matikan senter & tahan napas saat ada ketukan 3x' }
    ],
    achievements: [
      {
        id: 'kosan-first-step',
        title: 'Senter Menyala',
        description: 'Nyalakan senter HP dan mulai malam di Kosan 02:00.',
        rarity: 'Umum',
        icon: '⚡'
      },
      {
        id: 'kosan-token-keeper',
        title: 'Penjaga Token PLN',
        description: 'Pertahankan listrik kosan menyala melewati pukul 03:00.',
        rarity: 'Langka',
        icon: '🔋'
      },
      {
        id: 'kosan-met-shadow',
        title: 'Tersorot di Lorong',
        description: 'Rasakan teror sosok lorong kosan untuk pertama kalinya.',
        rarity: 'Umum',
        icon: '👁️'
      },
      {
        id: 'kosan-dawn',
        title: 'Listrik Aman Sampai Pagi',
        description: 'Bertahan hingga pukul 04:30 tanpa kehabisan token atau nyawa.',
        rarity: 'Legendaris',
        icon: '☀️'
      }
    ],
    changelog: [
      {
        version: 'v1.2 (@GameHorror2 + WarungIndie Bridge)',
        date: '23 Des 2026',
        highlights: [
          'Peningkatan kontras bayangan 2D raycast & efek hujan.',
          'Live HUD Token PLN & Napas tersambung ke WarungIndie Arcade.',
          'Penambahan 4 Steam Achievement otomatis.'
        ]
      }
    ],
    featured: true,
    badgeText: 'TOP-DOWN SENTER',
    initialReviews: [
      {
        id: 'rev-201',
        author: 'BagasTengahMalam',
        recommended: true,
        playtimeMinutes: 35,
        date: '23 Des 2026',
        content:
          'Bunyi meteran token habis itu trauma asli anak kos Indonesia! Shadow raycasting-nya mulus banget di 60 FPS.'
      }
    ]
  },
  {
    id: 'hp-hilang-kamar-07',
    slug: 'hp-hilang-kamar-07',
    title: 'HP Hilang: Kamar No. 7',
    subtitle: 'Found-Phone Mystery & Simulated Mobile OS Meta-Horror',
    episodeCode: 'EP. 03 / KONSEP B',
    anthology: 'Antologi Malam 02:00',
    sessionSource: '@GameHorror2',
    developer: 'Senju Studio',
    publisher: 'WarungIndie Originals',
    releaseDate: 'Des 2026 (v1.2 Live Dev)',
    status: 'In Development (@GameHorror2)',
    playMode: 'web-free',
    playUrl: '/games/gamehorror2/03-hp-hilang-kamar-07/index.html',
    preferredViewport: 'mobile',
    coverImage: '/art/hp-hilang-kamar-07.jpg',
    accentColor: 'crimson',
    shortDescription:
      'Kamu menemukan HP retak milik penghuni kamar yang hilang. Pecahkan PIN, baca chat terakhir, usap foto berembun, dengar voice note, dan usir sosok lewat Kamera Flash.',
    fullDescription: [
      'Barang bukti #07: Ponsel berlayar retak milik Raka ditemukan di lantai berdebu Kosan Melati. Pintu kamar baru saja terkunci dari luar, dan baterai HP tinggal 68%.',
      'Jelajahi sistem operasi HP tiruan secara utuh—buka kunci layar dengan menebak PIN dari notifikasi Bu Ratna, buka aplikasi Pesan, usap embun di foto Galeri untuk mengungkap kode tersembunyi, dan putar rekaman suara terakhir Raka.',
      'Pembaruan terbaru @GameHorror2 melengkapi sistem koleksi Ending dan petunjuk lanjutan di aplikasi Catatan & Pintu Kamar.'
    ],
    rulesOrFeatures: [
      'Pecahkan PIN 4 digit dari petunjuk pesan notifikasi lockscreen (cek jam & nomor kamar).',
      'Usap jari/mouse pada foto Galeri untuk menghapus embun dan mengungkap kode pintu.',
      'Putar Voice Note & telusuri riwayat chat misterius Raka.',
      'Buka aplikasi Kamera & tekan Flash saat jangkrik hening untuk mengusir sosok.'
    ],
    genres: ['Horor', 'Misteri', 'Investigasi'],
    tags: ['Main di Web', 'Found-Phone', 'Puzzle', 'Multi-Ending', '@GameHorror2'],
    priceIdr: 25000,
    originalPriceIdr: 39000,
    discountPercent: 35,
    webPlayFree: true,
    ratingPercent: 96,
    reviewLabel: 'Sangat Positif',
    reviewCount: 194,
    activePlayers: 74,
    estimatedDuration: '15–25 Menit',
    scareLevel: 4,
    difficultyLabel: 'Sedang',
    endingsLabel: 'Koleksi Ending',
    specs: {
      engine: 'Simulated Mobile OS (DOM + Canvas Camera Flash)',
      size: '< 135 KB (Instan di Browser)',
      controls: 'Tap / Klik UI Ponsel + Usap Galeri + Kamera Flash',
      audio: 'Voice Note Sintesis & Audio 3D',
      platforms: ['Web Browser (Main di Tempat)', 'Mobile & Desktop']
    },
    keymaps: [
      { key: 'Klik / Tap', action: 'Navigasi Pesan, Galeri, Rekaman, Catatan, & Kamera' },
      { key: 'Drag / Usap', action: 'Hapus embun di foto Galeri & arahkan Kamera' },
      { key: 'KAMERA + FLASH', action: 'Pertahanan utama saat layar memerah / hening' }
    ],
    achievements: [
      {
        id: 'hp-power-on',
        title: 'Barang Bukti #07',
        description: 'Nyalakan ponsel retak milik Raka di lantai kamar.',
        rarity: 'Umum',
        icon: '📱'
      },
      {
        id: 'hp-pin-cracked',
        title: 'Pembuka Kunci',
        description: 'Berhasil memecahkan PIN Lockscreen Raka dan masuk ke OS.',
        rarity: 'Umum',
        icon: '🔓'
      },
      {
        id: 'hp-flash-defense',
        title: 'Bidik dalam Gelap',
        description: 'Buka aplikasi Kamera untuk menghadapi gangguan di kamar.',
        rarity: 'Langka',
        icon: '📸'
      },
      {
        id: 'hp-truth-found',
        title: 'Misteri Terungkap',
        description: 'Selesaikan investigasi dan capai salah satu Ending Kamar No. 7.',
        rarity: 'Legendaris',
        icon: '🗝️'
      }
    ],
    changelog: [
      {
        version: 'v1.2 (@GameHorror2 + WarungIndie Bridge)',
        date: '23 Des 2026',
        highlights: [
          'Penambahan tampilan koleksi Ending di layar pembuka & akhir.',
          'Pelacakan status aplikasi aktif (Lockscreen / OS / Kamera Flash).',
          'Sinkronisasi 4 Achievement investigasi otomatis.'
        ]
      }
    ],
    featured: true,
    badgeText: 'FOUND-PHONE OS',
    initialReviews: [
      {
        id: 'rev-301',
        author: 'NadiaMystery',
        recommended: true,
        playtimeMinutes: 31,
        date: '23 Des 2026',
        content:
          'Mekanik usap embun di galeri foto keren banget! Beneran berasa megang HP orang hilang.'
      }
    ]
  },
  {
    id: 'cctv-pos-ronda',
    slug: 'cctv-pos-ronda',
    title: 'Shift Malam: CCTV Pos Ronda',
    subtitle: 'Analog 6-Camera Surveillance Horror — Piket 00:00 sampai 05:00',
    episodeCode: 'EP. 04 / KONSEP C',
    anthology: 'Antologi Malam 02:00',
    sessionSource: '@GameHorror2',
    developer: 'Senju Studio',
    publisher: 'WarungIndie Originals',
    releaseDate: 'Des 2026 (v1.2 Live Dev)',
    status: 'In Development (@GameHorror2)',
    playMode: 'web-free',
    playUrl: '/games/gamehorror2/04-cctv-pos-ronda/index.html',
    preferredViewport: 'mobile',
    coverImage: '/art/cctv-pos-ronda.jpg',
    accentColor: 'crimson',
    shortDescription:
      'Pantau 6 kamera CCTV analog 12 FPS (Gerbang, Pohon Pisang, Sumur Tua, Lorong, Teras, Belakang Pos) sambil menjaga jendela pos ronda dari anomali.',
    fullDescription: [
      'Selamat bertugas di Pos-04. Tugasmu sederhana: pantau monitor CCTV kompleks dari pukul 00:00 hingga 05:00 pagi dan pastikan tidak ada yang menerobos masuk ke pos ronda.',
      'Enam sudut kamera prosedural 12 FPS (Gerbang Depan, Pohon Pisang, Sumur Tua, Lorong Kos, Teras, dan Belakang Pos) hadir dengan nuansa CRT hijau-fosfor, gangguan sinyal, dan anomali yang bereaksi bila terlalu lama kamu tatap.',
      'Kelola daya monitor dan ketenangan mentalmu. Matikan monitor untuk mengisi ulang daya sambil mendengarkan suara hujan dan ketukan di kaca jendela pos ronda.'
    ],
    rulesOrFeatures: [
      'Pantau 6 kamera CCTV 12 FPS bergaya analog CRT secara real-time.',
      'Jangan menatap anomali terlalu lama—bar peringatan akan naik dan menguras ketenangan.',
      'Kelola Daya Monitor: matikan monitor untuk isi ulang daya dan sembunyi dalam gelap.',
      'Cek Jendela Pos Ronda saat terdengar suara di luar kaca.'
    ],
    genres: ['Horor', 'Strategi', 'Survival'],
    tags: ['Main di Web', 'CCTV Analog', 'FNAF-like', 'Horor Lokal', '@GameHorror2'],
    priceIdr: 29000,
    originalPriceIdr: 45000,
    discountPercent: 35,
    webPlayFree: true,
    ratingPercent: 98,
    reviewLabel: 'Luar Biasa Positif',
    reviewCount: 287,
    activePlayers: 112,
    estimatedDuration: '12–20 Menit',
    scareLevel: 5,
    difficultyLabel: 'Tinggi',
    endingsLabel: 'Shift 05:00',
    specs: {
      engine: 'Procedural 12 FPS Analog CRT Canvas + Web Audio',
      size: '< 125 KB (Instan di Browser)',
      controls: 'Klik / Tap Tombol CAM 01–06, Cek Jendela, Power Monitor',
      audio: 'Static CRT, Kentongan, Hujan & Bisikan Malam',
      platforms: ['Web Browser (Main di Tempat)', 'Mobile & Desktop']
    },
    keymaps: [
      { key: 'CAM 01–06', action: 'Pindah sudut monitor CCTV (Gerbang s/d Belakang Pos)' },
      { key: 'JENDELA', action: 'Periksa kaca pos ronda saat terdengar ketukan' },
      { key: 'MATIKAN DAYA', action: 'Isi ulang daya monitor & sembunyi dalam gelap' }
    ],
    achievements: [
      {
        id: 'cctv-on-duty',
        title: 'Mulai Piket Pos-04',
        description: 'Nyalakan monitor CCTV dan mulai jaga malam pukul 00:00.',
        rarity: 'Umum',
        icon: '📹'
      },
      {
        id: 'cctv-watcher',
        title: 'Mata Elang Kompleks',
        description: 'Lakukan patroli aktif berpindah antar kamera CCTV.',
        rarity: 'Umum',
        icon: '👀'
      },
      {
        id: 'cctv-midnight-hold',
        title: 'Lewat Pukul 02:00',
        description: 'Pertahankan kewarasan & daya monitor melewati jam 02:00.',
        rarity: 'Langka',
        icon: '🔋'
      },
      {
        id: 'cctv-shift-clear',
        title: 'Piket Tuntas 05:00',
        description: 'Selesaikan shift malam hingga pukul 05:00 pagi dengan selamat.',
        rarity: 'Legendaris',
        icon: '🏅'
      }
    ],
    changelog: [
      {
        version: 'v1.2 (@GameHorror2 + WarungIndie Bridge)',
        date: '23 Des 2026',
        highlights: [
          'Penyempurnaan efek scanline CRT & respons guncangan ketukan kaca.',
          'Live Telemetry Daya & Kamera Aktif tampil di header Arcade.',
          'Penambahan 4 Steam Achievement piket malam.'
        ]
      }
    ],
    featured: true,
    badgeText: 'ANALOG CCTV 12 FPS',
    initialReviews: [
      {
        id: 'rev-401',
        author: 'SatpamDigital',
        recommended: true,
        playtimeMinutes: 54,
        date: '23 Des 2026',
        content:
          'CAM 02 Pohon Pisang sama CAM 03 Sumur Tua bikin deg-degan parah. FNAF rasa pos ronda Indonesia!'
      }
    ]
  },
  {
    id: 'gang-buntu-0200',
    slug: 'gang-buntu-0200',
    title: 'Gang Buntu 02:00',
    subtitle: '2.5D First-Person Software Raycaster Anomaly Loop — Gang Melati',
    episodeCode: 'EP. 05 / KONSEP D',
    anthology: 'Antologi Malam 02:00',
    sessionSource: '@GameHorror2',
    developer: 'Senju Studio',
    publisher: 'WarungIndie Originals',
    releaseDate: 'Des 2026 (v1.2 Live Dev)',
    status: 'In Development (@GameHorror2)',
    playMode: 'web-free',
    playUrl: '/games/gamehorror2/05-gang-buntu-0200/index.html',
    preferredViewport: 'mobile',
    coverImage: '/art/gang-buntu-0200.jpg',
    accentColor: 'crimson',
    shortDescription:
      'Pure-code 2.5D First-Person Raycaster tanpa WebGL! Jalan kaki pulang malam di gang sempit berulang, tepuk senter yang berkedip, dan waspada sebelum balik badan 180°.',
    fullDescription: [
      'Arsip 05 — Gang Melati, pukul 02:00 dini hari. Lorong perumahan ini seharusnya hanya butuh 2 menit menuju jalan raya, tapi setiap kali kamu melewati gerbang, gang yang sama muncul kembali.',
      'Mengusung engine 2.5D Software Raycaster murni tanpa WebGL yang berjalan sangat ringan di semua perangkat, Gang Buntu 02:00 menggabungkan ketegangan Exit 8 dengan atmosfer gang sempit Indonesia.',
      'Update terbaru @GameHorror2 membawa fitur **Anomaly Codex** untuk melacak 10 anomali unik yang berhasil kamu temukan dan peningkatan audio binaural.'
    ],
    rulesOrFeatures: [
      'Telusuri gang dari GANG 0 hingga GANG 8 (Jalan Raya) untuk lolos.',
      'Jika semua tampak & terdengar NORMAL, terus maju lewat gerbang depan.',
      'Jika ada ANOMALI sekecil apa pun, tekan BALIK 180° dan keluar lewat gerbang belakang.',
      'Tepuk Senter saat berkedip/meredup. Kumpulkan 10 entri di Anomaly Codex!'
    ],
    genres: ['Horor', 'First-Person', 'Eksplorasi'],
    tags: ['Main di Web', '2.5D Raycaster', 'Exit 8-like', 'Anomaly Codex', '@GameHorror2'],
    priceIdr: 35000,
    originalPriceIdr: 49000,
    discountPercent: 28,
    webPlayFree: true,
    ratingPercent: 96,
    reviewLabel: 'Sangat Positif',
    reviewCount: 263,
    activePlayers: 95,
    estimatedDuration: '15–30 Menit',
    scareLevel: 4,
    difficultyLabel: 'Sedang',
    endingsLabel: '10 Anomali Codex',
    specs: {
      engine: 'Custom 2.5D Software Raycaster (No WebGL Needed)',
      size: '< 125 KB (Instan di Browser)',
      controls: 'HP: Kontrol 1 Jempol + Swipe • PC: WASD / Panah, Q (180°), F (Senter)',
      audio: 'Binaural Audio Anomali Kiri/Kanan',
      platforms: ['Web Browser (Main di Tempat)', 'Mobile & Desktop']
    },
    keymaps: [
      { key: 'W / S / Panah', action: 'Melangkah maju / mundur menyusuri gang' },
      { key: 'A / D / Geser', action: 'Toleh kiri & kanan untuk memeriksa dinding & pintu' },
      { key: 'Q / BALIK 180°', action: 'Putar balik cepat saat melihat atau mendengar anomali' },
      { key: 'F / TEPUK SENTER', action: 'Stabilkan senter HP yang mulai berkedip' }
    ],
    achievements: [
      {
        id: 'gang-first-step',
        title: 'Langkah di Gang Melati',
        description: 'Masuki Gang 0 pukul 02:00 dengan senter menyala.',
        rarity: 'Umum',
        icon: '🚶'
      },
      {
        id: 'gang-deep-loop',
        title: 'Masuk Lebih Dalam',
        description: 'Capai Gang 3 atau lebih tanpa salah mengambil keputusan.',
        rarity: 'Langka',
        icon: '🌀'
      },
      {
        id: 'gang-anomaly-hunter',
        title: 'Pemburu Anomali',
        description: 'Catat minimal 2 anomali unik di dalam Anomaly Codex.',
        rarity: 'Epik',
        icon: '📖'
      },
      {
        id: 'gang-escape',
        title: 'Tiba di Jalan Raya',
        description: 'Berhasil lolos dari Gang 8 dan keluar dari putaran Gang Melati.',
        rarity: 'Legendaris',
        icon: '🛣️'
      }
    ],
    changelog: [
      {
        version: 'v1.2 (@GameHorror2 + WarungIndie Bridge)',
        date: '23 Des 2026',
        highlights: [
          'Penambahan Anomaly Codex & peningkatan sintesis audio binaural.',
          'Perbaikan spasi teks bold pada kartu Pantangan Gang Melati.',
          'Live Telemetry posisi Gang (0–8) & progres Codex di Arcade Bar.'
        ]
      }
    ],
    featured: true,
    badgeText: '2.5D FIRST-PERSON',
    initialReviews: [
      {
        id: 'rev-501',
        author: 'AriefRetro3D',
        recommended: true,
        playtimeMinutes: 48,
        date: '23 Des 2026',
        content:
          'Nggak nyangka ini 2.5D raycaster pure JS tanpa WebGL! Pas senter kedip trus terpaksa balik badan 180 derajat itu jantungan.'
      }
    ]
  },
  {
    id: 'ketindihan-0230',
    slug: 'ketindihan-0230',
    title: 'Ketindihan 02:30',
    subtitle: 'Ultra-Minimalist Binaural Audio Sleep Paralysis Experience',
    episodeCode: 'EP. 06 / KONSEP E',
    anthology: 'Antologi Malam 02:00',
    sessionSource: '@GameHorror2',
    developer: 'Senju Studio',
    publisher: 'WarungIndie Originals',
    releaseDate: 'Des 2026 (v1.2 Live Dev)',
    status: 'In Development (@GameHorror2)',
    playMode: 'web-free',
    playUrl: '/games/gamehorror2/06-ketindihan-0230/index.html',
    preferredViewport: 'mobile',
    coverImage: '/art/ketindihan-0230.jpg',
    accentColor: 'crimson',
    shortDescription:
      'Terbangun pukul 02:30 dan tubuh tak bisa bergerak. Geser lirikan mata ke pintu, lemari, jendela, dan plafon; tahan layar untuk memejamkan mata saat sosok mendekat.',
    fullDescription: [
      'Matamu terbuka pukul 02:30, tapi lehermu dan seluruh tubuhmu kaku tak bisa digerakkan. Hanya bola matamu yang sanggup melirik perlahan ke empat sudut kamar: Pintu, Lemari Kayu, Jendela, dan Plafon di atas kasur.',
      'Ketindihan 02:30 adalah eksperimen horor ultra-minimalis yang mengandalkan ketegangan audio binaural, detak jantung (BPM), dan rasa sesak di dada.',
      'Pembaruan terbaru @GameHorror2 kini menyertakan **HARD MODE** bagi pemain yang berani menghadapi intensitas gangguan yang jauh lebih agresif hingga 04:30 Subuh.'
    ],
    rulesOrFeatures: [
      'Geser layar pelan kiri/kanan untuk melirik 4 sudut kamar (Pintu, Lemari, Jendela, Plafon).',
      'PEJAMKAN MATA (Tahan) saat Penunggu Plafon turun atau Jendela diketuk.',
      'CAHAYA LAYAR HP mengusir bayangan di Lemari & Pintu—JANGAN nyalakan jika Plafon aktif!',
      'TENANGKAN NAPAS perlahan berirama saat dadamu terasa ditindih + dukungan Hard Mode.'
    ],
    genres: ['Horor', 'Psikologis', 'Eksperimental'],
    tags: ['Main di Web', 'Audio Binaural', 'Sleep Paralysis', 'Hard Mode', '@GameHorror2'],
    priceIdr: 25000,
    originalPriceIdr: 35000,
    discountPercent: 28,
    webPlayFree: true,
    ratingPercent: 94,
    reviewLabel: 'Sangat Positif',
    reviewCount: 158,
    activePlayers: 63,
    estimatedDuration: '8–15 Menit',
    scareLevel: 5,
    difficultyLabel: 'Ekstrem',
    endingsLabel: 'Normal & Hard Mode',
    specs: {
      engine: 'HTML5 Canvas + Binaural Web Audio Heartbeat Synth',
      size: '< 85 KB (Instan di Browser)',
      controls: 'Geser Lirikan + Tahan Pejamkan Mata + Layar HP + Ritme Napas',
      audio: 'Wajib Earphone untuk Efek Bisikan 360°',
      platforms: ['Web Browser (Main di Tempat)', 'Mobile & Desktop']
    },
    keymaps: [
      { key: 'Geser / ‹ ›', action: 'Lirik 4 sudut kamar (Pintu, Lemari, Jendela, Plafon)' },
      { key: 'PEJAMKAN MATA', action: 'Tahan saat Penunggu Plafon turun atau Jendela diketuk' },
      { key: 'LAYAR HP', action: 'Usir bayangan di Lemari & Pintu (jangan saat Plafon!)' },
      { key: 'NAPAS / DOA', action: 'Tap berirama saat dada terasa ditindih & sesak' }
    ],
    achievements: [
      {
        id: 'tindih-awake',
        title: 'Terjaga di 02:30',
        description: 'Buka matamu di tengah malam dengan tubuh tak bisa bergerak.',
        rarity: 'Umum',
        icon: '👁️'
      },
      {
        id: 'tindih-adrenaline',
        title: 'Detak Jantung Memuncak',
        description: 'Bertahan saat detak jantungmu menembus 105+ BPM.',
        rarity: 'Langka',
        icon: '💓'
      },
      {
        id: 'tindih-hardcore',
        title: 'Tantangan Tanpa Ampun',
        description: 'Aktifkan Hard Mode di Ketindihan 02:30.',
        rarity: 'Epik',
        icon: '🔥'
      },
      {
        id: 'tindih-free',
        title: 'Terbebas Saat Subuh',
        description: 'Selamat sampai pukul 04:30 dan gerakkan kembali jemarimu.',
        rarity: 'Legendaris',
        icon: '🌤️'
      }
    ],
    changelog: [
      {
        version: 'v1.2 (@GameHorror2 + WarungIndie Bridge)',
        date: '23 Des 2026',
        highlights: [
          'Penambahan tombol Hard Mode untuk tingkat teror ekstrem.',
          'Live Telemetry Detak Jantung (BPM) & Sudut Lirikan di Arcade Bar.',
          'Penambahan 4 Steam Achievement termasuk badge Hard Mode.'
        ]
      }
    ],
    featured: false,
    badgeText: 'AUDIO BINAURAL',
    initialReviews: [
      {
        id: 'rev-601',
        author: 'SintaSubuh',
        recommended: true,
        playtimeMinutes: 22,
        date: '23 Des 2026',
        content:
          'Paling intens kalau dimainkan sambil rebahan lampu mati! Mekanik atur napas pas dada sesak bikin deg-degan beneran.'
      }
    ]
  },
  {
    id: 'warung-kopi-malam',
    slug: 'warung-kopi-malam',
    title: 'Warung Kopi Tengah Malam',
    subtitle: 'Cozy Narrative Barista Sim — Angkringan Hujan & Kisah Warga',
    developer: 'Studio Angkringan',
    publisher: 'WarungIndie Publishing',
    releaseDate: 'Q1 2027',
    status: 'Full Release',
    playMode: 'download-only',
    coverImage: '/art/warung-kopi-malam.jpg',
    accentColor: 'amber',
    shortDescription:
      'Racik kopi tubruk, wedang jahe, dan gorengan hangat di warung tenda pinggir jalan saat hujan deras sambil mendengarkan curhat para pelanggan larut malam.',
    fullDescription: [
      'Di sudut kota yang selalu diguyur hujan setelah pukul sepuluh malam, sebuah warung kopi kecil menyala hangat dengan lampu bohlam kuning. Kamu adalah peracik kopi sekaligus pendengar setia.',
      'Seduh berbagai resep kopi nusantara, bakar sate angkringan di atas arang menyala, dan buka puluhan cabang cerita dari driver ojol, mahasiswa tingkat akhir, hingga musisi jalanan.'
    ],
    rulesOrFeatures: [
      '30+ resep minuman tradisional (Kopi Tubruk, Kopi Joss, Wedang Uwuh, STMJ).',
      '18 karakter pelanggan tetap dengan alur cerita bercabang & ending beragam.',
      'Soundtrack Lo-Fi Gamelan & suara hujan tropis yang menenangkan.',
      'Mendukung Windows, macOS, dan Steam Deck (DRM-Free Build).'
    ],
    genres: ['Simulasi', 'Visual Novel', 'Cozy'],
    tags: ['Beli & Unduh', 'Cozy', 'Cerita Lokal', 'Lo-Fi', 'DRM-Free'],
    priceIdr: 49000,
    originalPriceIdr: 65000,
    discountPercent: 25,
    webPlayFree: false,
    ratingPercent: 95,
    reviewLabel: 'Sangat Positif',
    reviewCount: 412,
    activePlayers: 47,
    estimatedDuration: '4–6 Jam',
    scareLevel: 1,
    difficultyLabel: 'Santai',
    endingsLabel: '6 Ending Hangat',
    specs: {
      engine: 'Godot 4.3 (Desktop Build)',
      size: '420 MB',
      controls: 'Mouse / Gamepad',
      audio: 'Original Lo-Fi Acoustic Soundtrack',
      platforms: ['Windows', 'macOS', 'Linux']
    },
    keymaps: [
      { key: 'Klik Kiri', action: 'Pilih bahan kopi, gula, arang & sajikan ke pelanggan' },
      { key: 'Spasi', action: 'Lanjutkan dialog cerita pelanggan' }
    ],
    achievements: [
      {
        id: 'kopi-first-cup',
        title: 'Seduhan Pertama',
        description: 'Sajikan segelas Kopi Tubruk panas saat hujan turun.',
        rarity: 'Umum',
        icon: '☕'
      },
      {
        id: 'kopi-all-recipes',
        title: 'Barista Angkringan',
        description: 'Buka seluruh 30 resep minuman tradisional.',
        rarity: 'Epik',
        icon: '🔥'
      }
    ],
    changelog: [
      {
        version: 'v1.0.4 (Build Desktop)',
        date: '18 Des 2026',
        highlights: ['Dukungan penuh gamepad & mode layar lebar 21:9.']
      }
    ],
    featured: false,
    badgeText: 'INDIE FAVORIT',
    initialReviews: [
      {
        id: 'rev-701',
        author: 'KopiJoss99',
        recommended: true,
        playtimeMinutes: 195,
        date: '19 Des 2026',
        content: 'Cocok banget buat main santai habis capek main game horor. Cerita bang ojol bikin haru.'
      }
    ]
  },
  {
    id: 'sakti-gema-nusantara',
    slug: 'sakti-gema-nusantara',
    title: 'Sakti: Gema Nusantara',
    subtitle: 'Hand-Painted Metroidvania Action Platformer Berlatar Candi Kuno',
    developer: 'Aksara Interactive',
    publisher: 'WarungIndie Publishing',
    releaseDate: 'Nov 2026',
    status: 'Full Release',
    playMode: 'download-only',
    coverImage: '/art/sakti-gema-nusantara.jpg',
    accentColor: 'emerald',
    shortDescription:
      'Jelajahi pulau-pulau melayang dan reruntuhan candi purba bersenjatakan keris pusaka dan selendang batik bercahaya dalam petualangan aksi 2D yang responsif.',
    fullDescription: [
      'Ketika gema lonceng kuno membangunkan para penjaga batu, seorang pendekar muda harus memulihkan keseimbangan lima penjuru candi melayang.',
      'Sakti: Gema Nusantara memadukan pertarungan jarak dekat yang presisi, parry keris yang memuaskan, eksplorasi non-linear ala Metroidvania, dan visual lukisan tangan bernuansa mitologi Nusantara.'
    ],
    rulesOrFeatures: [
      'Sistem pertarungan keris + dash selendang batik 60 FPS yang tajam.',
      '8 area bioma Nusantara yang saling terhubung dengan rahasia & relik tersembunyi.',
      '14 pertarungan bos epik terinspirasi wayang dan legenda lokal.',
      'Mendukung kontroler Xbox, PlayStation, dan Keyboard.'
    ],
    genres: ['Aksi', 'Petualangan', 'Platformer'],
    tags: ['Beli & Unduh', 'Metroidvania', 'Aksi 2D', 'Mitologi Nusantara'],
    priceIdr: 89000,
    originalPriceIdr: 129000,
    discountPercent: 31,
    webPlayFree: false,
    ratingPercent: 93,
    reviewLabel: 'Sangat Positif',
    reviewCount: 538,
    activePlayers: 64,
    estimatedDuration: '10–14 Jam',
    scareLevel: 1,
    difficultyLabel: 'Tinggi',
    endingsLabel: '3 Ending Epik',
    specs: {
      engine: 'Unity 2D URP',
      size: '1.8 GB',
      controls: 'Gamepad Direkomendasikan / Keyboard',
      audio: 'Orkestra & Gamelan Dinamis',
      platforms: ['Windows', 'Linux']
    },
    keymaps: [
      { key: 'WASD / Stick', action: 'Bergerak & lompat ganda' },
      { key: 'J / X', action: 'Tebasan Keris & Parry' },
      { key: 'K / Shift', action: 'Dash Selendang Batik' }
    ],
    achievements: [
      {
        id: 'sakti-boss-1',
        title: 'Penakluk Candi Awan',
        description: 'Kalahkan Penjaga Batu pertama tanpa menerima kerusakan.',
        rarity: 'Epik',
        icon: '⚔️'
      }
    ],
    changelog: [
      {
        version: 'v1.1.0 (Boss Rush Update)',
        date: '12 Des 2026',
        highlights: ['Mode Boss Rush & penyeimbangan timing parry keris.']
      }
    ],
    featured: false,
    badgeText: 'DISKON -31%',
    initialReviews: [
      {
        id: 'rev-801',
        author: 'PendekarIndie',
        recommended: true,
        playtimeMinutes: 410,
        date: '15 Des 2026',
        content: 'Art direction-nya kelas dunia, boss fight di Candi Awan seru banget!'
      }
    ]
  },
  {
    id: 'sudirman-2089',
    slug: 'sudirman-2089',
    title: 'Sudirman 2089: Neon Hujan',
    subtitle: 'Cyberpunk Detective Visual Novel — Misteri Megakota Jakarta Masa Depan',
    developer: 'Monorel Noir',
    publisher: 'WarungIndie Publishing',
    releaseDate: 'Segera Hadir 2027',
    status: 'Coming Soon',
    playMode: 'download-only',
    coverImage: '/art/sudirman-2089.jpg',
    accentColor: 'cyan',
    shortDescription:
      'Investigasi konspirasi memori digital di atas jembatan layang neon Sudirman tahun 2089. Setiap pilihan dialog menentukan siapa yang kamu selamatkan.',
    fullDescription: [
      'Jakarta 2089: hujan asam tak pernah berhenti, jalur monorel bertingkat membelah langit hologram, dan ingatan manusia diperjualbelikan di pasar gelap bawah tanah.',
      'Sebagai detektif independen, kumpulkan bukti digital, interogasi saksi di kafe neon, dan pecahkan kasus hilangnya seorang arsitek AI sebelum fajar menyingsing.'
    ],
    rulesOrFeatures: [
      'Narasi noir bercabang dengan 5 akhir cerita utama.',
      'Mini-game rekonstruksi memori & analisis rekaman CCTV futuristik.',
      'Ilustrasi karakter bergaya anime-noir beresolusi tinggi.',
      'Tersedia dalam Bahasa Indonesia & Inggris.'
    ],
    genres: ['Visual Novel', 'Misteri', 'Sci-Fi'],
    tags: ['Beli & Unduh', 'Cyberpunk', 'Detektif', 'Cerita Bercabang'],
    priceIdr: 69000,
    webPlayFree: false,
    ratingPercent: 91,
    reviewLabel: 'Antusiasme Tinggi',
    reviewCount: 124,
    activePlayers: 19,
    estimatedDuration: '6–8 Jam',
    scareLevel: 2,
    difficultyLabel: 'Sedang',
    endingsLabel: '5 Akhir Cerita',
    specs: {
      engine: 'RenPy / Custom Shader Pipeline',
      size: '950 MB',
      controls: 'Mouse / Touch',
      audio: 'Synthwave Jakarta OST',
      platforms: ['Windows', 'macOS', 'Web Demo Segera']
    },
    keymaps: [
      { key: 'Klik / Enter', action: 'Pilih dialog & analisis bukti digital' }
    ],
    achievements: [
      {
        id: 'sudirman-case-closed',
        title: 'Hujan Mereda di Sudirman',
        description: 'Tuntaskan kasus arsitek AI dengan True Ending.',
        rarity: 'Legendaris',
        icon: '🌧️'
      }
    ],
    changelog: [
      {
        version: 'v0.9 (Pre-Release Preview)',
        date: '10 Des 2026',
        highlights: ['Trailer konsep & halaman Wishlist dibuka di WarungIndie.']
      }
    ],
    featured: false,
    badgeText: 'SEGERA HADIR',
    initialReviews: []
  }
];

export const HORROR_ANTHOLOGY_BUNDLE: GameBundle = {
  id: 'bundle-antologi-malam-0200',
  title: 'Antologi Malam 02:00 — Supporter Bundle (@GameHorror2)',
  subtitle: 'Semua 6 Game Horor Web + Build Offline PWA + Pack Audio Binaural',
  description:
    'Semua 6 game horor dari sesi pengembangan @GameHorror2 sudah bisa kamu mainkan GRATIS langsung di browser WarungIndie! Beli Supporter Bundle ini untuk mendukung pengembangan Senju Studio, membuka versi Offline Build, lencana Supporter di profil, dan akses awal update episode mendatang.',
  gameIds: [
    'kamar-07-ketindihan',
    'kosan-meteran-mati',
    'hp-hilang-kamar-07',
    'cctv-pos-ronda',
    'gang-buntu-0200',
    'ketindihan-0230'
  ],
  priceIdr: 99000,
  originalPriceIdr: 168000,
  discountPercent: 41,
  coverImage: '/art/kamar-07-ketindihan.jpg',
  perks: [
    '6 Game Lengkap dari Sesi @GameHorror2 (Main Instan Web + Offline Pack)',
    '24 Steam Achievement terintegrasi otomatis lewat WarungIndie Bridge',
    'Update otomatis saat build baru dirilis dari @GameHorror2',
    'Hemat 41% dibanding beli Supporter Pack satuan'
  ]
};

export function formatIdr(amount: number): string {
  if (amount <= 0) return 'GRATIS';
  return 'Rp ' + amount.toLocaleString('id-ID');
}
