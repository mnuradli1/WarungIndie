"use strict";
const hunterNames = ["The Horned One", "The Crawler", "Mother Mist"];
let species = 0,
  deck = [],
  nextEvent = 0,
  charge = 0,
  ambush = 0,
  startleLength = 0,
  spawnOrder = [],
  watching = false;
function shuffled(list) {
  for (let i = list.length - 1; i > 0; i--) {
    let j = Math.floor(Math.random() * (i + 1));
    [list[i], list[j]] = [list[j], list[i]];
  }
  return list;
}
function resetThreats() {
  spawnOrder = [0, ...shuffled([1, 2]), 0, ...shuffled([2, 1])];
  deck = [];
  nextEvent = time + 10 + Math.random() * 10;
  ambush = 0;
  charge = 0;
}
function cue(id, rate = 1) {
  let clip = audio[id];
  clip.pause();
  clip.currentTime = 0;
  clip.volume = id === 5 ? 0.35 : 0.53;
  clip.playbackRate = rate;
  play(clip);
}
function makeHunter(type) {
  const body = new T.Group(),
    head = new T.Group(),
    arms = [];
  body.add(head);
  scene.add(body);
  head.position.set(0, type === 1 ? 0.73 : 2.24, type === 1 ? 0.5 : 0.09);
  for (let i = 0; i < (type === 1 ? 8 : 2); i++) {
    let arm = new T.Group();
    body.add(arm);
    arms.push(arm);
    if (type === 1)
      arm.position.set(i < 4 ? -0.32 : 0.32, 0.68, 0.6 - (i % 4) * 0.43);
    else arm.position.set(i === 0 ? -0.28 : 0.28, 1.79, 0);
  }
  let rig = { body, head, arms, type };
  if (type === 1) chitin(rig);
  else veil(rig);
  return rig;
}
const hunters = [beast, makeHunter(1), makeHunter(2)];
const phantoms = hunters.slice(1).map((h) => {
  let o = h.body.clone();
  visions.add(o);
  return o;
});
const lurker = hunters[2].body.clone();
scene.add(lurker);
for (let h of hunters.slice(1)) shadow(0, 0, 4, 3, h.body);
function moveMonsters(t, menu) {
  renderDog(t, menu);
  let who = hunters[species];
  if (!menu) beast.body.visible = active && species === 0;
  if (beast.body.visible) {
    const walk = !menu && !senses17.scan && stun <= 0 && grace <= 0 && !hidden && !enclosure;
    const stride = walk ? Math.sin(huntPhase) : 0;
    beast.head.rotation.x =
      (stun > 0 && !menu ? 0.34 : 0) +
      Math.sin(t * 1.76) * 0.05 +
      0.072 * Math.abs(stride);
    beast.head.rotation.y = 0.064 * Math.sin(t * 1.41) - stride * 0.08;
    beast.body.rotation.z = stride * 0.035;
    const tension = walk ? Math.max(0, 1 - distance(p, hunter) / 7) : 0;
    beast.head.position.z = 0.24 + 0.024 * Math.sin(t * 2.3) + tension * 0.13;
    beast.head.position.y = 2.67 + 0.026 * Math.sin(t * 2.23) - tension * 0.127;
    beast.jaw.rotation.x =
      0.18 +
      Math.sin(t * 3) * 0.16 +
      (walk ? Math.max(0, 1 - distance(p, hunter) / 14) * 0.43 : 0) +
      tension * 0.11 * Math.sin(t * 12);
    beast.body.position.y = walk ? -0.107 * stride * stride : 0;
    beast.legs.forEach((leg, i) => {
      const lift = walk ? Math.max(0, Math.cos(huntPhase + i * pi)) : 0;
      const s = i ? 1 : -1,
        flex = lift * 0.81;
      beast.knees[i].rotation.x = flex;
      leg.rotation.x = -s * stride * 0.46 - flex * 0.44;
      leg.rotation.z = -s * (0.022 + lift * 0.032);
      const a = beast.shoulders[i];
      a.rotation.x =
        s * stride * 0.44 - 0.07 - 0.67 * tension + 0.047 * Math.sin(t * 2 + i);
      a.rotation.z =
        s * (0.07 + 0.11 * tension + 0.034 * Math.cos(t * 1.32 + i));
    });
  }
  for (let h of hunters.slice(1)) {
    h.body.visible = !menu && active && who === h;
    if (!h.body.visible) continue;
    let wave = h.type === 1 ? huntPhase * 1.66 : t * 2,
      frozen = stun > 0 || watching || senses17.scan;
    h.body.position.copy(beast.body.position);
    h.body.rotation.y = beast.body.rotation.y;
    if (h.type === 2) {
      h.tresses.rotation.x = frozen ? 0 : -0.061 * Math.sin(t * 1.87 - 0.86);
      h.tresses.rotation.z = frozen ? -0.07 : -0.096 * Math.sin(t * 3 - 0.76);
      if (!frozen) h.floatY = 0.1 + Math.sin(t * 2) * 0.085;
      h.body.position.y = h.floatY || 0.1;
      if (!frozen) {
        h.head.rotation.x = 0.13 * Math.sin(t * 1.87);
        h.head.rotation.y = 0.19 * Math.sin(t * 1.22);
        h.body.rotation.z = 0.041 * Math.cos(t * 2);
      }
    } else {
      for (let i = 0; i < 2; i++) {
        const s = i ? 1 : -1;
        h.fangs[i].rotation.z =
          s *
          (frozen
            ? -0.15
            : 0.16 +
              0.145 * Math.sin(wave * 1.37 + i * 0.3) +
              0.29 * (charge > 3.65));
      }
      h.body.position.y = frozen ? 0 : Math.abs(Math.sin(wave)) * 0.055;
      h.head.rotation.x = charge > 3.65 ? -0.29 : Math.sin(wave) * 0.045;
    }
    h.head.rotation.z =
      stun > 0
        ? 0.94
        : h.type === 2
          ? watching
            ? 0.57
            : 0.21 * Math.sin(t * 3)
          : 0.12 * Math.sin(t * 6);
    h.arms.forEach((arm, i) => {
      arm.rotation.x =
        h.type === 2
          ? watching
            ? -0.04
            : -0.83 + 0.11 * Math.sin(wave + i)
          : 0;
      const phase = wave + i * pi + (i >= 4 ? pi : 0) + (i % 4) * 0.29;
      arm.rotation.y = frozen ? 0 : 0.24 * Math.sin(phase);
      if (h.type === 1) {
        const swing = frozen ? 0 : Math.max(0, Math.cos(phase));
        h.tarsi[i].rotation.z = (i < 4 ? -1 : 1) * swing * 0.21;
        h.tarsi[i].rotation.x = frozen ? 0 : 0.087 * Math.sin(phase - 0.63);
      }
      arm.rotation.z =
        h.type === 1 && !frozen
          ? (i < 4 ? -1 : 1) * 0.23 * Math.max(0, Math.cos(phase))
          : 0;
    });
  }
  lurker.visible = !menu && (ambush > 0 || !!doorway?.seen) && !hidden;
  if (lurker.visible) {
    lurker.lookAt(p.x, 0, p.z);
    lurker.position.y = 0.04 * Math.sin(11 * t);
    lurker.children[0].rotation.z = doorway?.seen
      ? 0.47 * Math.sin(doorway.age * 3)
      : 0;
  }
}
function visionMonster(t) {
  snarl.visible = kind === 9;
  if (snarl.visible) {
    ghost.body.visible = false;
    let u = scare / startleLength;
    snarl.position.set(
      0,
      -1.12 - u * 0.32,
      -(cam.aspect < 0.75 ? 2.72 : 2.18) - u * u * 2.8,
    );
    snarl.rotation.z = Math.sin(19 * t) * 0.083;
    snarl.rotation.y = 0.19 * Math.sin(t * 8);
    snarl.position.x = -snarl.rotation.y * 1.25;
  }
  phantoms.forEach((o, i) => {
    o.visible = kind === i + 5;
    if (!o.visible) return;
    ghost.body.visible = false;
    let u = scare / startleLength,
      k = cam.aspect < 0.75 ? 1.31 : 1;
    o.position.set(
      (i ? 1 : -1) * u * u * 0.64,
      i ? -2.18 + u * u * 1.3 : -0.66 - u * 0.7,
      -(i ? 1.07 : 1.96) * k - u * u * 2.9,
    );
    o.rotation.z = i
      ? Math.sin(13 * t) * 0.08 + u * 2.98
      : 0.11 * Math.sin(28 * t);
    if (i) {
      o.position.y += 2.24 * (1 - Math.cos(o.rotation.z));
      o.position.x += 2.24 * Math.sin(o.rotation.z);
    }
  });
}
function pursue(dt, sprint) {
  watching =
    species === 2 &&
    distance(hunter, p) < 26 &&
    facing(hunter) > 0.79 &&
    Math.abs(pitch) < 0.65 &&
    clear(hunter, p);
  if (watching) return 0;
  if (species === 1) {
    charge -= dt;
    if (sprint && charge <= 0 && distance(hunter, p) < 24 && clear(p, hunter)) {
      charge = 5;
      cue(3, 1.12);
      notify("The Crawler heard your footsteps!", 1.6);
    }
    return charge > 3.65 ? 9.3 : 3.47;
  }
  return species === 2 ? 5.62 : 3.65 + count() * 0.18;
}
function haunting(dt, dist) {
  dogEvent(dt, dist);
  if (dogTimer > 0) return;
  if (hidden) {
    ambush = 0;
    return;
  }
  if (ambush > 0) {
    ambush -= dt;
    if (distance(p, lurker.position) < 2.2 || ambush <= 0) {
      if (dist > 8 && scare <= 0 && facing(lurker.position) > 0.57)
        fright(6, 0.71);
      ambush = 0;
    }
  }
  if (memory17.quiet || time < nextEvent || scare > 0 || dist < 10 || grace > 0)
    return;
  if (!deck.length) deck = shuffled([0, 1, 2, 3, 5, 6, 7, 8]);
  let n = deck.pop();
  nextEvent = time + 12 + Math.random() * 18;
  if (n === 7) {
    let a = { x: p.x - 10 * Math.sin(yaw), z: p.z - 10 * Math.cos(yaw) };
    if (!blocked(a.x, a.z) && clear(a, p)) {
      lurker.position.set(a.x, 0, a.z);
      ambush = between(1.4, 2.2);
      cue(4, 0.64);
      return;
    }
    n = 5;
  }
  if (n === 8) {
    cue(5, between(0.75, 1.16));
    return;
  }
  fright(n, n === 3 ? 1.14 : n === 2 ? 0.94 : between(0.56, 0.83));
}

// A separate, nonlethal ambush predator. It can cut across an intersection
// even while the main hunter follows the player through the park.
function hound() {
  const body = new T.Group(),
    head = new T.Group(),
    legs = [],
    fur = 0x171518;
  body.add(head);
  head.position.set(0, 1.22, 0.96);
  rock(fur, 0, 0.96, 0, 0.79, 0.9, 2.05, 0, 0, 0, body);
  rock(fur, 0, 1.13, 0.59, 0.93, 1, 1, 0, 0, 0, body);
  limb(fur, [0, 0.96, -0.78], [0, 0.58, -1.75], 0.27, body, "tip");
  predator(head);
  for (let s of [-1, 1]) {
    for (let l of [-1, 1]) {
      let leg = new T.Group();
      legs.push(leg);
      body.add(leg);
      leg.position.set(s * 0.28, 0.98, l * 0.63);
      limb(fur, [0, 0, 0], [0, -0.5, l * 0.14], 0.28, leg);
      const knee = new T.Group();
      leg.add(knee);
      knee.position.set(0, -0.5, l * 0.14);
      knee.name = "hock";
      sinew(
        knee,
        mane,
        [
          [0, 0, 0],
          [0, -0.17, -l * 0.085],
          [0, -0.413, -l * 0.14],
        ],
        [0.077, 0.064, 0.031],
      );
      mass(knee, mane, 0, -0.42, 0.046 - l * 0.14, 0.078, 0.066, 0.142);
      compact(knee);
    }
    for (let i = 0; i < 9; i++)
      limb(
        0x6b5444,
        [s * 0.29, 1.08, 0.39 - i * 0.1],
        [s * 0.34, 0.75, 0.54 - i * 0.1],
        0.06,
        body,
      );
  }
  body.traverse((o) => {
    if (o.isMesh) o.castShadow = true;
  });
  return { body, head, legs };
}
const dog = hound(),
  snarl = dog.body.clone();
scene.add(dog.body);
visions.add(snarl);
shadow(0, 0, 3, 4, dog.body);
let dogTimer = 0,
  dogNext = 0;
function dogEvent(dt, dist) {
  if (hidden || !active || dist < 7) {
    dogTimer = 0;
    return;
  }
  if (dogTimer > 0) {
    dogTimer -= dt;
    let a = dog.body.position,
      d = distance(a, p);
    if (!clear(a, p)) {
      dogTimer = 0;
      return;
    }
    if (d < 1.85) {
      dogTimer = 0;
      fright(9, 0.79);
      stamina = Math.max(0, stamina - 22);
      hurt(18, "Black Dog Bite");
      notify("Black dog! You’re losing your breath.", 2);
      return;
    }
    let v = (dt * 9.4) / d;
    a.x += (p.x - a.x) * v;
    a.z += (p.z - a.z) * v;
    dog.body.rotation.y = Math.atan2(p.x - a.x, p.z - a.z);
    return;
  }
  if (senses17.goal || time < dogNext || scare > 0 || dist < 15 || grace > 0 || ambush > 0)
    return;
  let side = Math.random() > 0.5 ? 1 : -1;
  for (let offset of [
    1.23 * side,
    -1.23 * side,
    0.35 * side,
    -0.35 * side,
    0,
  ]) {
    let a = {
      x: p.x - 13 * Math.sin(yaw + offset),
      z: p.z - 13 * Math.cos(yaw + offset),
    };
    if (blocked(a.x, a.z) || !clear(a, p)) continue;
    dog.body.position.set(a.x, 0, a.z);
    dogTimer = 3;
    dogNext = time + 35 + Math.random() * 20;
    nextEvent = Math.max(nextEvent, time + 9);
    cue(5, 1.27);
    notify("Black dog approaching. Shine UV on it!", 2);
    return;
  }
  dogNext = time + 2;
}
function renderDog(t, menu) {
  dog.body.visible = !menu && dogTimer > 0;
  if (!dog.body.visible) return;
  dog.body.position.y = -0.04 + 0.05 * Math.sin(t * 24);
  dog.legs.forEach((leg, i) => {
    const phase = t * 12 + (i % 2 ? pi : 0) + 0.57 * Math.floor(i / 2);
    const bend = (i % 2 ? 1 : -1) * Math.max(0, Math.cos(phase)) * 0.91;
    leg.rotation.x = 0.51 * Math.sin(phase) - bend * 0.48;
    leg.getObjectByName("hock").rotation.x = bend;
  });
  dog.head.rotation.z = Math.sin(t * 12) * 0.13;
}

// A decoy bars the exit the player actually chooses. A UV hit dispels it.
let doorway = null;
function watchDoor(dt) {
  if (!doorway || scare > 0) return;
  const b = enclosure,
    sign = Math.sign(p.z - b.z);
  if (!doorway.seen) {
    if (Math.abs(p.z - b.z) < 4 || Math.abs(p.x - b.x + 5) > 5) return;
    lurker.position.set(b.x - 5, 0, b.z + sign * 15);
    if (facing(lurker.position) < 0.45) return;
    doorway.seen = true;
    ambience.sound("bisik", 0.52, lurker.position, 0.71);
    notify("Something is waiting at the door. Use UV or turn back.", 2.3);
  }
  doorway.age += dt;
  const a = lurker.position,
    d = distance(a, p);
  if (d > 15 || doorway.age > 5) {
    doorway = null;
    return;
  }
  if (d < 2.35) {
    if (facing(a) > 0.32) fright(6, 0.61);
    doorway = null;
    grace = Math.max(grace, 4);
    return;
  }
  if (doorway.age > 1.3) {
    const k = Math.min(1, (dt * 6) / d);
    a.x += (p.x - a.x) * k;
    a.z += (p.z - a.z) * k;
  }
}
