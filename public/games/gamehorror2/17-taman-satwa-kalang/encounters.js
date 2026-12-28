"use strict";
// Street hunters commit to one footprint. Resolve on the simulation clock,
// so the time to evade never depends on the render rate or camera.
const stalk17 = (() => {
  let actor,
    type,
    state,
    left,
    duration,
    rush,
    cooldown,
    heading,
    travel,
    lastLure;
  let speed = 0,
    lastSeen = -1,
    push = 0;
  function flash() {
    cancel();
    push = Math.max(0.32, 4.2 - distance(p, hunter));
    point.x = hunter.x - p.x;
    point.z = hunter.z - p.z;
    const d = Math.max(0.01, Math.hypot(point.x, point.z));
    point.x /= d;
    point.z /= d;
    ambience.sound("rattle", 0.51, hunter, 0.72);
  }
  const point = { x: 0, z: 0 };
  function enter(name, seconds = 0) {
    state = name;
    left = duration = seconds;
  }
  function cancel() {
    enter("track");
    travel = 0;
    speed = 0;
    watching = false;
    charge = 0;
    think = 0;
  }
  function orientation(dx, dz, dt, rate) {
    if (Math.abs(dx) + Math.abs(dz) < 0.001) return;
    const delta = Math.atan2(dx, dz) - heading;
    heading +=
      Math.atan2(Math.sin(delta), Math.cos(delta)) * (1 - Math.exp(-rate * dt));
  }
  function move(goal, step, dt, straight = false) {
    const dx = goal.x - hunter.x,
      dz = goal.z - hunter.z,
      d = Math.hypot(dx, dz);
    if (d < 0.002) return true;
    orientation(dx, dz, dt, straight ? 22 : 10);
    const k = Math.min(1, step / d),
      x = hunter.x + dx * k,
      z = hunter.z + dz * k;
    // The player can turn a corner between the 260 ms route checks. Never
    // follow a stale straight segment through the corner of an enclosure.
    if (blocked(x, z, 0.23) && !blocked(hunter.x, hunter.z, 0.23)) return true;
    if (straight && tanksSolid(x, z, 0.25)) return true;
    hunter.x = x;
    hunter.z = z;
    travel = d * k;
    huntPhase += travel * 2.12;
    return k === 1;
  }
  // Signed lateral travel from the footprint locked at the warning.
  let footX, footZ, sideX, sideZ;
  function brace(d, loud) {
    rush = loud;
    const delay =
      [0.62, loud ? 0.72 : 0.47, 0.58][type] *
      (run.difficulty === "easy"
        ? 1.24
        : run.difficulty === "hard" || run.nightmare
          ? 0.88
          : 1);
    footX=p.x;
    footZ=p.z;
    sideX=(p.z-hunter.z)/Math.max(.001,d);
    sideZ=(hunter.x-p.x)/Math.max(.001,d);
    // Extra teaching time ends after the first successful read of this hunter.
    const learning=run.difficulty==="easy" && !(run.stats.readMask & (1<<type));
    enter("brace", delay + (learning ? .24 : 0));
    const over = type === 2 ? 0 : loud ? 1.6 : 0.64;
    const k = Math.min(loud ? 13 : 6, d + over) / Math.max(0.001, d);
    point.x = hunter.x + (p.x - hunter.x) * k;
    point.z = hunter.z + (p.z - hunter.z) * k;
    if (loud) cooldown = time + 5.6;
    ambience.sound(
      ["sniff", "rattle", "bisik"][type],
      0.69,
      hunter,
      [0.71, 1.19, 0.82][type],
    );
    if (d < 8) rumble17(70, 0.16, 0.25);
  }
  function miss(reached) {
    const lateral=Math.abs((p.x-footX)*sideX+(p.z-footZ)*sideZ);
    if (reached && lateral>=1.38 && distance(hunter,p)<5 &&
        distance(hunter,point)<.1 && clear(hunter,p)) {
      run.stats.slips=(run.stats.slips||0)+1;
      const first=!(run.stats.readMask & (1<<type));
      run.stats.readMask |= 1<<type;
      if (first && run.stats.readMask===7) earn("margin17");
      stamina=Math.min(100,stamina+12);
      if (stamina>23) winded=false;
      if (time>messageUntil) notify(first ? "Sidestep recorded in Bestiary." : "Clean sidestep. Move past it.",1.6);
    }
    enter(
      "recover",
      type === 0 ? 1.24 : type === 1 ? (rush ? 1.48 : 0.86) : 0.87,
    );
    think = 0;
    if (type !== 2)
      ambience.sound(type ? "snap" : "hoof", 0.6, hunter, type ? 0.86 : 0.69);
  }
  function tick(dt, sprint, enabled) {
    hunterRoads17.survey();
    if (actor !== hunter || type !== species || time < lastSeen) {
      actor = hunter;
      type = species;
      heading = Math.atan2(p.x - hunter.x, p.z - hunter.z);
      cooldown = push = 0;
      cancel();
    }
    lastSeen = time;
    if (!enabled) {
      if (state !== "track") cancel();
      if (stun > 0 && push > 0.005) {
        const step = Math.min(0.54, push * (1 - Math.exp(-12 * dt)));
        const x = hunter.x + point.x * step,
          z = hunter.z + point.z * step;
        if (!blocked(x, z, 0.36) && !tanksSolid(x, z, 0.34)) {
          hunter.x = x;
          hunter.z = z;
          push -= step;
        } else push = 0;
      } else push = 0;
      watching = false;
      travel = speed = 0;
      return false;
    }
    travel = 0;
    left = Math.max(0, left - dt);
    const d = distance(hunter, p);
    const held =
      type === 2 &&
      d < 26 &&
      facing(hunter) > 0.79 &&
      Math.abs(pitch) < 0.65 &&
      clear(hunter, p);
    if (held) {
      if (!watching) {
        enter("still");
        think = 0;
      }
      watching = true;
      speed = 0;
      return false;
    }
    if (watching) {
      watching = false;
      enter("release", 0.29);
    }
    if (state === "release" || state === "recover") {
      speed = 0;
      if (left > 0) return false;
      enter("track");
    }
    const lure =
      flareActive() && !blocked(flare.x, flare.z) ? flare : survivalLure() || borrowed17.target;
    if (state === "track") {
      const loud = type === 1 && sprint && d < 21 && time >= cooldown;
      const striking = d < (type === 0 ? 3.65 : type === 1 ? 2.95 : 2.68);
      if ((loud || striking) && (!lure || d < 1.75) && clear(hunter, p)) {
        brace(d, loud);
      } else {
        think -= dt;
        if (think <= 0 || lastLure !== lure) {
          lastLure = lure;
          think = 0.26;
          target = hunterRoads17.aim(hunter, lure || senses17.goal || instinctsTarget());
        }
        const pace =
          type === 0 ? 3.65 + count() * 0.18 : type === 1 ? 3.47 : 5.62;
        const k = Math.min(1, dt * 6);
        speed += (pace * duty17.hunter * senses17.speed - speed) * k;
        if (senses17.scan) speed = 0;
        if (move(target, speed * dt, dt)) think = 0;
        return false;
      }
    }
    if (state === "brace") {
      speed = 0;
      orientation(point.x - hunter.x, point.z - hunter.z, dt, 15);
      if (left > 0) return false;
      enter("strike", rush ? 1.44 : 0.58);
      charge = rush ? 5 : 0;
      ambience.sound(
        type === 2 ? "mist" : type ? "stalk" : "snap",
        0.62,
        hunter,
        type === 1 ? 1.23 : 0.87,
      );
    }
    if (state === "strike") {
      const reached = move(
        point,
        dt * (rush ? 11.6 : type === 2 ? 7.1 : 9.2) * duty17.hunter,
        dt,
        true,
      );
      if (distance(hunter, p) < 1.38 && clear(hunter, p)) {
        cancel();
        return time >= hurtUntil;
      }
      if (reached || !left) {
        miss(reached);
        charge = 0;
      }
    }
    return false;
  }
  function prompt() {
    if (
      actor !== hunter ||
      stun > 0 ||
      grace > 0 ||
      !active ||
      hidden ||
      enclosure
    )
      return "";
    if (state === "brace") return type === 2 ? "FACE HER" : "SIDESTEP";
    if (state === "release") return "LOOK BACK";
    return "";
  }
  return {
    tick,
    prompt,
    flash,
    get state() {
      return state;
    },
    get heading() {
      return actor === hunter
        ? heading
        : Math.atan2(p.x - hunter.x, p.z - hunter.z);
    },
    get moving() {
      return travel > 0.0001;
    },
    get brace() {
      return state === "brace" ? 1 - left / duration : 0;
    },
    get follow() {
      return state === "strike"
        ? T.MathUtils.smoothstep(duration - left, 0, 0.245)
        : 0;
    },
    get strike() {
      return state === "strike" ? 1 : 0;
    },
    get rest() {
      return state === "recover" ? left / duration : 0;
    },
  };
})();

// Reconstruct an off-screen patrol without simulating fifteen brains per frame.
// Exit and entry sample the same ellipse, easing the animal back onto its beat.
const pens17 = (() => {
  const pace = [
    0.32, 0.51, 0.18, 0.24, 0, 0.4, 0.3, 0.31, 0.21, 0, 0.21, 0, 0.24, 0.61,
    0.46, 0.44, 0, 0.26, 0.29,
  ];
  function leave(b) {
    if (b.done) return;
    const dx = (b.mob.x - b.x) / 6.7,
      dz = (b.mob.z - b.z) / 8;
    b.patrol = {
      at: time,
      until: time + Math.max(0, b.freeze),
      angle: Math.atan2(dx, dz),
      radius: Math.hypot(dx, dz),
      stride: b.stride,
    };
    b.running = false;
    b.aim = b.recoil = b.feint = null;
  }
  function sample(b) {
    const out = b.patrol;
    const dt = out ? Math.max(0, time - out.until) : time;
    const rate = pace[b.id],
      angle = (out ? out.angle : b.id * 2.4 + 0.43) + rate * dt;
    const radius = out ? 1 + (out.radius - 1) * Math.exp(-dt * 0.57) : 1;
    const x = Math.sin(angle),
      z = Math.cos(angle);
    const o = (b.idle ??= {});
    o.x = b.x + T.MathUtils.clamp(x * radius * 6.7, -9.7, 9.7);
    o.z = b.z + T.MathUtils.clamp(z * radius * 8, -14.5, 14.5);
    o.heading = Math.atan2(6.7 * z, -8 * x);
    o.stride = (out?.stride || 0) + dt * rate * 7.4 * strideFor(b);
    o.freeze = out ? Math.max(0, out.until - time) : 0;
    return o;
  }
  function strideFor(b) {
    return b.id === 17 ? 4.6 : b.id === 2 ? 1.52 : b.id === 8 ? 1.78 : 2.7;
  }
  function enter(b) {
    const idle = sample(b),
      recent = b.patrol && time - b.patrol.at < 7;
    Object.assign(b, {
      mob: { x: idle.x, z: idle.z },
      stride: idle.stride,
      heading: idle.heading,
      motionAngle: idle.heading,
      running: false,
      age: recent ? 0.68 : 0,
      heard: false,
      launchDistance:0,
      flightLength:0,
      lastCry17: 0,
      cryAt17: -2,
      cryLen17: 0,
      feint: null,
      feintUsed: !!(recent && b.feintUsed),
      freeze: idle.freeze,
      recoil: null,
      cycle: idle.freeze ? idle.freeze + 1.8 : 0,
      phase: 0,
      aim: null,
      restUntil: 0,
      distracted: false,
      lure: null,
      wasAlert: false,
      alertAt: 0,
      stopped: 0,
      impact: 0,
      wasFrozen: idle.freeze > 0,
      evade: null,
      evadeFrom: null,
      cleanUntil: 0,
    });
  }
  function interrupt(b) {
    b.feint = b.aim = null;
    b.phase = b.restUntil = b.cleanUntil = 0;
    b.running = b.distracted = false;
    b.wasFrozen = true;
    b.cycle = b.age + b.freeze + 1.2;
    warning.visible = false;
  }
  function decoy(b, d) {
    // A committed jump will finish even if another bottle lands.
    const bait =
      flareActive() && distance(flare, b) < 15 ? flare : survivalLure();
    const legal =
      bait && Math.abs(bait.x - b.x) < 10.4 && Math.abs(bait.z - b.z) < 16;
    const ok = legal && !b.aim && d > 2.1 && b.id !== 13 && b.id !== 15;
    if (ok && bait !== b.lure) {
      b.lure = bait;
      b.feint = null;
      b.investigate =
        b.age + (bait === flare ? 8.8 : b.id === 10 || b.id === 14 ? 6 : 3.9);
      ambience.sound(b.wet ? "rattle" : "sniff", 0.46, b.mob, 0.92);
    }
    b.distracted = !!(ok && b.age < b.investigate);
    return b.distracted ? bait : null;
  }
  function finish(b,clean) {
    b.aim = null;
    b.running = false;
    b.restUntil = b.age + (b.id === 2 ? 1.45 : b.id === 12 ? 0.86 : 0.74);
    if(clean){
      // Earn the same second wind as a close dodge on the street. The extra
      // commitment also leaves time to reach a cabinet without using UV.
      run.stats.slips=(run.stats.slips||0)+1;
      run.stats.penSlips=(run.stats.penSlips||0)+1;
      const gain=Math.min(12,100-stamina);
      stamina+=gain;
      if(stamina>23)winded=false;
      b.restUntil+=.75;
      b.cleanUntil=b.age+1.16;
      b.cleanText="CLEAN DODGE"+(gain>=1?"  +"+Math.floor(gain)+" STAMINA":"");
    }
    b.cycle = Math.max(b.restUntil + 0.48, b.cycle);
    b.impact = b.age;
    if (b.wet) ecosystem.ripple(b.mob.x, b.mob.z, 2.8);
    ambience.sound(
      b.wet ? "mist" : b.id === 2 ? "hoof" : "snap",
      0.56,
      b.mob,
      b.id === 2 ? 0.62 : 0.92,
    );
    if (distance(p, b.mob) < 5) rumble17(85, 0.23, 0.27);
  }
  function call(b) {
    if(ambience.animal(b))return;
    const high = [1, 13, 17].includes(b.id),
      heavy = [2, 8, 10, 18].includes(b.id);
    ambience.sound(
      b.wet
        ? "mist"
        : high
          ? "rattle"
          : heavy
            ? "hoof"
            : b.id === 7
              ? "bisik"
              : "stalk",
      0.55,
      b.mob,
      heavy ? 0.69 : high ? 1.22 : 0.92,
    );
  }
  return { leave, sample, enter, strideFor, interrupt, finish, decoy, call };
})();

// Undo root bobbing and body roll locally. The contact patch stays on the
// floor as a frog takes off or a crocodile rolls onto its side.
const contactPlane17 = new T.Quaternion().setFromAxisAngle(
  new T.Vector3(1, 0, 0),
  -Math.PI / 2,
);
function seatShadow17(shade, body, floor) {
  const drop = floor - body.position.y;
  shade.quaternion.copy(body.quaternion).invert();
  shade.position.set(0, drop, 0).applyQuaternion(shade.quaternion);
  shade.quaternion.multiply(contactPlane17);
  shade.material.opacity = 0.93 / (1 + Math.max(0, -drop) * 1.7);
}

function leaping17(b){
  return !!b && (b.id===5||b.id===12) && b.aim && b.age>=b.phase;
}
function flight17(b){
  if(!leaping17(b))return 0;
  const t=b.flightLength?(b.launchDistance-distance(b.mob,b.aim))/b.flightLength:
    (b.age-b.phase)/(b.rushTime||1);
  return Math.sin(pi*T.MathUtils.clamp(t,0,1));
}

// One dynamic draw for the whole trail. The three stamps are cut into a
// shared 384 x 96 atlas. A fourth slot is reserved for a ripple on wet pads.
const spoor17 = (() => {
  const cap = 24,
    stamps = Array.from({ length: cap }, () => ({ until: 0 }));
  let mesh,
    actor,
    last,
    index = 0,
    points,
    tints,
    tex;
  function make() {
    const ink = texture(384, 96, (c) => {
      const dab = (x, y, w, h, a = 0) => {
        c.beginPath();
        c.ellipse(x, y, w, h, a, 0, 2 * pi);
        c.fill();
      };
      c.fillStyle = "#fff";
      for (const s of [-1, 1]) {
        dab(48 + s * 15, 39, 12, 30, -s * 0.19);
        dab(48 + s * 21, 79, 6, 8, -s * 0.27);
      }
      for (let i = 0; i < 4; i++) {
        const mid = i === 1 || i === 2;
        dab(116 + i * 19, mid ? 25 : 38, 8, 12, (i - 1.5) * 0.21);
        dab(115 + i * 19, mid ? 8 : 21, 1.6, 5, (i - 1.5) * 0.21);
      }
      dab(144, 62, 23, 19);
      dab(128, 72, 10, 11);
      dab(160, 72, 10, 11);
      for (const i of [-1, 0, 1]) {
        dab(240 + 23 * i, 50, 4, 39 - Math.abs(i) * 6, 0.064 * i);
        dab(240 + 23 * i, 21, 6, 11, 0.09 * i);
      }
      c.globalCompositeOperation = "destination-out";
      for (let i = 0; i < 650; i++)
        dab((i * 159.152) % 288, 46 + 41 * Math.sin(i * 7.3), 0.96, 1.51);
      c.globalCompositeOperation = "source-over";
      c.strokeStyle = "#fff";
      c.lineWidth = 2;
      for (const r of [33, 42]) {
        c.beginPath();
        c.arc(336, 48, r, 0.22, 5.8);
        c.stroke();
      }
    });
    const geo = new T.BufferGeometry(),
      indices = [];
    const attr = (name, n) => {
      const a = new T.Float32BufferAttribute(4 * cap * n, n);
      if (T.DynamicDrawUsage) a.setUsage(T.DynamicDrawUsage);
      geo.setAttribute(name, a);
      return a;
    };
    points = attr("position", 3);
    tex = attr("uv", 2);
    tints = attr("color", 4);
    for (let i = 0; i < cap * 4; i += 4)
      indices.push(i, i + 2, i + 1, i, i + 3, i + 2);
    geo.setIndex(indices);
    mesh = new T.Mesh(
      geo,
      new T.MeshBasicMaterial({
        map: ink,
        transparent: true,
        depthWrite: false,
        vertexColors: true,
        side: T.DoubleSide,
      }),
    );
    mesh.name="Spoor / contacts";
    mesh.material.forceSinglePass = true;
    mesh.frustumCulled = false;
    mesh.visible = false;
    scene.add(mesh);
  }
  function reset() {
    actor = null;
    for (const s of stamps) s.until = 0;
    if (mesh) mesh.visible = false;
  }
  function tick() {
    if (!config.grade || hidden || death || field17.cam >= 0) return;
    const b = enclosure;
    if(leaping17(b)||b?.rig?.legs[0]?.sole17)return;
    if (
      b
        ? b.done || !b.running || b.freeze > 0 || [1, 13].includes(b.id)
        : !active || species === 2 || !stalk17.moving
    )
      return;
    const who = b ? b.mob : hunter;
    if (distance(p, who) > 21) return;
    const phase = b ? b.stride : huntPhase * (species === 1 ? 1.66 : 1);
    const foot = Math.floor(phase / pi + 0.5);
    if (who !== actor) {
      last = foot;
      actor = who;
      return;
    }
    if (last === foot) return;
    last = foot;
    if (!b && (expansionInside(who.x, who.z) || frontierInside(who.x, who.z)))
      return;
    const wet = b?.wet;
    if (wet && reduce) return;
    const claw = b ? [7, 17].includes(b.id) : species === 1;
    const tile = wet ? 3 : claw ? 2 : !b || [6, 8, 18].includes(b.id) ? 0 : 1;
    const yaw = b ? b.motionAngle : stalk17.heading;
    const side = (foot % 2 ? 1 : -1) * (wet ? 0 : claw ? 0.63 : 0.34);
    const s = stamps[index++ % cap];
    s.x = who.x + side * Math.cos(yaw);
    s.z = who.z - side * Math.sin(yaw);
    s.y = b ? 0.162 : 0.026;
    s.yaw = yaw;
    s.tile = tile;
    s.life = wet ? 0.78 : 9;
    s.until = time + s.life;
  }
  function draw(menu) {
    if (menu || mode !== "play" || !config.grade) {
      if (mesh) mesh.visible = false;
      return;
    }
    let i = 0;
    for (const s of stamps) {
      if (s.until <= time || distance(cam.position, s) > 18) continue;
      if (!mesh) make();
      const fade = (s.until - time) / s.life;
      const wet = s.tile === 3;
      const w = wet ? 0.23 + 0.79 * (1 - fade) : s.tile === 0 ? 0.205 : 0.27;
      const h = wet ? w : s.tile === 2 ? 0.42 : w * 1.32;
      const sn = Math.sin(s.yaw),
        cs = Math.cos(s.yaw);
      for (let j = 0; j < 4; j++) {
        const u = j === 1 || j === 2 ? 1 : 0,
          v = j < 2 ? 0 : 1;
        const x = w * (2 * u - 1),
          z = h * (2 * v - 1);
        points.setXYZ(i, s.x + cs * x + sn * z, s.y, s.z + cs * z - sn * x);
        tex.setXY(i, 0.25 * (s.tile + u), v);
        tints.setXYZW(
          i,
          wet ? 0.52 : 0.012,
          wet ? 0.83 : 0.006,
          wet ? 0.94 : 0.004,
          fade * (wet ? 0.42 : 0.87),
        );
        i++;
      }
    }
    if (!mesh) return;
    mesh.visible = i > 0;
    if (!i) return;
    mesh.geometry.setDrawRange(0, i * 1.5);
    points.needsUpdate = tex.needsUpdate = tints.needsUpdate = true;
  }
  function pad(b,point){
    if(!config.grade || mode!=="play" || hidden || death || field17.cam>=0 ||
       leaping17(b) || !b.running || b.freeze>0 || distance(p,b.mob)>21)return;
    const s=stamps[index++%cap];
    s.x=point.atX;s.z=point.atZ;s.y=.14;
    s.yaw=point.yaw;
    s.tile=b.id===6||b.id===8||b.id===18?0:1;
    s.until=time+9;s.life=9;
  }
  function prepare() {
    if(!config.grade)return;
    if(!mesh)make();
    return mesh;
  }
  return { reset, tick, draw, pad, prepare };
})();
