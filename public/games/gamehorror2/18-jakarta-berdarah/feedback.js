"use strict";
// Fixed taps keep tails in tune as the listener crosses doorways. Only their
// levels and damping follow the nearest walls.
const reflections = [];
function buildRoomBus() {
  const input = audioCtx.createBiquadFilter();
  input.type = "highpass";
  input.frequency.value = 165;
  input.Q.value = 0.48;
  for (const [pan, seconds] of [
    [-0.79, 0.023],
    [0.73, 0.038],
    [-0.29, 0.126],
  ]) {
    const delay = audioCtx.createDelay(0.25),
      filter = audioCtx.createBiquadFilter(),
      feedback = audioCtx.createGain(),
      wet = audioCtx.createGain();
    delay.delayTime.value = seconds;
    filter.frequency.value = 3100;
    filter.Q.value = 0.49;
    feedback.gain.value = 0.22;
    wet.gain.value = 0.058;
    input.connect(delay).connect(filter);
    filter.connect(feedback).connect(delay);
    filter.connect(wet);
    if (audioCtx.createStereoPanner) {
      const p = audioCtx.createStereoPanner();
      p.pan.value = pan;
      wet.connect(p).connect(duckBus);
    } else wet.connect(duckBus);
    reflections.push({ pan, filter, wet, feedback });
  }
  return input;
}
function updateRoomBus() {
  const now = audioCtx.currentTime,
    inside = !!g.room,
    resonance = /quay|parking|mrt|b2|station/i.test(g.room?.room||"")?.48:
      /hotel|apartment|school|clinic/i.test(g.room?.room||"")?.225:.34,
    ear = eyeLevel();
  for (const tap of reflections) {
    const far = tap === reflections[2],
      angle = g.yaw - (far ? 0 : Math.sign(tap.pan) * PI * 0.5);
    const wall = wallDist(g.x, g.z, -Math.sin(angle), -Math.cos(angle), 22, 0, ear);
    const proximity = 1 - wall / 22;
    tap.wall = wall;
    const volume = far
      ? inside
        ? 0.039
        : 0.078 + proximity * 0.027
      : 0.024 + proximity * 0.086 + (inside ? 0.079 : 0);
    tap.wet.gain.setTargetAtTime(volume * (g.hiding ? 0.48 : 1), now, 0.082);
    tap.filter.frequency.setTargetAtTime(
      g.hiding ? 940 : far ? 1780 : 2040 + proximity * 2300,
      now,
      0.09,
    );
    tap.feedback.gain.setTargetAtTime(far ? 0.24 : inside ? resonance : 0.16, now, 0.11);
  }
  streetFoley();
}
// Short, non-looping contact sounds. Each shape is rendered once into a mono
// buffer. Seeded noise never advances the encounter or weapon spread RNG.
const foleyCache = new Map(),
  foleyVoices = new Set();
function foleyBuffer(id) {
  if (foleyCache.has(id)) return foleyCache.get(id);
  const hz = 22050;
  const seconds = {
    recoil: 0.21,
    slide: 0.12,
    brass: 0.41,
    chip: 0.27,
    ping: 0.31,
    water: 0.26,
    rain: 0.6,
    relay: 0.45,
    stopBell: 0.84,
    catch: .38,
    floor: .69,
    breath: 1.27,
    cloth: .57,
    horn:.44,
    draft: 1.45,
    string: 0.21,
  }[id];
  const buf = audioCtx.createBuffer(1, Math.ceil(hz * seconds), hz);
  const out = buf.getChannelData(0);
  let seed = 9071;
  // Damped resonance + surface noise. Each grain starts at zero and fades
  // before the end of the buffer, even when its playback speed changes.
  function grain(start, decay, volume, freq, sweep, grit, air = 0.7) {
    let phase = 0,
      low = 0;
    const first = Math.round(start * hz),
      fall = Math.exp(-1 / (decay * hz));
    for (let i = first, env = 1; i < out.length && env > 0.001; i++, env *= fall) {
      seed = (Math.imul(1664525, seed) + 1013904223) | 0;
      low += (seed / 2147483648 - low) * air;
      phase += (freq + sweep * env * env) * ((Math.PI * 2) / hz);
      const edge = Math.min(1, (i - first) / 14, (out.length - i) / 128);
      out[i] += edge * env * volume * (Math.sin(phase) * (1 - grit) + low * grit);
    }
  }
  if (id === "recoil") {
    grain(0, 0.039, 0.92, 78, 224, 0.25, 0.26);
    grain(0.011, 0.042, 0.58, 174, 85, 0.77, 0.46);
    grain(0.003, 0.01, 0.62, 690, 1350, 0.82);
  } else if (id === "slide") {
    grain(0, 0.008, 0.75, 731, 351, 0.67);
    grain(0.012, 0.023, 0.51, 1675, 210, 0.94);
    grain(0.047, 0.011, 0.89, 488, 220, 0.51);
    grain(0.049, 0.012, 0.25, 2831, -167, 0.14);
  } else if (id === "brass" || id === "ping") {
    const brass = id === "brass";
    for (const t of brass ? [0, 0.115, 0.188, 0.228, 0.256] : [0]) {
      const v = 1 - t * 3.1;
      grain(t, 0.007, 0.86 * v, 627, 1300, 0.77);
      grain(t, brass ? 0.024 : 0.063, 0.39 * v, brass ? 3423 : 1860, 83, 0.07);
      grain(t, 0.033, 0.31 * v, brass ? 4927 : 3656, 25, 0.02);
      if (!brass) grain(0.018, 0.07, 0.19, 1058, 1460, 0.31);
    }
  } else if (id === "chip") {
    grain(0, 0.034, 0.89, 271, 200, 0.76, 0.44);
    for (const t of [0.03, 0.048, 0.091, 0.15, 0.166, 0.202])
      grain(t, 0.008, 0.61 - t * 2, 500 + t * 6500, 959, 0.89);
  } else if (id === "water" || id === "rain") {
    const drip = id === "rain";
    if (!drip) grain(0.004, 0.036, 0.93, 149, 104, 0.82, 0.32);
    for (let i = 0; i < (drip ? 6 : 18); i++) {
      const t = drip ? [0, 0.019, 0.195, 0.24, 0.318, 0.51][i] : i * i * 0.00057;
      const pitch = 790 + ((i * 7919) % 2200);
      grain(t, 0.005 + 0.002 * (i % 4), drip ? 0.67 : 0.32, pitch, -pitch * 0.57, drip ? 0.52 : 0.78);
    }
  } else if (id === "horn") {
    for(let j=0;j<10;j++){
      grain(j*.032,.032,.3,396,17,.034);
      grain(j*.032,.032,.22,503,9,.082);
      grain(j*.032,.028,.102,796,-13,.08);
    }
  } else if (id === "floor") {
    grain(0,.087,.79,72,95,.36,.11);
    grain(.046,.124,.43,146,-24,.6,.158);
    grain(.064,.083,.19,368,66,.9,.26);
    grain(.132,.071,.18,213,-49,.62,.14);
  } else if(id==="breath"||id==="cloth"){
    for(let i=0;i<26;i++){
      const phase=i/26, wind=Math.sin(phase*PI)**1.5;
      if(id==="breath"){
        grain(i*.039,.067,wind*.44,104+38*wind,0,.963,.107+.116*wind);
        grain(i*.039,.045,wind*.19,384-95*phase,28,.976,.23);
      }else grain(i*.015,.027,wind*(.28+.19*Math.sin(i*2)),0,0,1,.41);
    }
  } else if (id === "catch") {
    // Two wet clicks and a short inhalation. A nonverbal tell below the radio.
    for (const t of [0, .152]) {
      grain(t, .012, .52, 713 - t*990, 1040, .62, .53);
      grain(t+.009, .038, .29, 151 - t*290, 126, .22);
      grain(t+.014, .052, .17, 382, 70, .87, .24);
    }
  } else if (id === "stopBell") {
    // A tired stop-request solenoid striking the same steel cup twice.
    for (const t of [0, 0.245]) {
      grain(t, 0.009, 0.36, 210, 190, 0.67);
      grain(t + 0.006, 0.113, 0.38, 1126, 9, 0.02);
      grain(t + 0.006, 0.067, 0.18, 2913, 25, 0.03);
      grain(t + 0.038, 0.016, 0.14, 423, 100, 0.55);
    }
  } else if (id === "relay") {
    for (let i = 0; i < 32; i++) {
      if (i > 6 && i < 19) continue;
      grain(0.01 * i, 0.006, 0.32 + (i % 3) * 0.09, 244, 226, 0.68, 0.38);
    }
    grain(0.075, 0.017, 0.63, 491, 500, 0.55);
    grain(0.324, 0.018, 0.44, 369, 302, 0.6);
  } else if (id === "draft") {
    for (let i = 0; i < 26; i++) grain(0.045 * i, 0.09, 0.45 * Math.sin(i * 0.12), 0, 0, 1, 0.075);
  } else if (id === "string") {
    grain(0, 0.041, 0.65, 161, 120, 0.16);
    grain(0.008, 0.026, 0.61, 462, 67, 0.57);
    grain(0.013, 0.021, 0.25, 2110, 583, 0.85);
  }
  foleyCache.set(id, buf);
  return buf;
}
function quietFoley(environmentOnly = false) {
  for (const v of foleyVoices) {
    if (environmentOnly && !v.ambient) continue;
    v.level.gain.setTargetAtTime(0, audioCtx.currentTime, 0.007);
    v.src.stop(audioCtx.currentTime + 0.035);
    foleyVoices.delete(v);
  }
}
function foley(id, volume, pan, rate, delay = 0, ambient = false) {
  if (
    !opt.sound ||
    (ambient && !opt.environ) ||
    (state!=="play" && !(state==="paused" && modal==="signal" && id==="floor")) ||
    document.hidden ||
    audioCtx?.state !== "running" ||
    foleyVoices.size >= (mobile ? 8 : 12)
  )
    return;
  const src = audioCtx.createBufferSource(),
    level = audioCtx.createGain();
  src.buffer = foleyBuffer(id);
  src.playbackRate.value = rate * (0.965 + Math.random() * 0.07);
  level.gain.value = volume * (talking ? 0.63 : 1);
  src.connect(level);
  level.connect(roomSend);
  const stereo = pan && audioCtx.createStereoPanner ? audioCtx.createStereoPanner() : null;
  if (stereo) {
    stereo.pan.value = pan;
    level.connect(stereo).connect(duckBus);
  } else level.connect(duckBus);
  const entry = { src, level, ambient };
  foleyVoices.add(entry);
  src.onended = () => {
    foleyVoices.delete(entry);
    src.disconnect();
    level.disconnect();
    stereo?.disconnect();
  };
  src.start(audioCtx.currentTime + delay);
}
function streetFoley() {
  // Leave quiet space for the mimic, puzzles, hiding and dialogue.
  if (
    !opt.environ ||
    state !== "play" ||
    g.hiding ||
    g.shock ||
    talking ||
    g.radio ||
    g.interference ||
    g.fire ||
    g.nextDetail > g.time
  )
    return;
  g.nextDetail = g.time + 2.3 + Math.random() * 3.8;
  if (g.y > 4) return foley("draft", 0.33, Math.sin(g.yaw + 0.6) * 0.82, 0.88, 0, true);
  if (Number.isFinite(g.room?.x) && !g.blackout && Math.random() < 0.55) {
    const x = g.room.x,
      z = g.room.z;
    const pan = Math.sin(g.yaw - Math.atan2(g.x - x, g.z - z)) * 0.83;
    return foley("relay", 0.17 / (1 + delta(x, z) * 0.13), pan, 0.86, 0, true);
  }
  // Reuse the reflection probes for gutter spray off a nearby surface.
  const left = reflections[0],
    right = reflections[1];
  const near = left.wall < right.wall ? left : right;
  if (near.wall < 11)
    foley(
      "rain",
      (g.room ? 0.1 : 0.23) / (1 + near.wall * 0.17),
      near.pan,
      0.68 + Math.random() * 0.56,
      0,
      true,
    );
}
function surfaceStep(e, d, volume) {
  if (d > 5.5 || !terrorClear(e, d)) return;
  const pan = .88 * terrorPan(e), heavy = e.type >= 2;
  if (e.floor > .8) foley("brass",volume*.46,pan,.53,.026,true);
  else if (e.floor > .09) foley("recoil",volume*.48,pan,heavy?.62:.93,.016,true);
  else foley("water",volume*.93,pan,heavy?.66:.92,.032,true);
}
function footfall(e, step) {
  if (
    state !== "play" ||
    !opt.sound ||
    !sounds.steps ||
    e.dead ||
    e.sleep ||
    e.charge > 0 ||
    g.stepSoundAt > elapsed
  )
    return;
  const d = delta(e.x, e.z);
  if (d > 10 || Math.abs(e.floor - g.y) > 2.3) return;
  const heavy = e.type >= 2;
  g.stepSoundAt = elapsed + (mobile ? 0.158 : 0.103);
  const volume = (heavy ? 0.32 : 0.22) * (1 - d / 13) * (talking ? 0.62 : 1);
  threatClip(
    e,
    ["steps", [0, 1.04, 2.04, 3.03][step % 4], 0.31, heavy ? 0.65 : e.type === 1 ? 1.19 : 0.89],
    volume,
    0,
    0,
    -1,
  );
  if (opt.environ && !talking && !g.radio && !g.hiding) surfaceStep(e,d,volume);
  if (e.badLeg && e.limp > 0 && d < 6 && (step % 2 ? 1 : -1) === e.badLeg)
    threatClip(e, ["steps", 3.03, .39, .59], volume * .62, 0, .08, -1);
  if (heavy && d < 6 && step % 2 === 0)
    threatClip(e, ["thump", 0, 0.26, 0.68], volume * 0.71, 0, 0.018, -1);
}
function impactAudio(wall, distance, muted) {
  if (!wall || distance > 27 || g.wallAt > elapsed || !opt.sound) return;
  g.wallAt = elapsed + 0.115;
  const metal = !!(wall.fuel || wall.gate || wall.h < 2);
  const pan = clamp(
    Math.sin(g.yaw - Math.atan2(g.x - (wall.l + wall.r) * 0.5, g.z - (wall.t + wall.b) * 0.5)),
    -0.82,
    0.82,
  );
  const soft = g.slot === 9;
  foley(
    metal && !soft ? "ping" : "chip",
    (soft ? 0.21 : 0.36) / (1 + distance * 0.073),
    pan,
    soft ? 0.66 : 0.94 + Math.random() * 0.21,
    0.017 + distance / 343,
  );
  threatClip(
    null,
    [metal ? "clang" : "knock", 0, metal ? 0.42 : 0.29, metal ? 1.35 + Math.random() * 0.32 : 1.11],
    (muted ? 0.14 : 0.32) / (1 + distance * 0.066),
    pan,
    0.014 + distance / 343,
    -1,
  );
}
function caseAudio(type) {
  if (type === 9) return foley("string", 0.36, 0.07, 0.98);
  if (type <= 5) {
    const suppressed = equippedMod("silencer");
    if (!suppressed)
      foley(
        "recoil",
        [0.46, 0.67, 0.36, 0.32, 0.55, 0.59][type],
        0,
        [0.93, 0.76, 1.24, 1.46, 0.86, 0.68][type],
      );
    if (type < 5 && !(g.actionAt > elapsed)) {
      g.actionAt = elapsed + 0.092;
      foley("slide", suppressed ? 0.17 : 0.25, 0.27, type === 1 ? 0.65 : 1.09, type === 1 ? 0.33 : 0.028);
    }
  }
  if (type >= 5 || !opt.sound || g.brassAt > elapsed) return;
  g.brassAt = elapsed + (mobile ? 0.36 : 0.24);
  const wet=!g.room && g.y<.28;
  if(wet)foley("water",.12,.51,.96,type===1?.62:.38);
  foley(
    "brass",
    g.room ? .15 : wet ? .069 : .132,
    0.44 + Math.random() * 0.37,
    (type===1?.58:type===2?1.17:.89)*(g.room?.room?.includes("HOTEL")?.76:g.y>1?1.21:1),
    type === 1 ? 0.62 : 0.38,
  );
}
// Reload is always safe. One optional second input speeds up the remaining animation.
const quickStart = 0.46,
  quickEnd = 0.7;
function reloadBeat() {
  if (g.reloadAttempt || g.hiding || g.climbing || g.shock) return;
  const progress = 1 - g.reload / g.loadDuration;
  g.reloadCueUntil = g.time + 0.45;
  g.reloadAttempt = progress >= quickStart && progress <= quickEnd ? 1 : -1;
  if (g.reloadAttempt > 0) {
    play("reload", 0.32, 1.71, false, 0.25, 0.22, 0.34);
    pulsePad(0.17, 0.38, 65);
  } else {
    g.reloadMiss = progress < quickStart ? "EARLY" : "LATE";
    play("reload", 0.2, progress < quickStart ? 1.22 : 0.78, false, 0, 0.22, 0.1);
    pulsePad(0.08, 0.1, 32);
  }
}
function combatCue() {
  const meter = $("timing");
  const active = (g.reload > 0 || (g.reloadAttempt && g.reloadCueUntil > g.time)) &&
    !g.hiding && !g.climbing;
  meter.hidden = !active;
  if (active) {
    const progress = 1 - g.reload / g.loadDuration;
    meter.style.setProperty("--progress", progress);
    meter.className = g.reloadAttempt > 0 ? "perfect" : g.reloadAttempt < 0 ? "spent" : "";
    const label =
      g.reloadAttempt > 0
        ? "QUICK LOAD"
        : g.reloadAttempt < 0
          ? g.reloadMiss
          : controller.used
            ? "TAP □ / X"
            : mobile
              ? "TAP RELOAD"
              : "TAP R";
    if (meter.firstElementChild.textContent !== label) meter.firstElementChild.textContent = label;
    $("reload").classList.toggle(
      "ready",
      !g.reloadAttempt && progress >= quickStart && progress <= quickEnd,
    );
  } else $("reload").classList.remove("ready");
  const opening = g.counterEnd > elapsed;
  $("aim").classList.toggle("opening", opening);
}
const evadeTime = .145;
function canCounterDodge() {
  return !g.guard && !(g.counterEnd > elapsed) && !(g.safe > .35);
}
// Shoulder motion predicts a direction. The shield only lights when a guard
// pressed *now* will still be up at impact, allowing for one simulation step.
function defenceCue(blade) {
  const aim = $("aim"), dashButton = $("dash");
  aim.classList.toggle("parry", !!g.guard);
  const guardReady = blade && !g.guardCD && !g.slash;
  const dodgeReady = !g.air && !g.dash && g.stamina >= 24;
  dashButton.classList.toggle("cool", !dodgeReady);
  const e = !g.guard && incomingClaw(guardReady ? 1.44 : 1.31);
  if (!e && !aim.dataset.move) return;
  const block = !!e && guardReady && e.windup <= guardTime - .025;
  const dodge = !!e && !guardReady && dodgeReady && e.windup <= .32;
  const perfect = block ? e.windup <= guardTime - .30 - .025 :
    dodge && e.windup <= evadeTime && canCounterDodge();
  const move = block ? "guard" : dodge ? "evade" : e ? "watch" : "";
  if (aim.dataset.move !== move) {
    if (move) aim.dataset.move = move;
    else delete aim.dataset.move;
    aim.classList.toggle("danger", block);
    $("reload").classList.toggle("tell", block);
    dashButton.classList.toggle("tell", dodge);
  }
  aim.classList.toggle("precise", perfect);
  if (e) {
    const dir = Math.atan2(g.x - e.x, g.z - e.z);
    const bearing = Math.round(angleDiff(g.yaw, dir) * 180 / PI) + "deg";
    const mark = $("clawBearing");
    if (mark.style.rotate !== bearing) mark.style.rotate = bearing;
  }
}
function perfectEvade() {
  if (!canCounterDodge()) return false;
  const e = incomingClaw(1.31, evadeTime);
  if (!e) return false;
  const angle = Math.atan2(g.x - e.x, g.z - e.z);
  g.counterEnd = elapsed + 1.17;
  e.openUntil = g.counterEnd;
  e.windup = 0;
  e.atk = 1.05;
  e.swing = 0.39;
  e.stagger = e.type >= 3 ? 0.28 : 0.57;
  g.hold = Math.max(g.hold, 0.18);
  play("blade", 0.54, 0.72, false, 0, Math.sin(g.yaw - angle));
  pulsePad(0.16, 0.66, 116);
  note("Perfect dodge  /  Counter now", 1.05);
  return true;
}
function counterHit(e, power) {
  if (!(e.openUntil > elapsed && g.counterEnd > elapsed)) return power;
  e.openUntil = g.counterEnd = 0;
  pulsePad(0.52, 0.8, 115);
  g.hold = Math.max(g.hold, 0.066);
  play("thump", 0.46, 0.8);
  note("Counter hit", 0.6);
  return power * 1.85;
}
// A runner outside the melee circle takes an open flank when another infected
// is already closing in. Keep the normal flow field in doorways and alleys.
function flankAngle(e, dir, d) {
  if (e.type !== 1 || e.limp || e.crippled || e.windup || e.charge > 0 || d < 2.1 || d > 10 || g.room)
    return dir;
  if (!(e.testFlank > elapsed)) {
    e.testFlank = elapsed + 0.24;
    e.lane = 0;
    const other = enemies.find(
      (a) =>
        a !== e &&
        !a.dead &&
        !a.sleep &&
        Math.abs(a.floor - e.floor) < 1.2 &&
        delta(a.x, a.z) < d - 0.35,
    );
    if (other) {
      const offset = angleDiff(dir, Math.atan2(g.x - other.x, g.z - other.z));
      if (Math.abs(offset) < 0.83) {
        const side = (Math.abs(offset) < 0.07 ? e.hand : Math.sign(offset)) * 0.64;
        if (wallDist(e.x, e.z, Math.sin(dir + side), Math.cos(dir + side), 3, 0, e.floor + 0.57) > 2.6)
          e.lane = side;
      }
    }
  }
  return dir + e.lane * clamp((d - 2.1) * 0.64, 0, 1);
}

// Sample once per displayed frame, integrate look in simulation steps. Keep
// pad input separate so a disconnect cannot leave a mouse or touch button down.
const controller = { used: false, buttons: 0 };
function clearPad() {
  Object.assign(controller, { x: 0, z: 0, turn: 0, tilt: 0, aim: false, fire: false, sprint: false });
}
clearPad();
function pulsePad(strongMagnitude, weakMagnitude, duration) {
  const actuator = controller.device?.vibrationActuator;
  if (!controller.used || opt.calm || !actuator?.playEffect) return;
  try {
    actuator.playEffect("dual-rumble", { strongMagnitude, weakMagnitude, duration })?.catch(() => {});
  } catch {}
}
function releasePad() {
  controller.used = false;
  document.querySelector(".padFocus")?.classList.remove("padFocus");
}
for (const event of ["pointerdown", "keydown"]) addEventListener(event, releasePad, { passive: true });
function padMenu(hit) {
  const root = $("overlay").hidden ? $("home") : $("overlay");
  if (hit(1) && root === $("overlay") && !$("close").hidden) return back();
  if (hit(9) && state === "paused" && modal === "pause") return resumeGame();
  const items = Array.from(root.querySelectorAll("button,input,select")).filter(
    (el) => !el.disabled && el.getClientRects().length,
  );
  if (!items.length) return;
  let item =
    items.find((el) => el.classList.contains("padFocus")) ||
    items.find((el) => el.matches(".primary,#briefStart")) ||
    items[0];
  const direction = hit(12) ? -1 : hit(13) ? 1 : 0;
  const horizontal = hit(14) ? -1 : hit(15) ? 1 : 0;
  if (horizontal && item.type === "range") {
    if (horizontal < 0) item.stepDown();
    else item.stepUp();
    item.dispatchEvent(new Event("input", { bubbles: true }));
    item.dispatchEvent(new Event("change", { bubbles: true }));
  } else if (horizontal && item.tagName === "SELECT") {
    item.selectedIndex = clamp(item.selectedIndex + horizontal, 0, item.options.length - 1);
    item.dispatchEvent(new Event("input", { bubbles: true }));
    item.dispatchEvent(new Event("change", { bubbles: true }));
  } else if (direction || horizontal)
    item = items[(items.indexOf(item) + (direction || horizontal) + items.length) % items.length];
  document.querySelector(".padFocus")?.classList.remove("padFocus");
  if (hit(0)) return item.click();
  item.classList.add("padFocus");
  item.focus({ preventScroll: true });
  item.scrollIntoView({ block: "nearest" });
}
function padAxis(n) {
  return Math.sign(n) * Math.pow(clamp((Math.abs(n) - 0.15) / 0.85, 0, 1), 1.45);
}
function samplePad() {
  if (!navigator.getGamepads || controller.denied) return;
  let device;
  try {
    const pads = navigator.getGamepads();
    for (let i = 0; i < pads.length; i++) {
      if (pads[i]?.mapping === "standard" && pads[i].connected) {
        device = pads[i];
        break;
      }
    }
  } catch {
    controller.denied = true;
    clearPad();
    return;
  }
  if (!device || document.hidden) {
    if (controller.device) {
      const active = controller.used;
      clearPad();
      releasePad();
      controller.device = null;
      controller.buttons = 0;
      if (active && state === "play") pauseGame();
    }
    return;
  }
  controller.device = device;
  let down = 0;
  for (let i = 0; i < 16; i++)
    if (device.buttons[i]?.pressed || device.buttons[i]?.value > 0.34) down |= 1 << i;
  const press = down & ~controller.buttons;
  controller.buttons = down;
  const hit = (i) => !!(press & (1 << i));
  if (press) controller.used = true;
  if (state !== "play") {
    clearPad();
    if (!press) return;
    if (state === "film") {
      if (hit(0) || hit(9)) finishFilm();
    } else padMenu(hit);
    return;
  }
  if (hit(9) || hit(8)) return pauseGame(hit(8));
  if (hit(0)) contextAction();
  if (state !== "play") return;
  const [x, z, turn, tilt] = device.axes;
  controller.turn = padAxis(turn || 0);
  controller.tilt = padAxis(tilt || 0);
  controller.x = padAxis(x || 0);
  controller.z = padAxis(z || 0);
  if (controller.x || controller.z || controller.turn || controller.tilt) controller.used = true;
  controller.sprint = !!(down & 1024);
  controller.fire = !!(down & 128);
  controller.aim = !!(down & 64) && !isBlade(g.slot);
  if (g.shock || g.hiding || g.climbing) return;
  if (hit(7) && (g.fire > 0 || g.reload)) triggerTap();
  if (hit(13)) return openBag();
  if (hit(2)) reload();
  if (hit(3)) swap();
  if (hit(6) && isBlade(g.slot)) guard();
  if (hit(1)) jump();
  if (hit(4)) dash();
  if (hit(5)) slash();
  if (hit(11)) quickStance();
  if (hit(12)) heal();
  if (hit(14)) toggleLight();
  if (hit(15)) (down & 64 ? reverseCall : decoy)();
}

function carryMotion(dt, fast, strafe) {
  const gain = 1 - Math.exp(-dt * 13);
  const turn = angleDiff(g.yaw, g.lastYaw ?? g.yaw);
  const look = g.pitch - (g.lastPitch ?? g.pitch);
  g.lastYaw = g.yaw;
  g.lastPitch = g.pitch;
  const run = fast && !g.air && !g.fire && !g.slash && !shooting && !controller.fire;
  g.running = (g.running || 0) + (Number(run) - (g.running || 0)) * gain;
  g.sway = clamp((g.sway || 0) * (1 - gain) + turn * 1.68 - strafe * gain * 0.19, -0.68, 0.68);
  g.tilt = clamp((g.tilt || 0) * (1 - gain) - look * 2.41, -0.58, 0.58);
}
// The fragments reuse the existing impact batch and particle physics.
function surfaceSpray(wall, dx, dz, slope, d) {
  const height = eyeLevel();
  const ground = height + Math.min(0, slope) * d < 0;
  if (ground) d = -height / slope;
  if (ground && d < 19 && !g.room && !(g.splashAt > elapsed)) {
    g.splashAt = elapsed + 0.14;
    foley("water", 0.42 / (1 + d * 0.12), 0, 1.16, 0.025 + d / 343);
  }
  if ((!wall && !ground) || d > 25 || d < 0.13 || opt.calm) return;
  const metal = !ground && !!(wall.fuel || wall.gate || wall.h < 2);
  const wet = ground && !g.room;
  const x = g.x + dx * (d - 0.05),
    z = g.z + dz * (d - 0.05),
    y = ground ? 0.04 : height + slope * d;
  const n = mobile ? 4 : 7;
  for (let i = 0; i < n && particles.length < 86; i++) {
    const speed = metal ? 5.1 : wet ? 2.31 : 1.54;
    const scatter = (Math.random() - 0.5) * speed,
      bounce = speed * (0.18 + Math.random() * 0.55);
    particles.push({
      pos: new V(x, y, z),
      color: metal ? (i % 2 ? 0xffb154 : 0xffedae) : wet ? 0x99d5ea : i % 2 ? 0x837976 : 0xcabda2,
      v: new V(
        dz * scatter - dx * bounce,
        (Math.random() - (ground ? -0.4 : 0.33)) * speed,
        -dx * scatter - dz * bounce,
      ),
      drop: true,
      floor: 0,
      size: metal ? 0.35 : wet ? 0.54 : 0.72,
      life: 0.122 + 0.158 * Math.random(),
    });
  }
}
