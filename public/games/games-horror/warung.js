'use strict';
/* WarungIndie companion layer:
   1. Navigasi balik halus ke portal Arsip (hanya di mode web/folder, bukan bundel 1-berkas luring)
   2. Generator kartu hasil bagikan (PNG 1080x1350 & teks bebas spoiler untuk WA/X) bagi semua 14 gim
   3. Telemetri drop-off lokal tanpa pelacakan pribadi (plus beacon opsional bila dikonfigurasi)
   4. Registrasi Service Worker PWA luring */
(() => {
  if (window.__WARUNG_INIT__) return;
  window.__WARUNG_INIT__ = true;

  const CATALOG = {
    'sketsa':         { title: 'Sketsa', sub: 'ARSIP WANAKERTA · 1994', stamp: 'DICARI', key: 'sk_', ends: 'tamat', total: 6, bg: '#110f0d', acc: '#b2362a', ink: '#f0e6d0', paper: '#d8ccb4', style: 'dossier' },
    'sketsa-versi-1': { title: 'Sketsa — Klasik', sub: 'ARSIP WANAKERTA · 2D', stamp: 'EDISI KLASIK', key: 'sk1_', ends: 'tamat', total: 6, bg: '#100f0d', acc: '#a48a5c', ink: '#ebe2ce', paper: '#d2c7b0', style: 'dossier' },
    'raga':           { title: 'Raga', sub: 'KASET VHS · REKAMAN PAGI', stamp: 'PLAY SP 03:14', key: 'raga_', ends: 'akhir', total: 6, bg: '#0a0d10', acc: '#ba3c30', ink: '#e8e6dc', paper: '#151d24', style: 'vhs' },
    'jamuan':         { title: 'Jamuan', sub: 'MEJA PANJANG · SIANG BOLONG', stamp: 'KURSI KE-40', key: 'jamuan_', nested: 'simpan', total: 6, bg: '#ded0b0', acc: '#94261e', ink: '#221a12', paper: '#f2e8d2', style: 'daylight' },
    'malam-ketujuh':  { title: 'Malam Ketujuh', sub: 'LORONG PAMALI · RUMAH NENEK', stamp: 'MALAM KE-7', key: 'm7_', ends: 'ends', total: 4, bg: '#0c0a08', acc: '#b6402c', ink: '#eee2c8', paper: '#241b15', style: 'parchment' },
    'pos-ronda':      { title: 'Pos Ronda', sub: 'BUKU RONDA · PORTAL KAMPUNG', stamp: '05.00 WIB', key: 'pr_', ends: 'ends', total: 4, bg: '#080d11', acc: '#e8ae44', ink: '#e6ece8', paper: '#152024', style: 'stamp' },
    'foto-arwah':     { title: 'Foto Arwah', sub: 'STUDIO SINAR BAKA · 1961', stamp: 'POLAROID ARSIP', key: 'fa_', ends: 'ends', total: 4, bg: '#0f0b0b', acc: '#d04c36', ink: '#eee4d2', paper: '#e6decb', style: 'polaroid' },
    'pabrik-gula':    { title: 'Musim Giling', sub: 'KARTU ABSEN · SHIFT MALAM 1997', stamp: 'PABRIK GULA', key: 'mg_', ends: 'ends', total: 4, bg: '#100b09', acc: '#e08038', ink: '#f0e4ce', paper: '#241711', style: 'industrial' },
    'ruang-pantau':   { title: 'Ruang Pantau', sub: 'SLIP JAGA · BANGSAL TUA', stamp: 'KAMERA 09', key: 'rp_', ends: 'ends', total: 4, bg: '#0a0e0e', acc: '#cd4436', ink: '#e4ece6', paper: '#111b19', style: 'crt' },
    'sumur-tua':      { title: 'Sumur Tua', sub: 'CATATAN BAPAK · BAWAH TANAH', stamp: 'LAPIS KE-4', key: 'st_', ends: 'ends', total: 4, bg: '#080d0e', acc: '#de984e', ink: '#e8e8dc', paper: '#131d1e', style: 'stone' },
    'kampung-kosong': { title: 'Kampung Kosong', sub: 'PETA WARINGIN · MALAM BULAN', stamp: 'JANGAN BERPALING', key: 'kk_', ends: 'ends', total: 4, bg: '#0a0d12', acc: '#d89444', ink: '#e8eae2', paper: '#141a24', style: 'night' },
    'langsir':        { title: 'Langsir', sub: 'LOG MASINIS · LORI BAJA L-7', stamp: 'TEROWONGAN', key: 'ls_', ends: 'ends', total: 4, bg: '#0a0d0c', acc: '#76d48c', ink: '#e6ece0', paper: '#101c16', style: 'sonar' },
    'grup-keluarga':  { title: 'Masih Mengetik', sub: 'NOTIFIKASI · 03.33 WIB', stamp: '1 PESAN BARU', key: 'mm_', ends: 'akhir', total: 7, bg: '#090e10', acc: '#60c28e', ink: '#e8eee8', paper: '#121c20', style: 'phone' },
    'dalang-terakhir':{ title: 'Dalang Terakhir', sub: 'TIKET KELIR · BLENCONG', stamp: 'LAKON SELESAI', key: 'dt_', ends: 'akhir', total: 7, bg: '#110d09', acc: '#e0ac4c', ink: '#f4e8cc', paper: '#231910', style: 'wayang' }
  };

  function detectGameId() {
    const parts = (location.pathname || '').replace(/\\/g, '/').split('/').filter(Boolean);
    for (let i = parts.length - 1; i >= 0; i--) {
      if (CATALOG[parts[i]]) return parts[i];
    }
    if (typeof window.GAME === 'object' && window.GAME && window.GAME.key) {
      for (const id in CATALOG) if (CATALOG[id].key === window.GAME.key) return id;
    }
    return null;
  }

  const GAME_ID = detectGameId();
  const CFG = GAME_ID ? CATALOG[GAME_ID] : null;
  const IS_MONOLITH = /-hp\.html$|satu-berkas\.html$/i.test(location.pathname || '');

  function readJSON(k, fb = null) {
    try { const r = localStorage.getItem(k); return r ? JSON.parse(r) : fb; } catch (e) { return fb; }
  }
  function writeJSON(k, v) {
    try { localStorage.setItem(k, JSON.stringify(v)); } catch (e) { /* storage disabled */ }
  }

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
    const daily = readJSON(cfg.key + 'harian', null);
    const rec = readJSON(cfg.key + 'rekor', null);
    return { unlocked: list, count: Math.min(list.length, cfg.total), total: cfg.total, daily, rec };
  }

  /* ================= 1. PWA SERVICE WORKER ================= */
  if ('serviceWorker' in navigator && (/^https:$/i.test(location.protocol) || /^(localhost|127\.0\.0\.1)$/i.test(location.hostname))) {
    const swPath = GAME_ID ? '../sw.js' : './sw.js';
    navigator.serviceWorker.register(swPath).catch(() => { });
  }

  /* ================= 2. TELEMETRI DROP-OFF LOKAL (TANPA PII) ================= */
  const STAT_KEY = 'wi_stats';
  const session = {
    started: false,
    t0: Date.now(),
    playT0: 0,
    playSec: 0,
    maxStage: '',
    prevEnds: CFG ? getProgress(CFG).count : 0,
    completed: false
  };

  function updateStats(fn) {
    if (!GAME_ID) return;
    const all = readJSON(STAT_KEY, {});
    const g = all[GAME_ID] || { opens: 0, starts: 0, completions: 0, sec: 0, stages: {}, mobile: 0, desktop: 0, webgl2: 0, cpu: 0, last: '' };
    fn(g);
    g.last = new Date().toISOString().slice(0, 10);
    all[GAME_ID] = g;
    writeJSON(STAT_KEY, all);
  }

  function sendOptionalBeacon(eventName, extra = {}) {
    const url = window.WARUNG_BEACON;
    if (!url || !navigator.sendBeacon || !GAME_ID) return;
    try {
      const payload = JSON.stringify({ g: GAME_ID, e: eventName, m: matchMedia('(pointer:coarse)').matches ? 1 : 0, ...extra });
      navigator.sendBeacon(url, new Blob([payload], { type: 'application/json' }));
    } catch (e) { /* ignore */ }
  }

  if (GAME_ID) {
    const isMob = matchMedia('(pointer:coarse)').matches;
    updateStats(g => {
      g.opens++;
      if (isMob) g.mobile++; else g.desktop++;
      const hasGL = !!document.getElementById('cvgl') || GAME_ID === 'jamuan';
      if (hasGL) g.webgl2++; else g.cpu++;
    });

    const recordStage = label => {
      const clean = String(label || '').trim().slice(0, 42);
      if (!clean || clean === session.maxStage) return;
      session.maxStage = clean;
      updateStats(g => { g.stages[clean] = (g.stages[clean] || 0) + 1; });
    };

    const pollSession = () => {
      const hud = document.getElementById('hud');
      const menu = document.getElementById('menu') || document.getElementById('layarMenu') || document.getElementById('m');
      const inPlay = (hud && (hud.classList.contains('on') || hud.classList.contains('show'))) ||
        (menu && !menu.classList.contains('on') && !menu.classList.contains('aktif') && getComputedStyle(menu).display === 'none');
      if (inPlay && !session.started) {
        session.started = true;
        session.playT0 = Date.now();
        updateStats(g => { g.starts++; });
        sendOptionalBeacon('start');
      }
      if (session.started) {
        for (const id of ['ngt', 'jam', 'bab', 'hudBab', 'info']) {
          const el = document.getElementById(id);
          if (el && el.textContent) {
            const firstLine = el.textContent.trim().split('\n')[0].trim();
            if (firstLine && /\d|malam|hari|hidangan|babak|lapis|jam/i.test(firstLine)) {
              recordStage(firstLine);
              break;
            }
          }
        }
        const curEnds = getProgress(CFG).count;
        if (curEnds > session.prevEnds && !session.completed) {
          session.completed = true;
          session.prevEnds = curEnds;
          updateStats(g => { g.completions++; });
          sendOptionalBeacon('end', { ends: curEnds });
        }
      }
    };
    setInterval(pollSession, 2500);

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

  /* ================= 3. KARTU HASIL BAGIKAN (PNG 1080x1350 & TEKS) ================= */
  function captureLatestGamePhoto() {
    // Khusus Foto Arwah: bila ada hasil jepretan Polaroid di sesi ini, sertakan!
    const img = document.querySelector('#foto img');
    if (img && img.src && img.complete && img.naturalWidth > 0) return img;
    const fc = document.querySelector('#foto canvas, #akhir canvas');
    if (fc && fc.width > 20 && fc.height > 20) return fc;
    return null;
  }

  function wrapLines(ctx, text, maxW) {
    const words = String(text || '').split(/\s+/);
    const lines = [];
    let cur = '';
    for (const w of words) {
      const test = cur ? cur + ' ' + w : w;
      if (ctx.measureText(test).width <= maxW || !cur) cur = test;
      else { lines.push(cur); cur = w; }
    }
    if (cur) lines.push(cur);
    return lines;
  }

  function detectActiveEndingLabel() {
    for (const sel of ['#akhir h2', '#pEnd h2', '#card h2', '#layarAkhir h2']) {
      const el = document.querySelector(sel);
      if (el && el.offsetParent !== null && el.textContent.trim()) return el.textContent.trim();
    }
    return '';
  }

  function buildShareText(cfg) {
    const p = getProgress(cfg);
    const endTitle = detectActiveEndingLabel();
    const blocks = Array.from({ length: cfg.total }, (_, i) => i < p.count ? '🟥' : '⬛').join('');
    const lines = [
      `🕯️ ${cfg.title} — WarungIndie`,
      endTitle ? `Akhir sesi: ${endTitle}` : `Arsip terbuka: ${p.count}/${cfg.total} akhir`,
      `${blocks} (${p.count}/${cfg.total})`
    ];
    if (p.daily && typeof p.daily === 'object') {
      const sc = p.daily.ok ?? p.daily.benar ?? p.daily.skor;
      if (sc !== undefined) lines.push(`Tantangan harian: ${sc}`);
    }
    const base = /^https?:$/i.test(location.protocol) ? location.href.split('#')[0].split('?')[0] : `https://warungindie.com/${GAME_ID}/`;
    lines.push(`Berani coba? ${base}`);
    return lines.join('\n');
  }

  function renderShareCardCanvas(cfg) {
    const W = 1080, H = 1350;
    const cv = document.createElement('canvas');
    cv.width = W; cv.height = H;
    const g = cv.getContext('2d');
    const isLight = cfg.style === 'daylight';
    const p = getProgress(cfg);
    const endTitle = detectActiveEndingLabel();

    // Background + radial vignette
    g.fillStyle = cfg.bg;
    g.fillRect(0, 0, W, H);
    const rg = g.createRadialGradient(W * 0.5, H * 0.34, 60, W * 0.5, H * 0.5, H * 0.72);
    rg.addColorStop(0, isLight ? 'rgba(255,244,210,0.45)' : cfg.acc + '2e');
    rg.addColorStop(1, isLight ? 'rgba(130,108,74,0.38)' : 'rgba(0,0,0,0.72)');
    g.fillStyle = rg;
    g.fillRect(0, 0, W, H);

    // Subtle scanlines / paper grain
    g.fillStyle = isLight ? 'rgba(40,30,18,0.035)' : 'rgba(255,245,225,0.03)';
    for (let y = 0; y < H; y += (cfg.style === 'crt' || cfg.style === 'vhs' ? 5 : 9)) {
      g.fillRect(0, y, W, 1);
    }

    // Editorial double border
    g.strokeStyle = isLight ? 'rgba(110,92,66,0.6)' : 'rgba(220,205,180,0.22)';
    g.lineWidth = 3;
    g.strokeRect(46, 46, W - 92, H - 92);
    g.fillStyle = cfg.acc;
    g.fillRect(46, 46, W - 92, 10);

    // Header
    g.fillStyle = cfg.acc;
    g.font = 'bold 26px system-ui, -apple-system, sans-serif';
    g.fillText(cfg.sub, 92, 132);

    // Stamp badge top-right
    g.save();
    g.translate(W - 220, 128);
    g.rotate(-0.07);
    g.strokeStyle = cfg.acc;
    g.lineWidth = 3;
    g.strokeRect(-125, -34, 250, 56);
    g.fillStyle = cfg.acc;
    g.font = 'bold 22px Consolas, monospace';
    g.textAlign = 'center';
    g.fillText(cfg.stamp, 0, 2);
    g.restore();
    g.textAlign = 'left';

    // Game title
    g.fillStyle = cfg.ink;
    g.font = '700 84px Georgia, "Palatino Linotype", serif';
    let y = 250;
    for (const line of wrapLines(g, cfg.title, W - 184)) {
      g.fillText(line, 92, y);
      y += 94;
    }

    // Center visual artifact frame
    const boxY = y + 20;
    const boxH = 540;
    g.fillStyle = cfg.paper;
    g.fillRect(92, boxY, W - 184, boxH);
    g.strokeStyle = isLight ? 'rgba(110,92,66,0.5)' : 'rgba(255,240,210,0.18)';
    g.lineWidth = 2;
    g.strokeRect(92, boxY, W - 184, boxH);

    const shot = captureLatestGamePhoto();
    if (shot && (cfg.style === 'polaroid' || cfg.style === 'dossier')) {
      const pad = 28;
      const fw = W - 184 - pad * 2, fh = boxH - 110;
      const ratio = Math.min(fw / (shot.naturalWidth || shot.width), fh / (shot.naturalHeight || shot.height));
      const dw = (shot.naturalWidth || shot.width) * ratio;
      const dh = (shot.naturalHeight || shot.height) * ratio;
      g.fillStyle = '#0d0b0a';
      g.fillRect(92 + pad, boxY + pad, fw, fh);
      g.drawImage(shot, 92 + pad + (fw - dw) / 2, boxY + pad + (fh - dh) / 2, dw, dh);
      g.fillStyle = '#2b2016';
      g.font = 'italic 28px Georgia, serif';
      g.textAlign = 'center';
      g.fillText(endTitle || `Rekaman Arsip — ${cfg.title}`, W / 2, boxY + boxH - 32);
      g.textAlign = 'left';
    } else {
      // Thematic archival panel content
      const textOnPaper = (cfg.style === 'dossier' || cfg.style === 'polaroid' || cfg.style === 'daylight') ? '#241b13' : cfg.ink;
      const subOnPaper = (cfg.style === 'dossier' || cfg.style === 'polaroid' || cfg.style === 'daylight') ? '#5d4d3a' : 'rgba(232,222,202,0.72)';
      g.fillStyle = subOnPaper;
      g.font = 'bold 24px Consolas, monospace';
      g.fillText('CATATAN PENGUJIAN MALAM', 136, boxY + 76);

      g.fillStyle = textOnPaper;
      g.font = '700 54px Georgia, serif';
      let ty = boxY + 165;
      const headline = endTitle ? `“${endTitle}”` : (p.count > 0 ? `${p.count} dari ${cfg.total} Akhir Terbuka` : 'Baru Memasuki Arsip');
      for (const line of wrapLines(g, headline, W - 272)) {
        g.fillText(line, 136, ty);
        ty += 66;
      }

      // Ending progress blocks
      const blkY = boxY + 340;
      const blkGap = 18;
      const blkW = Math.min(92, Math.floor((W - 272 - blkGap * (cfg.total - 1)) / cfg.total));
      for (let i = 0; i < cfg.total; i++) {
        const bx = 136 + i * (blkW + blkGap);
        g.fillStyle = i < p.count ? cfg.acc : (isLight ? 'rgba(90,74,52,0.2)' : 'rgba(255,255,255,0.12)');
        g.fillRect(bx, blkY, blkW, 24);
      }

      g.fillStyle = subOnPaper;
      g.font = '26px system-ui, -apple-system, sans-serif';
      const metaLine = [
        `Akhir terbuka: ${p.count}/${cfg.total}`,
        session.maxStage ? `Tahap: ${session.maxStage}` : '',
        new Date().toLocaleDateString('id-ID', { day: 'numeric', month: 'short', year: 'numeric' })
      ].filter(Boolean).join('  ·  ');
      g.fillText(metaLine, 136, boxY + 422);

      // Subtle eye emblem watermark bottom-right of box
      g.save();
      g.translate(W - 190, boxY + boxH - 80);
      g.strokeStyle = cfg.acc;
      g.globalAlpha = 0.55;
      g.lineWidth = 4;
      g.beginPath();
      g.moveTo(-42, 0); g.quadraticCurveTo(0, -34, 42, 0); g.quadraticCurveTo(0, 34, -42, 0);
      g.stroke();
      g.fillStyle = cfg.acc;
      g.beginPath(); g.arc(0, 0, 12, 0, Math.PI * 2); g.fill();
      g.restore();
    }

    // Bottom brand footer
    const footY = H - 150;
    g.strokeStyle = isLight ? 'rgba(110,92,66,0.45)' : 'rgba(220,205,180,0.22)';
    g.lineWidth = 2;
    g.beginPath(); g.moveTo(92, footY); g.lineTo(W - 92, footY); g.stroke();

    g.fillStyle = cfg.ink;
    g.font = '700 34px system-ui, -apple-system, sans-serif';
    g.fillText('WARUNGINDIE.COM', 92, footY + 58);

    g.fillStyle = isLight ? '#5c4b36' : 'rgba(230,220,200,0.68)';
    g.font = '24px Consolas, monospace';
    g.textAlign = 'right';
    g.fillText(`/${GAME_ID}/`, W - 92, footY + 56);
    g.textAlign = 'left';

    return cv;
  }

  function downloadShareCard(btn) {
    if (!CFG) return;
    const cv = renderShareCardCanvas(CFG);
    const fname = `warungindie-${GAME_ID}.png`;
    const flashBtn = txt => {
      if (!btn) return;
      const old = btn.textContent;
      btn.textContent = txt;
      setTimeout(() => { btn.textContent = old; }, 1900);
    };
    const saveBlob = blob => {
      if (!blob) return;
      if (navigator.canShare && navigator.share) {
        try {
          const file = new File([blob], fname, { type: 'image/png' });
          if (navigator.canShare({ files: [file] })) {
            navigator.share({ title: CFG.title, text: buildShareText(CFG), files: [file] }).catch(() => triggerDownload(blob));
            flashBtn('Kartu dibagikan');
            return;
          }
        } catch (e) { /* fall through to download */ }
      }
      triggerDownload(blob);
      flashBtn('Kartu PNG tersimpan');
    };
    const triggerDownload = blob => {
      const url = URL.createObjectURL(blob);
      const a = document.createElement('a');
      a.href = url; a.download = fname;
      document.body.appendChild(a); a.click(); a.remove();
      setTimeout(() => URL.revokeObjectURL(url), 4000);
    };
    if (cv.toBlob) cv.toBlob(saveBlob, 'image/png');
    else {
      const a = document.createElement('a');
      a.href = cv.toDataURL('image/png'); a.download = fname;
      document.body.appendChild(a); a.click(); a.remove();
      flashBtn('Kartu PNG tersimpan');
    }
  }

  function copyShareText(btn) {
    if (!CFG) return;
    const txt = buildShareText(CFG);
    const done = () => {
      if (!btn) return;
      const old = btn.textContent;
      btn.textContent = 'Ringkasan tersalin';
      setTimeout(() => { btn.textContent = old; }, 1800);
    };
    if (navigator.clipboard && window.isSecureContext) {
      navigator.clipboard.writeText(txt).then(done, () => fallbackCopy(txt, done));
    } else fallbackCopy(txt, done);
  }

  function fallbackCopy(txt, cb) {
    const ta = document.createElement('textarea');
    ta.value = txt; ta.style.cssText = 'position:fixed;opacity:0';
    document.body.appendChild(ta); ta.select();
    try { document.execCommand('copy'); } catch (e) { /* */ }
    ta.remove();
    cb();
  }

  /* ================= 4. PENYISIPAN UI HALUS KE MENU & JEDA ================= */
  function injectStyles() {
    if (document.getElementById('wi-css')) return;
    const st = document.createElement('style');
    st.id = 'wi-css';
    st.textContent = `
.wi-row{display:flex;flex-wrap:wrap;gap:8px;margin-top:10px}
.wi-btn{display:inline-flex!important;align-items:center;gap:6px;width:auto!important;font:inherit!important;font-size:14.5px!important;padding:7px 12px!important;margin:0!important;border:1px solid rgba(220,206,180,.32)!important;border-left:3px solid #a33226!important;background:rgba(16,13,11,.78)!important;color:#efe5ce!important;text-decoration:none!important;cursor:pointer!important;line-height:1.25!important}
.wi-btn:hover,.wi-btn:focus-visible{background:#a33226!important;color:#fff8ea!important;border-color:#c84333!important;outline:none!important}
.wi-load{position:fixed;left:50%;bottom:max(14px,env(safe-area-inset-bottom));transform:translateX(-50%);z-index:9999;background:rgba(12,10,8,.92);color:#e7dcc6;border:1px solid rgba(216,163,74,.45);padding:7px 14px;font:13.5px/1.3 system-ui,sans-serif;pointer-events:none;transition:opacity .35s}
.wi-load.off{opacity:0}`;
    document.head.appendChild(st);
  }

  function makeLink(label, href) {
    const a = document.createElement('a');
    a.className = 'wi-btn';
    a.href = href;
    a.textContent = label;
    return a;
  }

  function makeBtn(label, onClick) {
    const b = document.createElement('button');
    b.type = 'button';
    b.className = 'wi-btn';
    b.textContent = label;
    b.addEventListener('click', e => { e.stopPropagation(); onClick(b); });
    return b;
  }

  function mountUI() {
    if (!CFG) return;
    injectStyles();

    // 1) Main menu bar: "← Arsip" + "Kartu Hasil (PNG)" (tampil saat sudah ada akhir terbuka)
    const menuHost = document.getElementById('pMain') || document.querySelector('#menu .box, #layarMenu .kotak, #layarMenu');
    if (menuHost && !menuHost.querySelector('.wi-menu-bar')) {
      const row = document.createElement('div');
      row.className = 'wi-row wi-menu-bar';
      if (!IS_MONOLITH) row.appendChild(makeLink('← Arsip WarungIndie', '../index.html'));
      const btnPng = makeBtn('Bagikan Kartu (PNG)', b => downloadShareCard(b));
      const btnTxt = makeBtn('Salin Ringkasan', b => copyShareText(b));
      row.appendChild(btnPng);
      row.appendChild(btnTxt);
      menuHost.appendChild(row);
    }

    // 2) Pause menu: subtle back-to-portal link
    if (!IS_MONOLITH) {
      const pauseHost = document.getElementById('pPause') || document.querySelector('#pause .box, #jeda .kotak, #jeda');
      if (pauseHost && !pauseHost.querySelector('.wi-pause-bar')) {
        const row = document.createElement('div');
        row.className = 'wi-row wi-pause-bar';
        row.appendChild(makeLink('← Kembali ke Arsip', '../index.html'));
        pauseHost.appendChild(row);
      }
    }

    // 3) Ending overlays: attach PNG & text share buttons if ending panel exists
    for (const sel of ['#akhir .box, #akhir', '#pEnd', '#layarAkhir .kotak, #layarAkhir']) {
      const endHost = document.querySelector(sel);
      if (endHost && !endHost.querySelector('.wi-end-bar')) {
        const row = document.createElement('div');
        row.className = 'wi-row wi-end-bar';
        row.appendChild(makeBtn('Unduh Kartu Hasil (PNG)', b => downloadShareCard(b)));
        row.appendChild(makeBtn('Salin untuk WA / X', b => copyShareText(b)));
        if (!IS_MONOLITH) row.appendChild(makeLink('← Gim Lainnya', '../index.html'));
        endHost.appendChild(row);
        break;
      }
    }
  }

  /* Helper progress toast for async audio loading */
  let toastEl = null;
  function showLoadProgress(text, done = false) {
    injectStyles();
    if (!toastEl) {
      toastEl = document.createElement('div');
      toastEl.className = 'wi-load';
      toastEl.setAttribute('aria-live', 'polite');
      document.body.appendChild(toastEl);
    }
    toastEl.textContent = text;
    toastEl.classList.toggle('off', !!done);
    if (done) setTimeout(() => { if (toastEl && toastEl.classList.contains('off')) { toastEl.remove(); toastEl = null; } }, 500);
  }

  window.Warung = {
    id: GAME_ID,
    cfg: CFG,
    progress: () => getProgress(CFG),
    sharePNG: downloadShareCard,
    shareText: copyShareText,
    buildText: () => buildShareText(CFG),
    toast: showLoadProgress
  };

  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', mountUI, { once: true });
  else mountUI();
})();
