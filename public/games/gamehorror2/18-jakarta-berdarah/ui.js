"use strict";
const $ = (id) => document.getElementById(id),
  clamp = (a, l, h) => Math.max(l, Math.min(h, a)),
  rnd = Math.random;
const icons = {
  play: "M5 3 21 12 5 21Z",
  resume: "M2 12a10 10 0 1 0 3-7L2 8m0-5v5h5M12 6v6l4 2",
  guide: "M12 6Q7 3 2 5v15q5-2 10 1 5-3 10-1V5Q17 3 12 6v15",
  gear: "M10 2h4l.7 2.6 2.3 1.3 2.6-.6 2 3.4-1.9 2v2.6l1.9 2-2 3.4-2.6-.6-2.3 1.3L14 22h-4l-.7-2.6L7 18.1l-2.6.6-2-3.4 1.9-2v-2.6l-1.9-2 2-3.4 2.6.6 2.3-1.3ZM15.5 12a3.5 3.5 0 1 0-7 0 3.5 3.5 0 0 0 7 0",
  phones: "M3 16v-4a9 9 0 1 1 18 0v4M3 14q0-2 4-2v9q-4 0-4-2ZM21 14q0-2-4-2v9q4 0 4-2Z",
  audio: "M3 9h4l5-4v14l-5-4H3ZM16 8q4 4 0 8M19 5q6 7 0 14",
  mute: "M3 9h4l5-4v14l-5-4H3ZM16 9l6 6m0-6-6 6",
  expand: "M4 9V4h5m6 0h5v5m0 6v5h-5m-6 0H4v-5",
  x: "M5 5l14 14M19 5 5 19",
  pause: "M8 5v14M16 5v14",
  map: "M2 6l7-3 6 3 7-3v15l-7 3-6-3-7 3ZM9 3v15m6 3V6",
  heart: "M2 9C2 2 10 3 12 7 15 2 22 3 22 9Q22 13 12 21 2 13 2 9Z",
  fire: "M20 12a8 8 0 1 0-16 0 8 8 0 0 0 16 0M12 2v5m0 10v5M2 12h5m10 0h5M11 12h2",
  swap: "M3 7h18l-4-4M21 17H3l4 4",
  heal: "M9 3h6v6h6v6h-6v6H9v-6H3V9h6Z",
  reload: "M4 11a8 8 0 1 1 1 6M4 5v6h6",
  guard: "M12 2 3 6v6q1 6 9 10 8-4 9-10V6L12 2ZM8 12l3 3 5-6",
  knife: "M2 20l7-7 2 2-7 7ZM6 10l8 8m-6-6 8-8 6-2-2 6-8 8",
  jump: "M4 20h16 M12 16V4m-7 7 7-7 7 7",
  dash: "M4 4l8 8-8 8M12 4l8 8-8 8",
};
const icon = (n) => '<svg viewBox="0 0 24 24"><path d="' + icons[n] + '"/></svg>';
document.querySelectorAll("[data-icon]").forEach((el) => (el.innerHTML = icon(el.dataset.icon)));
function read(key) {
  try {
    return JSON.parse(localStorage.getItem("jb1." + key));
  } catch {
    return null;
  }
}
function save(key, value) {
  try {
    localStorage.setItem("jb1." + key, JSON.stringify(value));
  } catch {}
}
let mobile = matchMedia("(pointer:coarse)").matches,
  state = "menu",
  modal = "",
  checkpoint = read("checkpoint");
const opt = {
  sound: true,
  music: 60,
  speech: 90,
  barks: true,
  environ: true,
  sens: 100,
  assist: false,
  scares: true,
  calm: matchMedia("(prefers-reduced-motion:reduce)").matches,
  quality: mobile ? 0 : 1,
  mode: 1,
  ...read("opt"),
};
function paintTitle() {
  const c = $("logo"),
    ctx = c.getContext("2d", { willReadFrequently: true });
  ctx.clearRect(0, 0, 1500, 810);
  ctx.font = "400 400px Anton,Impact,sans-serif";
  for (const [word, y, h, color] of [
    ["JAKARTA", 6, 423, "#f1efe4"],
    ["BLEEDS", 456, 345, "#ed3021"],
  ]) {
    let m = ctx.measureText(word),
      w = m.actualBoundingBoxRight + m.actualBoundingBoxLeft;
    ctx.save();
    ctx.translate(6, y);
    ctx.scale(1488 / w, h / (m.actualBoundingBoxAscent + m.actualBoundingBoxDescent));
    ctx.fillStyle = color;
    ctx.fillText(word, m.actualBoundingBoxLeft, m.actualBoundingBoxAscent);
    ctx.restore();
  }
  let im = ctx.getImageData(0, 0, 1500, 810),
    px = im.data;
  for (let i = 0; i < px.length; i += 4) {
    let n = rnd() * 34 + 15 * Math.sin(i * 0.0002) * rnd();
    for (let j = 0; j < 3; j++) px[i + j] -= n;
  }
  ctx.putImageData(im, 0, 0);
  const tex = document.createElement("canvas");
  tex.width = 1500;
  tex.height = 810;
  let t = tex.getContext("2d");
  for (let i = 0; i < 24000; i++) {
    let x = rnd() * 1500,
      y = rnd() * 810,
      r = 0.4 + Math.pow(rnd(), 8) * 4;
    t.fillStyle = "rgba(0,0,0," + rnd() + ")";
    t.fillRect(x, y, r, r * (0.5 + rnd() * 1.4));
    if (i % 9 === 0) {
      t.save();
      t.translate(x, y);
      t.rotate(-0.9 + rnd() * 0.45);
      t.fillRect(0, 0, Math.pow(rnd(), 4) * 110, rnd() * 2.4);
      t.restore();
    }
  }
  ctx.globalCompositeOperation = "destination-out";
  ctx.drawImage(tex, 0, 0);
  ctx.globalCompositeOperation = "source-over";
  document.documentElement.style.setProperty("--grit", "url(" + tex.toDataURL() + ")");
}
document.fonts.load("400 48px Anton").then(paintTitle, paintTitle);
const ash = $("ash"),
  ac = ash.getContext("2d"),
  sparks = Array.from({ length: 90 }, () => [rnd(), rnd(), rnd() * 2 + 0.3]);
let ashT = 0;
function embers(t) {
  requestAnimationFrame(embers);
  if (state !== "menu" || t - ashT < 33) return;
  let d = Math.min(60, t - ashT);
  ashT = t;
  if (ash.width !== innerWidth || ash.height !== innerHeight) {
    ash.width = innerWidth;
    ash.height = innerHeight;
  }
  ac.clearRect(0, 0, ash.width, ash.height);
  if (opt.calm) return;
  ac.shadowBlur = 6;
  ac.shadowColor = "#ff4912";
  for (let a of sparks) {
    a[1] = (a[1] + 1 - d * 0.000036 * a[2]) % 1;
    a[0] = (a[0] + d * 0.000017 * a[2]) % 1;
    ac.fillStyle = "rgba(255,115,45," + a[1] * (0.53 + 0.46 * Math.sin(t * 0.002 + a[0] * 102)) + ")";
    ac.fillRect(a[0] * ash.width, a[1] * ash.height, a[2], a[2] * 1.42);
  }
}
requestAnimationFrame(embers);
let roomSend,
  audioCtx,
  master,
  beds = {},
  sounds = {};
function resumeAudio() {
  if (!audioCtx || document.hidden || audioCtx.state === "running" || audioCtx.state === "closed") return;
  // Some mobile browsers require another touch after an interruption.
  audioCtx.resume().catch(() => {});
}
function initAudio() {
  if (audioCtx) return resumeAudio();
  if (!window.AudioContext && !window.webkitAudioContext) return;
  audioCtx = new (window.AudioContext || window.webkitAudioContext)();
  master = audioCtx.createGain();
  duckBus = audioCtx.createGain();
  voiceBus = audioCtx.createGain();
  duckBus.connect(master);
  voiceBus.connect(master);
  const limiter = audioCtx.createDynamicsCompressor();
  limiter.threshold.value = -11;
  limiter.knee.value = 13;
  limiter.ratio.value = 6;
  limiter.attack.value = 0.003;
  limiter.release.value = 0.21;
  master.connect(limiter);
  limiter.connect(audioCtx.destination);
  roomSend = buildRoomBus();
  mix();
  for (let [n, data] of Object.entries(tracks)) {
    audioCtx.decodeAudioData(decodeTrack(data), (buf) => {
      sounds[n] = buf;
      if (["night", "rain", "heart", "horde"].includes(n)) {
        beds[n] = play(n, 0, 1, true);
        mix();
      }
    });
  }
}
function play(n, volume = 1, rate = 1, loop = false, offset = 0, pan = 0, length = 0, muffled = false) {
  if (!sounds[n] || (!loop && audioCtx.state !== "running")) return;
  let src = audioCtx.createBufferSource(),
    g = audioCtx.createGain();
  src.buffer = sounds[n];
  src.playbackRate.value = rate;
  src.loop = loop;
  if (muffled) {
    const filter = audioCtx.createBiquadFilter();
    filter.type = "lowpass";
    filter.frequency.value = 1120;
    filter.Q.value = 0.45;
    src.connect(filter);
    filter.connect(g);
    volume *= 0.57;
  } else src.connect(g);
  if (pan && audioCtx.createStereoPanner) {
    let stereo = audioCtx.createStereoPanner();
    stereo.pan.value = clamp(pan, -1, 1);
    g.connect(stereo);
    stereo.connect(duckBus);
  } else g.connect(duckBus);
  g.gain.value = volume;
  if (!loop && state === "play") g.connect(roomSend);
  if (length) {
    g.gain.setValueAtTime(volume, audioCtx.currentTime);
    g.gain.linearRampToValueAtTime(0.0001, audioCtx.currentTime + length / rate);
    src.start(0, offset, length);
  } else src.start(0, offset);
  return g;
}
function mix() {
  $("sound").innerHTML = icon(opt.sound ? "audio" : "mute");
  if (!master) return;
  if (!opt.sound || document.hidden || state !== "play") hushThreats();
  if (!opt.sound || !opt.speech) {
    stopDialogue();
    if (typeof g !== "undefined" && g) {
      delete g.savedRadio;
      if (g.broadcasts) g.broadcasts.length = 0;
    }
  }
  if (!opt.sound || !opt.environ || state !== "play" || document.hidden) fadePlace();
  if (voiceBus) voiceBus.gain.setTargetAtTime(opt.speech / 90, audioCtx.currentTime, 0.012);
  master.gain.value = opt.sound && !document.hidden ? 0.82 : 0;
  if (beds.night)
    beds.night.gain.setTargetAtTime(
      opt.music * 0.01 * (state === "play" ? 0.64 : 0.29),
      audioCtx.currentTime,
      0.18,
    );
  if (beds.rain) beds.rain.gain.value = state === "play" ? 0.77 : 0.33;
  if (state !== "play") for (let n of ["heart", "horde"]) if (beds[n]) beds[n].gain.value = 0;
}
function decodeTrack(data) {
  if (Uint8Array.fromBase64) return Uint8Array.fromBase64(data).buffer;
  let s = atob(data),
    buf = new Uint8Array(s.length);
  for (let i = 0; i < s.length; i++) buf[i] = s.charCodeAt(i);
  return buf.buffer;
}
function soundscape() {
  if (!audioCtx || g.nextMix > elapsed) return;
  g.nextMix = elapsed + 0.21;
  locationAudio();
  let count = 0;
  for (let e of enemies) if (!e.dead && !e.sleep && delta(e.x, e.z) < 17) count++;
  window.playInRoom = !!g.room;
  if (opt.sound) updateRoomBus();
  const amount = clamp(count / 6 + (g.boss?.dead === 0 ? 0.48 : 0), 0, 1);
  const hush =
    g.coldOpen ||
    talking?.actor ||
    (!arcadeMode() && g.stage === 2 && !g.interference && delta(120, 0) < 18);
  const levels = {
    heart:
      talking?.actor?.dead === 0
        ? 0.28
        : g.hiding
          ? 0.24 + 0.065 * g.hiding.t
          : clamp((51 - g.hp) / 52, 0, 0.85),
    rain: (g.room ? 0.22 : 0.65) * (talking ? 0.44 : 1),
    night: opt.music * 0.01 * (0.33 + amount * 0.43),
    horde: hush ? 0.025 : ((g.room ? 0.14 : 0.31) + 0.43 * amount) * (talking ? 0.49 : 1),
  };
  for (let [n, gain] of Object.entries(levels))
    if (beds[n]) beds[n].gain.setTargetAtTime(gain, audioCtx.currentTime, 0.32);
}
function full() {
  if (document.fullscreenElement) document.exitFullscreen();
  else document.documentElement.requestFullscreen?.().catch(() => {});
}
$("fullscreen").innerHTML = icon("expand");
$("fullscreen").onclick = full;
$("fullscreen").hidden = !document.fullscreenEnabled;
$("sound").onclick = () => {
  opt.sound = !opt.sound;
  save("opt", opt);
  mix();
};
document.addEventListener("pointerdown", initAudio, { passive: true });
document.addEventListener("keydown", resumeAudio);
mix();
function home() {
  if (master) stopDialogue();
  if (document.pointerLockElement) document.exitPointerLock?.();
  state = "menu";
  modal = "";
  $("home").hidden = false;
  $("hud").hidden = $("overlay").hidden = true;
  $("resume").hidden = !checkpoint;
  mix();
}
home();
function dialog(type, title, kicker, body, actions, close = true) {
  if (
    type !== modal &&
    ["memory", "journal", "studio", "contact", "tune", "tape", "find", "rescue"].includes(modal)
  )
    stopDialogue();
  modal = type;
  $("overlay").hidden = false;
  $("close").hidden = !close;
  $("panel").innerHTML = "<small>" + kicker + "</small><h2>" + title + "</h2>" + body;
  actions.forEach(([label, fn], i) => {
    let btn = document.createElement("button");
    btn.textContent = label;
    if (i === 0) btn.className = "primary";
    btn.onclick = fn;
    $("panel").append(btn);
  });
  $("overlay").querySelector("article").scrollTop = 0;
}
function back() {
  if (state === "menu") {
    $("overlay").hidden = true;
    modal = "";
  } else if (
    modal === "briefing" ||
    modal === "pause" ||
    modal === "map" ||
    modal === "armory" ||
    modal === "journal" ||
    ["tune", "bag", "arcade", "memory", "leads", "room", "tape", "find", "contact", "lock"].includes(
      modal,
    )
  )
    resumeGame();
  else if (state === "paused") pauseGame();
}
$("close").onclick = back;
function guide() {
  let controls = mobile
    ? [
        ["Sneak / kick / craft", "Bag"],
        ["Move / sprint", "Left stick / push fully"],
        ["Aim", "Swipe on the right"],
        ["Jump / climb", "Up arrow"],
        ["Door / loot / escort", "Tap action button"],
        ["Fire / slash", "Hold attack"],
        ["Parry", "Tap shield"],
        ["Mission briefing", "Tap objective"],
        ["Throw radio", "Tap Lure"],
        ["Radio Log", "Pause menu"],
        ["Quick turn", "Double-tap on right"],
        ["Choose weapon", "Tap weapon name"],
        ["Dodge / slash", "Arrows / knife"],
        ["Heal / reload", "Plus / circular arrow"],
      ]
    : [
        ["Bag / flashlight", "I / U"],
        ["Sneak / kick", "Z / K"],
        ["Move / sprint", "WASD / Shift"],
        ["Look / fire", "Mouse / left click or E"],
        ["Aim / reload", "Right click / R"],
        ["Choose / cycle weapon", "B / Q or wheel"],
        ["Weapon shortcuts", "1–9, 0, V"],
        ["Slash / throw lure", "F / T"],
        ["Jump / climb", "C"],
        ["Interact / loot / hide", "G"],
        ["Dodge / heal", "Space / H"],
        ["Parry with melee weapon", "Right click / R"],
        ["Mission briefing / Leads", "L / N"],
        ["Radio Log", "J"],
        ["Quick turn", "X"],
        ["Map / pause", "M / Esc"],
      ];
  dialog(
    "guide",
    "How to Play",
    "Evacuation Protocol",
    "<p>Follow the gold arrows for the story. Teal arrows lead to optional objectives. Tap the objective at the top left or press L to check your next step. Choose Track Story to leave a detour.</p>" +
      "<h4>Controls</h4>" +
      controls.map(([a, b]) => "<label>" + a + "<b>" + b + "</b></label>").join("") +
      "<h4>Voices in the rain</h4>" +
      "<p>Watch the pulses if you can’t hear the knocks. You can replay both channels at Gambir. A wrong answer jams the receivers. Kill the Mimic, hide or leave the platform area to break the connection.</p>" +
      "<p>A voice with a direction marker comes from the street. An infected caller can bring more of them. Interrupt it with a hit or distract it with a lure. Survivors you escort to camp can help you later.</p>" +
      "<h4>Survival</h4>" +
      "<p>Use the Field Bag to craft supplies, take an antiviral, fit weapon mods or replace your knife. Search buildings to recover Sari’s recordings.</p>" +
      "<p>Press G or tap the action button at a shutter. Shoot, slash or interact with striped glass to break it. The noise attracts the horde. Look for green markers on counters for medicine and food. You eat automatically at 15 stamina.</p>" +
      "<p>Jump over barricades or use Jump at a yellow ladder. Cross rooftop bridges before the Runners catch up. Dropping to the street makes noise.</p>" +
      "<p>Break line of sight or throw a lure. Approach a green locker indoors, press G or tap Hide, then get out before you run out of breath.</p>" +
      "<h4>Exploration and rescue</h4>" +
      "<p>Teal lines on the radar mark entrances. Green crates hold supplies. Walk up to evidence to collect it automatically.</p>" +
      "<p>Use Leads to meet survivors. Accept Bayu’s job to unlock the Silent Bow (0). Pin a block on the map and search the center of the building. Search three different buildings to craft the Arc Rifle (V).</p>" +
      "<p>Open Leads and select a civilian. Find their yellow marker and escort them to Safe Camp 04. Stay close, keep the infected away and hold the circle for three seconds. Switching routes sends them back into hiding.</p>" +
      "<h4>Combat</h4>" +
      "<p>Tap reload again as the marker crosses gold to finish sooner. Dodge a frontal swipe at the last instant, then shoot or slash that attacker while the reticle is green for an 85% damage bonus.</p>" +
      "<h3>Gamepad</h3><p>Use both sticks to move and look. L2 aims or parries, R2 attacks. L1 dodges and R1 slashes. Cross / A interacts, Square / X reloads, Triangle / Y swaps weapons, Circle / B jumps. Click the left stick to sprint or the right stick to sneak. D-pad up heals, left toggles the lamp, right throws a lure and down opens your bag. Start pauses. Select opens the map.</p>" +
      "<p>Sneak up behind an enemy for a silent takedown. Dodge while sneaking to slide. Equip a melee weapon in slots 7–9. When the orange ring appears, parry a frontal swipe to counter and recover stamina. Dodge special attacks.</p>" +
      "<p>The yellow bar below your health tracks noise. Fill it and the horde comes running. Press T or tap Lure to throw a radio. Its two knocks draw the infected for five seconds. Bosses and freshly wounded enemies ignore it.</p>" +
      "<p>Throw a lure near a red drum, then shoot the drum from a distance. Shoot the fuel panel on a car or bus to sound its alarm before it explodes. Flames can ignite nearby tanks and hurt you. Three kills in a chain blast instantly recharge your lure.</p>" +
      "<p>Spitters have green throats. Stay clear of their acid pools. Red spikes mean the infected will explode on death. Against armored enemies, aim for the head or break their armor with an axe.</p>" +
      "<p>Shoot the legs to slow common infected, then aim for the head. The pistol has unlimited reserve ammo. The DMR pierces rows of enemies. Launcher rounds explode on impact.</p>" +
      "<h4>Radio and accessibility</h4>" +
      "<p>Open the Radio Log from the pause menu or press J to replay transmissions. You can adjust dialogue volume separately in Settings. You can also turn off jump scares and reduce flashes.</p>",
    [["Back", back]],
  );
}
$("guide").onclick = guide;
function settings() {
  let rows = [
    ["sound", "Sound"],
    ["speech", "Dialogue volume", 0, 100],
    ...(soundBank.breath
      ? [
          ["barks", "Combat callouts"],
          ["environ", "Environmental sounds"],
        ]
      : []),
    ["music", "Music volume", 0, 100],
    ["sens", "Look sensitivity", 35, 200],
    ["quality", "Graphics", ["Low", "Medium", "High"]],
    ...(mobile ? [["assist", "Touch aim assist"]] : []),
    ["scares", "Jump scares"],
    ["calm", "Reduce flashes, shake and splatter"],
  ];
  if (state === "menu") rows.unshift(["mode", "New game difficulty", ["Easy", "Normal", "Hard"]]);
  dialog(
    "settings",
    "Settings",
    "Player preferences",
    rows
      .map(([k, label, v, max]) => {
        let control = Array.isArray(v)
          ? "<select>" +
            v
              .map(
                (l, i) =>
                  '<option value="' +
                  i +
                  '" ' +
                  (opt[k] === i ? "selected" : "") +
                  ">" +
                  l +
                  "</option>",
              )
              .join("") +
            "</select>"
          : max
            ? '<input type="range" min="' + v + '" max="' + max + '" value="' + opt[k] + '">'
            : '<input type="checkbox" ' + (opt[k] ? "checked" : "") + ">";
        return "<label>" + label + control + "</label>";
      })
      .join(""),
    [["Done", back], ...(document.fullscreenEnabled ? [["Fullscreen", full]] : [])],
  );
  $("panel")
    .querySelectorAll("input,select")
    .forEach(
      (e, i) =>
        (e.oninput = () => {
          let k = rows[i][0];
          opt[k] = e.type === "checkbox" ? e.checked : +e.value;
          save("opt", opt);
          mix();
          if (k === "quality") resize();
        }),
    );
}
$("settings").onclick = settings;
$("overlay").onclick = (e) => {
  if (e.target === $("overlay") && !$("close").hidden) back();
};
