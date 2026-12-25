"use strict";
// Fixed taps keep tails in tune as the listener crosses doorways. Only their
// levels and damping follow the nearest walls. All sources are recorded cues.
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
    ear = eyeLevel();
  for (const tap of reflections) {
    const far = tap === reflections[2],
      angle = g.yaw - (far ? 0 : Math.sign(tap.pan) * PI * 0.5);
    const wall = wallDist(g.x, g.z, -Math.sin(angle), -Math.cos(angle), 22, 0, ear);
    const proximity = 1 - wall / 22;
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
    tap.feedback.gain.setTargetAtTime(far ? 0.24 : inside ? 0.36 : 0.16, now, 0.11);
  }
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
  if (type >= 5 || !opt.sound || g.brassAt > elapsed) return;
  g.brassAt = elapsed + (mobile ? 0.36 : 0.24);
  threatClip(null, ["clang", 0, 0.19, type === 1 ? 1.54 : 2.36], g.room ? 0.135 : 0.074, 0.57, 0.39, -1);
}

// Reload is always safe. One optional second input speeds up the remaining animation.
const quickStart = 0.46,
  quickEnd = 0.7;
function reloadBeat() {
  if (g.reloadAttempt || g.hiding || g.climbing || g.shock) return;
  const progress = 1 - g.reload / g.loadDuration;
  g.reloadAttempt = progress >= quickStart && progress <= quickEnd ? 1 : -1;
  if (g.reloadAttempt > 0) {
    play("reload", 0.32, 1.71, false, 0.25, 0.22, 0.34);
    pulsePad(0.17, 0.38, 65);
  }
}
function combatCue() {
  const meter = $("timing");
  const active = g.reload > 0 && !g.hiding && !g.climbing;
  meter.hidden = !active;
  if (active) {
    const progress = 1 - g.reload / g.loadDuration;
    meter.style.setProperty("--progress", progress);
    meter.className = g.reloadAttempt > 0 ? "perfect" : g.reloadAttempt < 0 ? "spent" : "";
    const label =
      g.reloadAttempt > 0
        ? "QUICK LOAD"
        : g.reloadAttempt < 0
          ? "RELOADING"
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
function perfectEvade() {
  if (g.guard || g.counterEnd > elapsed || g.safe > 0.35) return false;
  for (const e of enemies) {
    if (
      e.dead ||
      e.stagger ||
      e.windup <= 0 ||
      e.windup > 0.145 ||
      e.charge > 0 ||
      Math.abs(g.y - e.floor) > 1.5
    )
      continue;
    const d = delta(e.x, e.z),
      angle = Math.atan2(g.x - e.x, g.z - e.z);
    if (
      d > (e.type >= 3 ? 2.53 : 1.57) ||
      Math.abs(angleDiff(g.yaw, angle)) > 1.31 ||
      Math.abs(angleDiff(angle, e.attackAngle)) > 1.19 ||
      wallDist(g.x, g.z, -Math.sin(angle), -Math.cos(angle), d, 0, g.y + 1.13) < d - 0.06
    )
      continue;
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
  return false;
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
  if (hit(13)) return openBag();
  if (hit(2)) reload();
  if (hit(3)) swap();
  if (hit(6) && isBlade(g.slot)) guard();
  if (hit(1)) jump();
  if (hit(4)) dash();
  if (hit(5)) slash();
  if (hit(11)) sneakSwitch();
  if (hit(12)) heal();
  if (hit(14)) toggleLight();
  if (hit(15)) decoy();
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
