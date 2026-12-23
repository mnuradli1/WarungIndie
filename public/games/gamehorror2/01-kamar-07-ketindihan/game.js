/* =========================================================
   KAMAR 07: KETINDIHAN — Main Game Engine
   Hybrid Found-Phone OS + 2D Dark Bedroom / Ketindihan
   Pure Vanilla JS • Zero External Dependencies • 60 FPS
   ========================================================= */

(function () {
  "use strict";

  const AudioFX = window.HorrorAudio;
  const FX = window.HorrorFX || null;
  var proAudio = window.HorrorAudioPro ? window.HorrorAudioPro.create("kosan") : null;
  var micSensor = window.HorrorMic ? window.HorrorMic.create() : null;
  var gyroSensor = window.HorrorGyro ? window.HorrorGyro.create({ maxDeg: 30, deadzone: 1.6, smooth: 0.22 }) : null;
  const darkAdapt = FX && FX.createDarkAdaptation ? FX.createDarkAdaptation() : null;
  const peripheral = FX && FX.createPeripheralController ? FX.createPeripheralController() : null;

  const STORAGE_KEY = "kamar07_meta_v1";
  const MUTE_STORAGE_KEY = "kamar07_muted_v1";

  // ==================== DOM REFERENCES ====================
  const $ = (id) => document.getElementById(id);

  const shell = $("phone-shell");
  const screenStart = $("screen-start");
  const screenGame = $("screen-game");
  const screenGameOver = $("screen-gameover");
  const screenVictory = $("screen-victory");

  const realClockLabel = $("real-clock-label");
  const returningMemory = $("returning-memory");
  const btnMicToggle = $("btn-mic-toggle");
  const btnGyroToggle = $("btn-gyro-toggle");
  const btnStart = $("btn-start");
  const btnRetry = $("btn-retry");
  const btnPlayAgain = $("btn-play-again");
  const btnMute = $("btn-mute");
  const micLiveDot = $("mic-live-dot");

  // Status bar
  const gameClockEl = $("game-clock");
  const carrierLabel = $("carrier-label");
  const heartIcon = $("heart-icon");
  const panicFill = $("panic-fill");
  const panicText = $("panic-text");
  const batteryText = $("battery-text");
  const batteryFill = $("battery-fill");

  // Overlays
  const panicOverlay = $("panic-overlay");
  const redStaticOverlay = $("red-static-overlay");
  const toastBanner = $("toast-banner");
  const toastApp = $("toast-app");
  const toastTime = $("toast-time");
  const toastBody = $("toast-body");

  // Modes & Switcher
  const viewHp = $("view-hp");
  const viewKamar = $("view-kamar");
  const switchHp = $("switch-hp");
  const switchKamar = $("switch-kamar");
  const dotHp = $("dot-hp");
  const dotKamar = $("dot-kamar");

  // HP Tabs
  const hpTabBtns = document.querySelectorAll(".hp-tab");
  const hpPanels = {
    chat: $("tab-chat"),
    pantangan: $("tab-pantangan"),
    panggilan: $("tab-panggilan"),
  };
  const badgeChat = $("badge-chat");
  const badgeRules = $("badge-rules");
  const badgeCalls = $("badge-calls");
  const hpSensoryBar = $("hp-sensory-bar");
  const hpSensoryText = $("hp-sensory-text");

  // Chat UI
  const threadPills = document.querySelectorAll(".thread-pill");
  const pillUnknown = $("pill-unknown");
  const pillUnknownLabel = $("pill-unknown-label");
  const unreadGrup = $("unread-grup");
  const unreadBuratna = $("unread-buratna");
  const unreadUnknown = $("unread-unknown");
  const chatMessagesEl = $("chat-messages");
  const typingIndicator = $("typing-indicator");
  const typingNameEl = $("typing-name");
  const quickRepliesEl = $("quick-replies");

  // Pantangan & Call Log UI
  const rulesListEl = $("rules-list");
  const noteSubtitle = $("note-subtitle");
  const callLogListEl = $("call-log-list");
  const signalStatusEl = $("signal-status");

  // Kamar Canvas & Controls
  const roomCanvas = $("room-canvas");
  const rctx = roomCanvas.getContext("2d", { alpha: false });
  const scareCanvas = $("scare-canvas");
  const sctx = scareCanvas.getContext("2d", { alpha: false });
  const edgeCueLeft = $("edge-cue-left");
  const edgeCueRight = $("edge-cue-right");
  const edgeCueTop = $("edge-cue-top");
  const microHint = $("micro-hint");
  const microHintText = $("micro-hint-text");
  const compassZones = document.querySelectorAll(".compass-zones span");
  const cueLeft = $("cue-left");
  const cueRight = $("cue-right");
  const panHint = $("pan-hint");
  const roomWhisper = $("room-whisper");
  const eyesClosedLabel = $("eyes-closed-label");
  const btnPanLeft = $("btn-pan-left");
  const btnPanRight = $("btn-pan-right");
  const btnGyroRecenter = $("btn-gyro-recenter");
  const btnFlash = $("btn-flash");
  const flashSub = $("flash-sub");
  const flashCdBar = $("flash-cd-bar");
  const btnEyes = $("btn-eyes");
  const eyesSub = $("eyes-sub");

  // Fake Call Overlay
  const overlayCall = $("overlay-call");
  const callCallerName = $("call-caller-name");
  const callCallerSub = $("call-caller-sub");
  const callActiveWhisper = $("call-active-whisper");
  const callBtnsRinging = $("call-buttons-ringing");
  const callBtnsConnected = $("call-buttons-connected");
  const btnCallReject = $("btn-call-reject");
  const btnCallAccept = $("btn-call-accept");
  const btnCallHangup = $("btn-call-hangup");

  // Meta & Scare Overlays
  const overlayMeta = $("overlay-meta");
  const metaMessage = $("meta-message");
  const btnMetaDismiss = $("btn-meta-dismiss");
  const overlayScare = $("overlay-scare");

  // End screens
  const gameoverTime = $("gameover-time");
  const gameoverCause = $("gameover-cause");
  const gameoverTip = $("gameover-tip");
  const gameoverStats = $("gameover-stats");
  const victoryBadge = $("victory-badge");
  const victoryTitle = $("victory-title");
  const victoryEpilogue = $("victory-epilogue");
  const victoryChatHead = $("victory-chat-head");
  const victoryChatBody = $("victory-chat-body");
  const victoryEndingsBar = $("victory-endings-bar");
  const victoryStats = $("victory-stats");

  // ==================== STATIC CONTENT DATA ====================
  const BASE_RULES = [
    {
      id: 1,
      blood: false,
      text: "Lampu kamar wajib dimatikan pukul 02:00–04:30. Gunakan FLASH HP hanya saat ada ketukan atau derit di dalam kamar.",
    },
    {
      id: 2,
      blood: false,
      text: "Jika suara jangkrik di luar mendadak berhenti, segera cek JENDELA atau PINTU. Sorot bayangan dengan FLASH sebelum ia masuk.",
    },
    {
      id: 3,
      blood: false,
      text: "Jika terdengar bunyi gamelan Pelog & pandangan memerah, TAHAN 'PEJAMKAN MATA' sampai sunyi. JANGAN MENYALAKAN FLASH.",
    },
  ];

  const EXTRA_RULES = {
    4: {
      id: 4,
      blood: true,
      text: "Nomor 'Kamar 07' sudah dicabut sejak 2023. Jika menelepon ke HP-mu, JANGAN DIANGKAT — segera tekan TOLAK.",
    },
    5: {
      id: 5,
      blood: true,
      text: "Pintu lemari kayu Kamar 07 tidak punya kunci. Jika terdengar derit kayu, arahkan ke LEMARI lalu tekan FLASH.",
    },
    6: {
      id: 6,
      blood: true,
      text: "BU RATNA SEDANG PULANG KAMPUNG MALAM INI. JANGAN PERCAYA PESAN YANG MENYURUHMU MEMBUKA PINTU.",
    },
  };

  // ==================== PERSISTENT META STORAGE ====================
  function loadMetaStats() {
    try {
      const raw = localStorage.getItem(STORAGE_KEY);
      if (raw) {
        const parsed = JSON.parse(raw);
        return {
          deaths: Number(parsed.deaths) || 0,
          wins: Number(parsed.wins) || 0,
          lastCause: String(parsed.lastCause || ""),
          endings: Array.isArray(parsed.endings) ? parsed.endings : [],
        };
      }
    } catch (e) {}
    return { deaths: 0, wins: 0, lastCause: "", endings: [] };
  }

  function saveMetaStats(stats) {
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(stats));
    } catch (e) {}
  }

  function applyMuteState(muted, persist) {
    AudioFX.setMuted(muted);
    if (proAudio) proAudio.setMuted(muted);
    btnMute.textContent = muted ? "🔇" : "🔊";
    if (persist) {
      try {
        localStorage.setItem(MUTE_STORAGE_KEY, muted ? "1" : "0");
      } catch (e) {}
    }
  }

  function loadMutePref() {
    try {
      const saved = localStorage.getItem(MUTE_STORAGE_KEY);
      if (saved === "1") {
        applyMuteState(true, false);
      }
    } catch (e) {}
  }

  function getRealClockHHMM() {
    const now = new Date();
    return `${String(now.getHours()).padStart(2, "0")}:${String(now.getMinutes()).padStart(2, "0")}`;
  }

  function updateStartMetaFlavor() {
    const now = new Date();
    const hhmm = getRealClockHHMM();
    const hr = now.getHours();

    let flavor = "Kosan Bu Ratna tidak suka tamu larut malam.";
    if (hr >= 0 && hr < 5) {
      flavor = "Kamu benar-benar main di jam segini? Jangan menoleh ke pintu kamarmu.";
    } else if (hr >= 21 || hr < 0) {
      flavor = "Malam sudah larut. Pastikan pintu kamarmu terkunci.";
    } else if (hr >= 5 && hr < 12) {
      flavor = "Meski masih pagi di tempatmu, di Kamar 07 selalu pukul 02:00.";
    }
    realClockLabel.textContent = `JAM LOKAL ${hhmm} • ${flavor}`;

    const stats = loadMetaStats();
    const endingCount = stats.endings ? stats.endings.length : 0;
    if (stats.deaths > 0 || stats.wins > 0) {
      returningMemory.hidden = false;
      if (stats.wins > 0 && stats.deaths === 0) {
        returningMemory.textContent = `Kamu sudah lolos sampai Subuh (${stats.wins}x • Ending ${endingCount}/3)... kenapa balik lagi ke Kamar 07?`;
      } else if (stats.wins > 0) {
        returningMemory.textContent = `Catatan Kamar 07: ${stats.wins}x selamat (Ending ${endingCount}/3), ${stats.deaths}x tidak bangun lagi.`;
      } else {
        returningMemory.textContent = `Kamu sudah ${stats.deaths} kali gagal melewati malam di Kamar 07. Kali ini, patuhi semua pantangan.`;
      }
    } else {
      returningMemory.hidden = true;
    }
  }

  // ==================== GAME STATE ====================
  const START_MINUTES = 120; // 02:00
  const END_MINUTES = 270;   // 04:30
  const SEC_PER_GAME_MIN = 1.34; // ~201 seconds total (~3.35 min)

  let state = null;
  let rafId = null;
  let lastFrameTs = 0;
  let toastTimeout = null;
  let whisperTimeout = null;

  function createInitialState() {
    return {
      phase: "playing", // playing | scare | gameover | victory
      pausedByMeta: false,
      gameMinutes: START_MINUTES,
      secAccum: 0,
      elapsed: 0,

      // Player vitals
      panic: 10,
      maxPanic: 10,
      battery: 90,
      mode: "hp", // hp | kamar
      hpTab: "chat", // chat | pantangan | panggilan
      activeThread: "grup", // grup | buratna

      // Room camera & controls
      pan: 0.0, // -1.0 (Jendela) .. +1.0 (Pintu)
      targetPan: 0.0,
      gyroOffset: 0.0,
      dragging: false,
      dragStartX: 0,
      dragStartPan: 0,
      dragMoved: false,
      lastCanvasTapTs: 0,
      hasPanned: false,

      flashIntensity: 0, // 0..1 visual brightness
      flashCooldown: 0,  // seconds left (max 3.0)
      flashCount: 0,
      banishFlashGhost: null, // { type, timer } brief recoil silhouette
      flashAfterimage: null,  // { type, timer, maxTimer } optical retinal burn-in

      eyesHeld: false,
      eyelidProgress: 0, // 0 open .. 1 shut

      // Atmospheric canvas & audio state
      heartPulse: 0,
      lightningAlpha: 0,
      lightningSubFlash: 0,
      thunderTimer: 0,
      nextLightning: 8 + Math.random() * 9,
      nextFloorCreak: 26 + Math.random() * 12,
      nextFalseCue: 16 + Math.random() * 11,
      micPenaltyCd: 0,
      rainDrops: createRainDrops(44),

      // Found-Phone OS data
      threads: {
        grup: [
          {
            type: "sys",
            text: "Kamu bergabung ke Grup Kosan Bu Ratna (Lantai 2)",
          },
          {
            type: "in",
            sender: "Rina (Kamar 06)",
            text: "Selamat datang penghuni baru Kamar 07! Maaf tadi gak sempat nyapa, hujannya gede banget.",
            time: "01:58",
          },
        ],
        buratna: [
          {
            type: "in",
            sender: "Bu Ratna",
            text: "Kunci cadangan ada di atas lemari ya Nak. Kalau malam baca catatan Pantangan di HP.",
            time: "01:52",
          },
        ],
        unknown: [
          {
            type: "sys",
            text: "Obrolan terenkripsi — Nomor tidak terdaftar (Kamar 07)",
          },
        ],
      },
      unread: { grup: 0, buratna: 0, unknown: 0, rules: 0, calls: 0 },
      unknownUnlocked: false,
      activeQuickReply: null,
      rules: BASE_RULES.slice(),
      callLog: [
        { name: "Bu Ratna (Ibu Kos)", meta: "Panggilan keluar • 01:12", time: "00:18", missed: false },
        { name: "Nomor Tak Dikenal", meta: "Tak terjawab", time: "01:59", missed: true },
      ],
      callsRejected: 0,
      callsAnswered: 0,
      flashViolations: 0,
      discoveredLaras: 0,
      lastRoomAction: "menatap layar HP dalam gelap",

      // Scripted story flags
      triggeredStory: {},

      // Active Threats
      // Physical: null or { type: 'pintu'|'jendela'|'lemari', pos, panAudio, progress: 0..1, duration, midCueDone }
      physicalThreat: null,
      // Ketindihan: null or { elapsed, duration, grace, dealtHit, nextWhisper }
      ketindihan: null,
      // Fake Call: null or { caller, sub, ringingTime, maxRing, connected, connectedTime }
      incomingCall: null,

      // Director scheduling timers
      nextPhysicalIn: 21, // first knock right around 02:16
      nextKetindihanIn: 78, // first ketindihan around 02:58
      nextCallIn: 52, // first fake call around 02:39
      scriptedLemariDone: false,
      lastPhysicalType: null,
      sensoryHideTimer: 0,

      // Loop 3: Fairness grace beat & one-time micro-onboarding
      graceTimer: 0,
      pantanganGraceCd: 0,
      shownHints: {},
      activeHintKey: null,
    };
  }

  function createRainDrops(count) {
    const arr = [];
    for (let i = 0; i < count; i++) {
      arr.push({
        x: Math.random() * 140,
        y: Math.random() * 210,
        len: 10 + Math.random() * 14,
        speed: 220 + Math.random() * 150,
      });
    }
    return arr;
  }

  // ==================== UTILITIES ====================
  function formatGameTime(minsFloat) {
    const total = Math.floor(minsFloat);
    const h = Math.floor(total / 60) % 24;
    const m = total % 60;
    return `${String(h).padStart(2, "0")}:${String(m).padStart(2, "0")}`;
  }

  function triggerShake(heavy) {
    shell.classList.remove("shake-light", "shake-heavy");
    // Force reflow so animation retriggers
    void shell.offsetWidth;
    shell.classList.add(heavy ? "shake-heavy" : "shake-light");
  }

  function showToast(appName, text, isDanger, clickTarget) {
    toastApp.textContent = appName;
    toastTime.textContent = formatGameTime(state.gameMinutes);
    toastBody.textContent = text;
    toastBanner.classList.toggle("toast-danger", !!isDanger);
    toastBanner.hidden = false;
    toastBanner.dataset.target = clickTarget || "";

    if (toastTimeout) clearTimeout(toastTimeout);
    toastTimeout = setTimeout(() => {
      toastBanner.hidden = true;
    }, 4200);
  }

  function showSensoryCue(text, durationSec) {
    hpSensoryText.textContent = text;
    hpSensoryBar.hidden = false;
    state.sensoryHideTimer = durationSec || 6;
    if (state.mode === "hp") {
      dotKamar.hidden = false;
    }
  }

  function showRoomWhisper(text, ms) {
    roomWhisper.textContent = text;
    roomWhisper.hidden = false;
    if (whisperTimeout) clearTimeout(whisperTimeout);
    whisperTimeout = setTimeout(() => {
      roomWhisper.hidden = true;
    }, ms || 3200);
  }

  function showMicroHint(key, text) {
    if (!state || state.shownHints[key]) return;
    state.shownHints[key] = true;
    state.activeHintKey = key;
    microHintText.textContent = text;
    microHint.hidden = false;
  }

  function dismissMicroHint(key) {
    if (!state) return;
    if (!key || state.activeHintKey === key) {
      state.activeHintKey = null;
      microHint.hidden = true;
    }
  }

  // ==================== FOUND-PHONE OS RENDERING ====================
  function renderChat() {
    const list = state.threads[state.activeThread] || [];
    chatMessagesEl.innerHTML = "";

    for (let i = 0; i < list.length; i++) {
      const msg = list[i];
      if (msg.type === "sys") {
        const div = document.createElement("div");
        div.className = "chat-sys";
        div.textContent = msg.text;
        chatMessagesEl.appendChild(div);
        continue;
      }

      const b = document.createElement("div");
      b.className = `chat-bubble ${msg.type}`;

      if (msg.sender && msg.type !== "out") {
        const s = document.createElement("div");
        s.className = "bubble-sender";
        s.textContent = msg.sender;
        b.appendChild(s);
      }

      const txt = document.createElement("div");
      txt.textContent = msg.text;
      b.appendChild(txt);

      const meta = document.createElement("div");
      meta.className = "bubble-meta";
      meta.textContent = msg.time || formatGameTime(state.gameMinutes);
      b.appendChild(meta);

      chatMessagesEl.appendChild(b);
    }

    chatMessagesEl.scrollTop = chatMessagesEl.scrollHeight;
    renderQuickReplies();
  }

  function renderQuickReplies() {
    const qr = state.activeQuickReply;
    if (!qr || qr.thread !== state.activeThread) {
      quickRepliesEl.hidden = true;
      quickRepliesEl.innerHTML = "";
      return;
    }

    quickRepliesEl.hidden = false;
    quickRepliesEl.innerHTML = "";
    qr.options.forEach((opt) => {
      const btn = document.createElement("button");
      btn.type = "button";
      btn.className = "reply-btn";
      btn.textContent = opt.label;
      btn.addEventListener("click", () => handleQuickReply(opt));
      quickRepliesEl.appendChild(btn);
    });
  }

  function handleQuickReply(opt) {
    if (!state || !state.activeQuickReply) return;
    AudioFX.tapHaptic();
    const thread = state.activeQuickReply.thread;
    state.activeQuickReply = null;

    pushChatMessage(thread, {
      type: "out",
      text: opt.label,
    }, true);

    if (opt.panicDelta) {
      state.panic = Math.max(5, Math.min(99, state.panic + opt.panicDelta));
    }
    if (opt.clueDelta) {
      state.discoveredLaras += opt.clueDelta;
    }

    // Delayed NPC reaction with typing indicator
    if (opt.reply) {
      showTyping(opt.reply.sender, 1400, () => {
        if (!state || state.phase !== "playing") return;
        pushChatMessage(thread, {
          type: opt.reply.creepy ? "creepy" : "in",
          sender: opt.reply.sender,
          text: opt.reply.text,
        });
      });
    }
  }

  function showTyping(name, durationMs, cb) {
    typingNameEl.textContent = name;
    typingIndicator.hidden = false;
    setTimeout(() => {
      typingIndicator.hidden = true;
      if (typeof cb === "function") cb();
    }, durationMs);
  }

  function deliverWithTyping(thread, msg, delayMs) {
    const viewing =
      state && state.phase === "playing" && state.mode === "hp" && state.hpTab === "chat" && state.activeThread === thread;
    if (viewing && msg.sender) {
      showTyping(msg.sender, delayMs || 1250, () => {
        if (!state || state.phase !== "playing") return;
        pushChatMessage(thread, msg);
      });
    } else {
      pushChatMessage(thread, msg);
    }
  }

  function pushChatMessage(thread, msg, silent) {
    const entry = {
      type: msg.type || "in",
      sender: msg.sender || "",
      text: msg.text,
      time: msg.time || formatGameTime(state.gameMinutes),
    };
    state.threads[thread].push(entry);

    const viewingThisThread =
      state.mode === "hp" && state.hpTab === "chat" && state.activeThread === thread;

    if (viewingThisThread) {
      renderChat();
    } else if (!silent) {
      state.unread[thread] = (state.unread[thread] || 0) + 1;
      updateBadges();
      const label =
        thread === "grup"
          ? "Grup Kosan Bu Ratna"
          : thread === "buratna"
          ? "Bu Ratna (Ibu Kos)"
          : "Tidak Dikenal (Kamar 07)";
      showToast(label, `${entry.sender ? entry.sender + ": " : ""}${entry.text}`, entry.type === "creepy", `chat:${thread}`);
    }

    if (!silent) {
      AudioFX.playNotification(entry.type === "creepy");
    }
  }

  function renderRules() {
    rulesListEl.innerHTML = "";
    state.rules.forEach((r) => {
      const li = document.createElement("li");
      li.textContent = r.text;
      if (r.blood) li.className = "rule-blood";
      rulesListEl.appendChild(li);
    });
  }

  function unlockRule(ruleNum) {
    const rule = EXTRA_RULES[ruleNum];
    if (!rule) return;
    if (state.rules.some((r) => r.id === rule.id)) return;
    state.rules.push(rule);
    renderRules();
    AudioFX.playRuleGlitch();
    triggerShake(false);

    if (!(state.mode === "hp" && state.hpTab === "pantangan")) {
      state.unread.rules += 1;
      updateBadges();
    }
    noteSubtitle.textContent = `Diperbarui otomatis pukul ${formatGameTime(state.gameMinutes)} — PATUHI`;
    showToast("CATATAN PANTANGAN DIUBAH", `Pantangan baru #${rule.id} muncul di HP-mu!`, true, "pantangan");
  }

  function renderCallLog() {
    callLogListEl.innerHTML = "";
    state.callLog.forEach((item) => {
      const row = document.createElement("div");
      row.className = "call-log-item" + (item.missed ? " missed" : "");

      const left = document.createElement("div");
      const name = document.createElement("div");
      name.className = "call-log-name";
      name.textContent = item.name;
      const meta = document.createElement("div");
      meta.className = "call-log-meta";
      meta.textContent = item.meta;
      left.appendChild(name);
      left.appendChild(meta);

      const time = document.createElement("div");
      time.className = "call-log-time";
      time.textContent = item.time;

      row.appendChild(left);
      row.appendChild(time);
      callLogListEl.appendChild(row);
    });
  }

  function updateBadges() {
    const totalChat =
      (state.unread.grup || 0) + (state.unread.buratna || 0) + (state.unread.unknown || 0);
    badgeChat.hidden = totalChat === 0;
    badgeChat.textContent = String(totalChat);

    unreadGrup.hidden = (state.unread.grup || 0) === 0;
    unreadBuratna.hidden = (state.unread.buratna || 0) === 0;
    unreadUnknown.hidden = (state.unread.unknown || 0) === 0;

    badgeRules.hidden = (state.unread.rules || 0) === 0;
    badgeCalls.hidden = (state.unread.calls || 0) === 0;
    badgeCalls.textContent = String(state.unread.calls || 0);

    const anyHpUnread = totalChat > 0 || state.unread.rules > 0 || state.unread.calls > 0;
    dotHp.hidden = state.mode === "hp" || !anyHpUnread;
  }

  function unlockUnknownThread() {
    if (state.unknownUnlocked) return;
    state.unknownUnlocked = true;
    pillUnknown.disabled = false;
    pillUnknown.classList.remove("thread-locked");
    pillUnknown.classList.add("thread-awake");
    pillUnknownLabel.textContent = "07 (?)";
    AudioFX.playRuleGlitch();
    triggerShake(false);
  }

  // ==================== MODE & TAB SWITCHING ====================
  function setMode(mode) {
    if (!state || state.phase !== "playing") return;
    if (state.mode === mode) return;
    AudioFX.tapHaptic();

    // Release eyes hold if leaving room
    if (mode !== "kamar") {
      setEyesHeld(false);
    }

    state.mode = mode;
    const isHp = mode === "hp";
    viewHp.hidden = !isHp;
    viewKamar.hidden = isHp;
    switchHp.classList.toggle("active", isHp);
    switchKamar.classList.toggle("active", !isHp);

    if (isHp) {
      if (state.hpTab === "chat") {
        state.unread[state.activeThread] = 0;
        renderChat();
      } else if (state.hpTab === "pantangan") {
        state.unread.rules = 0;
      } else if (state.hpTab === "panggilan") {
        state.unread.calls = 0;
      }
      updateBadges();
    } else {
      dotKamar.hidden = true;
      if (gyroSensor && gyroSensor.isEnabled()) {
        gyroSensor.recenter();
        state.gyroOffset = state.targetPan;
      }
      if (btnGyroRecenter) {
        btnGyroRecenter.hidden = !(gyroSensor && gyroSensor.isEnabled());
      }
    }
  }

  function setHpTab(tabName) {
    if (state && state.hpTab !== tabName) {
      AudioFX.tapHaptic();
    }
    state.hpTab = tabName;
    hpTabBtns.forEach((b) => {
      b.classList.toggle("active", b.dataset.tab === tabName);
    });
    Object.keys(hpPanels).forEach((k) => {
      hpPanels[k].hidden = k !== tabName;
    });

    if (tabName === "chat") {
      state.unread[state.activeThread] = 0;
      renderChat();
    } else if (tabName === "pantangan") {
      state.unread.rules = 0;
      renderRules();
      // Fair 1.2s grace beat when opening Pantangan to read rules (with 6s cooldown)
      if (state.pantanganGraceCd <= 0) {
        state.graceTimer = Math.max(state.graceTimer, 1.2);
        state.pantanganGraceCd = 6.0;
      }
    } else if (tabName === "panggilan") {
      state.unread.calls = 0;
      renderCallLog();
    }
    updateBadges();
  }

  function setChatThread(thread) {
    if (thread === "unknown" && !state.unknownUnlocked) return;
    if (state && state.activeThread !== thread) {
      AudioFX.tapHaptic();
    }
    state.activeThread = thread;
    threadPills.forEach((p) => {
      p.classList.toggle("active", p.dataset.thread === thread);
    });
    state.unread[thread] = 0;
    renderChat();
    updateBadges();
  }

  // ==================== STORY EVENTS TIMELINE ====================
  function runStoryTimeline() {
    const m = state.gameMinutes;
    const once = (key, minMark, fn) => {
      if (m >= minMark && !state.triggeredStory[key]) {
        state.triggeredStory[key] = true;
        fn();
      }
    };

    once("s1", 122, () => {
      pushChatMessage("grup", {
        type: "in",
        sender: "Dika (Kamar 05)",
        text: "Loh, Kamar 07 ada yang isi? Bukannya kosong sejak bulan lalu ya?",
      });
    });

    once("s2", 125, () => {
      pushChatMessage("grup", {
        type: "in",
        sender: "Rina (Kamar 06)",
        text: "Kamu beneran penghuni baru di Kamar 07? Masih bangun?",
      });
      state.activeQuickReply = {
        thread: "grup",
        options: [
          {
            label: "Iya, baru masuk sore tadi. Dikasih kunci sama Bu Ratna.",
            panicDelta: -4,
            reply: {
              sender: "Rina (Kamar 06)",
              text: "Hah?! Sore tadi Bu Ratna kan sudah berangkat pulang kampung naik travel...",
              creepy: true,
            },
          },
          {
            label: "Jangan bercanda deh, udah jam 2 pagi nih.",
            panicDelta: 0,
            reply: {
              sender: "Dika (Kamar 05)",
              text: "Gue serius bro. Kalau ada yang ketuk pintu, JANGAN dibuka. Cek pakai flash HP aja.",
              creepy: false,
            },
          },
        ],
      };
      renderQuickReplies();
    });

    once("s3", 134, () => {
      pushChatMessage("grup", {
        type: "in",
        sender: "Rina (Kamar 06)",
        text: "Ssst... denger gak? Ada langkah kaki pelan di lorong. Berhenti persis di depan Kamar 07.",
      });
    });

    once("s4", 145, () => {
      pushChatMessage("buratna", {
        type: "in",
        sender: "Bu Ratna",
        text: "Nak, pastikan grendel pintu rapat. Kalau jendela diketuk-ketuk, langsung sorot flash ya.",
      });
      state.activeQuickReply = {
        thread: "buratna",
        options: [
          {
            label: "Bu, di kalender dinding tanggal 7 dilingkari merah. Siapa penghuni sebelumnya?",
            panicDelta: -2,
            clueDelta: 1,
            reply: {
              sender: "Bu Ratna",
              text: "Itu kamar Laras dulu... mahasiswi semester akhir. Tanggal 7 bulan lalu dia pamit tanpa ambil koper dan kuncinya.",
              creepy: true,
            },
          },
          {
            label: "Baik Bu, pintunya sudah saya grendel rapat.",
            panicDelta: -4,
            reply: {
              sender: "Bu Ratna",
              text: "Bagus. Jangan buka pintu untuk siapa pun sebelum adzan Subuh.",
              creepy: false,
            },
          },
        ],
      };
      renderQuickReplies();
    });

    once("s4b", 151, () => {
      pushChatMessage("grup", {
        type: "in",
        sender: "Rina (Kamar 06)",
        text: "Eh, kamu nemu koper atau catatan milik Laras di lemari Kamar 07 gak? Semalam aku dengar suara dia nyanyi pelan...",
      });
    });

    once("s5", 155, () => {
      unlockRule(4);
    });

    once("s6", 163, () => {
      pushChatMessage("grup", {
        type: "in",
        sender: "Dika (Kamar 05)",
        text: "Bro, HP lo bunyi terus ya? Kok di log WiFi kosan ada panggilan dari 'Kamar 07' ke lo sendiri??",
      });
    });

    // Classic Indonesian midnight omen: distant dog howl right before 3rd chat awakens!
    once("s6_dog", 164, () => {
      AudioFX.playDogHowl(-0.72);
      showSensoryCue("Sayup-sayup lolongan anjing panjang dari luar gang kosan...", 5);
    });

    // 02:45 — 3rd Chat Thread "Tidak Dikenal (Kamar 07)" wakes up with personalized meta-horror!
    once("s6_unknown", 165, () => {
      unlockUnknownThread();
      const realClock = getRealClockHHMM();
      const act = state.lastRoomAction || "menatap layar HP dalam gelap";
      pushChatMessage("unknown", {
        type: "creepy",
        sender: "Tidak Dikenal (07)",
        text: `Jam di tempatmu sekarang ${realClock}. Aku lihat barusan kamu ${act}... kenapa tidak sekalian buka pintunya?`,
      });
      state.activeQuickReply = {
        thread: "unknown",
        options: [
          {
            label: "Kamu Laras? Kenapa kamu masih di Kamar 07?",
            panicDelta: 3,
            clueDelta: 1,
            reply: {
              sender: "Tidak Dikenal (07)",
              text: "Pintunya dikunci dari luar tanggal 7 malam itu... aku cuma ketindihan dan tidak ada yang dengar ketukanku.",
              creepy: true,
            },
          },
          {
            label: "Siapa ini?! Keluar dari HP-ku sekarang!",
            panicDelta: 5,
            reply: {
              sender: "Tidak Dikenal (07)",
              text: "Sinyal HP-mu memantul dari plafon tepat di atas kepalamu. Jangan menoleh ke atas.",
              creepy: true,
            },
          },
        ],
      };
      renderQuickReplies();
    });

    once("s7", 174, () => {
      pushChatMessage("buratna", {
        type: "in",
        sender: "Bu Ratna",
        text: "Ingat Nak... kalau tiba-tiba ada bunyi gamelan Pelog dari plafon, JANGAN nyalakan flash. Tahan pejamkan mata sampai reda.",
      });
    });

    once("s8", 188, () => {
      unlockRule(5);
    });

    once("s9", 200, () => {
      pushChatMessage("grup", {
        type: "in",
        sender: "Rina (Kamar 06)",
        text: "Gue merinding parah... barusan suara jangkrik di luar mati semua bersamaan.",
      });
      state.activeQuickReply = {
        thread: "grup",
        options: [
          {
            label: "Rin, tanggal 7 bulan lalu sebenarnya apa yang terjadi sama Laras?",
            panicDelta: -2,
            clueDelta: 1,
            reply: {
              sender: "Rina (Kamar 06)",
              text: "Gue dengar dia gedor-gedor pintu jam 3 pagi sambil teriak ada gamelan... tapi semua anak kos takut keluar kamar.",
              creepy: true,
            },
          },
          {
            label: "Di Kamar 07 juga hening banget sekarang...",
            panicDelta: -5,
            reply: {
              sender: "Kamar 07",
              text: "Kamu masih melek? Coba lihat ke atas plafon.",
              creepy: true,
            },
          },
        ],
      };
      renderQuickReplies();
    });

    once("s9_unknown2", 210, () => {
      const act = state.lastRoomAction || "berdiam diri di kasur";
      deliverWithTyping("unknown", {
        type: "creepy",
        sender: "Tidak Dikenal (07)",
        text: `Kamu masih ${act}. Di balik lemari ada kunci cadanganku... tapi jangan coba-coba mengambilnya malam ini.`,
      }, 1400);
    });

    once("s10", 218, () => {
      pushChatMessage("buratna", {
        type: "in",
        sender: "Bu Ratna",
        text: "Nak, ini ibu sudah di depan pintu Kamar 07 bawain selimut. Tolong buka pintunya sebentar ya.",
      });
    });

    once("s11", 224, () => {
      unlockRule(6);
      signalStatusEl.textContent = "TIDAK DIKENAL";
      signalStatusEl.style.color = "#ff5c6a";
    });

    once("s12", 234, () => {
      deliverWithTyping("buratna", {
        type: "creepy",
        sender: "Bu Ratna (?)",
        text: "Kenapa tidak dibukakan? Aku tahu kamu sedang memegang HP di balik pintu.",
      }, 1500);
    });

    once("s13", 248, () => {
      deliverWithTyping("grup", {
        type: "creepy",
        sender: "Kamar 07",
        text: "JANGAN PEJAMKAN MATA. BUKA PINTUNYA. SEBENTAR LAGI SUBUH.",
      }, 1100);
    });

    once("s14", 260, () => {
      deliverWithTyping("buratna", {
        type: "creepy",
        sender: "Kamar 07",
        text: "Sepuluh menit lagi... kamu pikir grendel kayu itu bisa menahan aku?",
      }, 1300);
    });
  }

  // ==================== THREAT DIRECTOR ====================
  function spawnPhysicalThreat(forcedType) {
    const progress01 = (state.gameMinutes - START_MINUTES) / (END_MINUTES - START_MINUTES);
    const pool = ["pintu", "jendela"];
    if (state.gameMinutes >= 190) pool.push("lemari");

    let type = forcedType;
    if (!type) {
      // Avoid repeating same spot twice in a row when possible
      const filtered = pool.filter((p) => p !== state.lastPhysicalType);
      const src = filtered.length ? filtered : pool;
      type = src[Math.floor(Math.random() * src.length)];
    }
    state.lastPhysicalType = type;

    const specs = {
      pintu: {
        pos: 0.72,
        panAudio: 0.85,
        cue: "Jangkrik mendadak diam... TOK... TOK... TOK dari PINTU (kanan)!",
        whisper: "Ada yang mengetuk PINTU di sebelah kanan...",
      },
      jendela: {
        pos: -0.72,
        panAudio: -0.85,
        cue: "Jangkrik berhenti... suara ketukan kuku di kaca JENDELA (kiri)!",
        whisper: "Ada sesuatu mengetuk kaca JENDELA di sebelah kiri...",
      },
      lemari: {
        pos: -0.14,
        panAudio: -0.18,
        cue: "Sunyi... pintu LEMARI kayu berderit pelan terbuka!",
        whisper: "Pintu LEMARI kayu di depanmu mulai terbuka...",
      },
    };

    const s = specs[type];
    const duration = Math.max(11.2, 16.5 - progress01 * 5.0);

    state.physicalThreat = {
      type: type,
      pos: s.pos,
      panAudio: s.panAudio,
      progress: 0,
      duration: duration,
      midCueDone: false,
    };

    // Classic Indonesian horror cue: Crickets CUT TO DEAD SILENCE + Vacuum Silence!
    AudioFX.setCricketsMuted(true);
    if (AudioFX.triggerVacuumDuck) AudioFX.triggerVacuumDuck(1.3);
    if (proAudio) proAudio.triggerVacuumSilence(1.3);
    playPhysicalCueSound(type, s.panAudio);

    // HRTF 3D spatial vocal/knock layering
    if (proAudio) {
      if (type === "jendela") {
        proAudio.playVocalHorror(Math.random() < 0.55 ? "kuntilanak_laugh" : "distant_sob", -1.2, 0.2, -0.5, 0.85);
      } else if (type === "pintu") {
        proAudio.playSpatialKnock(1.15, 0, -0.45, 3, 0.8);
        proAudio.playVocalHorror("whisper_close", 1.1, 0, 0.35, 0.72);
      } else {
        proAudio.playVocalHorror("whisper_close", -0.35, 0.1, 0.55, 0.86);
      }
    }

    showSensoryCue(s.cue, 8);
    showMicroHint(
      "physical",
      "Buka LIHAT KAMAR → geser ke arah suara (lihat pendaran tepi) → tekan FLASH HP!"
    );
    if (state.mode === "kamar") {
      showRoomWhisper(s.whisper, 3600);
    } else {
      dotKamar.hidden = false;
    }
  }

  function playPhysicalCueSound(type, panVal) {
    if (type === "pintu") {
      AudioFX.playKnock(panVal, 3);
    } else if (type === "jendela") {
      AudioFX.playWindowTap(panVal);
    } else {
      AudioFX.playCreak(panVal);
    }
  }

  function spawnKetindihan() {
    const progress01 = (state.gameMinutes - START_MINUTES) / (END_MINUTES - START_MINUTES);
    state.ketindihan = {
      elapsed: 0,
      clearProgress: 0, // needs ~4.2s of eyes closed OR ~10.5s total to pass
      grace: 2.3,
      nextWhisper: 1.5,
      gamelanRepeat: 4.5,
      intensity: 0.75 + progress01 * 0.25,
    };

    AudioFX.setCricketsMuted(true);
    if (AudioFX.triggerVacuumDuck) AudioFX.triggerVacuumDuck(1.3);
    if (proAudio) {
      proAudio.triggerVacuumSilence(1.3);
      proAudio.playVocalHorror("whisper_close", 0, 1.35, 0.35, 0.9);
    }
    if (state.gameMinutes >= 205 && Math.random() < 0.65) {
      AudioFX.playDogHowl(-0.6);
    }
    AudioFX.playGamelanPelog();
    showSensoryCue("Gamelan Pelog dari plafon! Beralih ke KAMAR & TAHAN PEJAMKAN MATA!", 9);
    showMicroHint(
      "ketindihan",
      "Gamelan berbunyi! Buka LIHAT KAMAR lalu TAHAN 'PEJAMKAN MATA' sampai reda. JANGAN FLASH!"
    );
    if (state.mode === "kamar") {
      showRoomWhisper("Bunyi gamelan dari atas... PEJAMKAN MATA, JANGAN FLASH!", 4000);
    } else {
      showToast("PERINGATAN KETINDIHAN", "Terdengar gamelan Pelog! Buka KAMAR & tahan PEJAMKAN MATA!", true, "kamar");
      dotKamar.hidden = false;
    }
  }

  function spawnFakeCall() {
    if (state.incomingCall || state.phase !== "playing") return;

    const callers = [
      { name: "Kamar 07", sub: "Nomor Tak Dikenal • Jarak: 1 meter" },
      { name: "0707-0707", sub: "Jaringan Kos-Net • Panggilan Lokal" },
      { name: "Jangan Menoleh", sub: "Dari Balik Pintu • Jarak: 0 meter" },
      { name: "Ibu Kos (07)", sub: "Sinyal Terputus • Nomor Tidak Valid" },
    ];
    const pick = callers[Math.floor(Math.random() * callers.length)];

    state.incomingCall = {
      caller: pick.name,
      sub: pick.sub,
      ringingTime: 0,
      maxRing: 8.5,
      connected: false,
      connectedTime: 0,
    };

    // Release eyes hold so player can tap Reject cleanly
    setEyesHeld(false);

    callCallerName.textContent = pick.name;
    callCallerSub.textContent = pick.sub;
    callActiveWhisper.hidden = true;
    callBtnsRinging.hidden = false;
    callBtnsConnected.hidden = true;
    overlayCall.hidden = false;

    AudioFX.startRingtone();
    triggerShake(false);
    showMicroHint("call", "Pantangan #4: Jangan angkat panggilan 'Kamar 07' — tekan TOLAK segera!");
  }

  function closeIncomingCall(logMeta, isMissed) {
    if (!state.incomingCall) return;
    const c = state.incomingCall;
    state.incomingCall = null;
    overlayCall.hidden = true;
    AudioFX.stopRingtone();
    AudioFX.stopCallStatic();

    state.callLog.unshift({
      name: c.caller,
      meta: logMeta,
      time: formatGameTime(state.gameMinutes),
      missed: !!isMissed,
    });
    if (state.callLog.length > 10) state.callLog.pop();

    if (!(state.mode === "hp" && state.hpTab === "panggilan")) {
      state.unread.calls += 1;
      updateBadges();
    } else {
      renderCallLog();
    }
  }

  function updateThreats(dt) {
    const progress01 = (state.gameMinutes - START_MINUTES) / (END_MINUTES - START_MINUTES);
    const inGrace = state.graceTimer > 0;

    // 1. Update active physical intruder
    if (state.physicalThreat) {
      const th = state.physicalThreat;
      if (!inGrace) {
        th.progress += dt / th.duration;
      }

      if (!th.midCueDone && th.progress >= 0.5) {
        th.midCueDone = true;
        playPhysicalCueSound(th.type, th.panAudio);
        if (proAudio) {
          if (th.type === "jendela") {
            proAudio.playVocalHorror("kuntilanak_laugh", -1.15, 0.15, -0.3, 0.85);
          } else if (th.type === "pintu") {
            proAudio.playVocalHorror("distant_sob", 1.15, 0, -0.35, 0.8);
          } else {
            proAudio.playVocalHorror("whisper_close", -0.3, 0.05, 0.6, 0.88);
          }
        }
        showSensoryCue(
          th.type === "pintu"
            ? "Grendel PINTU mulai bergetar keras! Sorot FLASH sekarang!"
            : th.type === "jendela"
            ? "Kaca JENDELA diketuk semakin keras! Sorot FLASH!"
            : "Sesuatu keluar dari LEMARI! Sorot FLASH sekarang!",
          5
        );
      }

      if (!inGrace && th.progress > 0.65) {
        state.panic = Math.min(100, state.panic + dt * 5.2);
      }

      if (th.progress >= 1.0) {
        const causes = {
          pintu: {
            cause: "Grendel kayu patah. Sosok di balik PINTU Kamar 07 berhasil masuk.",
            tip: "Tips: Saat suara jangkrik hilang dan ada ketukan kanan, segera geser ke PINTU dan tekan FLASH HP.",
          },
          jendela: {
            cause: "Kaca jendela terbuka dari luar. Sosok JENDELA merangkak masuk ke kamarmu.",
            tip: "Tips: Dengarkan ketukan kaca dari arah kiri, geser ke JENDELA, lalu tekan FLASH HP.",
          },
          lemari: {
            cause: "Pintu lemari terbuka lebar. Sesuatu menarikmu masuk ke dalam gelapnya LEMARI.",
            tip: "Tips: Jika terdengar derit kayu, arahkan pandangan ke tengah-kiri (LEMARI) lalu tekan FLASH HP.",
          },
        };
        triggerDeath(th.type, causes[th.type].cause, causes[th.type].tip);
        return;
      }
    }

    // 2. Update Ketindihan (Plafon + Pelog Gamelan)
    if (state.ketindihan) {
      const k = state.ketindihan;
      k.elapsed += dt;
      k.gamelanRepeat -= dt;

      if (k.gamelanRepeat <= 0) {
        k.gamelanRepeat = 4.8;
        AudioFX.playGamelanPelog();
      }

      const protectedByEyes = state.mode === "kamar" && state.eyelidProgress > 0.72;
      if (protectedByEyes) {
        k.clearProgress += dt * 1.0;
        k.nextWhisper -= dt;
        if (k.nextWhisper <= 0) {
          k.nextWhisper = 2.2 + Math.random() * 1.1;
          if (state.panic > 42 || state.gameMinutes >= 210) {
            AudioFX.playPanningWhisper();
          } else {
            AudioFX.playBreathWhisper();
          }
          if (proAudio) {
            const sideX = Math.random() < 0.5 ? -0.75 : 0.75;
            proAudio.playVocalHorror(Math.random() < 0.65 ? "whisper_close" : "distant_sob", sideX, 0.85, 0.55, 0.76);
          }
        }
      } else {
        k.clearProgress += dt * 0.22;
        if (!inGrace && k.elapsed > k.grace) {
          state.panic = Math.min(100, state.panic + dt * 12.0);
        }
      }

      // Ketindihan dissipates cleanly once endured
      if (k.clearProgress >= 4.2) {
        state.ketindihan = null;
        dismissMicroHint("ketindihan");
        AudioFX.setCricketsMuted(false);
        state.panic = Math.max(8, state.panic - 8);
        showRoomWhisper("Bunyi gamelan menjauh... kamu bisa membuka mata.", 3000);
        hpSensoryBar.hidden = true;
      }
    }

    // 3. Update Fake Incoming Call
    if (state.incomingCall) {
      const c = state.incomingCall;
      if (!c.connected) {
        c.ringingTime += dt;
        if (c.ringingTime >= c.maxRing) {
          // Missed timeout -> eerie static spike
          state.panic = Math.min(100, state.panic + 18);
          AudioFX.playRuleGlitch();
          triggerShake(false);
          closeIncomingCall("Tak terjawab • Sinyal anomali", true);
          showToast("PANGGILAN TAK TERJAWAB", "Ada pesan suara kosong dari Kamar 07...", true, "panggilan");
        }
      } else {
        c.connectedTime += dt;
        state.panic = Math.min(100, state.panic + dt * 7.5);
        if (c.connectedTime >= 6.0) {
          closeIncomingCall(`Terangkat • 00:0${Math.floor(c.connectedTime)}`, true);
        }
      }
    }

    // 4. Threat Director scheduling (fair non-overlapping physical vs ketindihan!)
    if (!state.physicalThreat && !state.ketindihan) {
      state.nextPhysicalIn -= dt;
      state.nextKetindihanIn -= dt;

      // Guarantee first Lemari encounter right after Rule 5 (03:12)
      if (!state.scriptedLemariDone && state.gameMinutes >= 192) {
        state.scriptedLemariDone = true;
        spawnPhysicalThreat("lemari");
        state.nextPhysicalIn = Math.max(10, 18 - progress01 * 7);
      } else if (state.nextKetindihanIn <= 0 && state.gameMinutes >= 176) {
        spawnKetindihan();
        state.nextKetindihanIn = Math.max(24, 38 - progress01 * 12) + Math.random() * 6;
        state.nextPhysicalIn = Math.max(state.nextPhysicalIn, 4.5);
      } else if (state.nextPhysicalIn <= 0) {
        spawnPhysicalThreat();
        state.nextPhysicalIn = Math.max(8.5, 19 - progress01 * 8.5) + Math.random() * 4;
      }
    }

    // Schedule Fake Calls after 02:37 (Rule 4 unlocks at 02:35)
    if (!state.incomingCall && state.gameMinutes >= 157) {
      state.nextCallIn -= dt;
      if (state.nextCallIn <= 0 && !state.ketindihan) {
        spawnFakeCall();
        state.nextCallIn = Math.max(26, 42 - progress01 * 12) + Math.random() * 10;
      }
    }
  }

  // ==================== PLAYER ROOM ACTIONS ====================
  function triggerFlash() {
    if (!state || state.phase !== "playing" || state.mode !== "kamar") return;
    if (state.flashCooldown > 0 || state.eyesHeld) return;

    if (state.battery < 10) {
      showRoomWhisper("Baterai terlalu lemah untuk Flash! Tahan PEJAMKAN MATA untuk mengisi daya.", 2800);
      AudioFX.playRuleGlitch();
      return;
    }

    state.battery = Math.max(0, state.battery - 14);
    state.flashCooldown = 3.0;
    state.flashIntensity = 1.0;
    if (darkAdapt) darkAdapt.triggerFlash(1.0);
    state.flashCount += 1;
    state.lastRoomAction =
      state.pan > 0.35
        ? "menyorotkan flash ke arah pintu"
        : state.pan < -0.4
        ? "menyorotkan flash ke jendela"
        : "menyalakan flash ke arah lemari";
    AudioFX.tapHaptic();
    AudioFX.playFlash();

    // RULE VIOLATION: Flashing during Ketindihan (Pelog Gamelan)!
    if (state.ketindihan) {
      state.flashViolations += 1;
      state.panic = Math.min(100, state.panic + 38);
      state.flashAfterimage = { type: "ketindihan", timer: 1.25, maxTimer: 1.25 };
      AudioFX.playStinger(0.85);
      triggerShake(true);
      showRoomWhisper("JANGAN FLASH SAAT GAMELAN! SOSOK DI PLAFON MENDEKAT!", 3600);
      if (state.panic >= 100) {
        triggerDeath(
          "ketindihan",
          "Kamu melanggar pantangan dengan menyalakan Flash saat gamelan Pelog berbunyi.",
          "Tips: Saat gamelan Pelog & layar merah muncul, TAHAN 'PEJAMKAN MATA' — jangan pernah tekan Flash!"
        );
      }
      return;
    }

    // Check hit on physical threat
    if (state.physicalThreat) {
      const th = state.physicalThreat;
      const aimDiff = Math.abs(state.pan - th.pos);
      if (aimDiff <= 0.38) {
        // SUCCESSFUL BANISH!
        const banishedType = th.type;
        state.banishFlashGhost = { type: banishedType, timer: 0.58 };
        state.flashAfterimage = { type: banishedType, timer: 1.15, maxTimer: 1.15 };
        state.physicalThreat = null;
        dismissMicroHint("physical");
        AudioFX.playBanish();
        AudioFX.setCricketsMuted(false);
        triggerShake(false);
        state.panic = Math.max(6, state.panic - 10);
        hpSensoryBar.hidden = true;

        const msgMap = {
          pintu: "Cahaya Flash mengenai bayangan di PINTU! Ia mundur ke lorong.",
          jendela: "Sosok di balik JENDELA menyeringai lalu menghilang ke dalam hujan.",
          lemari: "Pintu LEMARI terbanting menutup sendiri. Aman untuk sementara.",
        };
        showRoomWhisper(msgMap[banishedType], 3000);
      } else {
        // Flashed wrong direction
        state.panic = Math.min(100, state.panic + 4);
        const dirHint = th.pos < state.pan ? "lebih ke KIRI" : "lebih ke KANAN";
        showRoomWhisper(`Kosong! Suaranya terdengar ${dirHint}...`, 2200);
      }
    } else {
      state.panic = Math.min(100, state.panic + 2.5);
      showRoomWhisper("Tidak ada apa-apa di sana... hemat baterai HP.", 1800);
    }
  }

  function setEyesHeld(held) {
    if (!state) return;
    const next = !!held && state.phase === "playing" && state.mode === "kamar" && !state.incomingCall;
    if (next && !state.eyesHeld) {
      AudioFX.tapHaptic();
      state.lastRoomAction = "memejamkan mata rapat-rapat";
      if (state.ketindihan) dismissMicroHint("ketindihan");
    }
    state.eyesHeld = next;
    btnEyes.classList.toggle("holding", next);
    eyesSub.textContent = next ? "MATA TERPEJAM..." : "TAHAN UNTUK TENANG";
  }

  // ==================== DEATH & VICTORY ====================
  function triggerDeath(scareType, causeText, tipText) {
    if (state.phase !== "playing") return;
    state.phase = "scare";
    setEyesHeld(false);
    closeIncomingCall("Terputus", true);
    AudioFX.stopAmbience();
    AudioFX.playStinger(1.0);
    if (proAudio) {
      proAudio.setInfrasound(0);
      proAudio.playVocalHorror("shriek_scare", 0, 0, -0.25, 1.0);
    }
    triggerShake(true);

    // Record persistent stats
    const stats = loadMetaStats();
    stats.deaths += 1;
    stats.lastCause = causeText;
    saveMetaStats(stats);

    // Cinematic Chiaroscuro multi-frame jumpscare overlay synced with shriek_scare
    if (FX && FX.triggerCinematicScare) {
      const scareKind = scareType === "ketindihan" ? "upside_down" : "peeker_face";
      FX.triggerCinematicScare({
        kind: scareKind,
        durationMs: 850,
        onDone: () => {
          showGameOverScreen(causeText, tipText, stats);
        },
      });
      return;
    }

    // Fallback: Show brief procedural jumpscare canvas
    overlayScare.hidden = false;
    renderJumpscareCanvas(scareType, 0);

    let scareT = 0;
    const scareLoop = () => {
      scareT += 0.05;
      renderJumpscareCanvas(scareType, scareT);
      if (scareT < 0.85) {
        requestAnimationFrame(scareLoop);
      } else {
        overlayScare.hidden = true;
        showGameOverScreen(causeText, tipText, stats);
      }
    };
    requestAnimationFrame(scareLoop);
  }

  function showGameOverScreen(causeText, tipText, stats) {
    state.phase = "gameover";
    shell.classList.remove("panic-high", "panic-critical");
    switchKamar.classList.remove("threat-pulse");
    microHint.hidden = true;
    document.title = "KONEKSI TERPUTUS — KAMAR 07";
    screenGame.hidden = true;
    screenGameOver.hidden = false;

    gameoverTime.textContent = `Pukul ${formatGameTime(state.gameMinutes)} WIB — Kamar 07`;
    gameoverCause.textContent = causeText;
    gameoverTip.textContent = tipText;
    gameoverStats.textContent = `Percobaan gagal: ${stats.deaths}x • Panik tertinggi: ${Math.round(state.maxPanic)}%`;
  }

  function triggerVictory() {
    if (state.phase !== "playing") return;
    state.phase = "victory";
    shell.classList.remove("panic-high", "panic-critical");
    switchKamar.classList.remove("threat-pulse");
    microHint.hidden = true;
    setEyesHeld(false);
    closeIncomingCall("Sinyal pulih", false);
    AudioFX.stopAmbience();
    if (proAudio) proAudio.setInfrasound(0);
    AudioFX.playDawn();

    // 3-Tier Ending Evaluation
    let endingId = "trauma";
    if (state.maxPanic < 45 && state.flashViolations === 0 && state.callsAnswered === 0) {
      endingId = "sempurna";
    } else if (state.discoveredLaras >= 2 && state.callsAnswered === 0) {
      endingId = "terungkap";
    }

    const endingDefs = {
      sempurna: {
        badgeClass: "end-badge end-perfect",
        badgeText: "04:30 SUBUH • ENDING SEMPURNA (1/3)",
        title: "SUBUH TANPA JEJAK",
        epilogue:
          "Kamu menjaga ketenangan luar biasa dan mematuhi setiap pantangan Kamar 07. Ketika cahaya Subuh masuk lewat jendela, embusan dingin di plafon sirna sepenuhnya—seolah Kamar 07 akhirnya melepaskanmu.",
        chatHead: "Bu Ratna (Ibu Kos) • 04:31",
        chatBody:
          '"Pagi, Nak. Syukurlah kamu baik-baik saja. Tadi pagi tukang kebun menemukan kunci asli Kamar 07 tergeletak rapi di depan pintu... sepertinya Laras akhirnya tenang."',
      },
      terungkap: {
        badgeClass: "end-badge end-good",
        badgeText: "04:30 SUBUH • ENDING TERUNGKAP (2/3)",
        title: "RAHASIA LARAS TERUNGKAP",
        epilogue:
          "Kamu bertahan hingga Subuh sambil merangkai kebenaran tentang Laras—penghuni tanggal 7 yang terkunci dan tak sempat ditolong. Di ambang pintu, kalender dinding robek sendiri pada tanggal 7.",
        chatHead: "Tidak Dikenal (07) • 04:30",
        chatBody:
          '"Terima kasih sudah mendengarkan ceritaku sampai pagi. Tolong katakan pada Bu Ratna... koperku masih ada di dalam lemari kayu."',
      },
      trauma: {
        badgeClass: "end-badge end-trauma",
        badgeText: "04:30 SUBUH • ENDING TRAUMA (3/3)",
        title: "SELAMAT — NAMUN MASIH TERIKAT",
        epilogue:
          "Hujan mulai reda dan kamu lolos hingga 04:30, tetapi detak jantungmu belum benar-benar tenang. Di layar HP, masih tersisa bekas panggilan tak dikenal yang terasa seperti mengikuti langkahmu.",
        chatHead: "Bu Ratna (Ibu Kos) • 04:31",
        chatBody:
          '"Pagi, Nak. Maaf baru balas, semalam HP ibu mati di kampung. Loh, kamu beneran tidur di Kamar 07? Kan kuncinya hilang sejak bulan lalu..."',
      },
    };

    const chosen = endingDefs[endingId];
    const stats = loadMetaStats();
    stats.wins += 1;
    if (!stats.endings.includes(endingId)) {
      stats.endings.push(endingId);
    }
    saveMetaStats(stats);

    document.title = `04:30 SUBUH — ${chosen.title}`;
    redStaticOverlay.classList.remove("active");
    redStaticOverlay.style.opacity = "0";
    panicOverlay.style.opacity = "0";

    victoryBadge.className = chosen.badgeClass;
    victoryBadge.textContent = chosen.badgeText;
    victoryTitle.textContent = chosen.title;
    victoryEpilogue.textContent = chosen.epilogue;
    victoryChatHead.textContent = chosen.chatHead;
    victoryChatBody.textContent = chosen.chatBody;

    // Render 3-tier endings tracker chips
    const allChips = [
      { id: "sempurna", label: "★ Sempurna" },
      { id: "terungkap", label: "✦ Terungkap" },
      { id: "trauma", label: "☾ Trauma" },
    ];
    victoryEndingsBar.innerHTML = "";
    allChips.forEach((c) => {
      const span = document.createElement("span");
      const has = stats.endings.includes(c.id);
      span.className = "ending-chip" + (has ? " unlocked" : "");
      span.textContent = has ? c.label : "🔒 ???";
      victoryEndingsBar.appendChild(span);
    });

    screenGame.hidden = true;
    screenVictory.hidden = false;
    victoryStats.textContent =
      `Ending terbuka: ${stats.endings.length}/3 • Flash: ${state.flashCount}x • Panggilan ditolak: ${state.callsRejected}x • Panik puncak: ${Math.round(state.maxPanic)}%`;
  }

  // ==================== 2D CANVAS: DARK BEDROOM RENDERER ====================
  function renderRoomCanvas(dt) {
    const W = roomCanvas.width;  // 360
    const H = roomCanvas.height; // 520
    const WORLD_W = 860;

    // Smooth camera pan
    state.pan += (state.targetPan - state.pan) * Math.min(1, dt * 12);
    const camX = ((state.pan + 1) * 0.5) * (WORLD_W - W);

    // Dawn tint slowly leaks in after 04:18
    const dawnFactor = Math.max(0, Math.min(1, (state.gameMinutes - 258) / 12));

    // Base dark wall fill
    rctx.fillStyle = dawnFactor > 0
      ? `rgb(${Math.round(9 + dawnFactor * 16)}, ${Math.round(12 + dawnFactor * 24)}, ${Math.round(18 + dawnFactor * 38)})`
      : "#07090e";
    rctx.fillRect(0, 0, W, H);

    rctx.save();
    rctx.translate(-Math.round(camX), 0);

    // ---- 1. WALL, CEILING BEAM & FLOOR ----
    // Ceiling band
    rctx.fillStyle = "#05060a";
    rctx.fillRect(0, 0, WORLD_W, 88);
    // Overhead concrete beam
    rctx.fillStyle = "#0e1118";
    rctx.fillRect(0, 72, WORLD_W, 18);
    rctx.fillStyle = "#181d27";
    rctx.fillRect(0, 88, WORLD_W, 3);

    // Damp plaster wall texture stains & peeling moisture streaks
    rctx.fillStyle = "rgba(22, 28, 38, 0.45)";
    rctx.fillRect(0, 91, WORLD_W, 315);
    if (FX && FX.applyGrunge) {
      FX.applyGrunge(rctx, 0, 0, WORLD_W, 91, "plaster", 0.34, 11);
      FX.applyGrunge(rctx, 0, 91, WORLD_W, 315, "plaster", 0.48, 17);
    }
    rctx.fillStyle = "rgba(5, 7, 10, 0.38)";
    rctx.beginPath();
    rctx.ellipse(275, 190, 48, 82, 0.1, 0, Math.PI * 2);
    rctx.ellipse(570, 220, 62, 96, -0.15, 0, Math.PI * 2);
    rctx.ellipse(66, 128, 38, 52, 0.25, 0, Math.PI * 2);
    rctx.ellipse(815, 148, 42, 66, -0.2, 0, Math.PI * 2);
    rctx.fill();

    // Seepage drips & hairline plaster cracks
    rctx.fillStyle = "rgba(7, 10, 14, 0.45)";
    rctx.fillRect(256, 91, 9, 64);
    rctx.fillRect(284, 91, 6, 48);
    rctx.fillRect(548, 91, 11, 78);
    rctx.fillRect(592, 91, 5, 52);

    rctx.strokeStyle = "rgba(4, 6, 9, 0.65)";
    rctx.lineWidth = 1.2;
    rctx.beginPath();
    rctx.moveTo(260, 96);
    rctx.lineTo(268, 128);
    rctx.lineTo(259, 158);
    rctx.lineTo(266, 184);
    rctx.moveTo(585, 104);
    rctx.lineTo(578, 134);
    rctx.lineTo(588, 162);
    rctx.stroke();

    // Hanging dead lightbulb cord in center ceiling
    const sway = Math.sin(state.elapsed * 1.1) * 4;
    rctx.strokeStyle = "#1c212c";
    rctx.lineWidth = 2;
    rctx.beginPath();
    rctx.moveTo(430, 88);
    rctx.lineTo(430 + sway, 146);
    rctx.stroke();
    rctx.fillStyle = "#222936";
    rctx.beginPath();
    rctx.arc(430 + sway, 152, 7, 0, Math.PI * 2);
    rctx.fill();

    // Baseboard & dark tile floor
    rctx.fillStyle = "#0b0e14";
    rctx.fillRect(0, 404, WORLD_W, 116);
    if (FX && FX.applyGrunge) {
      FX.applyGrunge(rctx, 0, 404, WORLD_W, 116, "tile", 0.34, 29);
    }
    rctx.strokeStyle = "rgba(255,255,255,0.04)";
    rctx.lineWidth = 1;
    for (let fx = 0; fx < WORLD_W; fx += 72) {
      rctx.beginPath();
      rctx.moveTo(fx, 404);
      rctx.lineTo(fx - 45, 520);
      rctx.stroke();
    }

    // ---- 2. JENDELA (LEFT, x = 82..228) ----
    drawWindowZone(82, 128, 146, 212, dawnFactor, dt);

    // ---- 2B. LIGHTNING CROOKED WINDOW-FRAME SHADOWS ACROSS WALL ----
    if (state.lightningAlpha > 0.04) {
      drawLightningWallShadows(state.lightningAlpha);
    }

    // ---- 3. AUTHENTIC KOSAN WALL PROPS (Hooks, Clock, Calendar) ----
    drawWallProps();

    // ---- 4. LEMARI KAYU (CENTER-LEFT, x = 330..458) ----
    drawWardrobeZone(330, 142, 128, 266);

    // ---- 5. PINTU KAMAR (RIGHT, x = 626..774) ----
    drawDoorZone(626, 118, 148, 288);

    // ---- 6. KETINDIHAN CEILING APPARITION (above center-ish view) ----
    if (state.ketindihan) {
      drawKetindihanCeiling(camX + W * 0.5, state.ketindihan);
    }

    rctx.restore();

    // ---- 7. LIGHTING: DARKNESS OVERLAY + FLASH HP CONE ----
    drawLightingPass(W, H, dawnFactor);

    // ---- 7A. SILENT 0.35s PERIPHERAL EDGE PEEK ----
    if (peripheral && state.eyelidProgress < 0.72) {
      peripheral.draw(rctx, W, H, state.elapsed);
    }

    // ---- 7A2. REALISTIC POST-FLASH DARK ADAPTATION BLINDNESS ----
    if (darkAdapt) {
      darkAdapt.draw(rctx, W, H);
    }

    // ---- 7B. BRIEF OPTICAL AFTERIMAGE AFTER FLASHING AN ENTITY ----
    if (state.flashAfterimage) {
      drawFlashAfterimage(W, H, state.flashAfterimage);
    }

    // ---- 7C. CREEPING DARK VIGNETTE & VEIN PULSES (PANIC > 60%) ----
    if (state.panic > 60) {
      drawPanicVeins(W, H, (state.panic - 60) / 40, state.heartPulse);
    }

    // ---- 8. EYELIDS (PEJAMKAN MATA) ----
    if (state.eyelidProgress > 0.01) {
      drawEyelids(W, H, state.eyelidProgress);
    }

    // ---- 9. ANALOG VHS + BAYER DITHER + FILM GRAIN + CHIAROSCURO POST-PASS ----
    if (FX && FX.drawPostFX) {
      FX.drawPostFX(rctx, W, H, state.elapsed, state.panic / 100, "vhs");
    }
  }

  function drawLightningWallShadows(alpha) {
    // Dramatic skewed window-frame projection cast across damp bedroom wall & floor
    rctx.save();
    rctx.fillStyle = `rgba(148, 185, 240, ${alpha * 0.16})`;
    rctx.beginPath();
    rctx.moveTo(235, 138);
    rctx.lineTo(392, 174);
    rctx.lineTo(366, 386);
    rctx.lineTo(212, 352);
    rctx.closePath();
    rctx.fill();

    // Crooked trellised iron bar shadows inside the lightning projection
    rctx.strokeStyle = `rgba(4, 7, 13, ${alpha * 0.58})`;
    rctx.lineWidth = 5;
    for (let i = 1; i <= 3; i++) {
      const f = i / 4;
      const topX = 235 + (392 - 235) * f;
      const topY = 138 + (174 - 138) * f;
      const botX = 212 + (366 - 212) * f;
      const botY = 352 + (386 - 352) * f;
      rctx.beginPath();
      rctx.moveTo(topX, topY);
      rctx.lineTo(botX, botY);
      rctx.stroke();
    }
    // Horizontal cross-bar shadow
    rctx.beginPath();
    rctx.moveTo(223, 245);
    rctx.lineTo(379, 280);
    rctx.stroke();
    rctx.restore();
  }

  function drawWallProps() {
    // A. Hanging clothes hook (gantungan baju) between Window & Wardrobe (x = 248..314)
    rctx.fillStyle = "#241b15";
    rctx.fillRect(250, 176, 62, 10);
    rctx.fillStyle = "#5c5346";
    rctx.fillRect(260, 184, 3, 7);
    rctx.fillRect(280, 184, 3, 7);
    rctx.fillRect(300, 184, 3, 7);

    // Creepy swaying hanging jacket / kemeja (pareidolia silhouette!)
    const coatSway = Math.sin(state.elapsed * 0.95) * 2.5;
    rctx.fillStyle = "#11151d";
    rctx.beginPath();
    rctx.moveTo(260, 189);
    rctx.lineTo(246 + coatSway, 212);
    rctx.lineTo(249 + coatSway * 1.4, 294);
    rctx.lineTo(278 + coatSway * 1.2, 290);
    rctx.lineTo(276 + coatSway * 0.5, 212);
    rctx.closePath();
    rctx.fill();

    // Hanging dark sarung / handuk on right hook
    rctx.fillStyle = "#1b1418";
    rctx.beginPath();
    rctx.moveTo(299, 189);
    rctx.lineTo(291 - coatSway * 0.7, 266);
    rctx.lineTo(311 - coatSway * 0.7, 264);
    rctx.lineTo(304, 189);
    rctx.closePath();
    rctx.fill();

    // B. Analog Kosan Wall Clock above Calendar (x = 534, y = 136)
    const cx = 534;
    const cy = 136;
    rctx.fillStyle = "#1c2028";
    rctx.beginPath();
    rctx.arc(cx, cy, 22, 0, Math.PI * 2);
    rctx.fill();
    rctx.fillStyle = "#2b303a";
    rctx.beginPath();
    rctx.arc(cx, cy, 18, 0, Math.PI * 2);
    rctx.fill();
    // Clock hour ticks
    rctx.fillStyle = "#6e7787";
    rctx.fillRect(cx - 1, cy - 15, 2, 3);
    rctx.fillRect(cx - 1, cy + 12, 2, 3);
    rctx.fillRect(cx - 15, cy - 1, 3, 2);
    rctx.fillRect(cx + 12, cy - 1, 3, 2);

    // Live hands synced to gameMinutes!
    const mins = state.gameMinutes;
    const minAngle = ((mins % 60) / 60) * Math.PI * 2 - Math.PI * 0.5;
    const hrAngle = (((mins / 60) % 12) / 12) * Math.PI * 2 - Math.PI * 0.5;
    rctx.strokeStyle = "#0b0d12";
    rctx.lineWidth = 2;
    rctx.beginPath();
    rctx.moveTo(cx, cy);
    rctx.lineTo(cx + Math.cos(hrAngle) * 9, cy + Math.sin(hrAngle) * 9);
    rctx.stroke();
    rctx.lineWidth = 1.4;
    rctx.beginPath();
    rctx.moveTo(cx, cy);
    rctx.lineTo(cx + Math.cos(minAngle) * 14, cy + Math.sin(minAngle) * 14);
    rctx.stroke();
    rctx.fillStyle = "#9e2530";
    rctx.beginPath();
    rctx.arc(cx, cy, 2, 0, Math.PI * 2);
    rctx.fill();

    // C. Vintage Indonesian Wall Calendar below clock (x = 504, y = 178)
    rctx.fillStyle = "#191c22";
    rctx.fillRect(504, 178, 60, 78);
    // Red header band
    rctx.fillStyle = "#6c1922";
    rctx.fillRect(507, 181, 54, 18);
    // Faint calendar grid
    rctx.fillStyle = "#2b313d";
    rctx.fillRect(507, 202, 54, 50);
    rctx.fillStyle = "rgba(10, 12, 18, 0.55)";
    for (let gy = 210; gy < 250; gy += 10) {
      rctx.fillRect(510, gy, 48, 1.5);
    }
    // Red circle around date 7!
    rctx.strokeStyle = "rgba(185, 34, 48, 0.8)";
    rctx.lineWidth = 1.5;
    rctx.beginPath();
    rctx.arc(522, 224, 6, 0, Math.PI * 2);
    rctx.stroke();
  }

  function drawWindowZone(x, y, w, h, dawnFactor, dt) {
    // Night sky outside window
    const skyLit = state.lightningAlpha * 0.75 + dawnFactor * 0.45;
    rctx.fillStyle = `rgb(${Math.round(11 + skyLit * 80)}, ${Math.round(18 + skyLit * 95)}, ${Math.round(32 + skyLit * 120)})`;
    rctx.fillRect(x + 8, y + 8, w - 16, h - 16);

    // Distant silhouette tree branch outside
    rctx.strokeStyle = "#080d16";
    rctx.lineWidth = 4;
    rctx.beginPath();
    rctx.moveTo(x + 12, y + h - 40);
    rctx.quadraticCurveTo(x + 60, y + 110, x + 108, y + 60);
    rctx.stroke();

    // Falling rain streaks clipped inside window
    rctx.save();
    rctx.beginPath();
    rctx.rect(x + 8, y + 8, w - 16, h - 16);
    rctx.clip();
    rctx.strokeStyle = "rgba(155, 185, 225, 0.25)";
    rctx.lineWidth = 1;
    for (let i = 0; i < state.rainDrops.length; i++) {
      const d = state.rainDrops[i];
      d.y += d.speed * dt;
      d.x -= d.speed * 0.16 * dt;
      if (d.y > h) {
        d.y = -12;
        d.x = Math.random() * (w + 30);
      }
      rctx.beginPath();
      rctx.moveTo(x + d.x, y + d.y);
      rctx.lineTo(x + d.x - 3, y + d.y + d.len);
      rctx.stroke();
    }

    // ---- THREAT: SOSOK JENDELA ----
    const isWindowActive =
      (state.physicalThreat && state.physicalThreat.type === "jendela") ||
      (state.banishFlashGhost && state.banishFlashGhost.type === "jendela");

    if (isWindowActive) {
      const prog = state.physicalThreat ? state.physicalThreat.progress : 0.9;
      const recoil = state.banishFlashGhost ? (1 - state.banishFlashGhost.timer / 0.58) * 44 : 0;
      const visAlpha = Math.min(1, 0.34 + prog * 0.66 + state.flashIntensity * 0.6);

      rctx.save();
      const faceY = y + h - 18 - prog * 96 + recoil;
      const cx = x + w * 0.5;

      if (FX && FX.drawChiaroscuroGhost) {
        FX.drawChiaroscuroGhost(rctx, cx, faceY + 34, 1.06 + prog * 0.24, "kuntilanak", state.elapsed, visAlpha, {
          scream: prog > 0.48,
          hands: true,
          fps: 7,
          jitter: 1.15 + prog * 0.7,
        });
      }

      // Pale bony fingers gripping window sill & bars
      rctx.globalAlpha = visAlpha;
      rctx.fillStyle = state.flashIntensity > 0.2 ? "#c8d0da" : "#515a68";
      for (let f = -2; f <= 2; f++) {
        rctx.fillRect(cx - 34 + f * 6, y + h - 24, 3.2, 14);
        rctx.fillRect(cx + 22 + f * 6, y + h - 24, 3.2, 14);
      }
      rctx.restore();
    }
    rctx.restore();

    // Iron teralis (vertical security bars)
    rctx.fillStyle = "#10141c";
    for (let bx = x + 36; bx < x + w - 20; bx += 36) {
      rctx.fillRect(bx, y + 8, 4, h - 16);
    }
    rctx.fillRect(x + 8, y + h * 0.5, w - 16, 4);

    // Wooden window frame
    rctx.strokeStyle = "#221b17";
    rctx.lineWidth = 10;
    rctx.strokeRect(x + 4, y + 4, w - 8, h - 8);

    // Swaying sheer curtain on left edge
    const curSway = Math.sin(state.elapsed * 1.7) * 6;
    rctx.fillStyle = "rgba(145, 165, 195, 0.14)";
    rctx.beginPath();
    rctx.moveTo(x - 6, y - 6);
    rctx.lineTo(x + 34, y - 6);
    rctx.quadraticCurveTo(x + 26 + curSway, y + h * 0.5, x + 44 + curSway, y + h + 16);
    rctx.lineTo(x - 6, y + h + 16);
    rctx.closePath();
    rctx.fill();

    // Subtle moonlight spill onto floor
    rctx.fillStyle = `rgba(90, 125, 180, ${0.05 + dawnFactor * 0.12 + state.lightningAlpha * 0.12})`;
    rctx.beginPath();
    rctx.moveTo(x + 12, y + h);
    rctx.lineTo(x + w - 12, y + h);
    rctx.lineTo(x + w + 28, 515);
    rctx.lineTo(x - 24, 515);
    rctx.closePath();
    rctx.fill();
  }

  function drawWardrobeZone(x, y, w, h) {
    const isLemariActive =
      (state.physicalThreat && state.physicalThreat.type === "lemari") ||
      (state.banishFlashGhost && state.banishFlashGhost.type === "lemari");

    const prog = state.physicalThreat && state.physicalThreat.type === "lemari"
      ? state.physicalThreat.progress
      : state.banishFlashGhost && state.banishFlashGhost.type === "lemari"
      ? 0.85
      : 0;

    // Cardboard box on top of kosan wardrobe
    rctx.fillStyle = "#1d1814";
    rctx.fillRect(x + 16, y - 24, 64, 24);
    rctx.strokeStyle = "#2b231d";
    rctx.lineWidth = 1;
    rctx.strokeRect(x + 16, y - 24, 64, 24);

    // Wardrobe body (dark teak wood + organic wood grunge)
    rctx.fillStyle = "#1a1310";
    rctx.fillRect(x, y, w, h);
    if (FX && FX.applyGrunge) {
      FX.applyGrunge(rctx, x, y, w, h, "wood", 0.46, 31);
    }
    rctx.strokeStyle = "#2c211b";
    rctx.lineWidth = 3;
    rctx.strokeRect(x, y, w, h);

    // Left door (closed)
    rctx.fillStyle = "#211814";
    rctx.fillRect(x + 6, y + 8, w * 0.45, h - 16);
    if (FX && FX.applyGrunge) {
      FX.applyGrunge(rctx, x + 6, y + 8, w * 0.45, h - 16, "wood", 0.38, 33);
    }
    rctx.strokeStyle = "#120c09";
    rctx.strokeRect(x + 14, y + 20, w * 0.32, h - 40);

    // Dark interior gap behind right door (visibly creaking wider!)
    const creakJitter = isLemariActive && prog < 0.7 ? Math.sin(state.elapsed * 16) * 0.9 : 0;
    const gapWidth = 4 + prog * 38 + creakJitter;
    const gapRectW = Math.min(w * 0.44, gapWidth + 18);
    rctx.fillStyle = "#020204";
    rctx.fillRect(x + w * 0.51, y + 8, gapRectW, h - 16);

    // Faint hanging cloth shadow inside wardrobe interior
    if (gapWidth > 9) {
      rctx.fillStyle = "#0b0d12";
      rctx.fillRect(x + w * 0.53, y + 26, Math.min(14, gapWidth * 0.6), 92);
    }

    // ---- THREAT: SOSOK LEMARI (Chiaroscuro peeker_face with 6 FPS uncanny stutter) ----
    if (isLemariActive) {
      const gx = x + w * 0.53;
      const gy = y + 88;
      const visAlpha = Math.min(1, 0.44 + prog * 0.56 + state.flashIntensity * 0.45);

      if (FX && FX.drawChiaroscuroGhost) {
        rctx.save();
        rctx.beginPath();
        rctx.rect(x + w * 0.5, y + 8, Math.min(w * 0.46, gapWidth + 24), h - 16);
        rctx.clip();
        FX.drawChiaroscuroGhost(
          rctx,
          gx + 12 + prog * 12,
          gy + 12,
          0.82 + prog * 0.28,
          "peeker_face",
          state.elapsed,
          visAlpha,
          { scream: prog > 0.62, hands: prog > 0.28, fps: 6, tilt: 0.14 }
        );
        rctx.restore();
      }

      // Long pale fingers curling tightly around wardrobe door edge
      if (prog > 0.2) {
        const edgeX = x + w * 0.52 + gapWidth;
        rctx.fillStyle = state.flashIntensity > 0.2 ? "#d0d8e2" : "#5e6776";
        for (let i = 0; i < 4; i++) {
          rctx.fillRect(edgeX - 5, y + 122 + i * 7.5, 13, 3.6);
        }
      }
    }

    // Right door swinging slightly ajar with 3D perspective thickness edge
    const rightDoorX = x + w * 0.52 + gapWidth;
    const rightDoorW = Math.max(16, w * 0.44 - gapWidth * 0.52);
    // Door inner bevel thickness
    if (gapWidth > 5) {
      rctx.fillStyle = "#34261f";
      rctx.fillRect(rightDoorX - 3, y + 7, 4, h - 14);
    }
    rctx.fillStyle = "#261c17";
    rctx.fillRect(rightDoorX, y + 8, rightDoorW, h - 16);
    if (FX && FX.applyGrunge) {
      FX.applyGrunge(rctx, rightDoorX, y + 8, rightDoorW, h - 16, "wood", 0.42, 37);
    }
    rctx.strokeStyle = "#120c09";
    rctx.strokeRect(rightDoorX + 5, y + 18, Math.max(6, rightDoorW - 10), h - 36);

    // Brass handles
    rctx.fillStyle = "#6e5c3e";
    rctx.fillRect(x + w * 0.46, y + h * 0.48, 3, 18);
    rctx.fillRect(rightDoorX + 3, y + h * 0.48, 3, 18);
  }

  function drawDoorZone(x, y, w, h) {
    const isDoorActive =
      (state.physicalThreat && state.physicalThreat.type === "pintu") ||
      (state.banishFlashGhost && state.banishFlashGhost.type === "pintu");

    const prog = state.physicalThreat && state.physicalThreat.type === "pintu"
      ? state.physicalThreat.progress
      : state.banishFlashGhost && state.banishFlashGhost.type === "pintu"
      ? 0.85
      : 0;

    // Flickering hallway yellow tungsten bulb intensity
    const hallFlicker =
      0.78 +
      Math.sin(state.elapsed * 9.5) * 0.08 +
      (Math.sin(state.elapsed * 37) > 0.92 ? -0.34 : 0) +
      (isDoorActive && prog > 0.55 ? (Math.random() - 0.5) * 0.22 : 0);
    const hallAlpha = Math.max(0.18, Math.min(1, hallFlicker));

    // Overhead frosted glass ventilation window (bovenlicht) lit by flickering corridor bulb
    rctx.fillStyle = "#1b1d19";
    rctx.fillRect(x + 8, y - 36, w - 16, 30);
    rctx.fillStyle = `rgba(218, 192, 126, ${(0.18 * hallAlpha).toFixed(2)})`;
    rctx.fillRect(x + 12, y - 32, w - 24, 22);

    // Layered head + shoulders silhouette behind top frosted transom
    if (isDoorActive && prog > 0.28) {
      const rise = Math.min(1, (prog - 0.28) / 0.35);
      rctx.fillStyle = `rgba(4, 5, 8, ${(0.6 + rise * 0.32).toFixed(2)})`;
      rctx.beginPath();
      rctx.ellipse(x + w * 0.5, y - 4, 38, 14, 0, Math.PI, Math.PI * 2);
      rctx.fill();
      rctx.beginPath();
      rctx.ellipse(x + w * 0.5 + Math.sin(state.elapsed * 1.4) * 3, y - 10 - rise * 7, 17, 15, 0, 0, Math.PI * 2);
      rctx.fill();
    }

    // Door frame
    rctx.fillStyle = "#181310";
    rctx.fillRect(x - 6, y - 4, w + 12, h + 6);

    // Door opening crack when threat > 0.58
    const crack = prog > 0.58 ? (prog - 0.58) * 62 : 0;
    if (crack > 1) {
      rctx.fillStyle = "#020204";
      rctx.fillRect(x, y, crack + 14, h);

      // Chiaroscuro Pocong apparition peeking through cracked Door 07 (7 FPS stutter)
      if (FX && FX.drawChiaroscuroGhost) {
        rctx.save();
        rctx.beginPath();
        rctx.rect(x, y, crack + 16, h);
        rctx.clip();
        FX.drawChiaroscuroGhost(
          rctx,
          x + Math.min(22, crack * 0.55 + 6),
          y + 152,
          1.12 + prog * 0.16,
          "pocong",
          state.elapsed,
          Math.min(1, 0.46 + prog * 0.54 + state.flashIntensity * 0.45),
          { scream: prog > 0.78, fps: 7 }
        );
        rctx.restore();
      }
    }

    // Wooden kosan door slab (+ organic wood grain grunge)
    const rattle = isDoorActive && prog > 0.42 ? Math.sin(state.elapsed * 44) * 1.9 : 0;
    const dx = x + crack + rattle;
    rctx.fillStyle = "#241b16";
    rctx.fillRect(dx, y, w - crack, h);
    if (FX && FX.applyGrunge) {
      FX.applyGrunge(rctx, dx, y, w - crack, h, "wood", 0.48, 47);
    }

    // Door recessed panels
    rctx.strokeStyle = "#130e0b";
    rctx.lineWidth = 2;
    if (w - crack > 36) {
      rctx.strokeRect(dx + 18, y + 22, w - crack - 36, 98);
      rctx.strokeRect(dx + 18, y + 138, w - crack - 36, 124);
    }

    // Pale fingers wrapping around door edge when cracked open
    if (crack > 6) {
      rctx.fillStyle = state.flashIntensity > 0.2 ? "#d6dce4" : "#686e78";
      for (let f = 0; f < 4; f++) {
        rctx.fillRect(dx - 2, y + 162 + f * 7, 9, 3.2);
      }
    }

    // Room number plaque "07"
    rctx.fillStyle = "#3a3126";
    rctx.fillRect(dx + (w - crack) * 0.5 - 16, y + 48, 32, 18);
    rctx.fillStyle = "#9e8e74";
    rctx.font = "bold 11px monospace";
    rctx.textAlign = "center";
    rctx.fillText("07", dx + (w - crack) * 0.5, y + 61);

    // Brass grendel (slide bolt) & handle
    rctx.fillStyle = "#7a6642";
    rctx.fillRect(dx + 10, y + 126, 20, 6);
    rctx.beginPath();
    rctx.arc(dx + 16, y + 158, 6, 0, Math.PI * 2);
    rctx.fill();

    // Flickering hallway yellow light leaking under Door 07 + floor spill trapezoid!
    const slitY = y + h - 4;
    const floorSpill = rctx.createLinearGradient(0, slitY, 0, slitY + 56);
    floorSpill.addColorStop(0, `rgba(235, 198, 112, ${(0.24 * hallAlpha).toFixed(2)})`);
    floorSpill.addColorStop(1, "rgba(235, 198, 112, 0)");
    rctx.fillStyle = floorSpill;
    rctx.beginPath();
    rctx.moveTo(x + 4, slitY + 4);
    rctx.lineTo(x + w - 4, slitY + 4);
    rctx.lineTo(x + w + 26, slitY + 56);
    rctx.lineTo(x - 26, slitY + 56);
    rctx.closePath();
    rctx.fill();

    // Bright hallway light strip right in the under-door gap
    rctx.fillStyle = `rgba(242, 206, 122, ${(0.52 * hallAlpha).toFixed(2)})`;
    rctx.fillRect(x + 2, slitY, w - 4, 5);

    // Animated shadow feet sliding in & stopping in the slit under Door 07!
    if (isDoorActive) {
      const slideIn = Math.min(1, prog / 0.24);
      const easeOut = 1 - Math.pow(1 - slideIn, 3);
      const shift = slideIn >= 1 ? Math.sin(state.elapsed * 2.4) * 3 : 0;
      const foot1X = x + w * 0.31 + (1 - easeOut) * 68 + shift;
      const foot2X = x + w * 0.54 + (1 - easeOut) * 68 - shift * 0.4;

      // Dark feet blocking the yellow under-door gap
      rctx.fillStyle = "#040406";
      rctx.fillRect(foot1X, slitY, 21, 5);
      rctx.fillRect(foot2X, slitY, 21, 5);

      // Elongated shadow cones projected onto bedroom floor from the blocked feet!
      rctx.fillStyle = "rgba(3, 4, 7, 0.72)";
      rctx.beginPath();
      rctx.moveTo(foot1X, slitY + 4);
      rctx.lineTo(foot1X + 21, slitY + 4);
      rctx.lineTo(foot1X + 26, slitY + 48);
      rctx.lineTo(foot1X - 8, slitY + 48);
      rctx.closePath();
      rctx.fill();

      rctx.beginPath();
      rctx.moveTo(foot2X, slitY + 4);
      rctx.lineTo(foot2X + 21, slitY + 4);
      rctx.lineTo(foot2X + 30, slitY + 48);
      rctx.lineTo(foot2X - 4, slitY + 48);
      rctx.closePath();
      rctx.fill();
    }
  }

  function drawKetindihanCeiling(centerX, k) {
    const descend = Math.min(1, k.elapsed / 3.6);
    const yTop = 58 + descend * 110;

    rctx.save();
    // Creeping crimson-black shadow aura spreading across ceiling beam
    const aura = rctx.createRadialGradient(centerX, yTop, 10, centerX, yTop, 108);
    aura.addColorStop(0, "rgba(28, 2, 6, 0.88)");
    aura.addColorStop(1, "rgba(0, 0, 0, 0)");
    rctx.fillStyle = aura;
    rctx.fillRect(centerX - 108, 0, 216, yTop + 108);

    // Uncanny 6 FPS inverted ceiling crawler via Chiaroscuro Ghost engine
    if (FX && FX.drawChiaroscuroGhost) {
      FX.drawChiaroscuroGhost(
        rctx,
        centerX,
        yTop + 26,
        1.35 + descend * 0.44,
        "upside_down",
        state.elapsed,
        0.58 + descend * 0.42,
        { scream: true, eyeColor: "#ff3b4f", fps: 6, jitter: 1.8 }
      );
    }
    rctx.restore();
  }

  function drawLightingPass(W, H, dawnFactor) {
    // Base night darkness shroud
    const darkness = Math.max(0.08, 0.72 - state.flashIntensity * 0.65 - state.lightningAlpha * 0.35 - dawnFactor * 0.35);

    const grad = rctx.createRadialGradient(
      W * 0.5,
      H * 0.48,
      state.flashIntensity > 0.05 ? 45 : 22,
      W * 0.5,
      H * 0.48,
      state.flashIntensity > 0.05 ? W * 0.85 : W * 0.72
    );

    if (state.flashIntensity > 0.02) {
      // Bright cool-white smartphone LED flash cone
      grad.addColorStop(0, `rgba(225, 240, 255, ${state.flashIntensity * 0.46})`);
      grad.addColorStop(0.55, `rgba(18, 25, 38, ${darkness * 0.45})`);
      grad.addColorStop(1, `rgba(2, 3, 6, ${Math.min(0.92, darkness + 0.25)})`);
    } else {
      // Subtle dim phone-screen glow in center, pitch dark edges
      grad.addColorStop(0, `rgba(4, 6, 10, ${darkness * 0.62})`);
      grad.addColorStop(0.65, `rgba(3, 4, 8, ${darkness})`);
      grad.addColorStop(1, `rgba(1, 2, 4, ${Math.min(0.96, darkness + 0.2)})`);
    }

    rctx.fillStyle = grad;
    rctx.fillRect(0, 0, W, H);

    // Subtle warm bottom phone-screen light bounce on player hands
    const phoneGlow = rctx.createRadialGradient(W * 0.5, H + 10, 10, W * 0.5, H, 150);
    phoneGlow.addColorStop(0, "rgba(110, 145, 185, 0.12)");
    phoneGlow.addColorStop(1, "rgba(0, 0, 0, 0)");
    rctx.fillStyle = phoneGlow;
    rctx.fillRect(0, H - 150, W, 150);
  }

  function drawFlashAfterimage(W, H, img) {
    // Brief eerie cyan-white optical retinal burn-in right after flashing an entity
    const frac = Math.max(0, img.timer / img.maxTimer);
    if (frac <= 0.02) return;
    const alpha = frac * frac * 0.32;
    const cx = W * 0.5 + (1 - frac) * 6;
    const cy = img.type === "ketindihan" ? H * 0.34 : H * 0.45;

    rctx.save();
    rctx.globalAlpha = alpha;
    rctx.fillStyle = img.type === "ketindihan" ? "#ff9eab" : "#b8dcff";
    rctx.beginPath();
    rctx.ellipse(cx, cy, 32, 42, 0, 0, Math.PI * 2);
    rctx.fill();

    // Inverted bright-dark eye imprint
    rctx.fillStyle = "#060a10";
    rctx.beginPath();
    rctx.ellipse(cx - 12, cy - 6, 7, 9, 0, 0, Math.PI * 2);
    rctx.ellipse(cx + 12, cy - 6, 7, 9, 0, 0, Math.PI * 2);
    rctx.fill();

    rctx.strokeStyle = img.type === "ketindihan" ? "rgba(255, 80, 96, 0.7)" : "rgba(190, 230, 255, 0.65)";
    rctx.lineWidth = 2;
    rctx.beginPath();
    rctx.ellipse(cx, cy, 42 + (1 - frac) * 16, 56 + (1 - frac) * 18, 0, 0, Math.PI * 2);
    rctx.stroke();
    rctx.restore();
  }

  function drawPanicVeins(W, H, severity01, pulse) {
    const strength = Math.min(1, severity01 * (0.65 + pulse * 0.45));
    const reach = 28 + strength * 64;

    rctx.save();
    // Creeping dark crimson peripheral vignette
    const vg = rctx.createRadialGradient(W * 0.5, H * 0.5, W * (0.48 - strength * 0.2), W * 0.5, H * 0.5, W * 0.78);
    vg.addColorStop(0, "rgba(0, 0, 0, 0)");
    vg.addColorStop(1, `rgba(26, 2, 6, ${(0.35 + strength * 0.48).toFixed(2)})`);
    rctx.fillStyle = vg;
    rctx.fillRect(0, 0, W, H);

    // Branching dark blood-vein tendrils creeping from all four corners
    rctx.strokeStyle = `rgba(128, 12, 24, ${(0.22 + strength * 0.52).toFixed(2)})`;
    rctx.lineWidth = 1.6 + pulse * 0.9;
    const corners = [
      [0, 0, 1, 1],
      [W, 0, -1, 1],
      [0, H, 1, -1],
      [W, H, -1, -1],
    ];
    for (let i = 0; i < corners.length; i++) {
      const [ox, oy, sx, sy] = corners[i];
      rctx.beginPath();
      rctx.moveTo(ox, oy);
      rctx.lineTo(ox + sx * reach * 0.45, oy + sy * reach * 0.28);
      rctx.lineTo(ox + sx * reach * 0.78, oy + sy * reach * 0.62);
      rctx.lineTo(ox + sx * reach, oy + sy * reach * 0.85);
      // Secondary vein fork
      rctx.moveTo(ox + sx * reach * 0.45, oy + sy * reach * 0.28);
      rctx.lineTo(ox + sx * reach * 0.26, oy + sy * reach * 0.76);
      rctx.moveTo(ox + sx * reach * 0.78, oy + sy * reach * 0.62);
      rctx.lineTo(ox + sx * reach * 0.96, oy + sy * reach * 0.44);
      rctx.stroke();
    }
    rctx.restore();
  }

  function drawEyelids(W, H, prog) {
    const lidH = (H * 0.52) * prog;
    rctx.fillStyle = "#020203";

    // Top heavy eyelid
    rctx.beginPath();
    rctx.moveTo(0, 0);
    rctx.lineTo(W, 0);
    rctx.lineTo(W, lidH);
    rctx.quadraticCurveTo(W * 0.5, lidH + 28 * (1 - prog * 0.7), 0, lidH);
    rctx.closePath();
    rctx.fill();

    // Bottom heavy eyelid
    rctx.beginPath();
    rctx.moveTo(0, H);
    rctx.lineTo(W, H);
    rctx.lineTo(W, H - lidH);
    rctx.quadraticCurveTo(W * 0.5, H - lidH - 28 * (1 - prog * 0.7), 0, H - lidH);
    rctx.closePath();
    rctx.fill();

    // Faint blood-red pulse along closed eye seam during Ketindihan
    if (state.ketindihan && prog > 0.85) {
      const pulse = 0.25 + Math.sin(state.elapsed * 9) * 0.15;
      rctx.fillStyle = `rgba(190, 18, 34, ${pulse})`;
      rctx.fillRect(0, H * 0.5 - 2, W, 4);
    }
  }

  // ==================== PROCEDURAL JUMPSCARE CANVAS ====================
  function renderJumpscareCanvas(type, t) {
    const W = scareCanvas.width;
    const H = scareCanvas.height;

    // Flickering stark horror background
    sctx.fillStyle = Math.floor(t * 24) % 2 === 0 ? "#060204" : "#260308";
    sctx.fillRect(0, 0, W, H);

    const zoom = 1 + t * 0.95;
    const jx = (Math.random() - 0.5) * 26;
    const jy = (Math.random() - 0.5) * 22;

    sctx.save();
    sctx.translate(W * 0.5 + jx, H * 0.46 + jy);
    sctx.scale(zoom, zoom);

    // Shroud or tangled hair silhouette
    sctx.fillStyle = type === "pintu" ? "#b8b3a4" : "#070608";
    sctx.beginPath();
    sctx.ellipse(0, 10, 115, 165, 0, 0, Math.PI * 2);
    sctx.fill();

    // Gaunt pale apparition face
    sctx.fillStyle = type === "ketindihan" ? "#d9b4b8" : "#cfd4dc";
    sctx.beginPath();
    sctx.ellipse(0, 0, 74, 102, 0, 0, Math.PI * 2);
    sctx.fill();

    // Deep pitch-black eye cavities
    sctx.fillStyle = "#020103";
    sctx.beginPath();
    sctx.ellipse(-28, -14, 20, 26, -0.1, 0, Math.PI * 2);
    sctx.ellipse(28, -14, 20, 26, 0.1, 0, Math.PI * 2);
    sctx.fill();

    // Piercing pupils
    sctx.fillStyle = type === "ketindihan" ? "#ff3b4d" : "#fff";
    sctx.beginPath();
    sctx.arc(-28, -12, 4, 0, Math.PI * 2);
    sctx.arc(28, -12, 4, 0, Math.PI * 2);
    sctx.fill();

    // Screaming elongated dark mouth
    sctx.fillStyle = "#050103";
    sctx.beginPath();
    sctx.ellipse(0, 52, 26, 44, 0, 0, Math.PI * 2);
    sctx.fill();

    sctx.restore();

    // Glitch static horizontal tears
    sctx.fillStyle = "rgba(255, 255, 255, 0.22)";
    for (let i = 0; i < 9; i++) {
      sctx.fillRect(0, Math.random() * H, W, 2 + Math.random() * 5);
    }
  }

  // ==================== MAIN GAME LOOP ====================
  function updateHud(dt) {
    // Clock display
    const clockStr = formatGameTime(state.gameMinutes);
    gameClockEl.textContent = clockStr;

    // Carrier glitches during high panic or ketindihan
    if (state.ketindihan) {
      carrierLabel.textContent = "JANGAN LIHAT";
      carrierLabel.classList.add("glitch");
    } else if (state.panic > 75) {
      carrierLabel.textContent = "TIDAK ADA";
      carrierLabel.classList.add("glitch");
    } else {
      carrierLabel.textContent = "KOS-NET";
      carrierLabel.classList.remove("glitch");
    }

    // Dynamic page title
    if (!document.hidden && state.phase === "playing") {
      document.title = state.ketindihan
        ? "PEJAMKAN MATA — KAMAR 07"
        : `${clockStr} — KAMAR 07: KETINDIHAN`;
    }

    // Panic bar & red vignette
    const pRound = Math.round(state.panic);
    panicText.textContent = `${pRound}%`;
    panicFill.style.width = `${pRound}%`;
    if (pRound < 45) {
      panicFill.style.backgroundColor = "#34b872";
    } else if (pRound < 72) {
      panicFill.style.backgroundColor = "#d99838";
    } else {
      panicFill.style.backgroundColor = "#e02b3b";
    }

    const panicGlow = Math.max(0, (state.panic - 45) / 55);
    panicOverlay.style.opacity = String(panicGlow.toFixed(2));
    panicOverlay.style.boxShadow = `inset 0 0 ${60 + panicGlow * 55 + state.heartPulse * 18}px rgba(190, 16, 30, ${0.25 + panicGlow * 0.55})`;

    // Mode HP cracked-glass & signal-glitch stress states when Panic > 65%
    shell.classList.toggle("panic-high", state.panic > 65);
    shell.classList.toggle("panic-critical", state.panic > 82);

    // Red static overlay for Ketindihan
    if (state.ketindihan) {
      const kAlpha = Math.min(0.88, 0.35 + (state.ketindihan.elapsed / 3.2) * 0.5);
      redStaticOverlay.style.opacity = String(state.eyelidProgress > 0.8 ? 0.2 : kAlpha);
      redStaticOverlay.classList.add("active");
    } else {
      redStaticOverlay.style.opacity = "0";
      redStaticOverlay.classList.remove("active");
    }

    // Battery HUD
    const bRound = Math.round(state.battery);
    batteryText.textContent = `${bRound}%`;
    batteryFill.style.width = `${bRound}%`;
    batteryFill.style.backgroundColor = bRound <= 20 ? "#e03140" : bRound <= 45 ? "#d99838" : "#3bc47d";

    // Flash cooldown UI
    if (state.flashCooldown > 0) {
      btnFlash.disabled = true;
      flashSub.textContent = `MENGISI (${state.flashCooldown.toFixed(1)}s)`;
      flashCdBar.style.width = `${(1 - state.flashCooldown / 3.0) * 100}%`;
    } else {
      btnFlash.disabled = state.battery < 10;
      flashSub.textContent = state.battery < 10 ? "BATERAI LEMAH" : "SIAP (-14% BAT)";
      flashCdBar.style.width = "0%";
    }

    // Compass active zone & directional audio cue hints in room
    const activeZone = state.pan < -0.42 ? "jendela" : state.pan > 0.36 ? "pintu" : "lemari";
    compassZones.forEach((el) => {
      el.classList.toggle("active", el.dataset.zone === activeZone);
    });

    if (state.physicalThreat && state.eyelidProgress < 0.5) {
      const diff = state.physicalThreat.pos - state.pan;
      cueLeft.hidden = !(diff < -0.34);
      cueRight.hidden = !(diff > 0.34);
    } else {
      cueLeft.hidden = true;
      cueRight.hidden = true;
    }

    // Directional Visual Audio-Radar Edge Glows (fair cues even without earphones!)
    const eyesOpen = state.eyelidProgress < 0.65;
    let glowLeft = false;
    let glowRight = false;
    let glowTop = false;
    let glowTopAmber = false;

    if (state.ketindihan && eyesOpen) {
      glowTop = true;
    }
    if (state.physicalThreat && eyesOpen) {
      const th = state.physicalThreat;
      const diff = th.pos - state.pan;
      if (th.type === "jendela" || diff < -0.26) glowLeft = true;
      if (th.type === "pintu" || diff > 0.26) glowRight = true;
      if (th.type === "lemari" && !glowTop) {
        glowTop = true;
        glowTopAmber = true;
      }
    }
    edgeCueLeft.classList.toggle("active", glowLeft);
    edgeCueRight.classList.toggle("active", glowRight);
    edgeCueTop.classList.toggle("active", glowTop);
    edgeCueTop.classList.toggle("amber", glowTopAmber);

    // Pulse LIHAT KAMAR switcher button when room threat is active while player is in Mode HP
    const roomThreatActive = !!(state.physicalThreat || state.ketindihan);
    switchKamar.classList.toggle("threat-pulse", state.mode === "hp" && roomThreatActive);

    eyesClosedLabel.hidden = state.eyelidProgress < 0.82;

    // Sensory bar fadeout in HP mode
    if (state.sensoryHideTimer > 0) {
      state.sensoryHideTimer -= dt;
      if (state.sensoryHideTimer <= 0 && !state.physicalThreat && !state.ketindihan) {
        hpSensoryBar.hidden = true;
      }
    }
  }

  function gameTick(ts) {
    if (!state || state.phase !== "playing") return;

    // Strict dt clamp (<= 0.05s) so frame dips or tab resumes never cause unfair spikes
    const rawDt = (ts - lastFrameTs) / 1000;
    const dt = Math.min(0.05, Math.max(0, Number.isFinite(rawDt) ? rawDt : 0.016));
    lastFrameTs = ts;

    if (!state.pausedByMeta) {
      state.elapsed += dt;
      if (state.graceTimer > 0) state.graceTimer = Math.max(0, state.graceTimer - dt);
      if (state.pantanganGraceCd > 0) state.pantanganGraceCd = Math.max(0, state.pantanganGraceCd - dt);

      // Advance in-game clock (02:00 -> 04:30)
      state.secAccum += dt;
      if (state.secAccum >= SEC_PER_GAME_MIN) {
        state.secAccum -= SEC_PER_GAME_MIN;
        state.gameMinutes += 1;
        if (state.gameMinutes >= END_MINUTES) {
          triggerVictory();
          return;
        }
      }

      // Trigger narrative messages & Pantangan updates
      runStoryTimeline();

      // Update Threats
      updateThreats(dt);
      if (state.phase !== "playing") return;

      // Flash decay, dark adaptation & cooldown
      if (state.flashIntensity > 0) {
        state.flashIntensity = Math.max(0, state.flashIntensity - dt * 1.45);
      }
      if (darkAdapt) {
        darkAdapt.update(dt);
      }
      if (state.flashCooldown > 0) {
        state.flashCooldown = Math.max(0, state.flashCooldown - dt);
      }
      if (state.banishFlashGhost) {
        state.banishFlashGhost.timer -= dt;
        if (state.banishFlashGhost.timer <= 0) state.banishFlashGhost = null;
      }
      if (state.flashAfterimage) {
        state.flashAfterimage.timer -= dt;
        if (state.flashAfterimage.timer <= 0) state.flashAfterimage = null;
      }
      if (state.heartPulse > 0) {
        state.heartPulse = Math.max(0, state.heartPulse - dt * 3.4);
      }

      // Eyelids animation & calming / battery recharge
      const lidTarget = state.eyesHeld ? 1 : 0;
      state.eyelidProgress += (lidTarget - state.eyelidProgress) * Math.min(1, dt * 9);

      if (state.eyesHeld && state.eyelidProgress > 0.6) {
        // Closing eyes calms heart & lets loose charger top up battery slightly
        state.panic = Math.max(6, state.panic - dt * 7.2);
        state.battery = Math.min(100, state.battery + dt * 2.6);
      } else if (state.mode === "hp" && !state.incomingCall) {
        // Slow passive trickle charge while resting in HP mode
        state.battery = Math.min(100, state.battery + dt * 1.35);
      } else {
        // Gentle panic decay when room is completely quiet
        if (!state.physicalThreat && !state.ketindihan && !state.incomingCall) {
          state.panic = Math.max(8, state.panic - dt * 1.8);
        }
      }

      // Ambient distant lightning outside window + synced delayed thunder rumble!
      state.nextLightning -= dt;
      if (state.nextLightning <= 0) {
        state.lightningAlpha = 0.92;
        state.lightningSubFlash = Math.random() < 0.6 ? 0.22 : 0;
        state.thunderTimer = 0.65 + Math.random() * 0.45;
        state.nextLightning = 11 + Math.random() * 13;
      }
      if (state.lightningSubFlash > 0) {
        state.lightningSubFlash -= dt;
        if (state.lightningSubFlash <= 0) {
          state.lightningAlpha = Math.max(state.lightningAlpha, 0.72);
        }
      }
      if (state.thunderTimer > 0) {
        state.thunderTimer -= dt;
        if (state.thunderTimer <= 0) {
          AudioFX.playThunder(0.25 + Math.random() * 0.35);
        }
      }
      if (state.lightningAlpha > 0) {
        state.lightningAlpha = Math.max(0, state.lightningAlpha - dt * 2.5);
      }

      // Atmospheric wooden floorboard creak behind bed during tense moments
      state.nextFloorCreak -= dt;
      if (state.nextFloorCreak <= 0) {
        state.nextFloorCreak = 22 + Math.random() * 16;
        if (state.panic > 26 && !state.incomingCall) {
          AudioFX.playFloorCreak(Math.random() > 0.5 ? 0.5 : -0.5);
          if (state.mode === "kamar" && !state.physicalThreat && !state.ketindihan) {
            showRoomWhisper("Kriet... lantai kayu di belakang tempat tidurmu berderit pelan.", 2400);
          }
        }
      }

      // HRTF False Acoustic Cues behind player's head during quiet tension beats
      state.nextFalseCue -= dt;
      if (state.nextFalseCue <= 0) {
        state.nextFalseCue = 16 + Math.random() * 14;
        if (!state.physicalThreat && !state.ketindihan && !state.incomingCall && state.panic > 15 && proAudio) {
          const cues = ["handle", "step_behind", "creak"];
          proAudio.playFalseCue(cues[Math.floor(Math.random() * cues.length)]);
        }
      }

      // Opt-In Microphone Terror sampling (only when explicitly enabled by player)
      if (state.micPenaltyCd > 0) {
        state.micPenaltyCd = Math.max(0, state.micPenaltyCd - dt);
      }
      if (micSensor && micSensor.isEnabled()) {
        const micSample = micSensor.sample(dt);
        if (micLiveDot) {
          const dotScale = 1 + Math.min(0.65, micSample.level * 0.85);
          micLiveDot.style.transform = micSample.spiked ? "scale(1.65)" : `scale(${dotScale.toFixed(2)})`;
        }
        if (micSample.spiked && state.micPenaltyCd <= 0 && (state.physicalThreat || state.ketindihan)) {
          state.micPenaltyCd = 3.5;
          state.panic = Math.min(100, state.panic + 14);
          triggerShake(false);
          showToast("MIKROFON KAMAR 07", "Suaramu terdengar dari dalam kamar...", true, "kamar");
          if (state.mode === "kamar") {
            showRoomWhisper("Suaramu terdengar dari dalam kamar...", 2800);
          }
          if (proAudio) {
            proAudio.playVocalHorror("whisper_close", 0.4, 0, 0.7, 0.95);
          }
          if (micLiveDot) {
            micLiveDot.classList.add("mic-spiked");
            setTimeout(() => micLiveDot.classList.remove("mic-spiked"), 450);
          }
        }
      }

      // Opt-In Gyroscope Look smooth bedroom panning (Jendela ← Lemari → Pintu)
      if (
        gyroSensor &&
        gyroSensor.isEnabled() &&
        gyroSensor.hasSignal() &&
        state.mode === "kamar" &&
        !state.dragging &&
        !state.eyesHeld
      ) {
        const gx = gyroSensor.getNormX();
        state.targetPan = Math.max(-1, Math.min(1, state.gyroOffset + gx));
        if (!state.hasPanned && Math.abs(gx) > 0.2) {
          state.hasPanned = true;
          panHint.style.opacity = "0";
        }
      }

      // Peripheral silent 0.35s edge apparition controller
      if (peripheral && state.mode === "kamar" && state.eyelidProgress < 0.6) {
        const lookingSide = state.pan < -0.52 ? -1 : state.pan > 0.52 ? 1 : 0;
        peripheral.update(dt, state.panic / 100, lookingSide);
      }

      // Track max panic & check Panic Game Over
      if (state.panic > state.maxPanic) state.maxPanic = state.panic;
      if (state.panic >= 100) {
        triggerDeath(
          state.ketindihan ? "ketindihan" : "pintu",
          "Detak jantungmu melampaui batas. Kamu mengalami ketindihan berat dan tidak pernah terbangun.",
          "Tips: Tahan tombol 'PEJAMKAN MATA' di mode KAMAR untuk menenangkan detak jantung saat panik tinggi."
        );
        return;
      }

      // Update Web Audio tension + Infrasound psychoacoustic layer
      AudioFX.updateTension(state.panic / 100, state.eyelidProgress > 0.6, !!state.ketindihan);
      if (proAudio) proAudio.setInfrasound(state.panic / 100);

      // Update UI & Render Canvas when in Room mode
      updateHud(dt);
      if (state.mode === "kamar") {
        renderRoomCanvas(dt);
      }
    }

    rafId = requestAnimationFrame(gameTick);
  }

  // ==================== START / RESTART ====================
  function startGame() {
    if (rafId) cancelAnimationFrame(rafId);

    AudioFX.init();
    AudioFX.tapHaptic();
    AudioFX.startAmbience();
    if (proAudio) {
      proAudio.ensure(AudioFX.ctx);
      proAudio.setMuted(AudioFX.muted);
      proAudio.setInfrasound(0.1);
    }
    if (peripheral) peripheral.reset();
    if (micLiveDot) micLiveDot.hidden = !(micSensor && micSensor.isEnabled());
    if (gyroSensor && gyroSensor.isEnabled()) {
      gyroSensor.recenter();
    }
    if (btnGyroRecenter) {
      btnGyroRecenter.hidden = !(gyroSensor && gyroSensor.isEnabled());
    }
    AudioFX.onHeartbeatCallback = () => {
      if (state) state.heartPulse = 1.0;
      heartIcon.classList.add("beat");
      setTimeout(() => heartIcon.classList.remove("beat"), 140);
    };

    state = createInitialState();
    shell.classList.remove("panic-high", "panic-critical");

    screenStart.hidden = true;
    screenGameOver.hidden = true;
    screenVictory.hidden = true;
    overlayCall.hidden = true;
    overlayMeta.hidden = true;
    overlayScare.hidden = true;
    screenGame.hidden = false;

    hpSensoryBar.hidden = true;
    toastBanner.hidden = true;
    roomWhisper.hidden = true;
    microHint.hidden = true;
    edgeCueLeft.classList.remove("active");
    edgeCueRight.classList.remove("active");
    edgeCueTop.classList.remove("active", "amber");
    switchKamar.classList.remove("threat-pulse");
    panHint.textContent =
      gyroSensor && gyroSensor.isEnabled()
        ? "🧭 Miringkan HP • Ketuk 2x untuk pusatkan"
        : "◀ Geser layar untuk melihat sekitar ▶";
    panHint.style.opacity = "1";
    signalStatusEl.textContent = "Sinyal Lemah";
    signalStatusEl.style.color = "";
    noteSubtitle.textContent = "Kamar 07 — Wajib dibaca penghuni baru";

    // Initial UI sync
    pillUnknown.disabled = true;
    pillUnknown.classList.add("thread-locked");
    pillUnknown.classList.remove("thread-awake", "active");
    pillUnknownLabel.textContent = "🔒 07";

    viewHp.hidden = false;
    viewKamar.hidden = true;
    switchHp.classList.add("active");
    switchKamar.classList.remove("active");
    dotHp.hidden = true;
    dotKamar.hidden = true;

    setHpTab("chat");
    setChatThread("grup");
    renderRules();
    renderCallLog();
    updateHud(0.016);

    lastFrameTs = performance.now();
    rafId = requestAnimationFrame(gameTick);
  }

  // ==================== INPUT & EVENT BINDINGS ====================
  // Opt-In Microphone Terror Toggle (NEVER auto-prompt on page load)
  if (btnMicToggle) {
    btnMicToggle.addEventListener("click", () => {
      if (!micSensor) {
        btnMicToggle.textContent = "🎙️ MIKROFON TIDAK DIDUKUNG";
        btnMicToggle.classList.add("denied");
        return;
      }
      if (micSensor.isEnabled()) {
        micSensor.disable();
        btnMicToggle.textContent = "🎙️ MODE MIKROFON: MATI (OPSIONAL)";
        btnMicToggle.setAttribute("aria-pressed", "false");
        btnMicToggle.classList.remove("active", "denied");
        if (micLiveDot) micLiveDot.hidden = true;
        return;
      }
      btnMicToggle.textContent = "🎙️ MEMINTA IZIN MIKROFON...";
      btnMicToggle.disabled = true;
      micSensor.enable().then((res) => {
        btnMicToggle.disabled = false;
        if (res && res.ok) {
          btnMicToggle.textContent = "🎙️ MODE MIKROFON: AKTIF (JANGAN BERTERIAK)";
          btnMicToggle.setAttribute("aria-pressed", "true");
          btnMicToggle.classList.add("active");
          btnMicToggle.classList.remove("denied");
          if (micLiveDot) micLiveDot.hidden = false;
        } else if (res && res.status === "unsupported") {
          btnMicToggle.textContent = "🎙️ MIKROFON TIDAK DIDUKUNG";
          btnMicToggle.setAttribute("aria-pressed", "false");
          btnMicToggle.classList.remove("active");
          btnMicToggle.classList.add("denied");
        } else {
          btnMicToggle.textContent = "🎙️ IZIN MIKROFON DITOLAK (MATI)";
          btnMicToggle.setAttribute("aria-pressed", "false");
          btnMicToggle.classList.remove("active");
          btnMicToggle.classList.add("denied");
        }
      });
    });
  }

  // Opt-In Gyroscope Look Toggle (NEVER auto-prompt on load; iOS requestPermission safe)
  if (btnGyroToggle) {
    btnGyroToggle.addEventListener("click", () => {
      if (!gyroSensor) {
        btnGyroToggle.textContent = "🧭 GYROSCOPE TIDAK DIDUKUNG";
        btnGyroToggle.classList.add("denied");
        return;
      }
      if (gyroSensor.isEnabled()) {
        gyroSensor.disable();
        btnGyroToggle.textContent = "🧭 GYROSCOPE: MATI (OPSIONAL)";
        btnGyroToggle.setAttribute("aria-pressed", "false");
        btnGyroToggle.classList.remove("active", "denied");
        if (btnGyroRecenter) btnGyroRecenter.hidden = true;
        return;
      }
      btnGyroToggle.textContent = "🧭 MEMINTA IZIN GYROSCOPE...";
      btnGyroToggle.disabled = true;
      gyroSensor.enable().then((res) => {
        btnGyroToggle.disabled = false;
        if (res && res.ok) {
          btnGyroToggle.textContent = "🧭 GYROSCOPE: AKTIF (MIRINGKAN HP)";
          btnGyroToggle.setAttribute("aria-pressed", "true");
          btnGyroToggle.classList.add("active");
          btnGyroToggle.classList.remove("denied");
          if (btnGyroRecenter && state && state.phase === "playing") {
            btnGyroRecenter.hidden = false;
          }
        } else if (res && res.status === "unsupported") {
          btnGyroToggle.textContent = "🧭 GYROSCOPE TIDAK DIDUKUNG";
          btnGyroToggle.setAttribute("aria-pressed", "false");
          btnGyroToggle.classList.remove("active");
          btnGyroToggle.classList.add("denied");
        } else {
          btnGyroToggle.textContent = "🧭 IZIN GYROSCOPE DITOLAK (MATI)";
          btnGyroToggle.setAttribute("aria-pressed", "false");
          btnGyroToggle.classList.remove("active");
          btnGyroToggle.classList.add("denied");
        }
      });
    });
  }

  function recenterGyro(showFeedback) {
    if (!gyroSensor || !gyroSensor.isEnabled() || !state) return;
    gyroSensor.recenter();
    state.gyroOffset = 0;
    state.targetPan = 0;
    AudioFX.tapHaptic();
    if (showFeedback && state.mode === "kamar") {
      showRoomWhisper("🧭 Kamera Gyroscope dipusatkan ulang.", 1600);
    }
  }

  if (btnGyroRecenter) {
    btnGyroRecenter.addEventListener("click", () => recenterGyro(true));
  }

  btnStart.addEventListener("click", startGame);
  btnRetry.addEventListener("click", startGame);
  btnPlayAgain.addEventListener("click", startGame);

  btnMute.addEventListener("click", () => {
    const nextMuted = !AudioFX.muted;
    applyMuteState(nextMuted, true);
    if (!nextMuted) AudioFX.tapHaptic();
  });

  switchHp.addEventListener("click", () => setMode("hp"));
  switchKamar.addEventListener("click", () => setMode("kamar"));

  hpTabBtns.forEach((btn) => {
    btn.addEventListener("click", () => setHpTab(btn.dataset.tab));
  });

  threadPills.forEach((pill) => {
    pill.addEventListener("click", () => setChatThread(pill.dataset.thread));
  });

  toastBanner.addEventListener("click", () => {
    toastBanner.hidden = true;
    const target = toastBanner.dataset.target || "";
    if (target === "kamar") {
      setMode("kamar");
    } else if (target === "pantangan") {
      setMode("hp");
      setHpTab("pantangan");
    } else if (target === "panggilan") {
      setMode("hp");
      setHpTab("panggilan");
    } else if (target.startsWith("chat:")) {
      const th = target.split(":")[1];
      setMode("hp");
      setHpTab("chat");
      setChatThread(th);
    }
  });

  // Room Canvas 1-Finger Drag Panning (Pointer Events work seamlessly on mobile + mouse)
  roomCanvas.addEventListener("pointerdown", (e) => {
    if (!state || state.phase !== "playing" || state.eyesHeld) return;
    state.dragging = true;
    state.dragStartX = e.clientX;
    state.dragStartPan = state.targetPan;
    state.dragMoved = false;
    if (roomCanvas.setPointerCapture) {
      try { roomCanvas.setPointerCapture(e.pointerId); } catch (err) {}
    }
  });

  roomCanvas.addEventListener("pointermove", (e) => {
    if (!state || !state.dragging) return;
    const dx = e.clientX - state.dragStartX;
    if (Math.abs(dx) > 10) state.dragMoved = true;
    // Natural drag: swipe left to look right (like turning head / dragging panorama)
    const sensitivity = 1 / Math.max(120, roomCanvas.clientWidth * 0.55);
    state.targetPan = Math.max(-1, Math.min(1, state.dragStartPan - dx * sensitivity));
    if (!state.hasPanned && Math.abs(dx) > 18) {
      state.hasPanned = true;
      panHint.style.opacity = "0";
    }
  });

  const endDrag = () => {
    if (!state) return;
    const wasTap = state.dragging && !state.dragMoved;
    state.dragging = false;
    if (gyroSensor && gyroSensor.isEnabled()) {
      if (wasTap) {
        const now = performance.now();
        if (now - state.lastCanvasTapTs < 320) {
          state.lastCanvasTapTs = 0;
          recenterGyro(true);
          return;
        }
        state.lastCanvasTapTs = now;
      } else if (gyroSensor.hasSignal()) {
        // Rebase gyro around manual drag destination so touch-drag overrides seamlessly
        gyroSensor.recenter();
        state.gyroOffset = state.targetPan;
      }
    }
  };
  roomCanvas.addEventListener("pointerup", endDrag);
  roomCanvas.addEventListener("pointercancel", endDrag);

  // Edge quick-pan buttons for one-hand convenience
  btnPanLeft.addEventListener("click", () => {
    if (!state || state.eyesHeld) return;
    state.targetPan = Math.max(-1, state.targetPan - 0.65);
    if (gyroSensor && gyroSensor.isEnabled() && gyroSensor.hasSignal()) {
      gyroSensor.recenter();
      state.gyroOffset = state.targetPan;
    }
    panHint.style.opacity = "0";
  });
  btnPanRight.addEventListener("click", () => {
    if (!state || state.eyesHeld) return;
    state.targetPan = Math.min(1, state.targetPan + 0.65);
    if (gyroSensor && gyroSensor.isEnabled() && gyroSensor.hasSignal()) {
      gyroSensor.recenter();
      state.gyroOffset = state.targetPan;
    }
    panHint.style.opacity = "0";
  });

  // Flash HP button
  btnFlash.addEventListener("click", triggerFlash);

  // Pejamkan Mata HOLD button
  btnEyes.addEventListener("pointerdown", (e) => {
    e.preventDefault();
    setEyesHeld(true);
  });
  const releaseEyes = () => setEyesHeld(false);
  btnEyes.addEventListener("pointerup", releaseEyes);
  btnEyes.addEventListener("pointercancel", releaseEyes);
  btnEyes.addEventListener("pointerleave", releaseEyes);
  window.addEventListener("blur", releaseEyes);

  // Fake Incoming Call buttons
  btnCallReject.addEventListener("click", () => {
    if (!state || !state.incomingCall) return;
    AudioFX.tapHaptic();
    state.callsRejected += 1;
    state.lastRoomAction = "menolak panggilanku";
    dismissMicroHint("call");
    closeIncomingCall("Ditolak", false);
    AudioFX.playNotification(false);
  });

  btnCallAccept.addEventListener("click", () => {
    if (!state || !state.incomingCall || state.incomingCall.connected) return;
    AudioFX.tapHaptic();
    dismissMicroHint("call");
    state.incomingCall.connected = true;
    state.callsAnswered += 1;
    state.panic = Math.min(100, state.panic + 28);

    callBtnsRinging.hidden = true;
    callBtnsConnected.hidden = false;
    callActiveWhisper.hidden = false;
    AudioFX.stopRingtone();
    AudioFX.startCallStatic();
    AudioFX.playStinger(0.55);
    triggerShake(true);

    if (state.panic >= 100) {
      triggerDeath(
        "pintu",
        "Kamu mengangkat panggilan dari Kamar 07. Suara napas di telepon terdengar persis di belakang lehermu.",
        "Tips: Patuhi Pantangan #4 — selalu tekan TOLAK pada panggilan dari 'Kamar 07' atau Nomor Tak Dikenal."
      );
    }
  });

  btnCallHangup.addEventListener("click", () => {
    if (!state || !state.incomingCall) return;
    const sec = Math.max(1, Math.floor(state.incomingCall.connectedTime));
    closeIncomingCall(`Terangkat • 00:0${sec}`, true);
  });

  // Desktop keyboard shortcuts (extra comfort without hurting mobile)
  window.addEventListener("keydown", (e) => {
    if (!state || state.phase !== "playing" || state.pausedByMeta) return;
    if (e.key === "Tab") {
      e.preventDefault();
      setMode(state.mode === "hp" ? "kamar" : "hp");
    } else if (state.mode === "kamar") {
      if (e.key === "ArrowLeft" || e.key === "a" || e.key === "A") {
        state.targetPan = Math.max(-1, state.targetPan - 0.45);
        if (gyroSensor && gyroSensor.isEnabled() && gyroSensor.hasSignal()) {
          gyroSensor.recenter();
          state.gyroOffset = state.targetPan;
        }
        panHint.style.opacity = "0";
      } else if (e.key === "ArrowRight" || e.key === "d" || e.key === "D") {
        state.targetPan = Math.min(1, state.targetPan + 0.45);
        if (gyroSensor && gyroSensor.isEnabled() && gyroSensor.hasSignal()) {
          gyroSensor.recenter();
          state.gyroOffset = state.targetPan;
        }
        panHint.style.opacity = "0";
      } else if (e.key === "f" || e.key === "F") {
        triggerFlash();
      } else if (e.code === "Space" && !e.repeat) {
        e.preventDefault();
        setEyesHeld(true);
      }
    }
  });

  window.addEventListener("keyup", (e) => {
    if (e.code === "Space") setEyesHeld(false);
  });

  // ==================== META-HORROR: VISIBILITY CHANGE ====================
  let leftAtTs = 0;
  document.addEventListener("visibilitychange", () => {
    if (!state || state.phase !== "playing") return;

    if (document.hidden) {
      leftAtTs = Date.now();
      state.pausedByMeta = true;
      setEyesHeld(false);
      if (proAudio) proAudio.setInfrasound(0);
      document.title = "KAMAR 07 — JANGAN PERGI";
    } else {
      const awaySec = Math.round((Date.now() - leftAtTs) / 1000);
      if (awaySec >= 1) {
        metaMessage.textContent =
          awaySec >= 5
            ? `Kamu sempat keluar layar selama ${awaySec} detik... pintunya sekarang terasa sedikit terbuka.`
            : "Kamu sempat keluar layar... barusan ada yang mendekat ke pintu Kamar 07.";
        overlayMeta.hidden = false;
        state.panic = Math.min(92, state.panic + 7);
        AudioFX.playCreak(0.6);
        if (proAudio) proAudio.playVocalHorror("whisper_close", 0.55, 0, 0.75, 0.8);
        triggerShake(false);
      } else {
        state.pausedByMeta = false;
        lastFrameTs = performance.now();
      }
    }
  });

  btnMetaDismiss.addEventListener("click", () => {
    AudioFX.tapHaptic();
    overlayMeta.hidden = true;
    if (state) {
      state.pausedByMeta = false;
      // Fair 1.2s re-orientation grace beat after returning to tab
      state.graceTimer = Math.max(state.graceTimer, 1.2);
      lastFrameTs = performance.now();
    }
  });

  // ==================== BOOT ====================
  loadMutePref();
  updateStartMetaFlavor();
  setInterval(updateStartMetaFlavor, 30000);

  if (window.HorrorShare && typeof window.HorrorShare.attachAuto === "function") {
    window.HorrorShare.attachAuto({
      title: "KAMAR 07: KETINDIHAN",
      code: "ARSIP #01",
      ghostKind: "upside_down",
      storageKey: STORAGE_KEY,
    });
  }
})();
