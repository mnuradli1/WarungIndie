"use strict";
let currentSlot = [1, 2].includes(readLocal("kalang.slot"))
  ? readLocal("kalang.slot")
  : 0;
const slotKey = (n) => "kalang.shift.2" + (n ? "." + n : "");
let shiftKey = slotKey(currentSlot),
  settingsKey = "kalang.preferences";
function readLocal(key) {
  try {
    return JSON.parse(localStorage.getItem(key));
  } catch {
    return null;
  }
}
const transientSlots17=new Set();
let checkpoint = readLocal(shiftKey),
  signature = "",
  saveLocal = true,
  playingShift = false;
const config = Object.assign(
  {
    view: "normal",
    lite: false,
    quiet: false,
    music: true,
    voice: true,
    assist: true,
    bindings: {},
    binaural: true,
    rumble: true,
    sensitivity: 1,
    guided: false,
    bob: 1,
    steady: matchMedia("(prefers-reduced-motion: reduce)").matches,
  },
  readLocal(settingsKey),
  { lang: "en" },
);
if (
  !Array.isArray(checkpoint?.notes?.traces) ||
  !Array.isArray(checkpoint?.road) ||
  !Array.isArray(checkpoint?.order) ||
  !Array.isArray(checkpoint?.pens) ||
  !Array.isArray(checkpoint?.relays) ||
  !Array.isArray(checkpoint?.notes?.photos) ||
  !Array.isArray(checkpoint?.notes?.freq)
)
  checkpoint = null;
const grades = ["Potato", "Low", "Medium", "High"];
if (!Number.isInteger(config.grade) || config.grade < 0 || config.grade > 3)
  config.grade = config.lite ? 1 : 2;
function applySettings() {
  document.documentElement.lang = config.lang;

  window.kalangGrade = config.grade;
  config.lite = config.grade <= 1;
  rain.geometry.setDrawRange(0, [440, 930, 1900, 4200][config.grade]);
  muted = config.quiet;
  reduce = config.steady;
  ambience.mute();
  audio.forEach(
    (a) =>
      (a.muted =
        muted ||
        (!config.music &&
          (a === lament ||
            a === fxBank.abyss ||
            a === score ||
            a === pursuit))),
  );
  document.body.classList.toggle("always17",!!config.guided);
  desk17.audio(muted);
  refreshKeys17();
  document.body.classList.toggle("steady", reduce);
  window.kalangLite = config.lite;
  renderer.shadowMap.enabled = !config.lite;
  resize();
  try {
    localStorage.setItem(settingsKey, JSON.stringify(config));
  } catch {}
}
function preferences(inGame) {
  const back = inGame ? resume : home;
  let entries = [

    ["guided", "Always show route", "Keep the ticket and directional marker on screen. Otherwise check your wrist with "+control17("KeyK")+". Help appears after 90 seconds without progress."],
    ["view", "Field of view", "Normal • Wide • Minimal"],
    [
      "grade",
      "Graphics",
      "Potato and Low save power. Medium adds contact shadows, glow and lens grading. High adds wet-road reflections and finer shadows on WebGL 2.",
    ],
    [
      "bob", "Camera movement", "Adjust walking sway, turn lean and the crouch dip. Reduce motion overrides this slider.",
    ],
    [
      "steady",
      "Reduce motion",
      "Reduce head movement and disable lightning and cinematic camera motion.",
    ],
    [
      "binaural",
      "Headphones 360°", "ON for binaural sound. OFF for speakers.",
    ],
    [
      "voice",
      "Character voices", "English dialogue. Subtitles stay on.",
    ],
    [
      "assist",
      "Adaptive assistance",
      "After two deaths, restart with bandages and more time before danger returns.",
    ],
    ["music", "Music", "Music during exploration and chases."],
    ["rumble", "Controller vibration", "UV, impacts and traps on supported gamepads. Reduce motion disables vibration."],
    ["quiet", "Mute", "Silence all audio."],
    [
      "sensitivity",
      "Camera sensitivity",
      "Adjust mouse and swipe speed.",
    ],
  ];
  sheet(
    "DIVISION 17",
    "Settings",
    entries
      .map(
        ([key, title, hint]) => key==="bob" ?
          '<label class="line motionSetting17" for="movement17"><strong>Camera movement &middot; <output id="percent17">'+Math.round(config.bob*100)+'%</output></strong><input type="range" id="movement17" min="0" step="10" max="100" value="'+Math.round(config.bob*100)+'">'+hint+'</label>' :
          '<button class="line"><strong>' +
          title +
          " · " +
          (key === "view" ? config.view : key === "grade"
                ? grades[config.grade]
                : key === "sensitivity"
                  ? config[key] + "×"
                  : config[key]
                    ? "ON"
                    : "OFF") +
          "</strong>" +
          hint +
          "</button>",
      )
      .join(""),
    [
      [
        "TEST 360°",
        () => ambience.preview(),
      ],
      ["CONTROLS", () => controlDesk(inGame)],
      ["BACK", back],
    ],
    back,
  );
  $("movement17").oninput = e=>{
    config.bob=Number(e.target.value)/100;
    $("percent17").textContent=e.target.value+"%";
    applySettings();
  };
  const buttons=entries.filter(row=>row[0]!=="bob");
  document.querySelectorAll("button.line").forEach(
    (el, i) =>
      (el.onclick = () => {
        let key = buttons[i][0],
          levels = [0.55, 0.8, 1, 1.3, 1.65],
          scroll = $("card").scrollTop;
        config[key] =
          key === "view"
              ? { normal: "wide", wide: "minimal", minimal: "normal" }[
                  config.view
                ]
              : key === "grade"
                ? (config.grade + 1) % 4
                : key === "sensitivity"
                  ? levels[(levels.indexOf(config[key]) + 1) % levels.length]
                  : !config[key];
        applySettings();
        preferences(inGame);
        $("card").scrollTop = scroll;
        if (!mobile) $("card").querySelectorAll("button.line")[i]?.focus({preventScroll:true});
      }),
  );
}
function junction17() {
  // Enemies navigate roads, but the visitor also collides with tanks,
  // lockers and street furniture. Filter with both sets of rules.
  return closest(nodes.filter(n=>Math.abs(n.z)>16 && !blocked(n.x,n.z,.48) &&
    visitorCanWalk(n.x,n.z,.48) && !penAt(n.x,n.z))) || {x:-5,z:62};
}
function saveShift(force = false) {
  if (!playingShift || !run || practiceShift) return;
  if (run.route?.mode === "permadeath" && death) {
    retireSlot();
    return;
  }
  const token = [
    run.stats?.readMask,run.difficulty,run.trials?.length,run.imprint?.verdict,
    run.route?.chapter,
    run.route?.step,run.route?.nod17,
    run.route?.wave,
    run.frontier?.done?.length,
    count(),
    completed,
    run.photos.size,
    run.radio,
    run.rescue,
    run.pump,
    run.phone,
    run.traces.length,
    hasPass,
    evidence,
    run.deaths,
    run.crates?.length,
    run.archive?.tapes?.length,
    run.dread?.sightings?.length,
    run.labKey,
    run.labOpen,
    run.bag?.hp,
    run.bag?.flares,
    Math.floor(time / 30),
    death,
  ].join("|");
  if (!force && signature === token) return;
  signature = token;
  // Save durable objectives, never an enemy position or an interrupted chase.
  const safe = junction17();
  checkpoint = {
    slot: currentSlot,
    date: Date.now(),
    expedition,
    technician,
    time,
    evidence,
    hasPass,
    road: [safe.x, safe.z],
    recovering: !!death,
    order: [...spawnOrder],
    pens: [...pens.values()].filter((b) => b.done).map((b) => b.id),
    relays: relays.map((r) => r.done),
    notes: {
      ...run,
      route: run.route || null,
      traces: [...run.traces],
      deaths: run.deaths + Number(death),
      photos: [...run.photos],
    },
  };
  try {
    // The in-memory slot is a snapshot too. Later actions in this shift
    // must never change a saved bag, call or roster by object reference.
    const data=JSON.stringify(checkpoint);
    slotCache[currentSlot]=checkpoint=JSON.parse(data);
    localStorage.setItem(shiftKey,data);
    transientSlots17.delete(currentSlot);
    saveLocal = true;
  } catch {
    transientSlots17.add(currentSlot);
    saveLocal = false;
  }
}
function loadShift(data) {
  run = {
    ...data.notes,
    traces: [...new Set(data.notes.traces.filter(i=>Number.isInteger(i)&&i>=0&&i<witnesses.length))],
    plates17: Array.isArray(data.notes.plates17)?data.notes.plates17.slice(0,3):[],
    photos: new Map(data.notes.photos),
  };
  run.read18=(run.read18|0)&run.traces.reduce((mask,i)=>mask|(1<<i),0);
  for (let [id, photo] of run.photos) {
    if (
      !pens.has(id) ||
      !/^data:image\/jpeg;base64,[a-zA-Z0-9+/=]+$/.test(photo?.img) ||
      !(photo.digit == null || Number.isInteger(photo.digit))
    )
      run.photos.delete(id);
  }
  time = data.time;
  evidence = data.evidence;
  hasPass = data.hasPass;
  spawnOrder = data.order;
  relays.forEach((r, i) => setRelay(r, data.relays[i]));
  for (let id of data.pens) {
    let b = pens.get(id);
    if (!b || b.done) continue;
    b.done = true;
    completed++;
    b.beacon.material.color.setHex(0x39ff94);
    b.bulb.material = sealedLens17;
  }
}
function continueShift() {
  fieldMode = checkpoint.notes.route?.mode || "expedition";
  expedition = checkpoint.expedition;
  technician = checkpoint.technician;
  start(false, checkpoint);
}
function newShift(kind, level = 'normal') {
  function launch() {
    fieldMode = kind;
    expedition = !["classic", "technician"].includes(kind);
    technician = kind === "technician";
    if(!["nightmare","daily","speedrun"].includes(kind)) {
      config.nextDifficulty=shiftLevel17(kind,level);
      try { localStorage.setItem(settingsKey,JSON.stringify(config)); } catch {}
    }
    start(false,null,level);
  }
  if (!checkpoint) return launch();
  sheet(
    "SHIFT LOG",
    "Start a new shift?",
    "<p>This replaces your shift progress and photos. Endings and achievements are kept.</p>",
    [
      ["START OVER", launch],
      ["BACK", home],
    ],
    home,
  );
}
function homeActions() {
  return [
    ...(checkpoint
      ? [["CONTINUE · SLOT " + (currentSlot + 1), continueShift]]
      : []),
    ["STORY   →", () => campaignStart()],
    ["EXPEDITION", () => selectDuty17("expedition")],
    ["OTHER MODES", modes],
    ["SAVE SLOTS", slotMenu],
    ["GALLERY", galleryMenu],
    ["HOW TO PLAY", help],
    ["ACHIEVEMENTS", () => journal(2, true)],
    ["SETTINGS", () => preferences(false)],
  ];
}
window.addEventListener("pagehide", () => saveShift(true));
document.addEventListener("visibilitychange", () => {
  if (document.hidden && typeof pause==="function") {
    saveShift(true);
    pause();
  }
});

function hasEnding() {
  return Object.keys(endings).some((id) => saved.has(id));
}
function modes() {
  const links = [
    ["FIELD VIGIL", () => selectDuty17("vigil",modes)],
    ["CLASSIC", () => selectDuty17("classic",modes)],
    ["ENDLESS", () => selectDuty17("endless",modes)],
    ["RANDOM WORLD", () => selectDuty17("random",modes)],
    ["PERMADEATH", () => selectDuty17("permadeath",modes)],
    ["DAILY", () => newShift("daily")],
    ["SPEEDRUN", () => newShift("speedrun")],
    ["TECHNICIAN", () => selectDuty17("technician",modes)],
    ["NIGHTMARE", () => newShift("nightmare")],
  ];
  if (hasEnding()) links.push(["NEW GAME +", () => selectDuty17("plus",modes)]);
  sheet(
    "SELECT SHIFT",
    "Other modes",
    "<p>Field Vigil · Complete all five field stations before escaping. Take your route from the log.</p><p>Endless · Secure enclosures until you fall.<br>Random World · New obstacles and routes.<br>Permadeath · Getting caught erases this slot.<br>Daily · A new challenge each day at midnight UTC.<br>Speedrun · Beat your best time.</p><p>Classic · Activate six outdoor relays.<br>Technician · Solve a circuit at each relay.<br>Nightmare · Faster hunters, scarce supplies and lethal attacks.</p><p><b>New Game +</b> · " +
      (hasEnding()
        ? "New memories unlocked."
        : "Reach any ending to unlock new memories.") +
      "</p>",
    [...links, ["BACK", home]],
    home,
  );
}
function archiveStart() {
  sheet(
    "TAPE / 00",
    "The Zoo Remembers",
    "<p>Two tickets lie in the guardhouse drawer. Same date. One has Ratri’s name on it. The other is still warm.</p><p>Start Expedition and open <b>Log → Archive</b>. Find the three marked tapes and follow the clues to the lab north of the tracks. Use the radio in your bag to locate recordings.</p><p>" +
      (saved.has("true")
        ? "Channel 017 has gone silent."
        : hasEnding()
          ? "You hear your own footsteps on the other side of the gate."
          : "“You worked here once. Why can’t you remember?”") +
      "</p>",
    [["BACK", home]],
    home,
  );
}
// Slot 1 retains the original save key. Empty slots never overwrite a prior run.
const slotCache = Array.from({ length: 3 }, (_, i) => {
  const c = i === currentSlot ? checkpoint : readLocal(slotKey(i));
  return Array.isArray(c?.notes?.photos) &&
    Array.isArray(c?.road) &&
    Array.isArray(c?.pens) &&
    Array.isArray(c?.relays) &&
    Array.isArray(c?.order) &&
    Array.isArray(c?.notes?.freq) &&
    Array.isArray(c?.notes?.traces)
    ? c
    : null;
});
function selectSlot(i) {
  currentSlot = i;
  shiftKey = slotKey(i);
  checkpoint = slotCache[i];
  try {
    localStorage.setItem("kalang.slot", String(i));
    saveLocal=!transientSlots17.has(i);
  } catch {
    saveLocal = false;
  }
}
function retireSlot() {
  checkpoint = slotCache[currentSlot] = null;
  transientSlots17.delete(currentSlot);
  try {
    localStorage.removeItem(shiftKey);
  } catch {
    saveLocal = false;
  }
}
function slotMenu() {
  sheet(
    "ARCHIVE / 03",
    "Save slots",
    "<p>Choose a slot to resume or start a new shift. This becomes your active slot.</p>" +
      slotCache
        .map((entry, i) => {
          let info = entry
            ? (entry.notes.route?.mode==="campaign" && chapters[entry.notes.route.chapter] ? chapterLabel(entry.notes.route.chapter) + " · " + chapters[entry.notes.route.chapter][1] : (entry.notes.route?.mode || "shift")
                .toString()
                .replace(/[^A-Za-z]/g, "")
                .toUpperCase()) +
              " · " +
              duties17[shiftLevel17(entry.notes.route?.mode,entry.notes.difficulty)].name + " / " + entry.pens.length +
              " enclosures · " +
              Math.floor(entry.time / 60) +
              " min"
            : "Empty";
          return (
            '<button class="line slotItem"><strong>' +
            (i === currentSlot ? "◎ " : "") +
            "SLOT 0" +
            (i + 1) +
            "</strong>" +
            (transientSlots17.has(i)?"This tab only · ":"") + info +
            "</button>"
          );
        })
        .join(""),
    [["BACK", home]],
    home,
  );
  document.querySelectorAll(".slotItem").forEach(
    (btn, i) =>
      (btn.onclick = () => {
        selectSlot(i);
        if (!checkpoint) return home();
        sheet(
          "SAVE SLOTS",
          "Slot 0" + (i + 1),
          "<p>" +
            checkpoint.pens.length +
            " enclosures · " +
            checkpoint.notes.photos.length +
            " photos · " +
            checkpoint.notes.deaths +
            " deaths</p>",
          [
            ["RESUME", continueShift],
            ["MAIN MENU", home],
            ["BACK", slotMenu],
          ],
          slotMenu,
        );
      }),
  );
}
function campaignNight() {
  const q = run?.route;
  return q?.mode === "campaign"
    ? ([-2, 1, 2, 3, 4, 5, 6, 7, 0][q.chapter] ?? -1)
    : -1;
}

