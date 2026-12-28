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
for (let h of hunters.slice(1)) h.contact = shadow(0, 0, 4, 3, h.body);
// Keep the pelvis planted while the upper body twists through a swipe.
const chest17 = new T.Group();
{
  const contents=new T.Group();
  chest17.position.y=1.5;
  contents.position.y=-1.5;
  for (const child of [...beast.body.children])
    if(!beast.legs.includes(child) && !child.material?.transparent) contents.add(child);
  chest17.add(contents);
  beast.body.add(chest17);
}
function moveMonsters(t, menu) {
  renderDog(t, menu);
  let who = hunters[species];
  const posed = !menu && active && !enclosure && !hidden && stun<=0 && grace<=0;
  const brace=posed?stalk17.brace:0, lash=posed?stalk17.strike:0, spent=posed?stalk17.rest:0;
  chest17.rotation.set(0,0,0);
  if (!menu) beast.body.visible = active && species === 0;
  if (beast.body.visible) {
    const walk = posed && stalk17.moving;
    const stride = walk ? Math.sin(huntPhase) : 0;
    beast.head.rotation.x =
      (stun > 0 && !menu ? 0.34 : 0) +
      Math.sin(t * 1.76) * 0.05 +
      0.072 * Math.abs(stride) - brace*.34 + lash*.24 + spent*.37;
    beast.head.rotation.y = 0.064 * Math.sin(t * 1.41) - stride * 0.08;
    const follow=stalk17.follow*lash;
    const flinch=!menu && stun>0?Math.min(1,stun*2):0;
    chest17.rotation.set(.055*brace+.27*follow+.22*spent+.2*flinch,
       -.11*stride-.54*brace+lash*(1.09*follow-.54)+spent*.51,
       -.074*brace+.08*follow);
    beast.head.rotation.y+=brace*.41-.39*follow-.28*spent;
    beast.body.rotation.z = stride * 0.026;
    const tension = walk ? Math.max(0, 1 - distance(p, hunter) / 7) : 0;
    beast.head.position.z = 0.24 + 0.024 * Math.sin(t * 2.3) + tension * 0.13 - brace*.09 + follow*.08;
    beast.head.position.y = 2.67 + 0.026 * Math.sin(t * 2.23) - tension * 0.127 - brace*.12 - spent*.14;
    beast.jaw.rotation.x =
      0.18 +
      Math.sin(t * 3) * 0.16 +
      (walk ? Math.max(0, 1 - distance(p, hunter) / 14) * 0.43 : 0) +
      tension * 0.11 * Math.sin(t * 12) + brace*.59 - lash*.06;
    beast.body.position.y = (walk ? -0.107 * stride * stride : 0)-.067*brace-.04*spent;
    beast.legs.forEach((leg, i) => {
      const lift = walk ? Math.max(0, Math.cos(huntPhase + i * pi)) : 0;
      const s = i ? 1 : -1,
        flex = lift*.81+.25*brace+.17*spent;
      beast.knees[i].rotation.x = flex;
      leg.rotation.x = -s * stride * 0.46 - flex * 0.44;
      leg.rotation.z = -s * (0.022 + lift * 0.032);
      const a = beast.shoulders[i];
      const coil=brace+lash*(1-follow);
      const swing=follow+spent;
      a.rotation.x=s*stride*.44-.07-.42*tension+.047*Math.sin(t*2+i)
        -(i?.64:.21)*coil-(i?.98:.22)*swing;
      a.rotation.y=(i?-.32:.09)*coil+(i?-.58:.21)*swing;
      a.rotation.z=s*(.07+.10*tension+(i?.28:.025)*coil-(i?.36:.12)*swing+.034*Math.cos(t*1.32+i));
    });
  }
  for (let h of hunters.slice(1)) {
    h.body.visible = !menu && active && who === h;
    if (!h.body.visible) continue;
    let wave = h.type === 1 ? huntPhase * 1.66 : t * 2,
      frozen = stun > 0 || watching || senses17.scan || (h.type===1 && !stalk17.moving);
    h.body.position.copy(beast.body.position);
    h.body.rotation.y = beast.body.rotation.y;
    if (h.type === 2) {
      h.tresses.rotation.x = frozen ? 0 : -0.061 * Math.sin(t * 1.87 - 0.86);
      h.tresses.rotation.z = frozen ? -0.07 : -0.096 * Math.sin(t * 3 - 0.76);
      if (!frozen) h.floatY = 0.1 + Math.sin(t * 2) * 0.085;
      h.body.position.y = h.floatY || 0.1;
      if (!frozen) {
        h.head.rotation.x = 0.13 * Math.sin(t * 1.87) - brace*.39 + spent*.2;
        h.head.rotation.y = 0.19 * Math.sin(t * 1.22);
        h.body.rotation.z = 0.041 * Math.cos(t * 2);
      }
    } else {
      for (let i = 0; i < 2; i++) {
        const s = i ? 1 : -1;
        h.fangs[i].rotation.z =
          s *
          (frozen
            ? -0.15 + brace*.72
            : 0.16 +
              0.145 * Math.sin(wave * 1.37 + i * 0.3) +
              0.29 * (charge > 3.65));
      }
      h.body.position.y = frozen ? -.11*brace-.08*spent : Math.abs(Math.sin(wave)) * 0.055;
      h.head.rotation.x = lash ? -0.29 : Math.sin(wave) * 0.045 + brace*.26 + spent*.34;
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
            : -0.83 - .65*brace - .32*lash + 0.11 * Math.sin(wave + i)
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
  if (!menu && active) seatShadow17(who.contact,who.body,.021);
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
dog.contact=shadow(0,0,3,4,dog.body);
let dogTimer=0,dogNext=0;
// Track until the hind feet plant. From then on both the pose and the
// bite use a fixed line. A flash, a corner or one sidestep can save you.
const blackDog17=(()=>{
  const a=dog.body.position;
  const hocks=dog.legs.map(leg=>leg.getObjectByName("hock"));
  let state="track",age=0,travel=0,paw=0,plant=0,reach=0,speed=0;
  let ux=0,uz=1,tx=0,tz=0,lastX=0,lastZ=0,flight=0;
  let bait=false;
  function face(target){
    const d=distance(a,target);
    if(d<.001)return;
    ux=(target.x-a.x)/d;uz=(target.z-a.z)/d;
    dog.body.rotation.y=Math.atan2(ux,uz);
  }
  function start(at){
    a.set(at.x,0,at.z);
    face(p);bait=false;
    state="track";age=travel=paw=flight=0;
    plant=run.difficulty==="easy" ? .52:run.difficulty==="hard" ? .29 : .41;
    speed=run.difficulty==="easy" ? 11.9:run.difficulty==="hard" ? 14.6:13.4;
    dogTimer=3.6;
    dogNext=time+35+Math.random()*20;
    nextEvent=Math.max(nextEvent,time+9);
    ambience.sound("sniff",.71,a,.74);
    cue(5,1.27);
  }
  function step(n){
    const x=a.x+ux*n,z=a.z+uz*n;
    if(blocked(x,z,.29))return false;
    a.x=x;a.z=z;
    travel+=n;
    return true;
  }
  function land(clean){
    state="land";age=0;
    dogTimer=.54;
    ambience.sound("hoof",.44,a,1.14);
    if(!clean)return;
    if(bait){
      run.stats.dogLures=(run.stats.dogLures||0)+1;
      if(time>messageUntil)notify("It took the bait. Move!",1.6);
      return;
    }
    const across=Math.abs((p.x-tx)*uz-(p.z-tz)*ux);
    if(across>=1.25 && distance(p,a)<8){
      stamina=Math.min(100,stamina+8);
      if(stamina>23)winded=false;
      run.stats.dogSlips=(run.stats.dogSlips||0)+1;
      earn("looseLead17");
      rumble17(54,.085,.14);
      if(time>messageUntil)notify("Clear of its teeth. Keep moving.",1.8);
    }
  }
  function tick(dt){
    age+=dt;
    dogTimer=Math.max(0,dogTimer-dt);
    if(!dogTimer || state==="land")return;
    if(state==="track"){
      const sound=flareActive()?flare:survivalLure()||borrowed17.lastPrint;
      bait=!!sound&&distance(p,a)>3.5&&distance(sound,a)<18&&
        !blocked(sound.x,sound.z,.22)&&clear(a,sound);
      const target=bait?sound:p;
      if(!bait&&!clear(a,target)){dogTimer=0;return}
      const d=distance(a,target);
      face(target);
      const length=Math.min(Math.max(0,d-6.35),dt*8.7);
      if(!step(length)){dogTimer=0;return}
      if(travel>=paw){
        const near=Math.floor(travel/1.42)%2;
        ambience.sound(near?"sole1":"sole3",.34,a,near?1.24:1.11,false,false,{offset:.03,duration:.18});
        paw+=1.42;
      }
      if(d-length<=6.351){
        state="set";age=0;
        tx=target.x;tz=target.z;lastX=p.x;lastZ=p.z;
        reach=T.MathUtils.clamp(d-length+2.15,4,8.5);
        dogTimer=Math.max(dogTimer,2.1);
        ambience.sound("rattle",.62,a,1.28);
        rumble17(90,.18,.34);
      }
      return;
    }
    let left=dt;
    if(state==="set"){
      if(age<plant){lastX=p.x;lastZ=p.z;return}
      left=age-plant;
      state="leap";age=0;
      ambience.sound("snap",.67,a,.93);
    }
    const n=Math.min(reach-flight,speed*left);
    // Sweep the leading edge against the actual player step. Low frame
    // rates must neither skip an impact nor extend it behind a wall.
    const x=a.x+ux*1.04-lastX,z=a.z+uz*1.04-lastZ;
    const dx=ux*n+lastX-p.x,dz=uz*n+lastZ-p.z;
    const k=T.MathUtils.clamp(-(x*dx+z*dz)/(dx*dx+dz*dz||1),0,1);
    lastX=p.x;lastZ=p.z;
    if(!step(n)){land(false);return}
    flight+=n;
    if((x+k*dx)**2+(z+k*dz)**2<1.14**2 && clear(a,p)){
      dogTimer=0;
      fright(9,.79);
      stamina=Math.max(0,stamina-22);
      hurt(18,"Black Dog Bite");
      return;
    }
    if(flight>=reach-.001)land(true);
  }
  function prompt(){
    if(dogTimer<=0||state==="land"||death||hidden||enclosure||inRide()||bossActive())return "";
    const angle=bearing(a);
    if(bait)return angle+" DOG · CLEAR ITS PATH";
    if(state==="track" && fieldHands.reading)return "";
    if(state==="track")return angle+" BLACK DOG · "+(cool<=0?"AIM UV":"GET READY");
    const ahead=Math.abs(ux*Math.sin(yaw)+uz*Math.cos(yaw))>.68;
    return angle+" DOG · "+(ahead?"STEP SIDEWAYS":"MOVE FORWARD");
  }
  function render(t,menu){
    dog.body.visible=!menu && dogTimer>0;
    if(!dog.body.visible)return;
    const running=state==="track";
    const jump=state==="leap"?Math.min(1,flight/reach):0;
    const arc=4*jump*(1-jump);
    const load=state==="set"?Math.min(1,age/plant*1.5)
      :state==="land"?1-T.MathUtils.smoothstep(age,.09,.48):state==="leap"?1-arc:0;
    const cycle=travel*2.21;
    const y=(running ? .058*Math.abs(Math.sin(cycle)):0)+arc*.39-.163*load;
    a.y=y;
    dog.contact.position.y=.018-y;
    dog.contact.material.opacity=.97-.55*arc;
    dog.head.position.y=1.22-load*.127+arc*.04;
    dog.head.rotation.x=load*.24+arc*(jump-.49)*.9;
    dog.head.rotation.z=Math.sin(t*12)*(running ? .108:.018);
    for(let i=0;i<4;i++){
      const side=i%2?1:-1;
      const phase=cycle+(i%2?pi:0)+.57*Math.floor(i/2);
      const bend=running?side*Math.max(0,Math.cos(phase))*.91:side*(load*.76+arc*.13);
      dog.legs[i].rotation.x=running ? .51*Math.sin(phase)-bend*.48:-side*(load*.38+arc*.77);
      hocks[i].rotation.x=bend;
    }
  }
  return {start,tick,render,prompt,get state(){return state},get threat(){return dogTimer>0&&state!=="land"}};
})();
function dogEvent(dt, dist) {
  if (hidden || !active || dist < 7) {
    dogTimer = 0;
    return;
  }
  if (dogTimer > 0) {
    blackDog17.tick(dt);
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
    blackDog17.start(a);
    return;
  }
  dogNext = time + 2;
}
function renderDog(t,menu){blackDog17.render(t,menu)}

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
