'use strict';
/* WarungIndie Studio Companion Layer v2 (Console Minimalist Edition):
   1. Ikon Dock sudut minimalis (gaya Silent Hill / Resident Evil — nol tombol teks numpuk di menu)
   2. Perekam Klip Viral 10 Detik Terakhir (MediaRecorder lokal WebM + watermark warungindie.com)
   3. Generator Kartu Hasil PNG 1080x1350 & Galeri Akhir + Statistik Komunitas (Cloudflare Worker /api/stats dengan fallback luring)
   4. Sistem 12 Medali Antologi (Perunggu/Perak/Emas/Platina) + Toast Trofi + Haptik Dual-Rumble + Deteksi Stik
   5. Otomatisasi Musik Tema Judul/Akhir (Snd.musik / BUNYI.musikAdaptif) + Foley UI Taktil
   6. Mode Streamer + Bilingual ID/EN (warung-en.js dimuat malas) + PWA Service Worker */
(() => {
  if (window.__WARUNG_INIT__) return;
  window.__WARUNG_INIT__ = true;

  const CATALOG = {
    'sketsa':         { title: 'Sketsa', enTitle: 'Sketch', sub: 'ARSIP WANAKERTA · 1994', stamp: 'DICARI', key: 'sk_', ends: 'tamat', total: 6, bg: '#110f0d', acc: '#b2362a', ink: '#f0e6d0', paper: '#d8ccb4', style: 'dossier',
      endList: [['potret','Potret Diri','Serahkan gambar dirimu sendiri pada kasus kelima.'],['kosong','Kertas Kosong','Serahkan selembar kertas kosong saat fajar.'],['ganti','Wajah Orang Lain','Gambar wajah orang lain untuk menggantikanmu.'],['habis','Digambar Habis','Kehilangan seluruh indra di malam hari.'],['salah','Salah Tangkap','Terlalu banyak gambar meleset di siang hari.'],['fajar','Fajar Wanakerta','Bertahan melewati seluruh malam dengan tepat.']] },
    'sketsa-versi-1': { title: 'Sketsa — Klasik', enTitle: 'Sketch — Classic', sub: 'ARSIP WANAKERTA · 2D', stamp: 'EDISI KLASIK', key: 'sk1_', ends: 'tamat', total: 6, bg: '#100f0d', acc: '#a48a5c', ink: '#ebe2ce', paper: '#d2c7b0', style: 'dossier',
      endList: [['potret','Potret Diri','Serahkan sketsa dirimu pada kasus terakhir.'],['kosong','Kertas Kosong','Berani menyerahkan kertas kosong.'],['ganti','Wajah Orang Lain','Biarkan wajah lain menggantikanmu.'],['habis','Digambar Habis','Tertangkap setelah semua indra terambil.'],['salah','Salah Tangkap','Terlalu meleset saat menggambar saksi.'],['fajar','Fajar Klasik','Menuntaskan kelima kasus Edisi Klasik.']] },
    'raga':           { title: 'Raga', enTitle: 'Vessel (Raga)', sub: 'KASET VHS · REKAMAN PAGI', stamp: 'PLAY SP 03:14', key: 'raga_', ends: 'akhir', total: 6, bg: '#0a0d10', acc: '#ba3c30', ink: '#e8e6dc', paper: '#151d24', style: 'vhs',
      endList: [['utuh','Utuh','Percaya pada ragamu di malam kelima dan pejamkan mata.'],['sebelas','Sebelas','Tetap membuka jalan saat malam berubah.'],['keluar','Keluar','Biarkan sesuatu melewati ambang pintu.'],['terjaga','Terjaga','Menolak memejamkan mata hingga pagi.'],['kosong','Kosong','Gagal menyiapkan rumah bagi penjagamu.'],['bangsal','Bangsal','Mencapai rujukan terakhir dari Klinik Tidur.']] },
    'jamuan':         { title: 'Jamuan', enTitle: 'The Banquet', sub: 'MEJA PANJANG · SIANG BOLONG', stamp: 'KURSI KE-40', key: 'jamuan_', nested: 'simpan', total: 6, bg: '#ded0b0', acc: '#94261e', ink: '#221a12', paper: '#f2e8d2', style: 'daylight',
      endList: [['A','Pulang Bersama','Selamatkan adikmu sebelum hitungan keempat puluh.'],['B','Kursi Kosong','Seseorang harus tetap duduk agar jumlahnya genap.'],['C','Menjadi Tamu','Terlalu banyak suapan ditelan; tanganmu bergerak sendiri.'],['D','Penukar Kursi','Arahkan tatapan meja ke tamu hidup lain.'],['E','Semua Menoleh','Sepuluh kepala berhenti mengunyah bersamaan.'],['F','Hitungan Ke-40','Jamuan selesai saat tidak ada yang bangkit.']] },
    'malam-ketujuh':  { title: 'Malam Ketujuh', enTitle: 'The Seventh Night', sub: 'LORONG PAMALI · RUMAH NENEK', stamp: 'MALAM KE-7', key: 'm7_', ends: 'ends', total: 4, bg: '#0c0a08', acc: '#b6402c', ink: '#eee2c8', paper: '#241b15', style: 'parchment',
      endList: [['patuh','Dipersilakan Masuk','Buka pintu depan untuk suara yang mengetuk.'],['pulang','Pulang Sebelum Subuh','Bertahan melewati tujuh malam sesuai pamali.'],['lilin','Ritual Pukul 03.00','Selesaikan kamar terkunci sebelum lilin padam.'],['tamu','Masuk Daftar','Tertangkap berkali-kali hingga rumah mengingat namamu.']] },
    'pos-ronda':      { title: 'Pos Ronda', enTitle: 'Night Watch Post', sub: 'BUKU RONDA · PORTAL KAMPUNG', stamp: '05.00 WIB', key: 'pr_', ends: 'ends', total: 4, bg: '#080d11', acc: '#e8ae44', ink: '#e6ece8', paper: '#152024', style: 'stamp',
      endList: [['pulang','05.00 — Boleh Pulang','Loloskan yang tepat dan selesaikan giliran jaga.'],['jaga','Jaga Selamanya','Tolak penggantimu di ambang pagi.'],['padam','Kampung Padam','Terlalu banyak rumah padam sebelum subuh.'],['kubur','Pukul 03.00','Tidak kembali dari perjalanan turun pos.']] },
    'foto-arwah':     { title: 'Foto Arwah', enTitle: 'Spirit Photograph', sub: 'STUDIO SINAR BAKA · 1961', stamp: 'POLAROID ARSIP', key: 'fa_', ends: 'ends', total: 4, bg: '#0f0b0b', acc: '#d04c36', ink: '#eee4d2', paper: '#e6decb', style: 'polaroid',
      endList: [['bakar','Gelap yang Tenang','Akhiri seluruh klise di dekat pintu kamar gelap.'],['cetak','Penerus Studio','Gunakan alat cetak di dinding ruang pemrosesan.'],['darsa','Duduk di Depan Lensa','Selesaikan sesi pemotretan terakhir tanpa bergerak.'],['bingkai','Masuk Bingkai','Kehabisan napas saat sosok menyentuhmu.']] },
    'pabrik-gula':    { title: 'Musim Giling', enTitle: 'Milling Season', sub: 'KARTU ABSEN · SHIFT MALAM 1997', stamp: 'PABRIK GULA', key: 'mg_', ends: 'ends', total: 4, bg: '#100b09', acc: '#e08038', ink: '#f0e4ce', paper: '#241711', style: 'industrial',
      endList: [['keluar','Mangkir','Buka gerbang keluar tanpa menolong siapa pun.'],['ayah','Jam Pulang','Lengkapi absen pulang lima pekerja shift 1997.'],['ketel','Uap Terakhir','Tuntaskan tekanan ruang ketel hingga fajar.'],['mandor','Shift Tambahan','Tertangkap oleh Mandor di lorong pabrik.']] },
    'ruang-pantau':   { title: 'Ruang Pantau', enTitle: 'Monitoring Room', sub: 'SLIP JAGA · BANGSAL TUA', stamp: 'KAMERA 09', key: 'rp_', ends: 'ends', total: 4, bg: '#0a0e0e', acc: '#cd4436', ink: '#e4ece6', paper: '#111b19', style: 'crt',
      endList: [['pagi','Ganti Jaga','Bertahan sampai 05.00 dengan laporan cukup.'],['melati','Tiga Sirkuit Penuh','Kumpulkan seluruh arsip kertas di bangsal.'],['k9','Kamera Sembilan','Biarkan Kamera 9 mengambil alih layar.'],['pintu','Pintu Tidak Terkunci','Pasien masuk ke ruang jaga.']] },
    'sumur-tua':      { title: 'Sumur Tua', enTitle: 'The Old Well', sub: 'CATATAN BAPAK · BAWAH TANAH', stamp: 'LAPIS KE-4', key: 'st_', ends: 'ends', total: 4, bg: '#080d0e', acc: '#de984e', ink: '#e8e8dc', paper: '#131d1e', style: 'stone',
      endList: [['naik','Cahaya di Atas','Panjat kembali ke mulut sumur dengan selamat.'],['celah','Celah Selatan','Ikuti sisa tali menuju celah di lapisan terdalam.'],['altar','Persembahan Lapis 3','Lengkapi seluruh kendi di altar batu bata.'],['haus','Di Dasar Sumur','Lentera padam atau tertangkap Si Haus.']] },
    'kampung-kosong': { title: 'Kampung Kosong', enTitle: 'Empty Village', sub: 'PETA WARINGIN · MALAM BULAN', stamp: 'JANGAN BERPALING', key: 'kk_', ends: 'ends', total: 4, bg: '#0a0d12', acc: '#d89444', ink: '#e8eae2', paper: '#141a24', style: 'night',
      endList: [['pulang','Jalan Keluar','Bawa seluruh benda dan tinggalkan kampung sebelum fajar.'],['inglo','Fajar Waringin','Temukan kebenaran di bawah beringin.'],['terakhir','Tangan Kecil','Salah satu permainan petak umpet tak pernah usai.'],['giliran','Gantian Jaga','Gagal mematuhi aturan tatapan malam.']] },
    'langsir':        { title: 'Langsir', enTitle: 'Shunting Yard', sub: 'LOG MASINIS · LORI BAJA L-7', stamp: 'TEROWONGAN', key: 'ls_', ends: 'ends', total: 4, bg: '#0a0d0c', acc: '#76d48c', ink: '#e6ece0', paper: '#101c16', style: 'sonar',
      endList: [['mulut','Pos Mulut','Tembus terowongan gelap hingga cahaya fajar.'],['gema','Gema Kosong','Rekam seluruh patok di sepanjang jalur L-7.'],['buka','Celah Terbuka','Melihat terlalu lama saat sesuatu melintas.'],['henti','Lori Berhenti','Lambung jebol atau terhenti di dalam terowongan.']] },
    'grup-keluarga':  { title: 'Masih Mengetik', enTitle: 'Still Typing', sub: 'NOTIFIKASI · 03.33 WIB', stamp: '1 PESAN BARU', key: 'mm_', ends: 'akhir', total: 7, bg: '#090e10', acc: '#60c28e', ink: '#e8eee8', paper: '#121c20', style: 'phone',
      endList: [['utuh','Keluarga Utuh','Loloskan hanya anggota keluarga asli sampai pagi.'],['kursi','Kursi Kosong','Bertahan hingga subuh dengan satu anggota hilang.'],['ibu','Suara Ibu','Percaya pada pesan yang mengaku dari Ibu.'],['keluar','Membuka Pintu','Keluar dari kamar sebelum malam benar-benar usai.'],['kamar','Di Ruang Tamu','Layar menyala saat langkah berhenti di depan pintu.'],['baterai','Daya Habis','Ponsel mati di tengah malam.'],['sendiri','Tinggal Sendiri','Mengusir semua orang dari rumah.']] },
    'dalang-terakhir':{ title: 'Dalang Terakhir', enTitle: 'The Last Puppeteer', sub: 'TIKET KELIR · BLENCONG', stamp: 'LAKON SELESAI', key: 'dt_', ends: 'akhir', total: 7, bg: '#110d09', acc: '#e0ac4c', ink: '#f4e8cc', paper: '#231910', style: 'wayang',
      endList: [['pulang','Pulang Sebelum Subuh','Selesaikan lakon dengan pantangan terjaga.'],['tancep','Tancep Kayon','Tutup kelir tepat waktu saat semua bayangan tenang.'],['pengganti','Dalang Pengganti','Biarkan bayangan mengambil alih kendali lakon.'],['robek','Kelir Robek','Terlalu banyak pelanggaran pantangan tokoh.'],['padam','Blencong Padam','Kehabisan minyak di tengah pementasan.'],['digerakkan','Tangan Digerakkan','Kalah melawan tarikan rasuk di akhir babak.'],['senyap','Penonton Senyap','Menuntaskan jalur rahasia tanpa tersentuh kutukan.']] }
  };

  function detectGameId() {
    const parts = (location.pathname || '').replace(/\\/g, '/').split('/').filter(Boolean);
    for (let i = parts.length - 1; i >= 0; i--) if (CATALOG[parts[i]]) return parts[i];
    if (typeof window.GAME === 'object' && window.GAME && window.GAME.key) {
      for (const id in CATALOG) if (CATALOG[id].key === window.GAME.key) return id;
    }
    return null;
  }

  const GAME_ID = detectGameId();
  const CFG = GAME_ID ? CATALOG[GAME_ID] : null;
  const IS_MONOLITH = /-hp\.html$|satu-berkas\.html$/i.test(location.pathname || '');
  const TODAY_STR = new Date().toISOString().slice(0, 10);
  const API_BASE = window.WARUNG_API || (/^https?:/i.test(location.protocol) && !/^(localhost|127\.0\.0\.1)$/i.test(location.hostname) ? '/api' : '');

  function readJSON(k, fb = null) { try { const r = localStorage.getItem(k); return r ? JSON.parse(r) : fb; } catch (e) { return fb; } }
  function writeJSON(k, v) { try { localStorage.setItem(k, JSON.stringify(v)); } catch (e) { /* */ } }
  function getLang() { try { return localStorage.getItem('wi_lang') === 'en' ? 'en' : 'id'; } catch (e) { return 'id'; } }
  function setLang(v) { try { localStorage.setItem('wi_lang', v === 'en' ? 'en' : 'id'); } catch (e) { /* */ } }
  function getStreamer() { try { return localStorage.getItem('wi_streamer') === '1'; } catch (e) { return false; } }
  function setStreamer(v) { try { localStorage.setItem('wi_streamer', v ? '1' : '0'); } catch (e) { /* */ } }

  function getProgress(cfg) {
    if (!cfg) return { unlocked: [], count: 0, total: 0, daily: null };
    let list = [];
    if (cfg.nested) {
      const obj = readJSON(cfg.key + cfg.nested, null);
      if (obj && obj.akhir && typeof obj.akhir === 'object') list = Object.keys(obj.akhir);
    } else {
      const arr = readJSON(cfg.key + cfg.ends, []);
      if (Array.isArray(arr)) list = arr;
    }
    return {
      unlocked: list,
      count: Math.min(list.length, cfg.total),
      total: cfg.total,
      daily: readJSON(cfg.key + 'harian', null),
      rec: readJSON(cfg.key + 'rekor', null)
    };
  }

  /* ================= 1. PWA SERVICE WORKER ================= */
  if ('serviceWorker' in navigator && (/^https:$/i.test(location.protocol) || /^(localhost|127\.0\.0\.1)$/i.test(location.hostname))) {
    /* SW dinonaktifkan di dalam host WarungIndie */
  }

  /* ================= 2. TELEMETRI LOKAL + MUSIK ADAPTIF + VISIBILITAS DOCK ================= */
  const STAT_KEY = 'wi_stats';
  const session = { started: false, t0: Date.now(), playT0: 0, maxStage: '', prevEnds: CFG ? getProgress(CFG).count : 0, prevUnlocked: CFG ? getProgress(CFG).unlocked.slice() : [], completed: false };
  let dockEl = null, lastUiState = '';

  function updateStats(fn) {
    if (!GAME_ID) return;
    const all = readJSON(STAT_KEY, {});
    const g = all[GAME_ID] || { opens: 0, starts: 0, completions: 0, sec: 0, stages: {}, mobile: 0, desktop: 0, webgl2: 0, cpu: 0, last: '' };
    fn(g); g.last = TODAY_STR; all[GAME_ID] = g; writeJSON(STAT_KEY, all);
  }
  function sendOptionalBeacon(eventName, extra = {}) {
    const url = window.WARUNG_BEACON;
    if (!url || !navigator.sendBeacon || !GAME_ID) return;
    try { navigator.sendBeacon(url, new Blob([JSON.stringify({ g: GAME_ID, e: eventName, m: matchMedia('(pointer:coarse)').matches ? 1 : 0, ...extra })], { type: 'application/json' })); } catch (e) { }
  }

  /* Statistik Komunitas (Cloudflare Worker /api/stats dengan fallback senyap luring) */
  let communityCache = null;
  async function fetchCommunityStats(gameId = GAME_ID) {
    if (!API_BASE || !gameId) return null;
    try {
      const ctrl = new AbortController();
      const tm = setTimeout(() => ctrl.abort(), 2200);
      const r = await fetch(`${API_BASE}/stats?g=${encodeURIComponent(gameId)}&d=${TODAY_STR.replace(/-/g, '')}`, { signal: ctrl.signal });
      clearTimeout(tm);
      if (!r.ok) return null;
      const data = await r.json();
      if (gameId === GAME_ID) communityCache = data;
      return data;
    } catch (e) { return null; }
  }
  function reportCommunityEnding(endingId) {
    if (!API_BASE || !GAME_ID || !endingId) return;
    try {
      fetch(`${API_BASE}/report`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ g: GAME_ID, ending: String(endingId).slice(0, 24), day: TODAY_STR.replace(/-/g, '') }),
        keepalive: true
      }).catch(() => { });
    } catch (e) { }
  }

  function getMusikApi() {
    try {
      if (typeof Snd !== 'undefined' && Snd && Snd.musik && typeof Snd.musik.set === 'function') return Snd.musik;
    } catch (e) { }
    try {
      if (typeof window.Snd === 'object' && window.Snd && window.Snd.musik && typeof window.Snd.musik.set === 'function') return window.Snd.musik;
    } catch (e) { }
    try {
      if (typeof BUNYI !== 'undefined' && BUNYI && BUNYI.musikAdaptif && typeof BUNYI.musikAdaptif.set === 'function') return BUNYI.musikAdaptif;
    } catch (e) { }
    try {
      if (typeof window.BUNYI === 'object' && window.BUNYI && window.BUNYI.musikAdaptif && typeof window.BUNYI.musikAdaptif.set === 'function') return window.BUNYI.musikAdaptif;
    } catch (e) { }
    return null;
  }

  function setGameMusic(state) {
    try { const m = getMusikApi(); if (m) m.set(state); } catch (e) { }
  }

  function detectOverlayState() {
    const isVis = sel => {
      const els = document.querySelectorAll(sel);
      for (const el of els) {
        if (el.hidden) continue;
        const st = getComputedStyle(el);
        if (st.display !== 'none' && st.visibility !== 'hidden' && parseFloat(st.opacity) > 0.1) return true;
      }
      return false;
    };
    if (isVis('#akhir.on, #akhir.show, #layarAkhir.on, #pEnd.on')) return 'end';
    if (isVis('#menu.on, #menu.show, #layarMenu.on, #layarMenu.aktif')) return 'menu';
    if (isVis('#pause.on, #pause.show, #jeda.on, #layarJeda.on')) return 'pause';
    if (isVis('#menu, #layarMenu')) return 'menu';
    return 'play';
  }

  if (GAME_ID) {
    const isMob = typeof matchMedia === 'function' && matchMedia('(pointer:coarse)').matches;
    updateStats(g => {
      g.opens++; if (isMob) g.mobile++; else g.desktop++;
      if (document.getElementById('cvgl') || GAME_ID === 'jamuan') g.webgl2++; else g.cpu++;
    });

    const recordStage = label => {
      const clean = String(label || '').trim().slice(0, 42);
      if (!clean || clean === session.maxStage) return;
      session.maxStage = clean;
      updateStats(g => { g.stages[clean] = (g.stages[clean] || 0) + 1; });
      updateStreamerHUD();
    };

    const syncState = () => {
      const st = detectOverlayState();
      if (dockEl) dockEl.classList.toggle('in-play', st === 'play');
      if (st !== lastUiState) {
        lastUiState = st;
        if (st === 'menu' || st === 'pause') setGameMusic('title');
        else if (st === 'end') setGameMusic('end');
        else setGameMusic('off');
      }
      if (st === 'play' && !session.started) {
        session.started = true; session.playT0 = Date.now();
        updateStats(g => { g.starts++; });
        sendOptionalBeacon('start');
        updateStreamerHUD();
      }
      if (session.started) {
        for (const id of ['ngt', 'jam', 'bab', 'hudBab', 'info']) {
          const el = document.getElementById(id);
          if (el && el.textContent) {
            const firstLine = el.textContent.trim().split('\n')[0].trim();
            if (firstLine && /\d|malam|hari|hidangan|babak|lapis|jam|night|day|dish/i.test(firstLine)) { recordStage(firstLine); break; }
          }
        }
        const prog = getProgress(CFG);
        if (prog.count > session.prevEnds) {
          const newEnd = prog.unlocked.find(id => !session.prevUnlocked.includes(id)) || prog.unlocked[prog.unlocked.length - 1];
          session.prevEnds = prog.count;
          session.prevUnlocked = prog.unlocked.slice();
          if (!session.completed) {
            session.completed = true;
            updateStats(g => { g.completions++; });
            sendOptionalBeacon('end', { ends: prog.count });
          }
          if (newEnd) reportCommunityEnding(newEnd);
          checkNewMedals(false);
        }
      }
    };
    setInterval(syncState, 450);
    document.addEventListener('click', () => setTimeout(syncState, 120), true);
    setTimeout(() => { fetchCommunityStats(); syncState(); }, 450);

    const flush = () => {
      if (!session.started) return;
      const dtSec = Math.max(1, Math.round((Date.now() - (session.playT0 || session.t0)) / 1000));
      session.playT0 = Date.now();
      updateStats(g => { g.sec += dtSec; });
      sendOptionalBeacon('exit', { sec: dtSec, stage: session.maxStage, done: session.completed ? 1 : 0 });
    };
    addEventListener('pagehide', flush);
    document.addEventListener('visibilitychange', () => { if (document.hidden) flush(); });
  }

  /* ================= 3. PEREKAM KLIP VIRAL 10 DETIK TERAKHIR (LOKAL WEBM) ================= */
  const Clip = (() => {
    let active = false, rec = null, compCv = null, compG = null, rafId = 0, chunks = [], mime = '';
    const MAX_CHUNKS = 10; // ~10 detik (1 dtk/chunk)

    function pickCanvas() {
      const gl = document.getElementById('cvgl');
      if (gl && getComputedStyle(gl).display !== 'none' && gl.width > 16) return gl;
      const cv = document.getElementById('cv');
      if (cv && cv.width > 16) return cv;
      return document.querySelector('canvas');
    }

    function drawFrame() {
      if (!active || !compCv || !compG) return;
      rafId = requestAnimationFrame(drawFrame);
      const src = pickCanvas();
      if (!src || !src.width || !src.height) return;
      try {
        compG.fillStyle = '#070605';
        compG.fillRect(0, 0, compCv.width, compCv.height);
        compG.drawImage(src, 0, 0, compCv.width, compCv.height);
        const vm = document.getElementById('vm');
        if (vm && vm !== src && vm.width > 0 && getComputedStyle(vm).display !== 'none') {
          compG.drawImage(vm, 0, 0, compCv.width, compCv.height);
        }
        // Subtle cinema watermark
        compG.fillStyle = 'rgba(235,222,196,0.58)';
        compG.font = '600 13px system-ui, sans-serif';
        compG.textAlign = 'right';
        compG.fillText(`warungindie.com · ${CFG ? CFG.title : ''}`, compCv.width - 14, compCv.height - 12);
      } catch (e) { /* canvas tainted or mid-resize */ }
    }

    function supported() {
      return typeof MediaRecorder !== 'undefined' && typeof HTMLCanvasElement !== 'undefined' && !!HTMLCanvasElement.prototype.captureStream;
    }

    function start() {
      if (active) return true;
      if (!supported()) {
        showLoadProgress(getLang() === 'en' ? 'Clip recording not supported in this browser' : 'Rekam klip belum didukung peramban ini', false);
        setTimeout(() => showLoadProgress('', true), 2200);
        return false;
      }
      const src = pickCanvas();
      if (!src) {
        showLoadProgress(getLang() === 'en' ? 'No game canvas to record yet' : 'Belum ada layar gim untuk direkam', false);
        setTimeout(() => showLoadProgress('', true), 2000);
        return false;
      }
      compCv = document.createElement('canvas');
      compCv.width = 720; compCv.height = 450;
      compG = compCv.getContext('2d');
      chunks = [];
      mime = ['video/webm;codecs=vp9', 'video/webm;codecs=vp8', 'video/webm'].find(m => MediaRecorder.isTypeSupported(m)) || '';
      try {
        const stream = compCv.captureStream(24);
        rec = mime ? new MediaRecorder(stream, { mimeType: mime, videoBitsPerSecond: 1800000 }) : new MediaRecorder(stream);
        rec.ondataavailable = e => {
          if (e.data && e.data.size > 0) {
            chunks.push(e.data);
            if (chunks.length > MAX_CHUNKS + 1) chunks.splice(1, chunks.length - (MAX_CHUNKS + 1)); // keep header chunk[0] + last 10s
          }
        };
        active = true;
        drawFrame();
        rec.start(1000);
        syncDockState();
        showLoadProgress(getLang() === 'en' ? '10s Clip Buffer ON' : 'Rekam 10 dtk AKTIF', false);
        setTimeout(() => showLoadProgress('', true), 1800);
        return true;
      } catch (e) {
        stop();
        return false;
      }
    }

    function stop() {
      active = false;
      cancelAnimationFrame(rafId);
      if (rec && rec.state !== 'inactive') { try { rec.stop(); } catch (e) { } }
      rec = null;
      syncDockState();
    }

    function save() {
      if (!chunks.length) {
        if (!active) start();
        return false;
      }
      try {
        const blob = new Blob(chunks, { type: mime || 'video/webm' });
        const url = URL.createObjectURL(blob);
        const a = document.createElement('a');
        a.href = url;
        a.download = `warungindie-${GAME_ID || 'klip'}-10s.webm`;
        document.body.appendChild(a); a.click(); a.remove();
        setTimeout(() => URL.revokeObjectURL(url), 5000);
        showLoadProgress(getLang() === 'en' ? 'Last 10s clip saved (.webm)' : 'Klip 10 dtk tersimpan (.webm)', false);
        setTimeout(() => showLoadProgress('', true), 2200);
        return true;
      } catch (e) { return false; }
    }

    return { start, stop, save, supported, get active() { return active; }, get ready() { return chunks.length > 0; } };
  })();

  /* ================= 4. MODE STREAMER ================= */
  let streamBadge = null;
  function applyStreamerMode() {
    if (!CFG) return;
    const on = getStreamer();
    const nm = document.getElementById('nm');
    if (nm && on) {
      if (!nm.dataset.wiOrig) nm.dataset.wiOrig = nm.value;
      nm.value = GAME_ID === 'malam-ketujuh' ? 'Cucu' : 'Penjaga';
      nm.type = 'password';
    } else if (nm && !on && nm.type === 'password') {
      nm.type = 'text';
      if (nm.dataset.wiOrig !== undefined) nm.value = nm.dataset.wiOrig;
    }
    if (on) {
      if (!streamBadge) {
        streamBadge = document.createElement('div');
        streamBadge.id = 'wi-stream';
        document.body.appendChild(streamBadge);
      }
      streamBadge.hidden = false;
      updateStreamerHUD();
    } else if (streamBadge) {
      streamBadge.hidden = true;
    }
    syncDockState();
  }

  function updateStreamerHUD() {
    if (!streamBadge || streamBadge.hidden || !CFG) return;
    const p = getProgress(CFG);
    const name = getLang() === 'en' ? CFG.enTitle : CFG.title;
    const stage = session.maxStage ? ` · ${session.maxStage}` : '';
    streamBadge.innerHTML = `<i></i><b>${name}</b>${stage} <span>${p.count}/${p.total} · #${TODAY_STR}</span>`;
  }

  /* ================= 5. KARTU HASIL PNG 1080x1350 & TEKS ================= */
  function captureLatestGamePhoto() {
    const img = document.querySelector('#foto img');
    if (img && img.src && img.complete && img.naturalWidth > 0) return img;
    const fc = document.querySelector('#foto canvas, #akhir canvas');
    if (fc && fc.width > 20 && fc.height > 20) return fc;
    return null;
  }
  function wrapLines(ctx, text, maxW) {
    const words = String(text || '').split(/\s+/), lines = []; let cur = '';
    for (const w of words) { const test = cur ? cur + ' ' + w : w; if (ctx.measureText(test).width <= maxW || !cur) cur = test; else { lines.push(cur); cur = w; } }
    if (cur) lines.push(cur); return lines;
  }
  function detectActiveEndingLabel() {
    for (const sel of ['#akhir h2', '#pEnd h2', '#card h2', '#layarAkhir h2']) {
      const el = document.querySelector(sel);
      if (el && el.offsetParent !== null && el.textContent.trim()) return el.textContent.trim();
    }
    return '';
  }
  function buildShareText(cfg) {
    const p = getProgress(cfg), en = getLang() === 'en', endTitle = detectActiveEndingLabel();
    const blocks = Array.from({ length: cfg.total }, (_, i) => i < p.count ? '🟥' : '⬛').join('');
    const lines = [
      `🕯️ ${en ? cfg.enTitle : cfg.title} — WarungIndie`,
      endTitle ? (en ? `Ending: ${endTitle}` : `Akhir sesi: ${endTitle}`) : (en ? `Archive unlocked: ${p.count}/${cfg.total} endings` : `Arsip terbuka: ${p.count}/${cfg.total} akhir`),
      `${blocks} (${p.count}/${cfg.total})`
    ];
    if (p.daily && typeof p.daily === 'object') {
      const sc = p.daily.ok ?? p.daily.benar ?? p.daily.skor;
      if (sc !== undefined) lines.push(en ? `Daily challenge: ${sc}` : `Tantangan harian: ${sc}`);
    }
    const base = /^https?:$/i.test(location.protocol) ? location.href.split('#')[0].split('?')[0] : `https://warungindie.com/${GAME_ID}/`;
    lines.push((en ? 'Dare to play? ' : 'Berani coba? ') + base);
    return lines.join('\n');
  }

  function renderShareCardCanvas(cfg) {
    const W = 1080, H = 1350, cv = document.createElement('canvas');
    cv.width = W; cv.height = H;
    const g = cv.getContext('2d'), isLight = cfg.style === 'daylight', p = getProgress(cfg), endTitle = detectActiveEndingLabel();
    g.fillStyle = cfg.bg; g.fillRect(0, 0, W, H);
    const rg = g.createRadialGradient(W * 0.5, H * 0.34, 60, W * 0.5, H * 0.5, H * 0.72);
    rg.addColorStop(0, isLight ? 'rgba(255,244,210,0.45)' : cfg.acc + '2e');
    rg.addColorStop(1, isLight ? 'rgba(130,108,74,0.38)' : 'rgba(0,0,0,0.72)');
    g.fillStyle = rg; g.fillRect(0, 0, W, H);
    g.strokeStyle = isLight ? 'rgba(110,92,66,0.6)' : 'rgba(220,205,180,0.22)'; g.lineWidth = 3;
    g.strokeRect(46, 46, W - 92, H - 92);
    g.fillStyle = cfg.acc; g.fillRect(46, 46, W - 92, 10);
    g.fillStyle = cfg.acc; g.font = 'bold 26px system-ui, sans-serif';
    g.fillText(cfg.sub, 92, 132);
    g.save(); g.translate(W - 220, 128); g.rotate(-0.07);
    g.strokeStyle = cfg.acc; g.lineWidth = 3; g.strokeRect(-125, -34, 250, 56);
    g.fillStyle = cfg.acc; g.font = 'bold 22px Consolas, monospace'; g.textAlign = 'center';
    g.fillText(cfg.stamp, 0, 2); g.restore(); g.textAlign = 'left';
    g.fillStyle = cfg.ink; g.font = '700 84px Georgia, serif';
    let y = 250;
    for (const line of wrapLines(g, getLang() === 'en' ? cfg.enTitle : cfg.title, W - 184)) { g.fillText(line, 92, y); y += 94; }
    const boxY = y + 20, boxH = 540;
    g.fillStyle = cfg.paper; g.fillRect(92, boxY, W - 184, boxH);
    g.strokeStyle = isLight ? 'rgba(110,92,66,0.5)' : 'rgba(255,240,210,0.18)'; g.lineWidth = 2;
    g.strokeRect(92, boxY, W - 184, boxH);
    const shot = captureLatestGamePhoto();
    if (shot && (cfg.style === 'polaroid' || cfg.style === 'dossier')) {
      const pad = 28, fw = W - 184 - pad * 2, fh = boxH - 110;
      const ratio = Math.min(fw / (shot.naturalWidth || shot.width), fh / (shot.naturalHeight || shot.height));
      const dw = (shot.naturalWidth || shot.width) * ratio, dh = (shot.naturalHeight || shot.height) * ratio;
      g.fillStyle = '#0d0b0a'; g.fillRect(92 + pad, boxY + pad, fw, fh);
      g.drawImage(shot, 92 + pad + (fw - dw) / 2, boxY + pad + (fh - dh) / 2, dw, dh);
      g.fillStyle = '#2b2016'; g.font = 'italic 28px Georgia, serif'; g.textAlign = 'center';
      g.fillText(endTitle || `Rekaman Arsip — ${cfg.title}`, W / 2, boxY + boxH - 32); g.textAlign = 'left';
    } else {
      const textOnPaper = (cfg.style === 'dossier' || cfg.style === 'polaroid' || cfg.style === 'daylight') ? '#241b13' : cfg.ink;
      const subOnPaper = (cfg.style === 'dossier' || cfg.style === 'polaroid' || cfg.style === 'daylight') ? '#5d4d3a' : 'rgba(232,222,202,0.72)';
      g.fillStyle = subOnPaper; g.font = 'bold 24px Consolas, monospace';
      g.fillText(getLang() === 'en' ? 'NIGHT ARCHIVE RECORD' : 'CATATAN ARSIP MALAM', 136, boxY + 76);
      g.fillStyle = textOnPaper; g.font = '700 54px Georgia, serif';
      let ty = boxY + 165;
      const headline = endTitle ? `“${endTitle}”` : (p.count > 0 ? `${p.count} / ${cfg.total} ${getLang() === 'en' ? 'Endings' : 'Akhir'}` : (getLang() === 'en' ? 'Archive Opened' : 'Arsip Dibuka'));
      for (const line of wrapLines(g, headline, W - 272)) { g.fillText(line, 136, ty); ty += 66; }
      const blkY = boxY + 340, blkGap = 18;
      const blkW = Math.min(92, Math.floor((W - 272 - blkGap * (cfg.total - 1)) / cfg.total));
      for (let i = 0; i < cfg.total; i++) {
        g.fillStyle = i < p.count ? cfg.acc : (isLight ? 'rgba(90,74,52,0.2)' : 'rgba(255,255,255,0.12)');
        g.fillRect(136 + i * (blkW + blkGap), blkY, blkW, 24);
      }
      g.fillStyle = subOnPaper; g.font = '26px system-ui, sans-serif';
      const metaLine = [`${p.count}/${cfg.total}`, session.maxStage || '', new Date().toLocaleDateString(getLang() === 'en' ? 'en-US' : 'id-ID', { day: 'numeric', month: 'short', year: 'numeric' })].filter(Boolean).join('  ·  ');
      g.fillText(metaLine, 136, boxY + 422);
    }
    const footY = H - 150;
    g.strokeStyle = isLight ? 'rgba(110,92,66,0.45)' : 'rgba(220,205,180,0.22)'; g.lineWidth = 2;
    g.beginPath(); g.moveTo(92, footY); g.lineTo(W - 92, footY); g.stroke();
    g.fillStyle = cfg.ink; g.font = '700 34px system-ui, sans-serif';
    g.fillText('WARUNGINDIE.COM', 92, footY + 58);
    g.fillStyle = isLight ? '#5c4b36' : 'rgba(230,220,200,0.68)'; g.font = '24px Consolas, monospace'; g.textAlign = 'right';
    g.fillText(`/${GAME_ID}/`, W - 92, footY + 56); g.textAlign = 'left';
    return cv;
  }

  function downloadShareCard(btn) {
    if (!CFG) return;
    const cv = renderShareCardCanvas(CFG), fname = `warungindie-${GAME_ID}.png`;
    const flashBtn = txt => { if (!btn) return; const old = btn.textContent; btn.textContent = txt; setTimeout(() => { btn.textContent = old; }, 1900); };
    const triggerDownload = blob => { const url = URL.createObjectURL(blob), a = document.createElement('a'); a.href = url; a.download = fname; document.body.appendChild(a); a.click(); a.remove(); setTimeout(() => URL.revokeObjectURL(url), 4000); };
    const saveBlob = blob => {
      if (!blob) return;
      if (navigator.canShare && navigator.share) {
        try {
          const file = new File([blob], fname, { type: 'image/png' });
          if (navigator.canShare({ files: [file] })) { navigator.share({ title: CFG.title, text: buildShareText(CFG), files: [file] }).catch(() => triggerDownload(blob)); flashBtn(getLang() === 'en' ? 'Shared' : 'Dibagikan'); return; }
        } catch (e) { }
      }
      triggerDownload(blob); flashBtn(getLang() === 'en' ? 'PNG Saved' : 'PNG Tersimpan');
    };
    if (cv.toBlob) cv.toBlob(saveBlob, 'image/png');
    else { const a = document.createElement('a'); a.href = cv.toDataURL('image/png'); a.download = fname; document.body.appendChild(a); a.click(); a.remove(); flashBtn('PNG OK'); }
  }

  function copyShareText(btn) {
    if (!CFG) return;
    const txt = buildShareText(CFG);
    const done = () => { if (!btn) return; const old = btn.textContent; btn.textContent = getLang() === 'en' ? 'Copied' : 'Tersalin'; setTimeout(() => { btn.textContent = old; }, 1800); };
    if (navigator.clipboard && window.isSecureContext) navigator.clipboard.writeText(txt).then(done, () => fallbackCopy(txt, done));
    else fallbackCopy(txt, done);
  }
  function fallbackCopy(txt, cb) { const ta = document.createElement('textarea'); ta.value = txt; ta.style.cssText = 'position:fixed;opacity:0'; document.body.appendChild(ta); ta.select(); try { document.execCommand('copy'); } catch (e) { } ta.remove(); cb(); }

  /* ================= 6. GALERI AKHIR + KLIP 10 DTK + STATISTIK KOMUNITAS ================= */
  let galModal = null;
  function openGallery() {
    if (!CFG) return;
    injectStyles();
    if (!galModal) {
      galModal = document.createElement('div');
      galModal.id = 'wi-gal';
      galModal.setAttribute('role', 'dialog');
      galModal.setAttribute('aria-modal', 'true');
      galModal.addEventListener('click', e => { if (e.target === galModal) galModal.classList.remove('on'); });
      document.body.appendChild(galModal);
    }
    const p = getProgress(CFG), en = getLang() === 'en', comm = communityCache && communityCache.endings ? communityCache.endings : null;
    const totalRuns = comm ? Object.values(comm).reduce((a, b) => a + b, 0) : 0;
    const items = (CFG.endList || []).map(([id, title, hint], idx) => {
      const ok = p.unlocked.includes(id) || (p.count > 0 && idx < p.count && !CFG.endList.some(([eid]) => p.unlocked.includes(eid)));
      const pct = ok && totalRuns >= 5 && comm[id] ? ` · ${Math.max(1, Math.round((comm[id] / totalRuns) * 100))}% ${en ? 'players' : 'pemain'}` : '';
      return `<li class="${ok ? 'ok' : ''}"><b>${ok ? title : (en ? 'Locked' : 'Terkunci')}<em>${pct}</em></b><span>${ok ? (en ? 'Unlocked' : 'Terbuka') : hint}</span></li>`;
    }).join('');
    const clipLbl = Clip.ready ? (en ? 'Save Last 10s Clip' : 'Simpan Klip 10 dtk') : Clip.active ? (en ? 'Recording 10s…' : 'Merekam 10 dtk…') : (en ? 'Enable 10s Clip' : 'Aktifkan Klip 10 dtk');
    galModal.innerHTML = `<div class="wi-box">
      <div class="wi-box-hd"><h3>${en ? CFG.enTitle : CFG.title}</h3><span>${p.count}/${p.total}</span></div>
      <ul class="wi-list">${items}</ul>
      <div class="wi-row">
        <button type="button" class="wi-pill" id="wiGalPng">${en ? 'Result Card (PNG)' : 'Kartu PNG'}</button>
        <button type="button" class="wi-pill" id="wiGalClip">${clipLbl}</button>
        <button type="button" class="wi-pill" id="wiGalTxt">${en ? 'Copy' : 'Salin'}</button>
        <button type="button" class="wi-pill ghost" id="wiGalClose">${en ? 'Close' : 'Tutup'}</button>
      </div>
    </div>`;
    galModal.querySelector('#wiGalPng').onclick = e => downloadShareCard(e.target);
    galModal.querySelector('#wiGalClip').onclick = () => { if (Clip.ready) Clip.save(); else if (Clip.active) Clip.stop(); else Clip.start(); openGallery(); };
    galModal.querySelector('#wiGalTxt').onclick = e => copyShareText(e.target);
    galModal.querySelector('#wiGalClose').onclick = () => galModal.classList.remove('on');
    galModal.classList.add('on');
  }

  /* ================= 7. BILINGUAL ID / EN ================= */
  let enLoading = false, obs = null;
  function loadEnDict(cb) {
    if (window.WARUNG_EN) { cb(); return; }
    if (enLoading) { setTimeout(() => loadEnDict(cb), 80); return; }
    enLoading = true;
    const s = document.createElement('script');
    s.src = (GAME_ID ? '../warung-en.js' : './warung-en.js');
    s.onload = () => { enLoading = false; cb(); };
    s.onerror = () => { enLoading = false; };
    document.head.appendChild(s);
  }
  function translateText(raw) {
    const dict = window.WARUNG_EN;
    if (!dict || !raw) return raw;
    const trimmed = raw.trim();
    if (!trimmed) return raw;
    if (dict.exact[trimmed]) return raw.replace(trimmed, dict.exact[trimmed]);
    let out = raw;
    for (const [re, rep] of dict.patterns) out = out.replace(re, rep);
    return out;
  }
  function applyLangToSubtree(root, toEn) {
    if (!root) return;
    const walker = document.createTreeWalker(root, NodeFilter.SHOW_TEXT, {
      acceptNode(n) {
        const p = n.parentElement;
        if (!p || /^(SCRIPT|STYLE|NOSCRIPT|TEXTAREA|CODE)$/.test(p.tagName)) return NodeFilter.FILTER_REJECT;
        return n.nodeValue && n.nodeValue.trim() ? NodeFilter.FILTER_ACCEPT : NodeFilter.FILTER_SKIP;
      }
    });
    const nodes = []; let cur; while ((cur = walker.nextNode())) nodes.push(cur);
    for (const n of nodes) {
      if (toEn) {
        if (n._wiOrig === undefined) n._wiOrig = n.nodeValue;
        const tr = translateText(n._wiOrig);
        if (tr !== n.nodeValue) n.nodeValue = tr;
      } else if (n._wiOrig !== undefined && n.nodeValue !== n._wiOrig) n.nodeValue = n._wiOrig;
    }
  }
  function syncGameLanguage() {
    if (!GAME_ID) return;
    const toEn = getLang() === 'en';
    document.documentElement.lang = toEn ? 'en' : 'id';
    syncDockState();
    if (toEn) {
      loadEnDict(() => {
        applyLangToSubtree(document.body, true);
        if (!obs) {
          obs = new MutationObserver(muts => {
            if (getLang() !== 'en') return;
            for (const m of muts) {
              if (m.type === 'characterData' && m.target.nodeType === 3) {
                const n = m.target, p = n.parentElement;
                if (!p || /^(SCRIPT|STYLE|TEXTAREA)$/.test(p.tagName)) continue;
                const val = n.nodeValue;
                if (val && val !== n._wiLastOut) { n._wiOrig = val; const tr = translateText(val); n._wiLastOut = tr; if (tr !== val) n.nodeValue = tr; }
              } else if (m.type === 'childList') {
                m.addedNodes.forEach(an => {
                  if (an.nodeType === 1) applyLangToSubtree(an, true);
                  else if (an.nodeType === 3 && an.nodeValue?.trim()) { an._wiOrig = an.nodeValue; const tr = translateText(an._wiOrig); an._wiLastOut = tr; if (tr !== an.nodeValue) an.nodeValue = tr; }
                });
              }
            }
          });
          obs.observe(document.body, { childList: true, subtree: true, characterData: true });
        }
      });
    } else {
      if (obs) { obs.disconnect(); obs = null; }
      applyLangToSubtree(document.body, false);
    }
    updateStreamerHUD();
  }

  /* ================= 8. 12 MEDALI ANTOLOGI + HAPTIK + DETEKSI STIK + FOLEY UI ================= */
  const MEDAL_DEFS = [
    { id: 'first_night', tier: 'bronze', idN: 'Malam Pertama', enN: 'First Night', idD: 'Tamatkan 1 judul mana saja.', enD: 'Clear any 1 title.', test: s => s.cleared >= 1 },
    { id: 'watch_hall', tier: 'bronze', idN: 'Penjaga Ambang', enN: 'Threshold Keeper', idD: 'Buka akhir di Malam Ketujuh atau Pos Ronda.', enD: 'Unlock an ending in Malam Ketujuh or Pos Ronda.', test: s => (s.byId['malam-ketujuh'] || 0) > 0 || (s.byId['pos-ronda'] || 0) > 0 },
    { id: 'lens_eye', tier: 'bronze', idN: 'Mata Lensa', enN: 'Through the Lens', idD: 'Buka akhir di Foto Arwah atau Ruang Pantau.', enD: 'Unlock an ending in Foto Arwah or Ruang Pantau.', test: s => (s.byId['foto-arwah'] || 0) > 0 || (s.byId['ruang-pantau'] || 0) > 0 },
    { id: 'daily_run', tier: 'bronze', idN: 'Penantang Harian', enN: 'Daily Challenger', idD: 'Selesaikan minimal 1 Tantangan Harian.', enD: 'Complete at least 1 Daily Challenge.', test: s => s.dailyCount >= 1 },
    { id: 'three_nights', tier: 'silver', idN: 'Penjelajah Gelap', enN: 'Night Walker', idD: 'Tamatkan 3 judul berbeda.', enD: 'Clear 3 different titles.', test: s => s.cleared >= 3 },
    { id: 'lereng_sewu', tier: 'silver', idN: 'Gema Lereng Sewu', enN: 'Lereng Sewu Echo', idD: 'Tamatkan Musim Giling, Langsir, & Sumur Tua.', enD: 'Clear Musim Giling, Langsir & Sumur Tua.', test: s => (s.byId['pabrik-gula'] || 0) > 0 && (s.byId['langsir'] || 0) > 0 && (s.byId['sumur-tua'] || 0) > 0 },
    { id: 'hour_0333', tier: 'silver', idN: 'Pukul 03.33 WIB', enN: '03:33 AM', idD: 'Tamatkan Masih Mengetik & Dalang Terakhir.', enD: 'Clear Masih Mengetik & Dalang Terakhir.', test: s => (s.byId['grup-keluarga'] || 0) > 0 && (s.byId['dalang-terakhir'] || 0) > 0 },
    { id: 'archive_20', tier: 'silver', idN: 'Kolektor Arsip', enN: 'Archive Collector', idD: 'Buka 20 dari 70 akhir antologi.', enD: 'Unlock 20 of 70 anthology endings.', test: s => s.totalEnds >= 20 },
    { id: 'trilogy_flag', tier: 'gold', idN: 'Trilogi Unggulan', enN: 'Flagship Trilogy', idD: 'Tamatkan Sketsa, Raga, & Jamuan.', enD: 'Clear Sketsa, Raga & Jamuan.', test: s => (s.byId['sketsa'] || 0) > 0 && (s.byId['raga'] || 0) > 0 && (s.byId['jamuan'] || 0) > 0 },
    { id: 'archive_45', tier: 'gold', idN: 'Penjaga Dua Dunia', enN: 'Keeper of Two Worlds', idD: 'Buka 45 dari 70 akhir antologi.', enD: 'Unlock 45 of 70 anthology endings.', test: s => s.totalEnds >= 45 },
    { id: 'all_14', tier: 'gold', idN: 'Saksi Empat Belas Malam', enN: 'Witness of 14 Nights', idD: 'Tamatkan seluruh 14 judul antologi.', enD: 'Clear all 14 anthology titles.', test: s => s.cleared >= 14 },
    { id: 'platinum_70', tier: 'platinum', idN: 'Arsip Paripurna', enN: 'Complete Archive', idD: 'Buka seluruh 70 akhir di antologi.', enD: 'Unlock all 70 anthology endings.', test: s => s.totalEnds >= 70 }
  ];

  function computeMedals() {
    let totalEnds = 0, cleared = 0, dailyCount = 0; const byId = {};
    for (const id in CATALOG) {
      const p = getProgress(CATALOG[id]);
      byId[id] = p.count; totalEnds += p.count;
      if (p.count > 0) cleared++;
      if (p.daily) dailyCount++;
    }
    const snap = { totalEnds, cleared, dailyCount, byId };
    return MEDAL_DEFS.map(m => ({ ...m, unlocked: !!m.test(snap) }));
  }

  let medalToastEl = null, medalQueue = [], medalBusy = false;
  function showMedalToast(m) {
    medalQueue.push(m);
    if (medalBusy) return;
    const next = () => {
      const cur = medalQueue.shift();
      if (!cur) { medalBusy = false; return; }
      medalBusy = true; injectStyles();
      if (!medalToastEl) {
        medalToastEl = document.createElement('div');
        medalToastEl.id = 'wi-medal-toast';
        medalToastEl.setAttribute('role', 'status'); medalToastEl.setAttribute('aria-live', 'polite');
        document.body.appendChild(medalToastEl);
      }
      const en = getLang() === 'en';
      const tierTxt = { bronze: en ? 'BRONZE' : 'PERUNGGU', silver: en ? 'SILVER' : 'PERAK', gold: en ? 'GOLD' : 'EMAS', platinum: en ? 'PLATINUM' : 'PLATINA' }[cur.tier] || '';
      medalToastEl.className = 'wi-mt-' + cur.tier;
      medalToastEl.innerHTML = `<span class="wi-mt-icon">◆</span><div><small>${en ? 'MEDAL' : 'MEDALI'} · ${tierTxt}</small><b>${en ? cur.enN : cur.idN}</b></div>`;
      requestAnimationFrame(() => medalToastEl.classList.add('on'));
      haptic(0.28, 0.14, 95);
      setTimeout(() => { if (medalToastEl) medalToastEl.classList.remove('on'); setTimeout(next, 420); }, 3800);
    };
    next();
  }
  function checkNewMedals(silentInit = false) {
    const seen = readJSON('wi_medals_seen', null), list = computeMedals(), unlockedIds = list.filter(m => m.unlocked).map(m => m.id);
    if (seen === null && silentInit) { writeJSON('wi_medals_seen', unlockedIds); return list; }
    const prev = Array.isArray(seen) ? seen : [];
    const newly = list.filter(m => m.unlocked && !prev.includes(m.id));
    if (newly.length) { writeJSON('wi_medals_seen', [...new Set([...prev, ...unlockedIds])]); if (!silentInit) newly.forEach(showMedalToast); }
    return list;
  }

  let lastHaptic = 0, lastUiTick = 0;
  function haptic(weak = 0.25, strong = 0.15, ms = 60) {
    const nowT = Date.now(); if (nowT - lastHaptic < 45) return;
    if (typeof window.opt === 'object' && window.opt && (window.opt.shake === false || window.opt.soft)) return;
    if (typeof window.ATUR === 'object' && window.ATUR && (window.ATUR.getar === false || window.ATUR.lembut)) return;
    lastHaptic = nowT;
    const dur = Math.max(15, Math.min(350, ms | 0));
    try {
      const gps = navigator.getGamepads ? navigator.getGamepads() : [];
      for (const gp of gps) {
        if (!gp || !gp.connected) continue;
        const va = gp.vibrationActuator;
        if (va && typeof va.playEffect === 'function') {
          va.playEffect('dual-rumble', { startDelay: 0, duration: dur, weakMagnitude: Math.min(1, Math.max(0, weak)), strongMagnitude: Math.min(1, Math.max(0, strong)) }).catch(() => { });
          return;
        }
      }
    } catch (e) { }
    if (navigator.vibrate && typeof matchMedia === 'function' && matchMedia('(pointer:coarse)').matches) {
      try { navigator.vibrate(Math.min(120, Math.max(8, Math.round(dur * 0.45)))); } catch (e) { }
    }
  }
  function detectPadType(gp) {
    const id = String((gp && gp.id) || '').toLowerCase();
    if (/playstation|dualshock|dualsense|sony|054c/.test(id)) return 'ps';
    if (/nintendo|joy-con|pro controller|057e/.test(id)) return 'nin';
    return 'xbox';
  }
  function getActivePadType() {
    try { for (const gp of (navigator.getGamepads ? navigator.getGamepads() : [])) if (gp && gp.connected) return detectPadType(gp); } catch (e) { }
    return document.documentElement.dataset.pad || 'xbox';
  }
  addEventListener('gamepadconnected', e => {
    const t = detectPadType(e.gamepad); document.documentElement.dataset.pad = t;
    const label = t === 'ps' ? 'PlayStation' : t === 'nin' ? 'Nintendo' : 'Gamepad';
    showLoadProgress(getLang() === 'en' ? `${label} connected` : `${label} terhubung`, false);
    haptic(0.22, 0.1, 65);
    setTimeout(() => showLoadProgress('', true), 2000);
  });

  function playUiFoley(kind = 'click') {
    const t = Date.now();
    if (kind === 'hover' && t - lastUiTick < 85) return;
    if (kind !== 'hover' && t - lastUiTick < 40) return;
    lastUiTick = t;
    try {
      if (typeof Snd !== 'undefined' && Snd && typeof Snd.ui === 'function') { Snd.ui(kind); return; }
      if (typeof window.Snd === 'object' && window.Snd && typeof window.Snd.ui === 'function') { window.Snd.ui(kind); return; }
      if (typeof BUNYI !== 'undefined' && BUNYI && typeof BUNYI.ui === 'function') { BUNYI.ui(kind); return; }
      if (typeof window.BUNYI === 'object' && window.BUNYI && typeof window.BUNYI.ui === 'function') { window.BUNYI.ui(kind); return; }
    } catch (e) { }
  }
  const UI_SCOPES = '#menu,#pause,#jeda,#layarMenu,#layarJeda,#akhir,#layarAkhir,#wi-gal,#wi-dock';
  document.addEventListener('pointerenter', e => {
    const el = e.target && e.target.closest && e.target.closest('button,a,select');
    if (el && el.closest(UI_SCOPES)) playUiFoley('hover');
  }, true);
  document.addEventListener('click', e => {
    const el = e.target && e.target.closest && e.target.closest('button,a');
    if (!el || !el.closest(UI_SCOPES)) return;
    const txt = (el.textContent || el.getAttribute('aria-label') || '').toLowerCase();
    playUiFoley(/kembali|tutup|batal|back|close|cancel/.test(txt) ? 'back' : 'click');
  }, true);

  /* ================= 9. IKON DOCK SUDUT MINIMALIS (GAYA KONSOLE AAA) ================= */
  const ICONS = {
    home: '<svg viewBox="0 0 20 20" fill="none" stroke="currentColor" stroke-width="1.5"><path d="M3.5 9.2L10 3.5l6.5 5.7M5.5 8.5v7.5h9V8.5"/></svg>',
    trophy: '<svg viewBox="0 0 20 20" fill="none" stroke="currentColor" stroke-width="1.5"><path d="M10 3l2.2 4.5 5 .7-3.6 3.5.9 4.9L10 14.3 5.5 16.6l.9-4.9-3.6-3.5 5-.7z"/></svg>',
    clip: '<svg viewBox="0 0 20 20" fill="none" stroke="currentColor" stroke-width="1.5"><rect x="3" y="5" width="10.5" height="10" rx="1.5"/><path d="M13.5 8.5l3.5-2v7l-3.5-2"/></svg>',
    share: '<svg viewBox="0 0 20 20" fill="none" stroke="currentColor" stroke-width="1.5"><path d="M10 3v9M6.5 6.5L10 3l3.5 3.5M4 12.5v3.5h12v-3.5"/></svg>',
    stream: '<svg viewBox="0 0 20 20" fill="none" stroke="currentColor" stroke-width="1.5"><circle cx="10" cy="10" r="3.2" fill="currentColor"/><circle cx="10" cy="10" r="6.8" stroke-dasharray="3 2.5"/></svg>'
  };

  function injectStyles() {
    if (document.getElementById('wi-css')) return;
    const st = document.createElement('style');
    st.id = 'wi-css';
    const isLight = CFG && CFG.style === 'daylight';
    st.textContent = `
#wi-dock{position:fixed!important;left:auto!important;top:auto!important;right:max(16px,env(safe-area-inset-right))!important;bottom:max(16px,env(safe-area-inset-bottom))!important;width:auto!important;height:auto!important;min-height:0!important;z-index:8600;display:inline-flex!important;align-items:center;justify-content:flex-end;gap:6px;padding:5px 7px;background:${isLight ? 'rgba(246,238,220,.82)' : 'rgba(10,9,8,.68)'};border:1px solid ${isLight ? 'rgba(116,92,62,.35)' : 'rgba(200,162,92,.26)'};backdrop-filter:blur(8px);-webkit-backdrop-filter:blur(8px);transition:opacity .28s ease,transform .28s ease}
#wi-dock.in-play{opacity:0!important;pointer-events:none!important;transform:translateY(8px)}
.wi-ic{position:relative;display:inline-flex!important;align-items:center;justify-content:center;width:32px!important;height:32px!important;min-width:32px!important;padding:0!important;margin:0!important;border:1px solid transparent!important;background:transparent!important;color:${isLight ? '#4b3b28' : '#cfc2a6'}!important;text-decoration:none!important;cursor:pointer!important;font:600 11px/1 system-ui,sans-serif!important;letter-spacing:.06em;transition:color .15s,border-color .15s,background .15s}
.wi-ic svg{width:17px;height:17px;display:block}
.wi-ic:hover,.wi-ic:focus-visible{color:${isLight ? '#8f261c' : '#f4d998'}!important;border-color:${isLight ? 'rgba(143,38,28,.4)' : 'rgba(200,155,75,.55)'}!important;background:${isLight ? 'rgba(143,38,28,.08)' : 'rgba(200,155,75,.12)'}!important;outline:none!important}
.wi-ic.on{color:#f0c368!important;border-color:rgba(216,163,74,.55)!important;background:rgba(163,50,38,.28)!important}
.wi-ic.rec::after{content:"";position:absolute;top:4px;right:4px;width:6px;height:6px;border-radius:50%;background:#d84030;box-shadow:0 0 6px #d84030}
.wi-row{display:flex;flex-wrap:wrap;gap:8px;margin-top:14px}
.wi-pill{display:inline-flex!important;align-items:center;gap:6px;width:auto!important;font:500 13px/1.2 system-ui,sans-serif!important;letter-spacing:.04em;padding:7px 13px!important;margin:0!important;border:1px solid rgba(200,162,92,.36)!important;background:rgba(18,14,11,.9)!important;color:#efe4cc!important;text-decoration:none!important;cursor:pointer!important;transition:background .15s,border-color .15s}
.wi-pill:hover,.wi-pill:focus-visible{background:#9b2d22!important;border-color:#c94335!important;color:#fff8ea!important;outline:none!important}
.wi-pill.ghost{background:transparent!important;border-color:rgba(220,206,180,.22)!important;color:#b8ab92!important}
.wi-load{position:fixed;left:50%;bottom:max(18px,env(safe-area-inset-bottom));transform:translateX(-50%);z-index:9999;background:rgba(10,9,8,.92);color:#ede2ca;border:1px solid rgba(200,155,75,.45);padding:6px 14px;font:12.5px/1.3 system-ui,sans-serif;letter-spacing:.03em;pointer-events:none;transition:opacity .35s;box-shadow:0 8px 28px rgba(0,0,0,.65)}
.wi-load.off{opacity:0}
#wi-stream{position:fixed;right:max(14px,env(safe-area-inset-right));top:max(12px,env(safe-area-inset-top));z-index:8800;pointer-events:none;display:flex;align-items:center;gap:7px;background:rgba(10,9,8,.72);border:1px solid rgba(200,155,75,.34);padding:4px 10px;font:11.5px/1.2 system-ui,sans-serif;color:#ebe0c8;backdrop-filter:blur(4px)}
#wi-stream[hidden]{display:none!important}
#wi-stream i{display:inline-block;width:6px;height:6px;border-radius:50%;background:#c84333}
#wi-stream span{color:#b4a790;font-family:Consolas,monospace;font-size:10.5px}
#wi-gal{position:fixed;inset:0;z-index:9500;display:none;align-items:center;justify-content:center;background:rgba(4,3,3,.82);padding:18px;backdrop-filter:blur(5px)}
#wi-gal.on{display:flex}
.wi-box{width:min(480px,94vw);max-height:84dvh;overflow:auto;background:#120f0c;border:1px solid rgba(200,155,75,.32);border-top:2px solid #9e2b20;padding:22px 24px;color:#e7dcc6;font-family:Georgia,serif;box-shadow:0 24px 64px #000}
.wi-box-hd{display:flex;justify-content:space-between;align-items:baseline;margin-bottom:14px;border-bottom:1px solid rgba(200,155,75,.18);padding-bottom:10px}
.wi-box-hd h3{font-weight:400;font-size:21px;color:#f3e9d3;margin:0}
.wi-box-hd span{font:13px/1 Consolas,monospace;color:#c89b4b}
.wi-list{list-style:none;padding:0;margin:0 0 14px;display:grid;gap:7px}
.wi-list li{border:1px solid #262019;background:#0d0b09;padding:8px 11px}
.wi-list li.ok{border-color:#5b4630;background:#18130e}
.wi-list li b{display:flex;justify-content:space-between;font-weight:500;color:#8e826e;font-size:14.5px}
.wi-list li b em{font-style:normal;font:11.5px/1.2 Consolas,monospace;color:#c89b4b}
.wi-list li.ok b{color:#f0d28c}
.wi-list li span{display:block;font:12.5px/1.38 system-ui,sans-serif;color:#9b907c;margin-top:2px}
#wi-medal-toast{position:fixed;right:max(16px,env(safe-area-inset-right));top:max(16px,env(safe-area-inset-top));z-index:9998;display:flex;align-items:center;gap:11px;max-width:min(300px,88vw);padding:10px 14px;background:rgba(14,11,9,.94);border:1px solid rgba(200,155,75,.42);border-left:3px solid #d8a34a;color:#efe4cc;box-shadow:0 14px 40px rgba(0,0,0,.78);pointer-events:none;opacity:0;transform:translateY(-12px);transition:opacity .32s ease,transform .32s ease;font-family:system-ui,sans-serif}
#wi-medal-toast.on{opacity:1;transform:translateY(0)}
#wi-medal-toast .wi-mt-icon{font-size:18px;line-height:1;color:#d8a34a}
#wi-medal-toast.wi-mt-bronze{border-left-color:#b87642}#wi-medal-toast.wi-mt-silver{border-left-color:#aeb8c2}#wi-medal-toast.wi-mt-gold{border-left-color:#e2b24c}#wi-medal-toast.wi-mt-platinum{border-left-color:#98d6e8}
#wi-medal-toast small{display:block;font-size:9.5px;letter-spacing:.14em;color:#b8aa90}
#wi-medal-toast b{display:block;font:500 14.5px/1.2 Georgia,serif;color:#f8eed8;margin-top:2px}`;
    document.head.appendChild(st);
  }

  function syncDockState() {
    if (!dockEl) return;
    const en = getLang() === 'en';
    const bLang = dockEl.querySelector('[data-wi="lang"]');
    if (bLang) { bLang.textContent = en ? 'EN' : 'ID'; bLang.title = en ? 'Switch to Indonesian' : 'Ganti ke English'; }
    const bStr = dockEl.querySelector('[data-wi="stream"]');
    if (bStr) { bStr.classList.toggle('on', getStreamer()); bStr.title = `Streamer: ${getStreamer() ? 'ON' : 'OFF'}`; }
    const bClip = dockEl.querySelector('[data-wi="clip"]');
    if (bClip) {
      bClip.classList.toggle('rec', Clip.active);
      bClip.classList.toggle('on', Clip.ready);
      bClip.title = Clip.ready ? (en ? 'Save last 10s clip (.webm)' : 'Simpan klip 10 dtk (.webm)') : Clip.active ? (en ? 'Recording 10s buffer (click to stop)' : 'Merekam 10 dtk (klik hentikan)') : (en ? 'Arm 10s scare clip recorder' : 'Aktifkan rekam klip 10 dtk');
    }
  }

  function mountUI() {
    if (!CFG) return;
    injectStyles();
    if (!dockEl) {
      dockEl = document.createElement('div');
      dockEl.id = 'wi-dock';
      dockEl.setAttribute('role', 'toolbar');
      dockEl.setAttribute('aria-label', 'WarungIndie');
      const en = getLang() === 'en';
      const mkIc = (key, html, title, fn, href) => {
        const el = document.createElement(href ? 'a' : 'button');
        el.className = 'wi-ic'; el.dataset.wi = key;
        el.title = title; el.setAttribute('aria-label', title);
        el.innerHTML = html;
        if (href) el.href = href;
        else { el.type = 'button'; el.addEventListener('click', e => { e.stopPropagation(); fn(el); }); }
        return el;
      };
      if (!IS_MONOLITH) dockEl.appendChild(mkIc('home', ICONS.home, en ? 'WarungIndie Archive' : 'Arsip WarungIndie', null, '../index.html'));
      dockEl.appendChild(mkIc('gal', ICONS.trophy, en ? 'Endings & Cards' : 'Akhir & Kartu', () => openGallery()));
      if (Clip.supported()) dockEl.appendChild(mkIc('clip', ICONS.clip, en ? '10s Clip Recorder' : 'Rekam Klip 10 dtk', () => { if (Clip.ready) Clip.save(); else if (Clip.active) Clip.stop(); else Clip.start(); }));
      dockEl.appendChild(mkIc('share', ICONS.share, en ? 'Download PNG Card' : 'Unduh Kartu PNG', b => downloadShareCard(b)));
      dockEl.appendChild(mkIc('lang', en ? 'EN' : 'ID', 'ID / EN', () => { setLang(getLang() === 'en' ? 'id' : 'en'); syncGameLanguage(); }));
      dockEl.appendChild(mkIc('stream', ICONS.stream, 'Streamer Mode', () => { setStreamer(!getStreamer()); applyStreamerMode(); }));
      document.body.appendChild(dockEl);
    }

    // Compact share/clip pills on Ending screen only (never cluttering Title Menu!)
    for (const sel of ['#akhir .box, #akhir', '#pEnd', '#layarAkhir .kotak, #layarAkhir']) {
      const endHost = document.querySelector(sel);
      if (endHost && !endHost.querySelector('.wi-end-bar')) {
        const row = document.createElement('div');
        row.className = 'wi-row wi-end-bar';
        const mkP = (lbl, fn, cls = '') => { const b = document.createElement('button'); b.type = 'button'; b.className = 'wi-pill' + (cls ? ' ' + cls : ''); b.textContent = lbl; b.addEventListener('click', e => { e.stopPropagation(); fn(b); }); return b; };
        row.appendChild(mkP('Kartu PNG', b => downloadShareCard(b)));
        if (Clip.supported()) row.appendChild(mkP('Klip 10 dtk', () => Clip.ready ? Clip.save() : Clip.start()));
        row.appendChild(mkP('Salin', b => copyShareText(b), 'ghost'));
        endHost.appendChild(row);
        break;
      }
    }

    applyStreamerMode();
    if (getLang() === 'en') syncGameLanguage();
    syncDockState();
  }

  let toastEl = null;
  function showLoadProgress(text, done = false) {
    injectStyles();
    if (!toastEl) {
      toastEl = document.createElement('div'); toastEl.className = 'wi-load';
      toastEl.setAttribute('aria-live', 'polite'); document.body.appendChild(toastEl);
    }
    if (text) toastEl.textContent = text;
    toastEl.classList.toggle('off', !!done);
    if (done) setTimeout(() => { if (toastEl && toastEl.classList.contains('off')) { toastEl.remove(); toastEl = null; } }, 450);
  }

  addEventListener('keydown', e => { if (e.key === 'Escape' && galModal && galModal.classList.contains('on')) galModal.classList.remove('on'); });

  window.Warung = {
    id: GAME_ID, cfg: CFG,
    progress: () => getProgress(CFG),
    sharePNG: downloadShareCard, shareText: copyShareText, buildText: () => buildShareText(CFG),
    gallery: openGallery,
    clip: Clip,
    community: { fetch: fetchCommunityStats, report: reportCommunityEnding },
    haptic, padType: getActivePadType,
    medals: computeMedals, checkMedals: () => checkNewMedals(false),
    uiFoley: playUiFoley,
    hasMusic: () => !!getMusikApi(),
    lang: { get: getLang, set: v => { setLang(v); syncGameLanguage(); } },
    streamer: { get: getStreamer, set: v => { setStreamer(v); applyStreamerMode(); } },
    toast: showLoadProgress
  };
  checkNewMedals(true);

  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', mountUI, { once: true });
  else mountUI();
})();
