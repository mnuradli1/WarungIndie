'use strict';
/* WarungIndie companion layer:
   1. Navigasi balik halus ke portal Arsip (mode web/folder, disembunyikan di bundel 1-berkas)
   2. Generator kartu hasil bagikan (PNG 1080x1350 & teks bebas spoiler WA/X) untuk 14 gim
   3. Galeri Akhir universal (daftar akhir terbuka + isyarat terkunci + pratinjau koleksi)
   4. Mode Streamer (samarkan nama pribadi + lencana tahap & seed harian yang rapi untuk rekaman)
   5. Toggle Bahasa ID / EN (kamus warung-en.js dimuat malas hanya saat EN aktif; nol beban bagi ID)
   6. Telemetri drop-off lokal tanpa PII + registrasi PWA Service Worker */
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

  /* ================= 2. TELEMETRI DROP-OFF LOKAL (TANPA PII) ================= */
  const STAT_KEY = 'wi_stats';
  const session = { started: false, t0: Date.now(), playT0: 0, maxStage: '', prevEnds: CFG ? getProgress(CFG).count : 0, completed: false };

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

  if (GAME_ID) {
    const isMob = matchMedia('(pointer:coarse)').matches;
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

    const pollSession = () => {
      const hud = document.getElementById('hud');
      const menu = document.getElementById('menu') || document.getElementById('layarMenu') || document.getElementById('m');
      const inPlay = (hud && (hud.classList.contains('on') || hud.classList.contains('show'))) ||
        (menu && !menu.classList.contains('on') && !menu.classList.contains('aktif') && getComputedStyle(menu).display === 'none');
      if (inPlay && !session.started) {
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
        const curEnds = getProgress(CFG).count;
        if (curEnds > session.prevEnds && !session.completed) {
          session.completed = true; session.prevEnds = curEnds;
          updateStats(g => { g.completions++; });
          sendOptionalBeacon('end', { ends: curEnds });
          checkNewMedals(false);
        }
      }
    };
    setInterval(pollSession, 2200);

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

  /* ================= 3. MODE STREAMER (PRIVASI NAMA + LENCANA HUD) ================= */
  let streamBadge = null;
  function applyStreamerMode() {
    if (!CFG) return;
    const on = getStreamer();
    // Samarkan input nama pribadi agar tidak bocor di rekaman / siaran langsung
    const nm = document.getElementById('nm');
    if (nm && on) {
      if (!nm.dataset.wiOrig) nm.dataset.wiOrig = nm.value;
      nm.value = GAME_ID === 'malam-ketujuh' ? 'Cucu' : 'Penjaga';
      nm.type = 'password';
      nm.setAttribute('title', 'Disamarkan oleh Mode Streamer');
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
    document.querySelectorAll('.wi-str-btn').forEach(b => {
      b.classList.toggle('on', on);
      b.textContent = (getLang() === 'en' ? 'Streamer: ' : 'Streamer: ') + (on ? 'ON' : 'OFF');
    });
  }

  function updateStreamerHUD() {
    if (!streamBadge || streamBadge.hidden || !CFG) return;
    const p = getProgress(CFG);
    const name = getLang() === 'en' ? CFG.enTitle : CFG.title;
    const stage = session.maxStage ? ` · ${session.maxStage}` : '';
    streamBadge.innerHTML = `<i></i><b>${name}</b>${stage} <span>${p.count}/${p.total} · #${TODAY_STR}</span>`;
  }

  /* ================= 4. KARTU HASIL BAGIKAN (PNG 1080x1350 & TEKS) ================= */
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

    g.fillStyle = isLight ? 'rgba(40,30,18,0.035)' : 'rgba(255,245,225,0.03)';
    for (let y = 0; y < H; y += (cfg.style === 'crt' || cfg.style === 'vhs' ? 5 : 9)) g.fillRect(0, y, W, 1);

    g.strokeStyle = isLight ? 'rgba(110,92,66,0.6)' : 'rgba(220,205,180,0.22)'; g.lineWidth = 3;
    g.strokeRect(46, 46, W - 92, H - 92);
    g.fillStyle = cfg.acc; g.fillRect(46, 46, W - 92, 10);

    g.fillStyle = cfg.acc; g.font = 'bold 26px system-ui, -apple-system, sans-serif';
    g.fillText(cfg.sub, 92, 132);

    g.save(); g.translate(W - 220, 128); g.rotate(-0.07);
    g.strokeStyle = cfg.acc; g.lineWidth = 3; g.strokeRect(-125, -34, 250, 56);
    g.fillStyle = cfg.acc; g.font = 'bold 22px Consolas, monospace'; g.textAlign = 'center';
    g.fillText(cfg.stamp, 0, 2); g.restore(); g.textAlign = 'left';

    g.fillStyle = cfg.ink; g.font = '700 84px Georgia, "Palatino Linotype", serif';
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
      g.fillText(getLang() === 'en' ? 'NIGHT ARCHIVE RECORD' : 'CATATAN PENGUJIAN MALAM', 136, boxY + 76);

      g.fillStyle = textOnPaper; g.font = '700 54px Georgia, serif';
      let ty = boxY + 165;
      const headline = endTitle ? `“${endTitle}”` : (p.count > 0 ? `${p.count} / ${cfg.total} ${getLang() === 'en' ? 'Endings Unlocked' : 'Akhir Terbuka'}` : (getLang() === 'en' ? 'Entered the Archive' : 'Baru Memasuki Arsip'));
      for (const line of wrapLines(g, headline, W - 272)) { g.fillText(line, 136, ty); ty += 66; }

      const blkY = boxY + 340, blkGap = 18;
      const blkW = Math.min(92, Math.floor((W - 272 - blkGap * (cfg.total - 1)) / cfg.total));
      for (let i = 0; i < cfg.total; i++) {
        g.fillStyle = i < p.count ? cfg.acc : (isLight ? 'rgba(90,74,52,0.2)' : 'rgba(255,255,255,0.12)');
        g.fillRect(136 + i * (blkW + blkGap), blkY, blkW, 24);
      }

      g.fillStyle = subOnPaper; g.font = '26px system-ui, -apple-system, sans-serif';
      const metaLine = [
        `${getLang() === 'en' ? 'Endings' : 'Akhir'}: ${p.count}/${cfg.total}`,
        session.maxStage ? session.maxStage : '',
        new Date().toLocaleDateString(getLang() === 'en' ? 'en-US' : 'id-ID', { day: 'numeric', month: 'short', year: 'numeric' })
      ].filter(Boolean).join('  ·  ');
      g.fillText(metaLine, 136, boxY + 422);
    }

    const footY = H - 150;
    g.strokeStyle = isLight ? 'rgba(110,92,66,0.45)' : 'rgba(220,205,180,0.22)'; g.lineWidth = 2;
    g.beginPath(); g.moveTo(92, footY); g.lineTo(W - 92, footY); g.stroke();
    g.fillStyle = cfg.ink; g.font = '700 34px system-ui, -apple-system, sans-serif';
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
          if (navigator.canShare({ files: [file] })) { navigator.share({ title: CFG.title, text: buildShareText(CFG), files: [file] }).catch(() => triggerDownload(blob)); flashBtn(getLang() === 'en' ? 'Card Shared' : 'Kartu dibagikan'); return; }
        } catch (e) { }
      }
      triggerDownload(blob); flashBtn(getLang() === 'en' ? 'PNG Card Saved' : 'Kartu PNG tersimpan');
    };
    if (cv.toBlob) cv.toBlob(saveBlob, 'image/png');
    else { const a = document.createElement('a'); a.href = cv.toDataURL('image/png'); a.download = fname; document.body.appendChild(a); a.click(); a.remove(); flashBtn('PNG OK'); }
  }

  function copyShareText(btn) {
    if (!CFG) return;
    const txt = buildShareText(CFG);
    const done = () => { if (!btn) return; const old = btn.textContent; btn.textContent = getLang() === 'en' ? 'Summary Copied' : 'Ringkasan tersalin'; setTimeout(() => { btn.textContent = old; }, 1800); };
    if (navigator.clipboard && window.isSecureContext) navigator.clipboard.writeText(txt).then(done, () => fallbackCopy(txt, done));
    else fallbackCopy(txt, done);
  }
  function fallbackCopy(txt, cb) { const ta = document.createElement('textarea'); ta.value = txt; ta.style.cssText = 'position:fixed;opacity:0'; document.body.appendChild(ta); ta.select(); try { document.execCommand('copy'); } catch (e) { } ta.remove(); cb(); }

  /* ================= 5. GALERI AKHIR UNIVERSAL ================= */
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
    const p = getProgress(CFG), en = getLang() === 'en';
    const items = (CFG.endList || []).map(([id, title, hint], idx) => {
      const ok = p.unlocked.includes(id) || (p.count > 0 && idx < p.count && !CFG.endList.some(([eid]) => p.unlocked.includes(eid)));
      return `<li class="${ok ? 'ok' : ''}"><b>${ok ? title : (en ? 'Locked Ending' : 'Akhir Terkunci')}</b><span>${ok ? (en ? 'Unlocked' : 'Terbuka') : hint}</span></li>`;
    }).join('');
    galModal.innerHTML = `<div class="wi-box">
      <h3>${en ? 'Endings Gallery' : 'Galeri Akhir'} — ${en ? CFG.enTitle : CFG.title} (${p.count}/${p.total})</h3>
      <ul class="wi-list">${items}</ul>
      <div class="wi-row">
        <button type="button" class="wi-btn" id="wiGalPng">${en ? 'Download Result Card (PNG)' : 'Unduh Kartu Hasil (PNG)'}</button>
        <button type="button" class="wi-btn" id="wiGalTxt">${en ? 'Copy Summary' : 'Salin Ringkasan'}</button>
        <button type="button" class="wi-btn" id="wiGalClose">${en ? 'Close' : 'Tutup'}</button>
      </div>
    </div>`;
    galModal.querySelector('#wiGalPng').onclick = e => downloadShareCard(e.target);
    galModal.querySelector('#wiGalTxt').onclick = e => copyShareText(e.target);
    galModal.querySelector('#wiGalClose').onclick = () => galModal.classList.remove('on');
    galModal.classList.add('on');
  }

  /* ================= 6. MESIN TERJEMAHAN BILINGUAL ID / EN ================= */
  let enLoaded = false, enLoading = false, obs = null;
  function loadEnDict(cb) {
    if (window.WARUNG_EN) { enLoaded = true; cb(); return; }
    if (enLoading) { setTimeout(() => loadEnDict(cb), 80); return; }
    enLoading = true;
    const s = document.createElement('script');
    s.src = (GAME_ID ? '../warung-en.js' : './warung-en.js');
    s.onload = () => { enLoaded = true; enLoading = false; cb(); };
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
    const nodes = [];
    let cur; while ((cur = walker.nextNode())) nodes.push(cur);
    for (const n of nodes) {
      if (toEn) {
        if (n._wiOrig === undefined) n._wiOrig = n.nodeValue;
        const tr = translateText(n._wiOrig);
        if (tr !== n.nodeValue) n.nodeValue = tr;
      } else if (n._wiOrig !== undefined) {
        if (n.nodeValue !== n._wiOrig) n.nodeValue = n._wiOrig;
      }
    }
  }

  function syncGameLanguage() {
    if (!GAME_ID) return;
    const toEn = getLang() === 'en';
    document.documentElement.lang = toEn ? 'en' : 'id';
    document.querySelectorAll('.wi-lang-btn').forEach(b => { b.textContent = toEn ? 'Bahasa: EN → ID' : 'Lang: ID → EN'; });
    if (toEn) {
      loadEnDict(() => {
        applyLangToSubtree(document.body, true);
        if (!obs) {
          obs = new MutationObserver(muts => {
            if (getLang() !== 'en') return;
            for (const m of muts) {
              if (m.type === 'characterData' && m.target.nodeType === 3) {
                const n = m.target;
                const p = n.parentElement;
                if (!p || /^(SCRIPT|STYLE|TEXTAREA)$/.test(p.tagName)) continue;
                const val = n.nodeValue;
                if (val && val !== n._wiLastOut) {
                  n._wiOrig = val;
                  const tr = translateText(val);
                  n._wiLastOut = tr;
                  if (tr !== val) n.nodeValue = tr;
                }
              } else if (m.type === 'childList') {
                m.addedNodes.forEach(an => {
                  if (an.nodeType === 1) applyLangToSubtree(an, true);
                  else if (an.nodeType === 3 && an.nodeValue?.trim()) {
                    an._wiOrig = an.nodeValue;
                    const tr = translateText(an._wiOrig);
                    an._wiLastOut = tr;
                    if (tr !== an.nodeValue) an.nodeValue = tr;
                  }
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

  /* ================= 7. PENYISIPAN UI HALUS KE MENU & JEDA ================= */
  /* ================= 6B. SISTEM MEDALI ANTOLOGI (12 TROFI LINTAS 14 GIM) ================= */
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
    let totalEnds = 0, cleared = 0, dailyCount = 0;
    const byId = {};
    for (const id in CATALOG) {
      const p = getProgress(CATALOG[id]);
      byId[id] = p.count;
      totalEnds += p.count;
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
      medalBusy = true;
      injectStyles();
      if (!medalToastEl) {
        medalToastEl = document.createElement('div');
        medalToastEl.id = 'wi-medal-toast';
        medalToastEl.setAttribute('role', 'status');
        medalToastEl.setAttribute('aria-live', 'polite');
        document.body.appendChild(medalToastEl);
      }
      const en = getLang() === 'en';
      const tierTxt = { bronze: en ? 'BRONZE' : 'PERUNGGU', silver: en ? 'SILVER' : 'PERAK', gold: en ? 'GOLD' : 'EMAS', platinum: en ? 'PLATINUM' : 'PLATINA' }[cur.tier] || '';
      medalToastEl.className = 'wi-mt-' + cur.tier;
      medalToastEl.innerHTML = `<span class="wi-mt-icon">◆</span><div><small>${en ? 'MEDAL UNLOCKED' : 'MEDALI TERBUKA'} · ${tierTxt}</small><b>${en ? cur.enN : cur.idN}</b><em>${en ? cur.enD : cur.idD}</em></div>`;
      requestAnimationFrame(() => medalToastEl.classList.add('on'));
      haptic(0.28, 0.14, 95);
      setTimeout(() => {
        if (medalToastEl) medalToastEl.classList.remove('on');
        setTimeout(next, 420);
      }, 4200);
    };
    next();
  }

  function checkNewMedals(silentInit = false) {
    const seen = readJSON('wi_medals_seen', null);
    const list = computeMedals();
    const unlockedIds = list.filter(m => m.unlocked).map(m => m.id);
    if (seen === null && silentInit) {
      writeJSON('wi_medals_seen', unlockedIds);
      return list;
    }
    const prev = Array.isArray(seen) ? seen : [];
    const newly = list.filter(m => m.unlocked && !prev.includes(m.id));
    if (newly.length) {
      writeJSON('wi_medals_seen', [...new Set([...prev, ...unlockedIds])]);
      if (!silentInit) newly.forEach(showMedalToast);
    }
    return list;
  }

  /* ================= 6C. HAPTIK KONSOL, DETEKSI STIK & FOLEY MENU ================= */
  let lastHaptic = 0, lastUiTick = 0;
  function haptic(weak = 0.25, strong = 0.15, ms = 60) {
    const nowT = Date.now();
    if (nowT - lastHaptic < 45) return;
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
    if (navigator.vibrate && matchMedia('(pointer:coarse)').matches) {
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
    try {
      const gps = navigator.getGamepads ? navigator.getGamepads() : [];
      for (const gp of gps) if (gp && gp.connected) return detectPadType(gp);
    } catch (e) { }
    return document.documentElement.dataset.pad || 'xbox';
  }
  addEventListener('gamepadconnected', e => {
    const t = detectPadType(e.gamepad);
    document.documentElement.dataset.pad = t;
    const en = getLang() === 'en';
    const label = t === 'ps' ? 'PlayStation' : t === 'nin' ? 'Nintendo' : 'Xbox / Gamepad';
    showLoadProgress(en ? `${label} controller connected` : `Stik ${label} terhubung`, false);
    haptic(0.22, 0.1, 65);
    setTimeout(() => showLoadProgress(en ? `${label} controller connected` : `Stik ${label} terhubung`, true), 2200);
  });

  function playUiFoley(kind = 'click') {
    const t = Date.now();
    if (kind === 'hover' && t - lastUiTick < 85) return;
    if (kind !== 'hover' && t - lastUiTick < 40) return;
    lastUiTick = t;
    try {
      if (typeof window.Snd === 'object' && window.Snd && typeof window.Snd.ui === 'function') { window.Snd.ui(kind); return; }
      if (typeof window.BUNYI === 'object' && window.BUNYI && typeof window.BUNYI.ui === 'function') { window.BUNYI.ui(kind); return; }
    } catch (e) { }
  }
  const UI_SCOPES = '#menu,#pause,#jeda,#layarMenu,#layarJeda,#akhir,#layarAkhir,#wi-gal';
  document.addEventListener('pointerenter', e => {
    const el = e.target && e.target.closest && e.target.closest('button,a.wi-btn,select');
    if (el && el.closest(UI_SCOPES)) playUiFoley('hover');
  }, true);
  document.addEventListener('click', e => {
    const el = e.target && e.target.closest && e.target.closest('button,a.wi-btn');
    if (!el || !el.closest(UI_SCOPES)) return;
    const txt = (el.textContent || '').toLowerCase();
    playUiFoley(/kembali|tutup|batal|back|close|cancel/.test(txt) ? 'back' : 'click');
  }, true);

  function injectStyles() {
    if (document.getElementById('wi-css')) return;
    const st = document.createElement('style');
    st.id = 'wi-css';
    st.textContent = `
.wi-row{display:flex;flex-wrap:wrap;gap:7px;margin-top:10px}
.wi-btn{display:inline-flex!important;align-items:center;gap:6px;width:auto!important;font:inherit!important;font-size:14px!important;padding:6px 11px!important;margin:0!important;border:1px solid rgba(220,206,180,.32)!important;border-left:3px solid #a33226!important;background:rgba(16,13,11,.82)!important;color:#efe5ce!important;text-decoration:none!important;cursor:pointer!important;line-height:1.25!important;transition:background .16s ease,border-color .16s ease,transform .12s ease!important}
.wi-btn:hover,.wi-btn:focus-visible{background:#a33226!important;color:#fff8ea!important;border-color:#c84333!important;outline:2px solid rgba(216,163,74,.55)!important;outline-offset:1px!important}
.wi-btn:active{transform:scale(.97)!important}
.wi-btn.on{border-left-color:#d8a34a!important;background:rgba(46,32,16,.9)!important;color:#f6dfaa!important}
.wi-load{position:fixed;left:50%;bottom:max(14px,env(safe-area-inset-bottom));transform:translateX(-50%);z-index:9999;background:rgba(12,10,8,.92);color:#e7dcc6;border:1px solid rgba(216,163,74,.45);padding:7px 14px;font:13.5px/1.3 system-ui,sans-serif;pointer-events:none;transition:opacity .35s;box-shadow:0 8px 28px rgba(0,0,0,.65)}
.wi-load.off{opacity:0}
#wi-stream{position:fixed;right:max(12px,env(safe-area-inset-right));top:max(10px,env(safe-area-inset-top));z-index:8800;pointer-events:none;display:flex;align-items:center;gap:7px;background:rgba(10,9,8,.76);border:1px solid rgba(216,163,74,.38);padding:4px 10px;font:12px/1.2 system-ui,sans-serif;color:#ebe0c8}
#wi-stream[hidden]{display:none!important}
#wi-stream i{display:inline-block;width:7px;height:7px;border-radius:50%;background:#c84333}
#wi-stream span{color:#b4a790;font-family:Consolas,monospace;font-size:11px}
#wi-gal{position:fixed;inset:0;z-index:9500;display:none;align-items:center;justify-content:center;background:rgba(4,3,3,.84);padding:18px;backdrop-filter:blur(3px)}
#wi-gal.on{display:flex}
.wi-box{width:min(560px,94vw);max-height:86dvh;overflow:auto;background:#15120e;border:1px solid #4e4031;border-top:3px solid #a33226;padding:20px 22px;color:#e7dcc6;font-family:Georgia,serif;box-shadow:0 20px 60px #000}
.wi-box h3{font-weight:400;font-size:22px;margin-bottom:12px;color:#f3e9d3}
.wi-list{list-style:none;padding:0;margin:0 0 14px;display:grid;gap:8px}
.wi-list li{border:1px solid #2b241c;background:#100d0a;padding:9px 12px}
.wi-list li.ok{border-color:#5b4630;background:#1a140e}
.wi-list li b{display:block;font-weight:600;color:#8e826e;font-size:15px}
.wi-list li.ok b{color:#f0d28c}
.wi-list li span{display:block;font:13px/1.4 system-ui,sans-serif;color:#a49984;margin-top:2px}
#wi-medal-toast{position:fixed;right:max(16px,env(safe-area-inset-right));top:max(16px,env(safe-area-inset-top));z-index:9998;display:flex;align-items:center;gap:12px;max-width:min(340px,90vw);padding:11px 15px;background:linear-gradient(135deg,#18140f,#0f0c09);border:1px solid #594730;border-left:4px solid #d8a34a;color:#efe4cc;box-shadow:0 14px 40px rgba(0,0,0,.78);pointer-events:none;opacity:0;transform:translateY(-14px);transition:opacity .35s ease,transform .35s ease;font-family:system-ui,-apple-system,sans-serif}
#wi-medal-toast.on{opacity:1;transform:translateY(0)}
#wi-medal-toast .wi-mt-icon{font-size:22px;line-height:1;color:#d8a34a}
#wi-medal-toast.wi-mt-bronze{border-left-color:#b87642}#wi-medal-toast.wi-mt-bronze .wi-mt-icon{color:#c9844e}
#wi-medal-toast.wi-mt-silver{border-left-color:#aeb8c2}#wi-medal-toast.wi-mt-silver .wi-mt-icon{color:#d2dce6}
#wi-medal-toast.wi-mt-gold{border-left-color:#e2b24c}#wi-medal-toast.wi-mt-gold .wi-mt-icon{color:#f4cb6a}
#wi-medal-toast.wi-mt-platinum{border-left-color:#98d6e8}#wi-medal-toast.wi-mt-platinum .wi-mt-icon{color:#bfefff}
#wi-medal-toast small{display:block;font-size:10px;letter-spacing:.14em;color:#b8aa90}
#wi-medal-toast b{display:block;font:600 15px/1.2 Georgia,serif;color:#f8eed8;margin-top:2px}
#wi-medal-toast em{display:block;font-style:normal;font-size:12px;color:#b2a68e;margin-top:2px}`;
    document.head.appendChild(st);
  }

  function makeLink(label, href) { const a = document.createElement('a'); a.className = 'wi-btn'; a.href = href; a.textContent = label; return a; }
  function makeBtn(label, onClick, cls = '') { const b = document.createElement('button'); b.type = 'button'; b.className = 'wi-btn' + (cls ? ' ' + cls : ''); b.textContent = label; b.addEventListener('click', e => { e.stopPropagation(); onClick(b); }); return b; }

  function mountUI() {
    if (!CFG) return;
    injectStyles();

    const menuHost = document.getElementById('pMain') || document.querySelector('#menu .box, #layarMenu .kotak, #layarMenu');
    if (menuHost && !menuHost.querySelector('.wi-menu-bar')) {
      const row = document.createElement('div');
      row.className = 'wi-row wi-menu-bar';
      if (!IS_MONOLITH) row.appendChild(makeLink('← Arsip WarungIndie', '../index.html'));
      row.appendChild(makeBtn('Galeri Akhir', () => openGallery()));
      row.appendChild(makeBtn('Bagikan Kartu (PNG)', b => downloadShareCard(b)));
      row.appendChild(makeBtn('Lang: ID → EN', () => { setLang(getLang() === 'en' ? 'id' : 'en'); syncGameLanguage(); }, 'wi-lang-btn'));
      row.appendChild(makeBtn('Streamer: OFF', () => { setStreamer(!getStreamer()); applyStreamerMode(); }, 'wi-str-btn'));
      menuHost.appendChild(row);
    }

    if (!IS_MONOLITH) {
      const pauseHost = document.getElementById('pPause') || document.querySelector('#pause .box, #jeda .kotak, #jeda');
      if (pauseHost && !pauseHost.querySelector('.wi-pause-bar')) {
        const row = document.createElement('div');
        row.className = 'wi-row wi-pause-bar';
        row.appendChild(makeLink('← Kembali ke Arsip', '../index.html'));
        row.appendChild(makeBtn('Lang: ID → EN', () => { setLang(getLang() === 'en' ? 'id' : 'en'); syncGameLanguage(); }, 'wi-lang-btn'));
        row.appendChild(makeBtn('Streamer: OFF', () => { setStreamer(!getStreamer()); applyStreamerMode(); }, 'wi-str-btn'));
        pauseHost.appendChild(row);
      }
    }

    for (const sel of ['#akhir .box, #akhir', '#pEnd', '#layarAkhir .kotak, #layarAkhir']) {
      const endHost = document.querySelector(sel);
      if (endHost && !endHost.querySelector('.wi-end-bar')) {
        const row = document.createElement('div');
        row.className = 'wi-row wi-end-bar';
        row.appendChild(makeBtn('Unduh Kartu Hasil (PNG)', b => downloadShareCard(b)));
        row.appendChild(makeBtn('Salin untuk WA / X', b => copyShareText(b)));
        row.appendChild(makeBtn('Galeri Akhir', () => openGallery()));
        if (!IS_MONOLITH) row.appendChild(makeLink('← Gim Lainnya', '../index.html'));
        endHost.appendChild(row);
        break;
      }
    }

    applyStreamerMode();
    if (getLang() === 'en') syncGameLanguage();
  }

  let toastEl = null;
  function showLoadProgress(text, done = false) {
    injectStyles();
    if (!toastEl) {
      toastEl = document.createElement('div'); toastEl.className = 'wi-load';
      toastEl.setAttribute('aria-live', 'polite'); document.body.appendChild(toastEl);
    }
    toastEl.textContent = text; toastEl.classList.toggle('off', !!done);
    if (done) setTimeout(() => { if (toastEl && toastEl.classList.contains('off')) { toastEl.remove(); toastEl = null; } }, 500);
  }

  addEventListener('keydown', e => { if (e.key === 'Escape' && galModal && galModal.classList.contains('on')) galModal.classList.remove('on'); });

  window.Warung = {
    id: GAME_ID, cfg: CFG,
    progress: () => getProgress(CFG),
    sharePNG: downloadShareCard, shareText: copyShareText, buildText: () => buildShareText(CFG),
    gallery: openGallery,
    haptic,
    padType: getActivePadType,
    medals: computeMedals,
    checkMedals: () => checkNewMedals(false),
    uiFoley: playUiFoley,
    lang: { get: getLang, set: v => { setLang(v); syncGameLanguage(); } },
    streamer: { get: getStreamer, set: v => { setStreamer(v); applyStreamerMode(); } },
    toast: showLoadProgress
  };
  checkNewMedals(true);

  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', mountUI, { once: true });
  else mountUI();
})();
