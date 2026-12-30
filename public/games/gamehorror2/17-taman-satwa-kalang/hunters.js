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
    snarl.rotation.z = reduce ? 0 : Math.sin(19 * t) * 0.061;
    snarl.rotation.y = reduce ? 0 : 0.127 * Math.sin(t * 8);
    snarl.position.x = -snarl.rotation.y * 1.25;
    const bite=T.MathUtils.smoothstep(u,.21,.39);
    snapJaw17.rotation.x=-.139+.65*bite+(reduce?0:.038*Math.sin(23*t));
    for(const ear of snarlEars17)ear.rotation.x=-.89+.41*bite;
    const surge=1-T.MathUtils.smoothstep(u,.1,.77);
    snapFace17.rotation.x=.22*surge-.113*bite;
    snapFace17.rotation.z=-snarl.rotation.z*.4;
    snarl.position.y+=surge*.114;
    for(let i=0;i<4;i++){
      const front=i%2;
      houndPose17.solve(snapLimbs17,snapHocks17,snapPaws17,i,
        front?.6+.12*surge-.17*(i>1):-.48-.179*surge,
        front?.41+.18*(i>1):.57-.107*surge,front?-.45:.51+.24*surge);
      snapLimbs17[i].rotation.z=front?(i===1?-1:1)*(.26+.14*surge):0;
    }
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
// One small, tileable coat, shared by both sightings. Draw strokes from
// root to tip into linear colour. Never advance the ticket or scenery RNG.
function houndCoat17(){
  const n=128,rgba=new Uint8ClampedArray(n*n*4);
  let noise=107;
  const unit=()=>((noise=(Math.imul(noise,1664525)+1013904223)>>>0)>>>16)/65536;
  for(let i=0;i<rgba.length;i+=4){
    const g=53+32*unit();
    rgba[i]=rgba[i+1]=rgba[i+2]=g;rgba[i+3]=255;
  }
  for(let w=0;w<2300;w++){
    const x=unit()*n,y=unit()*n,l=5+Math.floor(unit()*12);
    const rake=1.3*Math.cos(x*pi/32)+.72*Math.sin(y*pi/16);
    const shine=unit(),tone=shine>.92?222:shine>.35?113:21;
    for(let j=0;j<l;j++){
      const f=j/l,k=4*((((Math.floor(y)+j)&127)<<7)+(Math.floor(x+rake*f+f*f)&127));
      const shade=rgba[k]+(tone-rgba[k])*(1-f*.77);
      rgba[k]=shade;rgba[k+1]=shade*.93;rgba[k+2]=shade*.87;
    }
  }
  const tile=texture(n,n,ctx=>ctx.putImageData(new ImageData(rgba,n,n),0,0));
  tile.colorSpace=T.NoColorSpace;
  tile.wrapS=tile.wrapT=T.RepeatWrapping;tile.repeat.set(2,2);
  const coat=surface(0x251f25,0x111013,.009,tile);
  coat.bumpMap=tile;coat.shininess=12;
  return coat;
}
function hound() {
  const body = new T.Group(), head = new T.Group(), legs = [];
  body.add(head);
  head.position.set(0,1.22,.96);
  head.name="bloodhound";
  // Cross sections from croup to brisket, with a tucked waist. The hide
  // and the ribs use the same fixed silhouette on the light renderer.
  const trunk=profile(body,mane,[
    [-1.03,.015,.02,.1],[-.93,.236,.302,.015],[-.72,.354,.403,-.014],
    [-.47,.325,.359,-.044],[-.27,.29,.33,-.075],[.02,.37,.432,-.008],
    [.35,.423,.514,-.009],[.62,.43,.515,-.043],[.81,.36,.407,-.102],
    [.934,.248,.278,-.152],[1.04,.06,.13,-.202]
  ],(v,a,i)=>{
    v[0]*=1-.095*Math.cos(a);
    if(i>=2&&i<9 && Math.cos(a)<0)v[2]-=.047*Math.cos(a)**8;
  },compactGPU?16:24);
  trunk.rotation.x=pi/2;trunk.position.y=1;
  sinew(body,mane,[[0,1.17,.42],[0,1.27,.76],[0,1.27,.99]],[.34,.401,.272]);
  const tail=new T.Group();body.add(tail);tail.position.set(0,1.15,-.842);tail.name="brush";
  sinew(tail,mane,[[0,0,0],[0,-.21,-.39],[0,-.46,-.68],[0,-.392,-.973]],
    [.106,.137,.093,.009],11,7);
  const jaw=predator(head),ears=[head.getObjectByName("left ear"),head.getObjectByName("right ear")];
  const pad=new T.Group();pad.name="paw";
  mass(pad,mane,0,.01,-.004,.092,.087,.139);
  for(let j=0;j<4;j++){
    const x=(j-1.5)*.051,z=.145-Math.abs(x)*.46;
    mass(pad,mane,x,-.028,z,.035,.055,.08);
    sinew(pad,horn,[[x,-.03,z+.04],[x,-.042,z+.084],[x,-.068,z+.105]],[.017,.013,.001],3,4);
  }
  compact(pad);
  for(const s of [-1,1]){
    for(const l of [-1,1]){
      const leg=new T.Group(),knee=new T.Group(),paw=pad.clone();
      leg.position.set(s*(l<0?.25:.272),.98,l*.628);
      body.add(leg);
      legs.push(leg);
      // Stifle forward on the hind limb, elbow back on the forelimb.
      leg.name=l<0?"hindlimb":"forelimb";
      sinew(leg,mane,[[0,.228,-l*.016],[s*.045,.019,l*.03],[s*.027,-.219,-l*.01],[0,-.494,-l*.155]],
        [.053,l<0?.19:.167,l<0?.158:.133,.083],8,8);
      mass(leg,mane,0,.026,-l*.011,.149,.248,.237);
      compact(leg);
      leg.add(knee);
      knee.name="hock";knee.position.set(0,-.494,-l*.155);
      sinew(knee,mane,[[0,.068,0],[0,-.057,.013*l],[0,-.245,l*.157],[0,-.398,l*.155]],
        [.064,.091,.052,.055],8,7);
      mass(knee,mane,0,-.247,l*.146,.065,.082,.084);
      compact(knee);
      knee.add(paw);paw.position.set(0,-.399,l*.155);
    }
    for(let i=0;i<7;i++){
      const f=i/6,z=.44-f*.706,w=.418-.128*f*f;
      sinew(body,i===1||i===5?horn:hideMat,
        [[s*(w-.071),1.24,z],[s*(w+.009),1.066,z-.051],[s*(w-.012),.92+.052*f,z-.032],[s*(w-.134),.653+.214*f,z+.096]],
        [.013,.024,.025,.007],6,5);
    }
    // Raised guard hairs along the withers. Bend one lock for the whole row.
    const hackle=taper17([[0,0,0],[s*.058,.064,-.12],[s*.079,.056,-.21]],[.049,.038,.001],4,4);
    for(let n=0;n<22;n++){
      const q=n/21;
      piece(body,n%4?mane:hideMat,hackle).position.set(s*(.076+.035*Math.sin(n*15)),
        1.56-.188*q+.018*Math.sin(13*n),.702-.99*q);
    }
  }
  // The broken scarlet band is the source of the warning rattle.
  const band=surface(0x822e19,0x322113,.005);
  const ring=profile(body,band,[[-.044,.36,.387],[-.042,.406,.421],[.042,.406,.421],
    [.044,.36,.387],[-.044,.36,.387]],null,22);
  ring.position.set(0,1.148,.803);ring.rotation.x=pi/2-.36;
  const token=new T.Group();body.add(token);
  token.position.set(0,.784,.96);token.name="stray tag";
  const brass=surface(0xc89348,0x594a2d,.001);
  mass(token,brass,0,-.085,.009,.065,.087,.014);
  const clasp=profile(token,brass,[[-.009,.024,.024],[0,.043,.043],[.009,.024,.024],[-.009,.024,.024]],null,10);
  clasp.rotation.set(pi/2,.51,0);
  for(const s of [-1,1])mass(token,pitchMat,s*.02,-.111,.022,.011,.011,.005);
  compact(token);
  compact(body);
  const coat=houndCoat17();
  body.traverse(o=>{
    if(!o.isMesh)return;
    o.castShadow=true;
    if(o.material===mane)o.material=coat;
  });
  return {body,head,legs,jaw,ears,tail,token,coat};
}
// Solve the shoulder and hock from a paw target. In stance the target
// travels backwards at exactly the body's forward speed, pinning the pad
// to the path. All angles are measured from the downward vertical.
const houndPose17=(()=>{
  const upper=Math.hypot(.494,.155),lower=Math.hypot(.399,.155);
  const hip=Math.atan2(.155,.494),ankle=Math.atan2(.155,.399);
  function aim(side,leg,hock,pad,z,height,toe){
    const d=Math.min(upper+lower-.00001,Math.max(.22,Math.hypot(height,z)));
    const bearing=Math.atan2(z,height);
    const a=Math.acos((upper*upper+d*d-lower*lower)/(2*upper*d));
    const b=Math.acos((lower*lower+d*d-upper*upper)/(2*lower*d));
    leg.rotation.x=side*(a-hip)-bearing;
    hock.rotation.x=side*(ankle-b)-bearing-leg.rotation.x;
    pad.rotation.x=toe-leg.rotation.x-hock.rotation.x;
  }
  const solve=(legs,hocks,pads,i,z,h,toe)=>aim(i%2?1:-1,legs[i],hocks[i],pads[i],z,h,toe);
  function frame(legs,hocks,pads,i,run,travel,y,load,arc){
    const side=i%2?1:-1;
    if(!run){
      solve(legs,hocks,pads,i,side*(arc*.643+.033*load),.893-.163*load-.304*arc,arc*(side>0?-.37:.89));
      return;
    }
    const k=(travel/2.84+(i%2?.5:0)+(i>=2?.084:0))%1;
    const lift=Math.max(0,(k-.18)/.82),flex=Math.sin(lift*pi);
    const z=lift===0?.2556-k*2.84:-.2556*Math.cos(lift*pi)-.1*Math.sin(lift*2*pi);
    solve(legs,hocks,pads,i,z,.893+y-flex*(.23+.046*side),flex*(.56+.41*Math.cos(lift*pi)));
  }
  return {frame,solve};
})();
const dog = hound(),
  snarl = dog.body.clone(),
  snapJaw17=snarl.getObjectByName("lower jaw"),
  snarlEars17=dog.ears.map(o=>snarl.getObjectByName(o.name)),
  snapLimbs17=snarl.children.filter(o=>o.name==="forelimb"||o.name==="hindlimb"),
  snapHocks17=snapLimbs17.map(o=>o.getObjectByName("hock")),
  snapPaws17=snapHocks17.map(o=>o.getObjectByName("paw")),
  snapFace17=snarl.getObjectByName("bloodhound");
scene.add(dog.body);
visions.add(snarl);
dog.contact=shadow(0,0,3,4,dog.body);
let dogTimer=0,dogNext=0;
// Track until the hind feet plant. From then on both the pose and the
// bite use a fixed line. A flash, a corner or one sidestep can save you.
const blackDog17=(()=>{
  const a=dog.body.position;
  const hocks=dog.legs.map(leg=>leg.getObjectByName("hock")),
    pads=hocks.map(o=>o.getObjectByName("paw"));
  let state="track",age=0,travel=0,paw=0,plant=0,reach=0,speed=0;
  let ux=0,uz=1,tx=0,tz=0,lastX=0,lastZ=0,flight=0;
  let bait=false;
  // Contact stays on the ground where it happened. Breath and the broken
  // tag travel with the dog. Heights are relative to the path, never the eye.
  const throat={x:0,z:0,height:1.14},tag={x:0,z:0,height:.69};
  function attach(){
    throat.x=a.x+1.19*ux;throat.z=a.z+1.19*uz;
    throat.height=state==="set"?.86:state==="leap"?1.38:1.14;
    tag.x=a.x+.97*ux;tag.z=a.z+.97*uz;tag.height=state==="set"?.5:.7;
  }
  function print(at,side){
    return {x:a.x+at*ux+side*uz,z:a.z+at*uz-side*ux,height:.064};
  }
  function face(target){
    const d=distance(a,target);
    if(d<.001)return;
    ux=(target.x-a.x)/d;uz=(target.z-a.z)/d;
    dog.body.rotation.y=Math.atan2(ux,uz);
  }
  // Leave the collar within earshot for a few seconds after a clean
  // dodge. This is a non-hostile visit. It must not lock UV or prevent
  // another animal from chasing you. Only the bond survives a load.
  let visit;
  const fieldShift=()=>run?.route?.mode==="campaign"||run?.route?.mode==="expedition";
  function offer(){
    if(!fieldShift()||run.stats.bara||campaignNight()===0||campaignNight()===-2||distance(a,p)>9||!clear(a,p))return;
    visit={owner:run,kind:"wait",age:0,listen:0,released:!listening17()};
  }
  function ward(){
    if(!fieldShift()||run.stats.bara!==1||enclosure||inRide()||hidden||bossActive())return false;
    run.stats.bara=2;
    dogTimer=0;
    stalk17.flash();
    stun=3.8;grace=Math.max(grace,3);cool=0;
    visit=null;
    // Come in from the side of the blow. A tight passage can keep him
    // out of sight, but the tag and the rescue still sound at the attacker.
    const angle=Math.atan2(hunter.x-p.x,hunter.z-p.z);
    for(const off of [1.18,-1.18,.55,-.55]){
      const x=p.x+2*Math.sin(angle+off),z=p.z+2*Math.cos(angle+off);
      if(blocked(x,z,.36)||tanksSolid(x,z,.36)||!clear({x,z},hunter))continue;
      a.set(x,0,z);face(hunter);
      visit={owner:run,kind:"guard",age:0,listen:0};
      break;
    }
    ambience.sound("rattle",.59,hunter,.97);
    ambience.sound("stalk",.56,hunter,1.28,false,false,{offset:1.24,duration:.49,contact:true});
    notify("Bara caught the hunter. Run!",3.3);
    rumble17(147,.42,.23);
    saveShift(true);
    return true;
  }
  function retreat(){
    visit.kind="away";visit.age=0;visit.meters=0;
    const base=Math.atan2(a.x-p.x,a.z-p.z);
    for(const turn of [0,1.17,-1.17,1.52,-1.52]){
      const x=a.x+Math.sin(base+turn)*3,z=a.z+Math.cos(base+turn)*3;
      if(!blocked(x,z,.32)&&clear(a,{x,z})){
        visit.heading=base+turn;
        return;
      }
    }
    visit=null;
  }
  function callBack(dt){
    const v=visit;
    if(!v)return;
    if(v.owner!==run||hidden||death||inRide()||enclosure||bossActive()||distance(p,a)>14){
      visit=null;return;
    }
    v.age+=dt;
    if(dogTimer>0)return;
    const watch=v.kind==="guard";
    const d=distance(p,a);
    if(v.kind==="wait"){
      if(d>9.5||v.age>6.8||!clear(a,p)||(active&&stun<=0&&distance(p,hunter)<7.8)){
        retreat();return;
      }
      if(!listening17())v.released=true;
      const ready=v.released && senses17.held && facing(a)>.59 && field17.cam<0 && scare<=0;
      const before=v.listen;
      v.listen=ready?v.listen+dt:Math.max(0,v.listen-dt*1.65);
      if(before<.39&&v.listen>=.39){
        ambience.sound("rattle",.36,tag,1.23,false,false,{offset:.03,duration:.15});
        rumble17(39,.07,.16);
      }
      if(v.listen>=.92){
        v.kind="friend";v.age=0;
        run.stats.bara=1;
        earn("atHeel17");
        notify("BARA · He’ll stop the next street hunter that catches you.",4.4);
        ambience.sound("sniff",.55,throat,1.19,false,false,{offset:.06,duration:.54});
        rumble17(74,.18,.12);
        saveShift(true);
      }
    }else if((watch&&v.age>1.2)||(v.kind==="friend"&&v.age>1.84)){
      retreat();return;
    }
    const target=watch?hunter:p;
    const away=v.kind==="away";
    const turn=away?v.heading:Math.atan2(target.x-a.x,target.z-a.z);
    const diff=turn-dog.body.rotation.y;
    dog.body.rotation.y+=Math.atan2(Math.sin(diff),Math.cos(diff))*(1-Math.exp(-dt*12));
    ux=Math.sin(dog.body.rotation.y);uz=Math.cos(dog.body.rotation.y);
    if((away&&v.age>.235)||(watch&&distance(a,hunter)>1.55)){
      const ds=dt*(away?8.25:5.8),x=a.x+ux*ds,z=a.z+uz*ds;
      if(blocked(x,z,.32)||tanksSolid(x,z,.32)){visit=null;return}
      a.x=x;a.z=z;
      v.meters=(v.meters||0)+ds;
      if(away&&v.age>1.64){visit=null;return}
    }
    attach();
  }
  function reply(){
    const v=visit;
    if(!v||v.owner!==run||v.kind!=="wait"||dogTimer||hidden||death||field17.cam>=0||scare>0||frontierState.scope||frontierState.slide?.here)return "";
    const cue=bearing(a)+" DOG · ";
    if(stamina<2)return cue+"CATCH YOUR BREATH";
    if(facing(a)<=.59)return cue+"TURN TO LISTEN";
    if(!v.released)return cue+"RELEASE "+control17("KeyC");
    return cue+(v.listen>0?"CALLING "+Math.floor(v.listen/.92*100)+"%":"HOLD "+control17("KeyC")+" TO CALL");
  }
  function settle(t,v){
    const guard=v.kind==="guard",friend=v.kind==="friend",runOff=v.kind==="away"&&v.age>.235;
    const k=friend?1:Math.min(1,v.listen);
    const stride=v.meters||0,move=runOff||guard&&v.age<.58;
    const bow=move?0:friend?.68:Math.sin(t*2.8)*.074+.14;
    a.y=move?-.021-.023*Math.cos(stride*4*pi/2.84):-.163*bow;
    dog.contact.position.y=.018-a.y;dog.contact.material.opacity=.9;
    dog.head.position.y=guard?1.21:1.305-.044*Math.cos(t*3);
    dog.head.rotation.x=guard?-.11:-.16+.12*k;
    dog.head.rotation.z=guard?0:(k*.28+.095)*Math.sin(2.9*v.age);
    dog.jaw.rotation.x=guard?.33:-.099+.028*Math.sin(t*9);
    dog.token.rotation.x=move?.41*Math.sin(stride*4):0;
    dog.token.rotation.z=.12*Math.sin(v.age*7);
    dog.tail.rotation.x=guard?.125:.2+.43*k;
    dog.tail.rotation.y=(.12+.6*k)*Math.sin(t*(friend?12:5.5));
    for(let i=0;i<2;i++)dog.ears[i].rotation.set(guard?-.78:-.105,i?-.11:.11,(i?1:-1)*(.13+.28*k));
    for(let i=0;i<4;i++)houndPose17.frame(dog.legs,hocks,pads,i,move,stride,a.y,bow,0);
  }
  function start(at){
    visit=null;
    a.set(at.x,0,at.z);
    face(p);bait=false;
    state="track";age=travel=paw=flight=0;
    plant=run.difficulty==="easy" ? .52:run.difficulty==="hard" ? .29 : .41;
    speed=run.difficulty==="easy" ? 11.9:run.difficulty==="hard" ? 14.6:13.4;
    dogTimer=3.6;
    dogNext=time+35+Math.random()*20;
    nextEvent=Math.max(nextEvent,time+9);
    attach();
    ambience.sound("sniff",.71,throat,.74);
    cue(5,1.27);
  }
  function step(n){
    const x=a.x+ux*n,z=a.z+uz*n;
    if(blocked(x,z,.29))return false;
    a.x=x;a.z=z;
    travel+=n;attach();
    return true;
  }
  function land(clean){
    state="land";age=0;
    dogTimer=.54;
    ambience.sound("hoof",.42,print(.74,-.24),1.14);
    ambience.sound("soil1",.29,print(.67,.24),1.15,false,false,
      {offset:.02,delay:.047,duration:.16,contact:true});
    if(!clean)return;
    if(bait){
      run.stats.dogLures=(run.stats.dogLures||0)+1;
      offer();
      if(time>messageUntil)notify(visit?"The dog looks back. Call him or run.":"It took the bait. Move!",2);
      return;
    }
    const across=Math.abs((p.x-tx)*uz-(p.z-tz)*ux);
    if(across>=1.25 && distance(p,a)<8){
      stamina=Math.min(100,stamina+8);
      if(stamina>23)winded=false;
      run.stats.dogSlips=(run.stats.dogSlips||0)+1;
      earn("looseLead17");
      offer();
      rumble17(54,.085,.14);
      if(time>messageUntil)notify(visit?"He’s waiting. Call him or run.":"Clear of its teeth. Keep moving.",2);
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
        const near=Math.round(paw/1.42)%2;
        const z=(near?.628:-.628)+.256+paw-travel;
        ambience.sound(near?"sole1":"sole3",.34,print(z,-.26),near?1.24:1.11,false,false,
          {offset:.03,duration:.139,contact:true});
        ambience.sound("snap",.075,print(z+.23,.25),near?1.56:1.43,false,false,
          {offset:.241,duration:.063,delay:.022,contact:true});
        paw+=1.42;
      }
      if(d-length<=6.351){
        state="set";age=0;
        tx=target.x;tz=target.z;lastX=p.x;lastZ=p.z;
        reach=T.MathUtils.clamp(d-length+2.15,4,8.5);
        dogTimer=Math.max(dogTimer,2.1);
        attach();
        ambience.sound("rattle",.62,tag,1.28,false,false,{duration:.36,contact:true});
        rumble17(90,.18,.34);
      }
      return;
    }
    let left=dt;
    if(state==="set"){
      if(age<plant){lastX=p.x;lastZ=p.z;return}
      left=age-plant;
      state="leap";age=0;
      attach();
      ambience.sound("snap",.67,throat,.93,false,false,{duration:.48,contact:true});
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
    const guest=visit&&visit.owner===run&&mode==="play"&&!hidden&&!death;
    dog.body.visible=!menu && (dogTimer>0||!!guest);
    if(!dog.body.visible)return;
    if(!dogTimer&&guest){settle(t,visit);return}
    const running=state==="track";
    const jump=state==="leap"?Math.min(1,flight/reach):0;
    const arc=4*jump*(1-jump);
    const load=state==="set"?Math.min(1,age/plant*1.5)
      :state==="land"?1-T.MathUtils.smoothstep(age,.09,.48):state==="leap"?1-arc:0;
    const cycle=travel*2*pi/2.84;
    const y=(running?-.021-.023*Math.cos(cycle*2):0)+arc*.39-.163*load;
    a.y=y;
    dog.contact.position.y=.018-y;
    dog.contact.material.opacity=.97-.55*arc;
    dog.head.position.y=1.22-load*.127+arc*.04;
    dog.head.rotation.x=load*.24+arc*(jump-.49)*.9;
    dog.head.rotation.z=Math.sin(t*12)*(running ? .108:.018);
    const gather=T.MathUtils.smoothstep(age,0,plant);
    const aim=state==="set"?gather:state==="leap"?1:state==="land"?load:0;
    dog.jaw.rotation.x=running?-.081+.038*Math.sin(cycle*2):
      state==="land"?-.125+.135*(1-load):
      -.086+aim*.51-.55*T.MathUtils.smoothstep(jump,.51,.76);
    // One ear turns towards a lure first. Both pin back on commitment.
    for(let i=0;i<2;i++){
      const ear=dog.ears[i];
      ear.rotation.x=-.12-.88*aim+(running?.093*Math.cos(cycle+i):0);
      ear.rotation.z=(i?1:-1)*(-.055-.23*aim);
      ear.rotation.y=running&&bait?(i?.24:-.47):.09*(i?1:-1);
    }
    dog.token.rotation.x=running?.54*Math.sin(cycle*2):-.4*aim+.31*arc;
    dog.token.rotation.z=running?.34*Math.sin(cycle):.22*Math.cos(16*age)*load;
    dog.tail.rotation.y=(running?.23:.12)*Math.sin(cycle+1.4)-.084*aim;
    dog.tail.rotation.x=.49*arc-.29*load+(running?.092*Math.sin(cycle):0);
    for(let i=0;i<4;i++)houndPose17.frame(dog.legs,hocks,pads,i,running,travel,y,load,arc);
  }
  return {start,tick,render,prompt,callBack,reply,ward,get state(){return state},get threat(){return dogTimer>0&&state!=="land"}};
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
  if (run.stats.bara || senses17.goal || time < dogNext || scare > 0 || dist < 15 || grace > 0 || ambush > 0)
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
