"use strict";
// One distance clock for player foot plants, audio, prints and upper-body sway.
// "step" is the odometer used by pursuit, the Mimic and the saved trail.
const gait17 = (() => {
  let previous = 0,
    fraction = 0.64,
    count = 0,
    last = -1,
    still = 0;
  let forward = 0,
    lateral = 0,
    effort = 0,
    gain = 0,
    brake = 0,
    lastSpeed = 0;
  let vx = 0,
    vz = 0,
    lastYaw = 0,
    bank = 0,
    dip = 0,
    posture = 0,
    stopAge = 0.2,
    lastStride = 0;
  let strain = 0,
    air = 0;
  function brakeNow() {
    vx = vz = bank = dip = 0;
    stopAge = 0.2;
    lastYaw = yaw;
  }
  // Integrate velocity in world space. A direction reversal and an intentional
  // dodge take priority over the old stride. Releasing has a short, finite tail.
  const travel = { x: 0, z: 0 };
  function drive(dt, x, z) {
    const desired = Math.hypot(x, z);
    if (
      inRide() ||
      hidden ||
      death ||
      field17.cam >= 0 ||
      frontierState.scope ||
      frontierState.slide?.here
    ) {
      brakeNow();
      travel.x = x * dt;
      travel.z = z * dt;
      return travel;
    }
    const dot = vx * x + vz * z;
    const scale = Math.hypot(vx, vz) * desired;
    const reverse = scale > 0.01 && dot < 0.4 * scale;
    const release = desired < 0.001;
    if (!release) stopAge = 0;
    else stopAge += dt;
    const calm = campaignNight() === -2 && !field17.stance;
    const tau = release
      ? calm
        ? 0.087
        : 0.019
      : reverse
        ? 0.014
        : mobile
          ? 0.036
          : 0.048;
    if (reverse) {
      vx *= 0.16;
      vz *= 0.16;
    }
    const k = Math.exp(-dt / tau);
    // Integrate the exponential instead of smoothing the displacement per frame.
    const area = tau * (1 - k);
    travel.x = x * dt + (vx - x) * area;
    travel.z = z * dt + (vz - z) * area;
    vx = x + (vx - x) * k;
    vz = z + (vz - z) * k;
    if (release && stopAge >= (calm ? 0.18 : 0.12)) {
      vx = vz = 0;
    }
    if (release && Math.hypot(travel.x, travel.z) < 0.0001)
      travel.x = travel.z = 0;
    return travel;
  }
  const reset = () => {
    brakeNow();
    posture = field17.stance;
    strain = air = lastStride = 0;
    previous = step;
    fraction = 0.64;
    count = 0;
    last = -1;
    still = 0;
    forward = lateral = effort = gain = brake = lastSpeed = 0;
  };
  function sample() {
    if (previous === step) return false;
    const meters = (step - previous) / 2.2;
    previous = step;
    if (
      meters <= 0 ||
      meters > 1.5 ||
      hidden ||
      inRide() ||
      death ||
      field17.cam >= 0
    )
      return false;
    const posture = field17.stance;
    const fast = playerSprinting && !posture;
    const calm = campaignNight() === -2;
    // Listen shortens the stride along with the speed. At a quiet walk
    // the next shoe lands after roughly half a second, even on a low FPS phone.
    const stride = senses17.held ? [.84,.68,.51][posture] :
      fast ? (calm ? 1.86 : 2.36) : [calm ? 1.27 : 2.04, 1.64, 1.13][posture];
    fraction += meters / stride;
    if (fraction < 1) return false;
    fraction %= 1;
    last = time;
    count++;
    return true;
  }
  function advance(dt, dx, dz) {
    const distance = Math.hypot(dx, dz),
      moving = distance > 0.00001 && !hidden && !inRide() && field17.cam < 0;
    const smooth = 1 - Math.exp(-dt * 12),
      pace = moving ? distance / Math.max(0.001, dt) : 0;
    if (moving && still > 0.5) fraction = 0.64;
    still = moving ? 0 : still + dt;
    if (!dx) vx = 0;
    if (!dz) vz = 0;
    if (hidden || inRide() || field17.cam >= 0) brakeNow();
    const delta = yaw - lastYaw;
    lastYaw = yaw;
    const lean =
      reduce || !moving || Math.abs(delta) > 0.48
        ? 0
        : T.MathUtils.clamp(delta / Math.max(dt, 0.001), -3.5, 3.5) * 0.006;
    bank += (lean - bank) * (1 - Math.exp(-dt * 8));
    if (posture !== field17.stance) {
      dip = field17.stance > posture ? -0.038 : 0.018;
      posture = field17.stance;
    }
    dip *= Math.exp(-8 * dt);
    const tired = T.MathUtils.smoothstep(100 - stamina, 34, 94);
    strain +=
      (tired - strain) * (1 - Math.exp(-dt * (tired > strain ? 4 : 1.9)));
    air = (air + dt * (0.39 + 0.46 * strain)) % 1;
    if (moving) lastStride = pace;
    const fast = moving && playerSprinting && !field17.stance ? 1 : 0;
    const speed = pace / 7.8;
    // Separate the small plant impact from deceleration as the keeper stops.
    brake = reduce
      ? 0
      : Math.min(
          1,
          brake * Math.exp(-dt * 11) + Math.max(0, lastSpeed - speed),
        );
    lastSpeed = speed;
    effort += (fast - effort) * (1 - Math.exp(-dt * 7.8));
    gain +=
      ((moving
        ? Math.min(1, pace / (campaignNight() === -2 ? 2.55 : 4.15))
        : 0) -
        gain) *
      smooth;
    if (moving) {
      forward +=
        ((-dx * Math.sin(yaw) - dz * Math.cos(yaw)) / distance - forward) *
        smooth;
      lateral +=
        ((dx * Math.cos(yaw) - dz * Math.sin(yaw)) / distance - lateral) *
        smooth;
    }
    if (sample()) {
      leavePrint(dx, dz, count % 2 ? 1 : -1);
      borrowed17.plant(dx,dz);
    }
  }
  return {
    advance,
    drive,
    brakeNow,
    get bank() {
      return reduce ? 0 : bank;
    },
    get dip() {
      return reduce ? 0 : dip;
    },
    get strain() {
      return strain;
    },
    get air() {
      return air;
    },
    get stop() {
      if (reduce || stopAge <= 0 || stopAge >= 0.17) return 0;
      return Math.sin((stopAge * pi) / 0.17) * Math.min(1, lastStride / 7.8);
    },
    sample,
    reset,
    get count() {
      return count;
    },
    get side() {
      return count % 2 ? 1 : -1;
    },
    get phase() {
      return ((count % 2) + fraction) * pi;
    },
    get weight() {
      return reduce ? 0 : gain;
    },
    get run() {
      return reduce ? 0 : effort;
    },
    get forward() {
      return forward;
    },
    get lateral() {
      return lateral;
    },
    get brake() {
      return brake;
    },
    get sway() {
      return reduce ? 0 : gain * Math.cos(this.phase - 0.58);
    },
    get rise() {
      if (reduce) return 0;
      const a = this.phase * 2;
      return (
        gain *
          ((0.018 + 0.011 * effort) * -Math.cos(a - 0.42) +
            0.004 * Math.sin(2 * a)) -
        0.014 * brake
      );
    },
    get impact() {
      return reduce || last < 0
        ? 0
        : Math.exp(-Math.max(0, time - last) * 17) * gain;
    },
  };
})();

// Ratri follows the public path. Store distance with the route so a reload
// resumes on the same side of the corner, even with the film skipped.
const escort17 = (() => {
  const stride = 0.805;
  const corner = 12.13,
    arc = corner + (3 * Math.PI) / 2,
    fence = arc + 15.38,
    end = fence + 18.76;
  const state = {
    x: -6,
    z: 58,
    yaw: 0.145,
    speed: 0,
    waiting: false,
    lane: 0,
    age: 0,
    nod: 0,
  };
  let route, leg;
  const tag=$("beckon17");
  let turn,tagUntil=0,foundUntil=0,foundX=0,foundZ=0;
  function offsetToHer(){
    const a=Math.atan2(p.x-state.x,p.z-state.z)-yaw;
    return Math.atan2(Math.sin(a),Math.cos(a));
  }
  function framed(width=.91){
    const halfX=Math.atan(Math.tan(cam.fov*pi/360)*cam.aspect);
    return Math.abs(offsetToHer()) < halfX*width && Math.abs(pitch+.09)<.52;
  }
  function find(){
    const q=run?.route;
    if(mode!=="play"||q!==route||leg!==q.step||tag.hidden)return;
    turn={route:q, yaw, pitch, age:0};
    // Her walking lane and the next clear turn can fall on opposite
    // edges of a narrow view. Let the player take that turn after looking.
    foundUntil=state.age+3.2;foundX=p.x;foundZ=p.z;
    return true;
  }
  tag.onclick=find;
  function follow(dt){
    const q=run?.route;
    if(!turn)return;
    // The turn is always requested by the player. A single touch, mouse
    // movement or stick correction takes back control immediately.
    if(q!==turn.route||leg!==q.step||yaw!==turn.yaw||pitch!==turn.pitch||hidden){
      turn=null;return;
    }
    const amount=reduce?1:1-Math.exp(-dt*11);
    const a=offsetToHer(),target=-Math.atan2(.29,Math.max(1,distance(p,state)));
    yaw+=a*amount;
    pitch+=(target-pitch)*amount;
    turn.yaw=yaw;turn.pitch=pitch;turn.age+=dt;
    if(reduce || turn.age>.48 || (Math.abs(a)<.01&&Math.abs(target-pitch)<.01))turn=null;
  }
  function showTag(){
    const q=run.route;
    // Keep the target under a finger during the first step back into
    // frame. Tapping the tag or reaching the viewer always takes priority.
    const latched=!tag.hidden && state.age<tagUntil;
    const following=state.age<foundUntil && Math.hypot(foundX-p.x,foundZ-p.z)<3.6 &&
      Math.abs(offsetToHer())<2.17;
    const outside=latched || !framed(tag.hidden ? .94 : .76);
    const visible=q.mode==="campaign" && q.chapter===0 && q.step===1 &&
      route===q && q.step===leg && !hidden && !death && !inRide() && field17.cam<0 &&
      (run.pin==="main"||run.pin==="route") &&
      state.age>.27 && !negative17.visible() && !following && outside && !turn && !state.ahead && distance(p,state)>1.21 &&
      distance(p,missionStop())>3.6;
    const wasOpen=!tag.hidden;
    hideElement17(tag,!visible);
    if(!visible)return false;
    if(!wasOpen)tagUntil=state.age+.32;
    const a=offsetToHer();
    const left=wasOpen&&(latched||Math.abs(a)>pi-.12)?tag.classList.contains("west"):a>0;
    tag.classList.toggle("west",left);
    showText17(tag,left?"‹  RATRI":"RATRI  ›");
    return true;
  }

  function place(d) {
    const turn = Math.min(Math.PI / 2, Math.max(0, d - corner) / 3);
    state.x = -6 - Math.min(corner, d) - (3 + state.lane) * Math.sin(turn);
    state.z = 55 + (3 + state.lane) * Math.cos(turn) - Math.max(0, d - arc);
    return -Math.PI / 2 - turn;
  }
  function sync(q) {
    if (route !== q || leg !== q.step) {
      turn=null;tagUntil=foundUntil=0;
      route = q;
      leg = q.step;
      const floor = leg === 2 ? fence : 0;
      state.d = Math.min(
        leg === 1 ? fence : end,
        Math.max(floor, Number(q.path17) || 0),
      );
      state.lane = T.MathUtils.clamp(Number(q.lane17) || 0, -0.82, 0.82);
      state.yaw = place(state.d);
      if (state.d === floor) state.yaw = leg === 1 ? 0.145 : 1.47;
      state.speed = state.nod = state.age = 0;
      state.waiting = false;
    }
    return state;
  }
  function tick(q, dt) {
    sync(q);
    state.age += dt;
    const answering = state.nod > 1.12;
    state.nod = Math.max(0, state.nod - dt);
    if (answering && state.nod <= 1.12)
      notify("Two little nods. She hasn't done that since we were kids.", 3.6);
    const target = leg === 1 ? fence : end,
      remaining = target - state.d;
    const gap = distance(p, state);
    const ahead =
      leg === 1
        ? (58 - p.z > 2.8 && p.x < -11 && p.z < state.z) ||
          (p.x < state.x - 1.4 && state.d < corner)
        : p.z < state.z - 1;
    state.ahead=ahead;
    follow(dt);
    if (ahead || gap < 4.1) state.waiting = false;
    else if (gap > 6.4) state.waiting = true;
    const greet = state.nod > 0,
      halted = state.waiting || greet || (leg===1 && state.age<.61 && state.d===0 && !ahead);
    const pace = ahead ? 4.3 : gap < 2.6 ? 2.53 : 2.07;
    const heading = place(state.d);
    // Let the player overtake on either side. Commit to one side while passing
    // so someone running along the centreline can't cause left/right jitter.
    const dx = p.x - state.x,
      dz = p.z - state.z;
    const side = dx * Math.cos(heading) - dz * Math.sin(heading) + state.lane;
    const along = dx * Math.sin(heading) + dz * Math.cos(heading);
    const pass = Math.abs(side) < 0.85 && Math.abs(along) < 2.35;
    const offset = pass
      ? (Math.abs(state.lane) > 0.05
          ? Math.sign(state.lane)
          : side > 0
            ? -1
            : 1) * 0.82
      : 0;
    state.lane += T.MathUtils.clamp(offset - state.lane, -dt * 2.7, dt * 2.7);
    q.lane17 = state.lane;
    const face = Math.atan2(p.x - state.x, p.z - state.z);
    const want = halted
      ? face
      : remaining < 0.09
        ? leg === 1
          ? 1.47
          : 0.3
        : heading;
    const delta = Math.atan2(
      Math.sin(want - state.yaw),
      Math.cos(want - state.yaw),
    );
    state.yaw += Math.sign(delta) * Math.min(Math.abs(delta), dt * 4.95);
    const speed =
      halted || Math.abs(delta) > 0.56
        ? 0
        : Math.min(pace, Math.sqrt(14 * remaining));
    state.speed += Math.max(-8 * dt, Math.min(6 * dt, speed - state.speed));
    const plant = Math.floor(state.d / stride);
    state.d += Math.min(remaining, state.speed * dt);
    if (gap < 10 && Math.floor(state.d / stride) !== plant) {
      const foot = plant % 2 ? -0.105 : 0.105;
      const at = {
        x: state.x + foot * Math.cos(state.yaw),
        z: state.z - foot * Math.sin(state.yaw),
        height: 0.11,
      };
      ambience.sound(
        "sole" + ((plant * 3 + 2) % 5),
        0.185,
        at,
        1.22 + foot * 0.28,
        false,
        false,
        { offset: 0.057, duration: 0.278 },
      );
    }
    if (target - state.d < 0.02) {
      state.d = target;
      state.speed = 0;
    }
    q.path17 = state.d;
    place(state.d);
  }
  function available(q) {
    return (
      q?.mode === "campaign" &&
      q.chapter === 0 &&
      (q.step === 1 || q.step === 2) &&
      !q.nod17 &&
      !hidden &&
      !inRide() &&
      field17.cam < 0 &&
      distance(p, missionStop()) > 2.9 &&
      distance(p, sync(q)) < 3.25 &&
      facing(state) > 0.62 && framed()
    );
  }
  function signal(q) {
    if (!available(q)) return false;
    state.nod = 2.55;
    q.nod17 = true;
    animateHand();

    return true;
  }
  return {
    tick,
    sync,
    available,
    signal,showTag,find,
    stride,
    get greeting() {
      return (
        route === run?.route &&
        route?.chapter === 0 &&
        route?.step === leg &&
        state.nod > 0
      );
    },
    get wave() {
      return !reduce && this.greeting && state.nod > 1.62
        ? Math.sin((pi * (2.55 - state.nod)) / 0.93) ** 2
        : 0;
    },
  };
})();
