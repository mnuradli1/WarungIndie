/* ============================================================================
   shared/horror-share.js — "Sertifikat Nyali" 9:16 Polaroid/CCTV PNG Generator
   + Web Share API (WA/IG/TikTok) + WarungIndie.com iframe-safe postMessage
   Zero external dependencies • Pure Canvas 2D • Works on http:// & file://
   Exposes window.HorrorShare
   ============================================================================ */
(function (global) {
  'use strict';

  var previewOverlay = null;
  var lastDataUrl = null;
  var lastFileName = 'sertifikat-nyali.png';
  var lastShareText = '';
  var stylesInjected = false;
  var returnTo,printReady,printSerial=0;
  var base = document.currentScript?.src;

  function injectStyles() {
    if (stylesInjected) return;
    stylesInjected = true;
    var st = document.createElement('style');
    st.id = 'horror-share-css';
    st.textContent =
      '.btn-share-nyali{display:flex;align-items:center;justify-content:center;gap:8px;width:100%;max-width:340px;' +
      'margin:8px auto 0;padding:11px 14px;border-radius:4px;border:1px solid rgba(196,164,108,0.46);' +
      'background:linear-gradient(180deg,rgba(28,22,16,0.92),rgba(14,11,9,0.96));color:#ebd3a2;' +
      'font-family:"Courier New",Courier,monospace;font-size:11px;font-weight:700;letter-spacing:1.2px;' +
      'cursor:pointer;text-transform:uppercase;box-shadow:0 4px 16px rgba(0,0,0,0.45);transition:transform .12s,border-color .18s;}' +
      '.btn-share-nyali:active{transform:scale(0.97);border-color:#ffd77a;}' +
      '.nyali-modal-backdrop{position:fixed;inset:0;z-index:9990;background:rgba(3,3,6,0.92);' +
      'display:none;align-items:center;justify-content:center;padding:14px;backdrop-filter:blur(4px);}' +
      '.nyali-modal-backdrop.open{display:flex;}' +
      '.nyali-modal-box{width:100%;max-width:360px;background:#0c0c12;border:1px solid #2b242c;border-radius:14px;' +
      'padding:14px;display:flex;flex-direction:column;align-items:center;gap:10px;box-shadow:0 18px 46px rgba(0,0,0,0.85);}' +
      '.nyali-modal-head{width:100%;display:flex;justify-content:space-between;align-items:center;' +
      'font-family:"Courier New",monospace;font-size:11.5px;color:#e0b86c;letter-spacing:1px;}' +
      '.nyali-close-btn{background:rgba(255,255,255,0.06);border:1px solid #323242;color:#d6d3de;' +
      'border-radius:8px;padding:4px 10px;font-size:12px;cursor:pointer;}' +
      '.nyali-preview-img{width:100%;max-height:56vh;object-fit:contain;border-radius:8px;border:1px solid #2a2428;background:#050507;}' +
      '.nyali-actions{width:100%;display:grid;grid-template-columns:1fr 1fr;gap:8px;}' +
      '.nyali-act-btn{padding:10px 8px;border-radius:9px;border:1px solid #3a2a2e;background:#1a1216;color:#f3e6e8;' +
      'font-size:11.5px;font-weight:700;cursor:pointer;letter-spacing:0.4px;}' +
      '.nyali-act-btn.primary{background:linear-gradient(160deg,#8e1a22,#5c1015);border-color:#d83a44;color:#fff;}' +
      '.nyali-status{font:13px/1.45 system-ui;color:#c4bcad;text-align:center;min-height:14px;}' +
      '#horror-share-modal{margin:0;border:0;max-width:none;max-height:none;width:100%;height:100dvh;box-sizing:border-box;}' +
      '#horror-share-modal::backdrop{background:#010204d9}' +
      '#horror-share-modal *{box-sizing:border-box}' +
      '#horror-share-modal .nyali-modal-box{max-height:94dvh;overflow:auto;overscroll-behavior:contain;touch-action:pan-y;border-radius:3px;background:#101111;border-color:#514a3e;gap:7px;padding:8px 14px 14px}' +
      '#horror-share-modal button{min-height:44px;min-width:44px;border-radius:3px;font:600 13px system-ui;touch-action:manipulation}' +
      '#horror-share-modal .nyali-preview-img{border-radius:0;border:0;max-height:min(61dvh,100dvh - 211px);background:#080908}' +
      '#horror-share-modal .nyali-act-btn{background:#181919;color:#f8eada;border-color:#675846}' +
      '#horror-share-modal .nyali-act-btn.primary{background:#e3c798;color:#211b12;border-color:#cfaf7b}' +
      '#horror-share-modal .nyali-modal-head{color:#e3cca8}' +
      '#nyali-next{display:flex;align-items:center;justify-content:space-between;width:100%;gap:10px;min-height:44px;padding:6px 0;border-top:1px solid #564a3b;font:600 13px/1.35 system-ui;color:#f5d099;text-align:left;text-transform:none;letter-spacing:0;text-decoration:none}' +
      '#nyali-next[hidden]{display:none!important}#nyali-next::after{content:"→";font:20px Georgia}' +
      '#horror-share-modal:has(#nyali-next:not([hidden])) .nyali-preview-img{max-height:min(59dvh,100dvh - 265px)}' +
      '@media(min-aspect-ratio:4/3) and (max-height:620px){' +
      '#horror-share-modal .nyali-modal-box{display:grid;grid-template-columns:45dvh 1fr;grid-template-rows:auto 1fr auto;width:100%;max-width:685px;padding:10px;gap:0 16px}' +
      '#horror-share-modal .nyali-preview-img{grid-column:1;grid-row:1/4;height:80dvh;max-height:80dvh}' +
      '#horror-share-modal .nyali-actions{grid-column:2;grid-row:3}' +
      '#horror-share-modal .nyali-status{grid-column:2;grid-row:2;text-align:left}' +
      '#horror-share-modal #nyali-next{grid-column:2;grid-row:4;margin-top:4px}' +
      '#horror-share-modal:has(#nyali-next:not([hidden])) .nyali-preview-img{max-height:80dvh;grid-row:1/5}}';
    document.head.appendChild(st);
  }

  function pad2(n) { return String(n).padStart(2, '0'); }

  function formatNow() {
    var d = new Date();
    return d.getFullYear() + '-' + pad2(d.getMonth() + 1) + '-' + pad2(d.getDate()) +
      ' ' + pad2(d.getHours()) + ':' + pad2(d.getMinutes()) + ' WIB';
  }

  function wrapLines(ctx, text, maxW, maxLines) {
    var words = String(text || '').replace(/\s+/g, ' ').trim().split(' ');
    var lines = [];
    var cur = '';
    for (var i = 0; i < words.length; i++) {
      var test = cur ? (cur + ' ' + words[i]) : words[i];
      if (ctx.measureText(test).width > maxW && cur) {
        lines.push(cur);
        cur = words[i];
        if (lines.length >= (maxLines || 3)) break;
      } else {
        cur = test;
      }
    }
    if (cur && lines.length < (maxLines || 3)) lines.push(cur);
    return lines;
  }

  /**
   * Render a crisp 720x1280 (9:16 IG Story / WA Status) Polaroid/CCTV Horror Card PNG
   */
  function renderCard(opts) {
    var o = opts || {};
    var W = 720, H = 1280;
    var c = document.createElement('canvas');
    c.width = W;
    c.height = H;
    var ctx = c.getContext('2d');
    var won = !!o.won;
    var isAnthology = !!o.anthology;

    // 1. Deep nocturnal background gradient
    var bg = ctx.createRadialGradient(W * 0.5, H * 0.28, 40, W * 0.5, H * 0.5, H * 0.78);
    if (won) {
      bg.addColorStop(0, '#102421');
      bg.addColorStop(0.5, '#080e12');
      bg.addColorStop(1, '#030406');
    } else if (isAnthology) {
      bg.addColorStop(0, '#221218');
      bg.addColorStop(0.55, '#0a080d');
      bg.addColorStop(1, '#030305');
    } else {
      bg.addColorStop(0, '#290a0e');
      bg.addColorStop(0.52, '#0c0507');
      bg.addColorStop(1, '#030203');
    }
    ctx.fillStyle = bg;
    ctx.fillRect(0, 0, W, H);

    // Apply shared procedural grunge if loaded
    if (global.HorrorFX && global.HorrorFX.applyGrunge) {
      global.HorrorFX.applyGrunge(ctx, 0, 0, W, H, 'plaster', 0.34, 707);
    }

    // Outer technical CCTV frame
    ctx.strokeStyle = won ? 'rgba(84, 212, 152, 0.34)' : 'rgba(224, 52, 64, 0.42)';
    ctx.lineWidth = 3;
    ctx.strokeRect(28, 28, W - 56, H - 56);

    // Corner brackets
    ctx.strokeStyle = won ? '#5be0a4' : '#e63946';
    ctx.lineWidth = 5;
    var bk = 34;
    // TL
    ctx.beginPath(); ctx.moveTo(28, 28 + bk); ctx.lineTo(28, 28); ctx.lineTo(28 + bk, 28); ctx.stroke();
    // TR
    ctx.beginPath(); ctx.moveTo(W - 28 - bk, 28); ctx.lineTo(W - 28, 28); ctx.lineTo(W - 28, 28 + bk); ctx.stroke();
    // BL
    ctx.beginPath(); ctx.moveTo(28, H - 28 - bk); ctx.lineTo(28, H - 28); ctx.lineTo(28 + bk, H - 28); ctx.stroke();
    // BR
    ctx.beginPath(); ctx.moveTo(W - 28 - bk, H - 28); ctx.lineTo(W - 28, H - 28); ctx.lineTo(W - 28, H - 28 - bk); ctx.stroke();

    // 2. Top REC header
    ctx.fillStyle = won ? '#4be39a' : '#ff3344';
    ctx.beginPath();
    ctx.arc(68, 76, 9, 0, Math.PI * 2);
    ctx.fill();

    ctx.font = 'bold 22px "Courier New", monospace';
    ctx.fillStyle = '#e5e0d8';
    ctx.fillText((o.code || 'ARSIP #00') + '  •  SERTIFIKAT NYALI', 90, 84);

    ctx.font = '20px "Courier New", monospace';
    ctx.fillStyle = '#9a96a6';
    ctx.fillText(formatNow(), 60, 122);

    // 3. Polaroid / Evidence Viewport Box (with Chiaroscuro Ghost!)
    var px = 64, py = 156, pw = W - 128, ph = 400;
    ctx.fillStyle = '#050508';
    ctx.fillRect(px, py, pw, ph);
    ctx.strokeStyle = 'rgba(255,255,255,0.14)';
    ctx.lineWidth = 2;
    ctx.strokeRect(px, py, pw, ph);

    ctx.save();
    ctx.beginPath();
    ctx.rect(px, py, pw, ph);
    ctx.clip();
    // Ambient moon/red glow inside evidence window
    var evG = ctx.createRadialGradient(px + pw * 0.5, py + ph * 0.45, 20, px + pw * 0.5, py + ph * 0.5, pw * 0.7);
    evG.addColorStop(0, won ? 'rgba(72, 168, 136, 0.25)' : 'rgba(175, 24, 34, 0.28)');
    evG.addColorStop(1, 'rgba(2, 2, 4, 0.96)');
    ctx.fillStyle = evG;
    ctx.fillRect(px, py, pw, ph);

    if (global.HorrorFX && global.HorrorFX.drawChiaroscuroGhost) {
      global.HorrorFX.drawChiaroscuroGhost(
        ctx,
        px + pw * 0.5,
        py + ph * 0.56,
        2.5,
        o.ghostKind || (won ? 'shadow_tall' : 'kuntilanak'),
        1.7,
        won ? 0.55 : 0.96,
        { scream: !won, hands: !won, eyeColor: won ? '#7ef0c0' : '#ff3344', fps: 7 }
      );
    }
    // Scanlines inside photo
    ctx.fillStyle = 'rgba(0,0,0,0.22)';
    for (var sy = py; sy < py + ph; sy += 4) ctx.fillRect(px, sy, pw, 1);
    ctx.restore();

    // Tilted Rubber Stamp ("SELAMAT" / "TERCATAT TEWAS" / "ANTOLOGI")
    ctx.save();
    ctx.translate(px + pw - 150, py + ph - 72);
    ctx.rotate(-0.14);
    var stampCol = won ? '#5be0a4' : (isAnthology ? '#f0c36a' : '#ff3b4a');
    ctx.strokeStyle = stampCol;
    ctx.lineWidth = 5;
    ctx.strokeRect(-124, -34, 248, 68);
    ctx.fillStyle = 'rgba(0,0,0,0.65)';
    ctx.fillRect(-122, -32, 244, 64);
    ctx.font = 'bold 28px "Courier New", monospace';
    ctx.fillStyle = stampCol;
    ctx.textAlign = 'center';
    ctx.fillText(o.stamp || (won ? 'SELAMAT' : 'TEWAS'), 0, 10);
    ctx.restore();
    ctx.textAlign = 'left';

    // 4. Title & Outcome Headline
    ctx.font = 'bold 22px "Courier New", monospace';
    ctx.fillStyle = '#d9a441';
    ctx.fillText((o.gameTitle || 'ANTOLOGI MALAM 02:00').toUpperCase(), 64, 610);

    ctx.font = 'bold 42px -apple-system, BlinkMacSystemFont, "Segoe UI", sans-serif';
    ctx.fillStyle = '#f5f1e8';
    var headLines = wrapLines(ctx, o.headline || (won ? 'BERTAHAN HINGGA SUBUH' : 'TERTARIK KE KEGELAPAN'), W - 128, 2);
    for (var hi = 0; hi < headLines.length; hi++) {
      ctx.fillText(headLines[hi], 64, 662 + hi * 50);
    }

    var afterHeadY = 662 + headLines.length * 50 + 6;
    if (o.summary) {
      ctx.font = '23px -apple-system, BlinkMacSystemFont, "Segoe UI", sans-serif';
      ctx.fillStyle = '#b0acb8';
      var sumLines = wrapLines(ctx, o.summary, W - 128, 3);
      for (var si = 0; si < sumLines.length; si++) {
        ctx.fillText(sumLines[si], 64, afterHeadY + si * 32);
      }
      afterHeadY += sumLines.length * 32 + 16;
    }

    // 5. Stat Boxes (2x2 grid)
    var stats = o.stats && o.stats.length ? o.stats.slice(0, 4) : [
      { k: 'STATUS', v: won ? 'PENYINTAS' : 'KORBAN' },
      { k: 'RANK NYALI', v: o.rank || (won ? 'NYALI BAJA' : 'PERLU DOA') },
      { k: 'WAKTU LOKAL', v: pad2(new Date().getHours()) + ':' + pad2(new Date().getMinutes()) + ' WIB' },
      { k: 'PLATFORM', v: 'WARUNGINDIE.COM' }
    ];
    var boxY = Math.max(820, Math.min(860, afterHeadY));
    var boxW = (W - 128 - 18) / 2;
    var boxH = 92;
    for (var stIdx = 0; stIdx < stats.length; stIdx++) {
      var col = stIdx % 2;
      var row = Math.floor(stIdx / 2);
      var bx = 64 + col * (boxW + 18);
      var by = boxY + row * (boxH + 16);
      ctx.fillStyle = 'rgba(20, 20, 28, 0.88)';
      ctx.fillRect(bx, by, boxW, boxH);
      ctx.strokeStyle = 'rgba(255,255,255,0.11)';
      ctx.lineWidth = 1.5;
      ctx.strokeRect(bx, by, boxW, boxH);

      ctx.font = 'bold 16px "Courier New", monospace';
      ctx.fillStyle = '#8b8796';
      ctx.fillText(String(stats[stIdx].k || '').toUpperCase().slice(0, 20), bx + 16, by + 32);

      ctx.font = 'bold 26px "Courier New", monospace';
      ctx.fillStyle = '#f3ece0';
      ctx.fillText(String(stats[stIdx].v || '-').slice(0, 18), bx + 16, by + 70);
    }

    // 6. WarungIndie.com Branding Footer
    ctx.strokeStyle = 'rgba(255,255,255,0.12)';
    ctx.beginPath();
    ctx.moveTo(64, H - 146);
    ctx.lineTo(W - 64, H - 146);
    ctx.stroke();

    ctx.font = 'bold 24px "Courier New", monospace';
    ctx.fillStyle = '#f2c977';
    ctx.fillText('WARUNGINDIE.COM', 64, H - 102);

    ctx.font = '19px "Courier New", monospace';
    ctx.fillStyle = '#8c8896';
    ctx.fillText('ANTOLOGI MALAM 02:00 • 16 GAME HOROR WEB INDONESIA', 64, H - 68);

    // Apply subtle VHS post-pass on full card
    if (global.HorrorFX && global.HorrorFX.drawPostFX) {
      global.HorrorFX.drawPostFX(ctx, W, H, 2.3, won ? 0.18 : 0.48, 'chiaroscuro');
    }

    return c.toDataURL('image/png');
  }

  function dataUrlToBlob(dataUrl) {
    var parts = dataUrl.split(',');
    var bin = atob(parts[1]);
    var arr = new Uint8Array(bin.length);
    for (var i = 0; i < bin.length; i++) arr[i] = bin.charCodeAt(i);
    return new Blob([arr], { type: 'image/png' });
  }

  function ensurePreviewModal() {
    injectStyles();
    if (previewOverlay) return previewOverlay;
    var el = document.createElement('dialog');
    el.className = 'nyali-modal-backdrop';
    el.id = 'horror-share-modal';
    el.setAttribute('aria-labelledby','nyali-label');
    el.innerHTML =
      '<div class="nyali-modal-box">' +
        '<div class="nyali-modal-head">' +
          '<span id="nyali-label">KARTU NYALI</span>' +
          '<button type="button" class="nyali-close-btn" id="nyali-close" aria-label="Tutup kartu">✕</button>' +
        '</div>' +
        '<img class="nyali-preview-img" id="nyali-img" alt="Kartu Sertifikat Nyali" />' +
        '<div class="nyali-actions">' +
          '<button type="button" class="nyali-act-btn primary" id="nyali-share-btn">Bagikan</button>' +
          '<button type="button" class="nyali-act-btn" id="nyali-dl-btn">Simpan PNG</button>' +
        '</div>' +
        '<div class="nyali-status" id="nyali-status" role="status"></div>' +
        '<a id="nyali-next" hidden></a>' +
      '</div>';
    document.body.appendChild(el);
    function close(){
      printSerial++;
      el.classList.remove('open');
      if(el.open)el.close();
      if(returnTo?.isConnected)returnTo.focus({preventScroll:true});
    }
    el.addEventListener('cancel',function(e){e.preventDefault();close()});
    el.querySelector('#nyali-close').addEventListener('click',close);
    el.addEventListener('click', function (e) {
      if (e.target === el) close();
    });
    el.querySelector('#nyali-dl-btn').addEventListener('click', function () {
      if (!lastDataUrl) return;
      var a = document.createElement('a');
      a.href = lastDataUrl;
      a.download = lastFileName;
      document.body.appendChild(a);
      a.click();
      document.body.removeChild(a);
      el.querySelector('#nyali-status').textContent = 'Unduhan dimulai. Cari ' + lastFileName + ' di folder unduhan.';
    });
    el.querySelector('#nyali-share-btn').addEventListener('click', function () {
      var st = el.querySelector('#nyali-status');
      if (!lastDataUrl) return;
      try {
        var blob = dataUrlToBlob(lastDataUrl);
        var file = new File([blob], lastFileName, { type: 'image/png' });
        if (navigator.canShare && navigator.canShare({ files: [file] })) {
          navigator.share({
            title: 'Sertifikat Nyali — WarungIndie.com',
            text: lastShareText,
            files: [file]
          }).then(function () {
            st.textContent = '✓ Kartu berhasil dibagikan!';
          }).catch(function () {
            st.textContent = 'Bagikan dibatalkan — kamu bisa tekan SIMPAN PNG.';
          });
          return;
        }
      } catch (e) {}
      st.textContent = 'Berbagi langsung belum tersedia. Pilih Simpan PNG untuk mengunduh kartunya.';
    });
    previewOverlay = el;
    return el;
  }

  function openShareModal(opts) {
    var modal = ensurePreviewModal();
    returnTo=opts?.trigger||document.activeElement;
    var print=opts?.print;
    lastDataUrl = print?.data||renderCard(opts);
    var slug = String((opts && opts.gameTitle) || 'antologi').toLowerCase().replace(/[^a-z0-9]+/g, '-');
    lastFileName = 'nyali-' + slug + '.png';
    lastShareText = (opts && opts.won ? 'Saya selamat di ' : 'Saya tewas di ') +
      ((opts && opts.gameTitle) || 'Antologi Malam 02:00') + ' — Mainkan di WarungIndie.com!';
    modal.querySelector('#nyali-label').textContent=print?.name||'KARTU NYALI';
    modal.querySelector('#nyali-img').src = lastDataUrl;
    modal.querySelector('#nyali-img').alt=print?.description||[opts?.gameTitle,opts?.headline,opts?.summary].filter(Boolean).join('. ')||'Kartu Nyali';
    modal.querySelector('#nyali-status').textContent = print?.caption||'Simpan kartu ini atau bagikan ke temanmu.';
    var next=modal.querySelector('#nyali-next');
    next.hidden=!print?.next;
    next.onclick=null;
    next.removeAttribute('target');
    next.removeAttribute('aria-description');
    if(print?.next){
      next.textContent='Bawa '+print.next.item+' ke '+print.next.place;
      next.href=print.next.href;
      if(print.next.store){
        next.target='_parent';
        next.onclick=print.next.send;
      }
      next.setAttribute('aria-description',print.next.tip);
    }else next.removeAttribute('href');
    modal.classList.add('open');
    if(!modal.open&&modal.showModal)modal.showModal();
    modal.querySelector('#nyali-close').focus({preventScroll:true});

    // Notify WarungIndie.com parent frame if embedded
    try {
      if (global.parent && global.parent !== global) {
        global.parent.postMessage({
          type: 'WARUNGINDIE_SHARE_CARD',
          game: (opts && opts.gameTitle) || document.title,
          won: !!(opts && opts.won)
        }, '*');
      }
    } catch (e) {}
    return lastDataUrl;
  }

  function loadPrintFile(file){
    return new Promise(function(resolve,reject){
      var script=document.createElement('script');
      script.onload=()=>{script.remove();resolve()};
      script.onerror=()=>{script.remove();reject(new Error(file))};
      script.src=new URL(file,base);
      document.head.append(script);
    });
  }
  // Defer the extra painter until a result is requested, and never pop it
  // over a fresh attempt if the player opted to retry during the load.
  async function openPrint(run,trigger){
    if(!Number.isInteger(run?.id)||run.id<1||run.id>16||!trigger||trigger.disabled)return;
    var serial=++printSerial,print;
    trigger.disabled=true;
    trigger.setAttribute('aria-busy','true');
    try{
      if(!printReady)printReady=Promise.all([
        global.NightCovers||loadPrintFile('cover-art.js'),
        global.NightPrint||loadPrintFile('keepsakes.js')
      ]);
      await printReady;
      if(serial!==printSerial||!trigger.getClientRects().length)return;
      print=global.NightPrint.render(run);
    }catch{
      // An older cache may not have the new artwork yet.
      printReady=null;
    }finally{
      trigger.removeAttribute('aria-busy');
      trigger.disabled=false;
    }
    if(serial!==printSerial||!trigger.getClientRects().length)return;
    if(trigger.matches('.btn-share-nyali')&&global.Malam?.lastRun!==run)return;
    return openShareModal({trigger,print,won:run.won,gameTitle:run.title,headline:run.ending});
  }

  // Extract clean text summary from an end-screen DOM container
  function scrapeEndScreen(container, cfg) {
    var h = container.querySelector('h1, h2, .end-title, .over-title, .victory-title, [id*="title"]');
    var p = container.querySelector('p, .end-desc, .over-desc, .victory-desc, [id*="reason"], [id*="desc"]');
    var headline = h ? h.textContent.trim() : (cfg.won ? 'SELAMAT HINGGA SUBUH' : 'TEWAS DI KEGELAPAN');
    var summary = p ? p.textContent.trim() : '';
    // Endings can mention "subuh" even after a loss. Use the actual screen state.
    var won = container.matches('#screen-victory, #screen-win, .victory, .good');

    // Pull up to 4 stats from storage if available
    var stats = [];
    stats.push({ k: 'STATUS', v: won ? 'PENYINTAS' : 'KORBAN' });
    stats.push({ k: 'RANK NYALI', v: won ? 'NYALI BAJA' : 'PERLU DOA' });
    try {
      var raw = cfg.storageKey ? localStorage.getItem(cfg.storageKey) : null;
      if (raw) {
        var d = JSON.parse(raw);
        var wins = d.wins || d.escapes || (Array.isArray(d.endings) ? d.endings.length : 0) || 0;
        var deaths = d.deaths || 0;
        stats.push({ k: 'REKOR SELAMAT', v: wins + 'x' });
        stats.push({ k: 'TOTAL TEWAS', v: deaths + 'x' });
      }
    } catch (e) {}
    if (stats.length < 4) {
      stats.push({ k: 'WAKTU LOKAL', v: pad2(new Date().getHours()) + ':' + pad2(new Date().getMinutes()) + ' WIB' });
      stats.push({ k: 'PORTAL', v: 'WARUNGINDIE.COM' });
    }

    return {
      gameTitle: cfg.title || document.title.split('—')[0].trim(),
      code: cfg.code || 'ARSIP',
      ghostKind: cfg.ghostKind || 'kuntilanak',
      won: won,
      stamp: won ? 'SELAMAT' : 'TEWAS',
      headline: headline,
      summary: summary,
      stats: stats
    };
  }

  /**
   * Auto-injects "📸 SIMPAN KARTU NYALI (PNG)" button into Game Over & Victory screens
   * AND posts WARUNGINDIE_GAME_RESULT event to parent iframe when end screens appear.
   */
  function attachAuto(cfg) {
    injectStyles();
    var c = cfg || {};
    var selectors = [
      '#screen-gameover', '#screen-victory', '#screen-ending',
      '#overlay-end', '#end-screen', '#screen-over', '#screen-win'
    ];

    function mountButtons() {
      var mounted = 0;
      for (var i = 0; i < selectors.length; i++) {
        var el = document.querySelector(selectors[i]);
        if (!el || el.querySelector('.btn-share-nyali')) continue;
        // The store can rewrite the exit before DOMContentLoaded. In that
        // case appending to the horizontal veil pushes the entire story left.
        var card = el.querySelector('.end-inner, .ending-inner, .end-card, .modal-card, .card, .screen-card, .result-card, .overlay-card') || el;
        var anchor = card.querySelector('a[data-wi-exit], a[data-wi-detail], a[href*="index.html"], .back-link, .btn-back');
        var btn = document.createElement('button');
        btn.type = 'button';
        btn.className = 'btn-share-nyali';
        btn.innerHTML = '<svg viewBox="0 0 24 24" width="14" height="14" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><path d="M23 19a2 2 0 0 1-2 2H3a2 2 0 0 1-2-2V8a2 2 0 0 1 2-2h4l2-3h6l2 3h4a2 2 0 0 1 2 2z"/><circle cx="12" cy="13" r="4"/></svg><span>SIMPAN KARTU NYALI (PNG)</span>';
        (function (targetEl) {
          btn.addEventListener('click', function (event) {
            if(global.Malam?.lastRun)return openPrint(global.Malam.lastRun,event.currentTarget);
            openShareModal(scrapeEndScreen(targetEl, c));
          });
        })(el);
        if (anchor && anchor.parentNode) {
          anchor.parentNode.insertBefore(btn, anchor);
        } else {
          card.appendChild(btn);
        }
        mounted++;
      }
      return mounted;
    }

    if (document.readyState === 'loading') {
      document.addEventListener('DOMContentLoaded', mountButtons);
    } else {
      mountButtons();
    }
  }

  global.HorrorShare = {
    renderCard: renderCard,
    openPrint: openPrint,
    openShareModal: openShareModal,
    attachAuto: attachAuto
  };
})(window);
