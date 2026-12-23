/* ============================================================================
   shared/hub-epilogue.js — Anthology Medals (15 Achievements) +
   Secret Playable Meta-Horror Epilogue "PINTU 00:00 — ARSIP TERAKHIR"
   Powered by HorrorFX + HorrorAudioPro + HorrorShare • Pure Code
   ============================================================================ */
(function (global) {
  'use strict';

  var EPILOGUE_KEY = 'antologi_epilog_v1';

  function readJSON(key) {
    try {
      var raw = localStorage.getItem(key);
      return raw ? JSON.parse(raw) : null;
    } catch (e) { return null; }
  }

  function writeJSON(key, obj) {
    try { localStorage.setItem(key, JSON.stringify(obj)); } catch (e) {}
  }

  function getEpilogueSave() {
    return readJSON(EPILOGUE_KEY) || { unlocked: false, completed: false, ending: null };
  }

  function pad2(n) { return String(n).padStart(2, '0'); }
  function nowHHMM() {
    var d = new Date();
    return pad2(d.getHours()) + ':' + pad2(d.getMinutes());
  }

  function collectAnthologyState() {
    var d1 = readJSON('kamar07_meta_v1') || {};
    var d2 = readJSON('kosan02_memory_v1') || {};
    var d3 = readJSON('hp_hilang_k07_v1') || {};
    var d4 = readJSON('pos_ronda_cctv_v1') || {};
    var d5 = readJSON('gang_buntu_0200_v1') || {};
    var d6 = readJSON('ketindihan_0230_v1') || {};
    var d7 = readJSON('gema_bunker_v1') || {};
    var d8 = readJSON('sightjack_rs13_v1') || {};
    var d9 = readJSON('kamar_jenazah_v1') || {};
    var d10 = readJSON('meja_jelangkung_v1') || {};
    var d11 = readJSON('kereta_06_v1') || {};
    var d12 = readJSON('siaran_996fm_v1') || {};
    var d13 = readJSON('lingkaran_lilin_v1') || {};
    var d14 = readJSON('alas_roban_v1') || {};
    var d15 = readJSON('angkringan_0200_v1') || {};
    var d16 = readJSON('petak_umpet_v1') || {};
    var epi = getEpilogueSave();

    var e1 = Array.isArray(d1.endings) ? d1.endings.length : 0;
    var e3 = Array.isArray(d3.endings) ? d3.endings.length : (d3.endings ? Object.keys(d3.endings).length : 0);

    var w = {
      g01: (d1.wins || 0) > 0 || e1 > 0,
      g02: (d2.wins || 0) > 0 || (d2.nightmareWins || 0) > 0,
      g03: (d3.wins || 0) > 0 || e3 > 0,
      g04: (d4.wins || 0) > 0 || (d4.extremeWins || 0) > 0,
      g05: (d5.escapes || 0) > 0,
      g06: (d6.escapes || 0) > 0,
      g07: (d7.wins || 0) > 0 || (d7.hardWins || 0) > 0,
      g08: (d8.wins || 0) > 0 || (d8.hardWins || 0) > 0,
      g09: (d9.wins || 0) > 0 || (d9.hardWins || 0) > 0,
      g10: (d10.wins || 0) > 0 || (d10.hardWins || 0) > 0,
      g11: (d11.wins || 0) > 0 || (d11.hardWins || 0) > 0,
      g12: (d12.wins || 0) > 0 || (d12.hardWins || 0) > 0,
      g13: (d13.wins || 0) > 0,
      g14: (d14.wins || 0) > 0 || (d14.hardWins || 0) > 0,
      g15: (d15.wins || 0) > 0 || (d15.hardWins || 0) > 0,
      g16: (d16.wins || 0) > 0 || (d16.hardWins || 0) > 0
    };

    var clearedCount = Object.keys(w).filter(function (k) { return w[k]; }).length;
    var anyHard = (d2.nightmareWins || 0) > 0 || (d4.extremeWins || 0) > 0 || (d6.hardEscapes || 0) > 0 ||
      (d7.hardWins || 0) > 0 || (d8.hardWins || 0) > 0 || (d9.hardWins || 0) > 0 ||
      (d10.hardWins || 0) > 0 || (d11.hardWins || 0) > 0 || (d12.hardWins || 0) > 0 ||
      (d14.hardWins || 0) > 0 || (d15.hardWins || 0) > 0 || (d16.hardWins || 0) > 0;
    var totalDeaths = (d1.deaths || 0) + (d2.deaths || 0) + (d3.deaths || 0) + (d4.deaths || 0) +
      (d5.resets || 0) + (d6.deaths || 0) + (d7.deaths || 0) + (d8.deaths || 0) +
      (d9.deaths || 0) + (d10.deaths || 0) + (d11.deaths || 0) + (d12.deaths || 0) +
      (d13.deaths || 0) + (d14.deaths || 0) + (d15.deaths || 0) + (d16.deaths || 0);

    var medals = [
      { id: 'first', icon: '🕯️', name: 'Penyintas Pertama', desc: 'Tamatkan minimal 1 game di Antologi Malam 02:00.', ok: clearedCount >= 1 },
      { id: 'm01', icon: '📱', name: 'Penghuni Kamar 07', desc: 'Bertahan hingga 04:30 di Kamar 07: Ketindihan.', ok: w.g01 },
      { id: 'm02', icon: '⚡', name: 'Penjaga Token PLN', desc: 'Selamat di Kosan 02:00: Meteran Mati.', ok: w.g02 },
      { id: 'm03', icon: '🔑', name: 'Detektif HP Raka', desc: 'Buka misteri HP Hilang: Kamar No. 7.', ok: w.g03 },
      { id: 'm04', icon: '📹', name: 'Mata Elang Pos Ronda', desc: 'Selesaikan shift 05:00 di CCTV Pos Ronda.', ok: w.g04 },
      { id: 'm05', icon: '🔦', name: 'Penakluk Gang Buntu', desc: 'Keluar ke Jalan Raya di Gang Buntu 02:00.', ok: w.g05 },
      { id: 'm06', icon: '👁️', name: 'Kebal Ketindihan', desc: 'Bangun Subuh di Ketindihan 02:30.', ok: w.g06 },
      { id: 'm07', icon: '📡', name: 'Telinga Tajam Bunker', desc: 'Lolos dengan 3 kunci di Gema: Bunker Belanda.', ok: w.g07 },
      { id: 'm08', icon: '🏥', name: 'Pembajak Mata RSUD', desc: 'Nyalakan Lift Darurat di Sight-Jack: Bangsal 13.', ok: w.g08 },
      { id: 'm09', icon: '🧪', name: 'Forensik Berdarah Dingin', desc: 'Segel jenazah yang benar di Shift Kamar Jenazah.', ok: w.g09 },
      { id: 'm10', icon: '🔥', name: 'Raja Meja Lilin', desc: 'Menangkan taruhan di Meja Jelangkung.', ok: w.g10 },
      { id: 'm11', icon: '🚆', name: 'Penumpang Terakhir', desc: 'Tarik rem darurat di Kereta Terakhir: Gerbong 06.', ok: w.g11 },
      { id: 'm12', icon: '📻', name: 'Penyiar Tengah Malam', desc: 'Jaga pemancar sampai 04:30 di Siaran 99.6 FM.', ok: w.g12 },
      { id: 'm13', icon: '🕯️', name: 'Lingkaran Tongkrongan', desc: 'Tangkap Yang Kesurupan di Lingkaran Lilin (2–6 Pemain).', ok: w.g13 },
      { id: 'm14', icon: '🚗', name: 'Supir Alas Roban', desc: 'Tembus KM 10 tanpa tumbang di Alas Roban 01:00.', ok: w.g14 },
      { id: 'm15', icon: '☕', name: 'Juragan Angkringan', desc: 'Selesaikan shift 04:30 di Angkringan 02:00.', ok: w.g15 },
      { id: 'm16', icon: '🧸', name: 'Penakluk Boneka', desc: 'Siram air garam & akhiri ritual di Petak Umpet Boneka.', ok: w.g16 },
      { id: 'hard', icon: '🩸', name: 'Nyali Malam Jumat Kliwon', desc: 'Tamatkan minimal 1 game dalam Mode Hard / Kliwon.', ok: anyHard },
      { id: 'door00', icon: '🚪', name: 'Penjaga Pintu 00:00', desc: 'Buka dan selesaikan Epilog Rahasia Pintu 00:00.', ok: !!epi.completed }
    ];

    var unlockedMedals = medals.filter(function (m) { return m.ok; }).length;
    var epilogueOpen = clearedCount >= 3 || !!epi.unlocked || !!epi.completed;

    return {
      clearedCount: clearedCount,
      totalDeaths: totalDeaths,
      medals: medals,
      unlockedMedals: unlockedMedals,
      epilogueOpen: epilogueOpen,
      epi: epi
    };
  }

  // --------------------------------------------------------------------------
  // SECRET PLAYABLE META-HORROR EPILOGUE: "PINTU 00:00 — ARSIP TERAKHIR"
  // --------------------------------------------------------------------------
  var epilogueAudio = null;
  var epilogueRaf = 0;
  var epilogueStep = 0;
  var epilogueOpenFlag = false;

  var EPILOGUE_SCENES = [
    {
      tag: 'BERKAS #13 • FREKUENSI TERHUBUNG',
      ghost: 'shadow_tall',
      vis: 0.35,
      vocal: 'whisper_close',
      text: 'Kamu mengira dua belas malam itu terpisah.\nKosan Melati. Gang Buntu. Bangsal 13. Kamar Jenazah. Bunker Kaliurang. Kereta 06. Pemancar 99.6 FM.'
    },
    {
      tag: 'BERKAS #13 • POLA YANG SAMA',
      ghost: 'pocong',
      vis: 0.55,
      vocal: 'distant_sob',
      text: 'Setiap saksi melaporkan hal yang identik:\njangkrik mendadak mati, nada pelog tipis dari jauh, lalu sebuah layar menyala di tengah gelap.'
    },
    {
      tag: 'BERKAS #13 • PEMANCAR KE-13',
      ghost: 'kuntilanak',
      vis: 0.72,
      vocal: 'kuntilanak_laugh',
      text: 'Radio Rimba 99.6 FM tidak pernah menyiarkan suara keluar hutan.\nIa hanya meneruskan satu sinyal — langsung ke perangkat yang sedang kamu pegang sekarang, pukul {TIME} WIB.'
    },
    {
      tag: 'BERKAS #13 • DI BALIK LAYAR',
      ghost: 'peeker_face',
      vis: 0.92,
      vocal: 'guttural_groan',
      text: 'Setiap kali kamu menatap layar ini terlalu lama dalam gelap, jaraknya berkurang satu langkah.\nJangan menoleh ke belakang bahumu dulu. Tentukan pilihanmu sekarang.'
    }
  ];

  function initHubExtras() {
    var btnMedals = document.getElementById('btnMedals');
    var btnShareAnthology = document.getElementById('btnShareAnthology');
    var cardSecret = document.getElementById('card-secret-00');
    var secretBadge = document.getElementById('secretBadge');
    var secretDesc = document.getElementById('secretDesc');

    var modalMedals = document.getElementById('modalMedals');
    var medalsGrid = document.getElementById('medalsGrid');
    var medalsSummary = document.getElementById('medalsSummary');
    var btnCloseMedals = document.getElementById('btnCloseMedals');
    var btnModalShare = document.getElementById('btnModalShare');

    var modalPin = document.getElementById('modalSecretPin');
    var pinInputEl = document.getElementById('secretPinInput');
    var pinErrEl = document.getElementById('secretPinErr');
    var btnUnlockPin = document.getElementById('btnUnlockSecretPin');
    var btnClosePin = document.getElementById('btnCloseSecretPin');

    var modalEpi = document.getElementById('modalEpilogue');
    var epiCanvas = document.getElementById('epilogueCanvas');
    var epiTag = document.getElementById('epiTag');
    var epiText = document.getElementById('epiText');
    var epiNextBtn = document.getElementById('epiNextBtn');
    var epiChoices = document.getElementById('epiChoices');
    var epiChoiceCut = document.getElementById('epiChoiceCut');
    var epiChoiceOpen = document.getElementById('epiChoiceOpen');
    var epiCloseBtn = document.getElementById('epiCloseBtn');

    function refreshUI() {
      var st = collectAnthologyState();
      if (btnMedals) {
        btnMedals.textContent = '🏆 Medali Nyali (' + st.unlockedMedals + '/' + st.medals.length + ')';
      }
      if (secretBadge && secretDesc) {
        if (st.epi.completed) {
          secretBadge.textContent = '✓ TERUNGKAP (' + (st.epi.ending === 'cut' ? 'SINYAL PADAM' : 'PENERIMA KE-13') + ')';
          secretBadge.className = 'badge prog';
          secretDesc.textContent = 'Arsip ke-13 telah terbuka. Ketuk untuk memutar ulang epilog meta-horror yang menyatukan seluruh 12 malam.';
        } else if (st.epilogueOpen) {
          secretBadge.textContent = 'TERBUKA';
          secretBadge.className = 'badge featured';
          secretDesc.textContent = 'Kunci arsip telah terpenuhi. Ketuk untuk membuka Pintu 00:00 dan mengetahui siapa penerima sinyal ke-13...';
        } else {
          secretBadge.textContent = '🔒 TERKUNCI (' + st.clearedCount + '/3)';
          secretBadge.className = 'badge';
          secretDesc.textContent = 'Tamatkan minimal 3 game untuk membuka kunci otomatis — atau ketuk untuk memasukkan 4 digit Kode Arsip rahasia (petunjuk ada di Kamar 07).';
        }
      }
      return st;
    }

    function openMedalsModal() {
      var st = refreshUI();
      if (!modalMedals || !medalsGrid) return;
      medalsSummary.textContent = st.unlockedMedals + ' / ' + st.medals.length + ' Medali Terbuka • ' + st.clearedCount + '/16 Game Ditamatkan';
      medalsGrid.innerHTML = '';
      st.medals.forEach(function (m) {
        var row = document.createElement('div');
        row.className = 'medal-item' + (m.ok ? ' unlocked' : '');
        row.innerHTML =
          '<div class="medal-ico">' + (m.ok ? m.icon : '🔒') + '</div>' +
          '<div class="medal-body">' +
            '<div class="medal-name">' + m.name + '</div>' +
            '<div class="medal-desc">' + m.desc + '</div>' +
          '</div>';
        medalsGrid.appendChild(row);
      });
      modalMedals.classList.add('open');
    }

    function shareAnthologyCard() {
      var st = collectAnthologyState();
      if (!global.HorrorShare) return;
      var rank = st.clearedCount >= 16 ? 'LEGENDA MALAM' :
        st.clearedCount >= 8 ? 'PEMBURU ANOMALI' :
        st.clearedCount >= 3 ? 'NYALI BAJA' :
        st.clearedCount >= 1 ? 'PENYINTAS AWAL' : 'PENGUNJUNG BARU';
      global.HorrorShare.openShareModal({
        anthology: true,
        won: st.clearedCount >= 3,
        gameTitle: 'ANTOLOGI MALAM 02:00',
        code: 'WARUNGINDIE • 16 GAME',
        ghostKind: st.epi.completed ? 'hooded_entity' : 'kuntilanak',
        stamp: st.clearedCount + '/16 TAMAT',
        headline: 'SERTIFIKAT NYALI ANTOLOGI',
        summary: 'Telah menguji nyali di 16 game horor web lokal Indonesia (Pure Code, HRTF Binaural, Chiaroscuro).',
        stats: [
          { k: 'GAME DITAMATKAN', v: st.clearedCount + ' / 16' },
          { k: 'MEDALI NYALI', v: st.unlockedMedals + ' / ' + st.medals.length },
          { k: 'RANK NYALI', v: rank },
          { k: 'TOTAL TEWAS', v: st.totalDeaths + 'x' }
        ]
      });
    }

    function stopEpilogue() {
      epilogueOpenFlag = false;
      if (epilogueRaf) { cancelAnimationFrame(epilogueRaf); epilogueRaf = 0; }
      if (epilogueAudio) epilogueAudio.setInfrasound(0);
      if (modalEpi) modalEpi.classList.remove('open');
    }

    function renderEpilogueStep() {
      var scene = EPILOGUE_SCENES[epilogueStep];
      if (!scene) return;
      epiTag.textContent = scene.tag;
      epiText.textContent = scene.text.replace('{TIME}', nowHHMM());
      var isLast = epilogueStep === EPILOGUE_SCENES.length - 1;
      epiNextBtn.style.display = isLast ? 'none' : 'block';
      epiChoices.style.display = isLast ? 'grid' : 'none';
      if (epilogueAudio) {
        if (epilogueStep === 3) epilogueAudio.triggerVacuumSilence(1.1);
        epilogueAudio.playVocalHorror(scene.vocal, epilogueStep % 2 === 0 ? -0.6 : 0.6, 0, 0.5, 0.78);
        epilogueAudio.setInfrasound(0.35 + epilogueStep * 0.2);
      }
      if (navigator.vibrate) try { navigator.vibrate(epilogueStep === 3 ? [60, 40, 110] : 30); } catch (e) {}
    }

    function startEpilogueLoop() {
      var ctx = epiCanvas.getContext('2d');
      var t0 = performance.now();
      function loop(now) {
        if (!epilogueOpenFlag) return;
        var t = (now - t0) * 0.001;
        var w = epiCanvas.width, h = epiCanvas.height;
        var scene = EPILOGUE_SCENES[epilogueStep] || EPILOGUE_SCENES[0];

        ctx.fillStyle = '#040307';
        ctx.fillRect(0, 0, w, h);
        if (global.HorrorFX) {
          global.HorrorFX.applyGrunge(ctx, 0, 0, w, h, 'plaster', 0.35, 913);
          // Eerie doorway slit in center
          var slitW = 14 + epilogueStep * 22;
          var g = ctx.createLinearGradient(w * 0.5 - slitW, 0, w * 0.5 + slitW, 0);
          g.addColorStop(0, 'rgba(0,0,0,0)');
          g.addColorStop(0.5, epilogueStep === 3 ? 'rgba(180,22,34,0.34)' : 'rgba(130,170,190,0.22)');
          g.addColorStop(1, 'rgba(0,0,0,0)');
          ctx.fillStyle = g;
          ctx.fillRect(w * 0.5 - slitW, 14, slitW * 2, h - 28);

          global.HorrorFX.drawChiaroscuroGhost(ctx, w * 0.5, h * 0.55, 1.45 + epilogueStep * 0.25, scene.ghost, t, scene.vis, {
            scream: epilogueStep === 3,
            hands: epilogueStep >= 2,
            eyeColor: epilogueStep === 3 ? '#ff2a3c' : '#cdebe4',
            fps: 6
          });
          global.HorrorFX.drawPostFX(ctx, w, h, t, 0.35 + epilogueStep * 0.2, 'vhs');
        }
        epilogueRaf = requestAnimationFrame(loop);
      }
      epilogueRaf = requestAnimationFrame(loop);
    }

    function launchEpilogue() {
      if (!modalEpi || !epiCanvas) return;
      if (!epilogueAudio && global.HorrorAudioPro) {
        epilogueAudio = global.HorrorAudioPro.create('bunker');
      }
      if (epilogueAudio) epilogueAudio.ensure();
      epilogueStep = 0;
      epilogueOpenFlag = true;
      modalEpi.classList.add('open');
      renderEpilogueStep();
      startEpilogueLoop();
    }

    function finishEpilogue(choice) {
      var save = getEpilogueSave();
      save.unlocked = true;
      save.completed = true;
      save.ending = choice;
      writeJSON(EPILOGUE_KEY, save);
      refreshUI();

      if (choice === 'open' && global.HorrorFX) {
        if (epilogueAudio) epilogueAudio.playVocalHorror('shriek_scare', 0, 0, 0.3, 0.95);
        global.HorrorFX.triggerCinematicScare({
          kind: 'peeker_face',
          durationMs: 850,
          onDone: function () {
            stopEpilogue();
            if (global.HorrorShare) {
              global.HorrorShare.openShareModal({
                anthology: true,
                won: false,
                gameTitle: 'PINTU 00:00 — ARSIP KE-13',
                code: 'EPILOG RAHASIA',
                ghostKind: 'peeker_face',
                stamp: 'PENERIMA #13',
                headline: 'PINTU 00:00 TELAH TERBUKA',
                summary: 'Kamu membuka Pintu 00:00 pada pukul ' + nowHHMM() + ' WIB. Medali Penjaga Pintu 00:00 terbuka!',
                stats: [
                  { k: 'ENDING', v: 'PENERIMA KE-13' },
                  { k: 'WAKTU LOKAL', v: nowHHMM() + ' WIB' },
                  { k: 'MEDALI', v: 'PENJAGA 00:00' },
                  { k: 'PORTAL', v: 'WARUNGINDIE.COM' }
                ]
              });
            }
          }
        });
      } else {
        stopEpilogue();
        if (global.HorrorShare) {
          global.HorrorShare.openShareModal({
            anthology: true,
            won: true,
            gameTitle: 'PINTU 00:00 — ARSIP KE-13',
            code: 'EPILOG RAHASIA',
            ghostKind: 'shadow_tall',
            stamp: 'SINYAL PADAM',
            headline: 'PEMANCAR KE-13 DIPUTUS',
            summary: 'Kamu memutus sinyal 99.6 FM tepat waktu pukul ' + nowHHMM() + ' WIB. Medali Penjaga Pintu 00:00 terbuka!',
            stats: [
              { k: 'ENDING', v: 'SINYAL PADAM' },
              { k: 'WAKTU LOKAL', v: nowHHMM() + ' WIB' },
              { k: 'MEDALI', v: 'PENJAGA 00:00' },
              { k: 'PORTAL', v: 'WARUNGINDIE.COM' }
            ]
          });
        }
      }
    }

    if (btnMedals) btnMedals.addEventListener('click', openMedalsModal);
    if (btnShareAnthology) btnShareAnthology.addEventListener('click', shareAnthologyCard);
    if (btnModalShare) btnModalShare.addEventListener('click', function () {
      modalMedals.classList.remove('open');
      shareAnthologyCard();
    });
    if (btnCloseMedals) btnCloseMedals.addEventListener('click', function () {
      modalMedals.classList.remove('open');
    });
    if (modalMedals) modalMedals.addEventListener('click', function (e) {
      if (e.target === modalMedals) modalMedals.classList.remove('open');
    });

    if (cardSecret) {
      cardSecret.addEventListener('click', function () {
        var st = collectAnthologyState();
        if (st.epilogueOpen) {
          launchEpilogue();
        } else if (modalPin) {
          pinInputEl.value = '';
          pinErrEl.textContent = '';
          modalPin.classList.add('open');
          setTimeout(function () { pinInputEl.focus(); }, 60);
        }
      });
    }

    if (btnUnlockPin) {
      btnUnlockPin.addEventListener('click', function () {
        var val = (pinInputEl.value || '').trim();
        if (val === '0207' || val === '4107' || val === '0000') {
          var save = getEpilogueSave();
          save.unlocked = true;
          writeJSON(EPILOGUE_KEY, save);
          modalPin.classList.remove('open');
          refreshUI();
          launchEpilogue();
        } else {
          pinErrEl.textContent = 'Kode salah. Petunjuk: nomor jam & kamar Raka (0207) atau tamatkan 3 game.';
        }
      });
    }
    if (btnClosePin) btnClosePin.addEventListener('click', function () { modalPin.classList.remove('open'); });
    if (epiNextBtn) epiNextBtn.addEventListener('click', function () {
      epilogueStep++;
      renderEpilogueStep();
    });
    if (epiChoiceCut) epiChoiceCut.addEventListener('click', function () { finishEpilogue('cut'); });
    if (epiChoiceOpen) epiChoiceOpen.addEventListener('click', function () { finishEpilogue('open'); });
    if (epiCloseBtn) epiCloseBtn.addEventListener('click', stopEpilogue);

    refreshUI();
  }

  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', initHubExtras);
  } else {
    initHubExtras();
  }
})(window);
