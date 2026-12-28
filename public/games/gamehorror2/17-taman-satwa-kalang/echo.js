"use strict";
// Three witnesses, each with a different rule for opening the shutter.
wings.forEach(compact);
const witnesses = [
  {
    x: -62,
    z: -125,
    label: "Utility pole",
    rule: "Hold still and aim until the bar fills",
    note: "“They told me to write down the names of the missing. I found just one name, written over and over.”",
  },
  {
    x: -60,
    z: -60,
    label: "Tiger junction",
    rule: "Aim when its eyes are closed",
    note: "“Keeper 18 brings the same photo every night. On the back is tomorrow’s date.”",
  },
  {
    x: 20,
    z: 20,
    label: "Reptile junction",
    rule: "Back away while aiming",
    note: "“Listen. That phone remembers your voice. Answer again and you’ll be the one waiting on the other end.”",
  },
];
let witness,
  nearEcho = -1,
  focusTime = 0,
  echoReady = false;
function nextWitness() {
  return closest(witnesses.filter((w, i) => !run.traces.includes(i)));
}
function makeWitness() {
  const coat = surface(0x394944),
    rusty = surface(0x98502c),
    eyes = new T.MeshBasicMaterial({ color: 0xff421d });
  const root = groupIn(scene),
    head = groupIn(root),
    coatRig = groupIn(root),
    gaze = groupIn(head),
    arms = [],
    elbows = [],
    wrists = [];
  head.position.y = 2.12;
  profile(
    coatRig,
    coat,
    [
      [0.22, 0.44, 0.33],
      [0.34, 0.45, 0.33],
      [1.02, 0.24, 0.16],
      [1.42, 0.25, 0.18],
      [1.78, 0.35, 0.22],
      [1.89, 0.26, 0.17],
      [1.92, 0.09, 0.12],
    ],
    (v, a, i) => {
      v[2] += 0.021 * Math.sin(a * 13);
      if (!i) v[1] += 0.09 * Math.sin(9 * a);
    },
    36,
  );
  for (let y = 0.58; y < 1.8; y += 0.17)
    mass(coatRig, rusty, 0.01, y, y < 0.93 ? 0.26 : 0.19, 0.019, 0.018, 0.012);
  mass(head, coat, 0, 0.03, -0.06, 0.26, 0.34, 0.26);
  const mask = groupIn(head, 0, 0.021, 0.11);
  mask.scale.set(2.05, 1.95, 1.94);
  const face = portrait17(mask, 8, 0xd4c6ac, 17);
  for (let s of [-1, 1]) {
    mass(gaze, eyes, s * 0.064, 0.02, 0.291, 0.012, 0.013, 0.006);
    sinew(
      head,
      coat,
      [
        [s * 0.068, 0.236, 0.17],
        [s * 0.169, 0.135, 0.204],
        [s * 0.178, -0.02, 0.17],
        [s * 0.107, -0.199, 0.101],
        [0, -0.225, 0.081],
      ],
      [0.051, 0.065, 0.047, 0.051, 0.034],
    );
    sinew(
      coatRig,
      coat,
      [
        [s * 0.083, 1.898, 0.063],
        [s * 0.195, 1.819, 0.147],
        [s * 0.061, 1.52, 0.19],
      ],
      [0.063, 0.05, 0.012],
    );
    mass(coatRig, coat, s * 0.289, 1.752, 0, 0.122, 0.125, 0.126);
    sinew(
      head,
      horn,
      [
        [s * 0.14, 0.13, 0.02],
        [s * 0.27, 0.38, -0.09],
        [s * 0.19, 0.61, 0],
      ],
      [0.068, 0.04, 0.002],
    );
    let arm = groupIn(root);
    arm.position.set(s * 0.3, 1.74, 0);
    arms.push(arm);
    const elbow = groupIn(arm, s * 0.11, -0.42, -0.047);
    const wrist = groupIn(elbow, 0, -0.47, 0.106);
    elbows.push(elbow);
    wrists.push(wrist);
    sinew(
      arm,
      coat,
      [
        [0, 0, 0],
        [s * 0.064, -0.186, -0.03],
        [s * 0.11, -0.42, -0.047],
      ],
      [0.12, 0.112, 0.094],
    );
    mass(elbow, coat, 0, 0, 0, 0.094, 0.106, 0.098);
    sinew(
      elbow,
      coat,
      [
        [0, 0, 0],
        [0, -0.145, 0.038],
        [0, -0.396, 0.092],
        [0, -0.478, 0.106],
      ],
      [0.093, 0.101, 0.066, 0.081],
    );
    sinew(
      elbow,
      rusty,
      [
        [0, -0.427, 0.095],
        [0, -0.446, 0.1],
        [0, -0.454, 0.102],
      ],
      [0.074, 0.079, 0.078],
      10,
      4,
    );
    mass(wrist, chalk, 0, -0.083, 0.006, 0.073, 0.128, 0.047);
    sinew(
      wrist,
      chalk,
      [
        [-s * 0.044, -0.063, 0.019],
        [-s * 0.094, -0.13, 0.046],
        [-s * 0.077, -0.178, 0.089],
      ],
      [0.027, 0.022, 0.013],
      7,
      5,
    );
    for (let j = 0; j < 4; j++) {
      const a = s * (j - 1.5),
        drop = 0.355 - 0.044 * Math.abs(j - 1);
      sinew(
        wrist,
        chalk,
        [
          [a * 0.027, -0.129, 0.012],
          [a * 0.038, -0.211, 0.031],
          [a * 0.043, -drop, 0.074],
          [a * 0.037, -drop - 0.049, 0.138],
        ],
        [0.021, 0.018, 0.013, 0.004],
        6,
        6,
      );
      mass(wrist, chalk, a * 0.038, -0.21, 0.031, 0.019, 0.022, 0.02);
      sinew(
        wrist,
        rusty,
        [
          [a * 0.037, -drop - 0.04, 0.125],
          [a * 0.035, -drop - 0.054, 0.15],
          [a * 0.032, -drop - 0.048, 0.171],
        ],
        [0.009, 0.007, 0.001],
        5,
        3,
      );
    }
    compact(wrist);
    compact(elbow);
    compact(arm);
  }
  compact(coatRig);
  // Keep the eye lights separate so the shutter puzzle is readable.
  head.remove(gaze);
  compact(head);
  head.add(gaze);
  glow(0, 1.4, -0.35, 0x69bbae, 4, 0.45, root);
  return { root, head, gaze, arms, elbows, wrists, coatRig, face };
}
function poseWitness(w, t, i, open) {
  let model = (witness ??= makeWitness());
  let { root, head, gaze, arms } = model;
  root.visible = true;
  const beat = reduce ? 0 : Math.sin(t * 1.83 + i * 1.1);
  const reaction = nearEcho === i ? T.MathUtils.smoothstep(focusTime, 0, 1) : 0;
  const reach = i === 2 ? 0.65 + 0.35 * reaction : reaction;
  root.position.set(w.x, 0.044 + 0.042 * beat, w.z);
  root.rotation.y = Math.atan2(cam.position.x - w.x, cam.position.z - w.z);
  // The three stills have different physical tells. Keep the pupil lights
  // unobstructed even with the arm raised and preserve the shutter window.
  model.coatRig.rotation.z = 0.016 * beat - 0.024 * reach;
  head.rotation.z =
    0.09 * beat + [0.22, -0.32, 0.53][i] * (1 - 0.65 * reaction);
  head.rotation.x = 0.086 * beat + 0.147 * reaction;
  head.rotation.y = reduce ? 0 : 0.1 * Math.sin(t * 1.22) * (1 - reaction);
  gaze.visible = open;
  const near = distance(cam.position, w) < 7;
  model.face.detail(near);
  if (near)
    model.face.express(
      open ? 0 : 1,
      reduce ? 0 : 1.7 + 1.46 * beat + 3.4 * reaction,
      0,
    );
  for (let j = 0; j < 2; j++) {
    const side = j ? 1 : -1,
      arm = arms[j],
      elbow = model.elbows[j],
      wrist = model.wrists[j];
    const intent = j ? reach : i === 1 && !open ? 0.65 : reaction * 0.33;
    arm.rotation.x = -0.16 - 0.87 * intent + 0.117 * side * beat;
    arm.rotation.z = side * (0.12 + 0.099 * intent);
    elbow.rotation.x = -0.23 - 0.38 * intent - 0.12 * beat;
    wrist.rotation.set(
      -0.16 - 0.26 * intent,
      side * (0.25 + 0.3 * intent),
      side * 0.103 * beat,
    );
    if (i === 0 && j === 1) wrist.rotation.x -= 0.75 * reaction;
  }
}
const focusSpot17=new T.Vector3();
function focusCue17(){
  $("finder").classList.toggle("exposed17",echoReady);
  $("photo").classList.toggle("exposed17",echoReady);
}
function hideEcho() {
  if (witness) witness.root.visible = false;
  $("finder").hidden = true;
  nearEcho = -1;
  focusTime = 0;
  if(echoReady){echoReady=false;focusCue17()}
}
function echoFrame(dt, dx, dz) {
  if (!run.phone || run.traces.length === 3 || hidden || enclosure || death || field17.cam>=0) {
    if (nearEcho !== -1) hideEcho();
    return;
  }
  let w = nextWitness(),
    dist = distance(w, p);
  if (dist > 15 || !clear(p, w)) {
    if (nearEcho !== -1) hideEcho();
    return;
  }
  let i = witnesses.indexOf(w);
  if (nearEcho !== i) {
    hideEcho();
    nearEcho = i;
    $("finder").dataset.plate="18 / 0"+(i+1);
    ambience.sound("bisik", 0.53, w, 0.72);
    if (!events.has("witness" + i)) {
      grace = Math.max(grace, 4);
      events.add("witness" + i);
    }
  }
  let point = focusSpot17.set(w.x,1.74,w.z).project(cam);
  let aimed =
    point.z < 1 &&
    point.z > 0 &&
    Math.abs(point.x) < 0.32 &&
    Math.abs(point.y) < 0.38;
  let open = i !== 1 || time % 4 < 1.8;
  let correct =
    i === 0
      ? Math.hypot(dx, dz) < .12*dt
      : i === 1
        ? !open
        : dx * Math.sin(yaw) + dz * Math.cos(yaw) > dt;
  if (!aimed || dist < 2) focusTime = 0;
  else if (correct) focusTime = Math.min(1, focusTime + dt * 1.05);
  else if (i === 1 || focusTime < 1) focusTime = 0;
  if(echoReady!==(focusTime>=1)){
    echoReady=focusTime>=1;
    focusCue17();
    if(echoReady)rumble17(36,.08,.11);
  }
  hideElement17($("finder"),false);
  const width=Math.round(focusTime*100)+"%";
  if($("focusbar").style.width!==width)$("focusbar").style.width=width;
  showText17($("instruction"),echoReady
    ? (mobile&&!pad17.using?"TAP PHOTO NOW":"[ "+control17("KeyF")+" ] TAKE PHOTO NOW")
    : dist < 2
      ? "Too close · back up"
      : !aimed
        ? bearing(w) + " Center the dot on the witness"
        : w.rule + (i === 1 ? (open ? " · OPEN" : " · CLOSED") : ""));
}
// Develop a single frame at shutter time. Store three small portraits only
// in the active save. The channel still works with older, text-only traces.
function platePortrait17(i){
  if(!witness?.root.visible || lostView17)return;
  try{
    const src=renderer.domElement;
    cinema17.draw();
    const w=witnesses[i],a=focusSpot17.set(w.x,1.78,w.z).project(cam);
    if(!(a.z>0&&a.z<1))return;
    const s=Math.min(src.height,src.width*1.25,
      Math.max(src.height*.24,src.height*cam.projectionMatrix.elements[5]*1.12/distance(w,p)));
    const x=Math.max(0,Math.min(src.width-s*.8,(1+a.x)*src.width*.5-s*.4));
    const y=Math.max(0,Math.min(src.height-s,(1-a.y)*src.height*.5-s*.48));
    const c=document.createElement("canvas");c.width=144;c.height=180;
    const ctx=c.getContext("2d");
    ctx.imageSmoothingQuality="high";
    ctx.drawImage(src,x,y,s*.8,s,0,0,c.width,c.height);
    const img=c.toDataURL("image/jpeg",.69);
    if(img.length<24000)(run.plates17??=[])[i]=img;
  }catch{/* The witness statement is available even without a canvas readback. */}
}
const words18=["TAP","TWICE","FIRST"];
function witnessSheet17(){
  if(!run.traces.length)return "";
  let html='<section id="proof18"><h3>Channel 18 <em> / Contact sheet</em></h3>'+
    '<p>Turn each negative over. The writing is on the back.</p>';
  for(const i of [...run.traces].sort()){
    const src=run.plates17?.[i],w=witnesses[i];
    const shot=typeof src==="string"&&src.length<24000&&/^data:image\/jpeg;base64,[a-zA-Z0-9+/=]+$/.test(src)
      ? '<img src="'+src+'" alt="'+w.label+' witness">':'<i>0'+(i+1)+'</i>';
    html+='<article><button data-print="'+i+'" aria-pressed="false">'+shot+
      '<span>TURN OVER</span></button><p><b>Negative 0'+(i+1)+' · '+w.label+'</b><br>'+w.note+'</p></article>';
  }
  return html+'<p id="text18" aria-live="polite"></p></section>';
}
function bindPlates17(){
  const root=$("proof18");
  if(!root)return;
  function show(){
    $("text18").textContent=run.read18===7
      ? run.answered18?"Two taps. A third came back.":run.loop?"“Tap twice first.” You turn the receiver over. The wire has been cut.":"“Tap twice first.” Someone wants you to answer the west phone."
      : "";
  }
  for(const b of root.querySelectorAll("[data-print]")){
    const i=Number(b.dataset.print);
    const flip=on=>{
      b.setAttribute("aria-pressed",String(on));
      b.querySelector("span").textContent=on?words18[i]:"TURN OVER";
    };
    flip(!!(run.read18 & (1<<i)));
    b.onclick=()=>{
      const read=b.getAttribute("aria-pressed")==="false";
      flip(read);
      ambience.paper("contact");
      if(read&&!(run.read18&(1<<i))){
        run.read18=(run.read18||0)|(1<<i);
        show();
        saveShift(true);
      }
    };
  }
  show();
}
function captureWitness() {
  if (!echoReady)
    return notify("Keep aiming at the witness until the focus bar fills.", 2);
  let i = nearEcho;
  platePortrait17(i);
  run.traces.push(i);
  animateHand();
  rumble17(55,.16,.1);
  hideEcho();
  ambience.sound("saklar", 0.56, null, 1.3);
  effect(radioFX);
  stun = 6;
  grace = 7;
  cool = 0;
  if (run.traces.length === 3) {
    earn("negative");
    notify(
      "Three negatives. Check Log → Notes before returning to the west phone.",
      6,
    );
  } else notify(witnesses[i].note, 6);
  saveShift(true);
}

// A working payphone. The housing, dial and bakelite grip each take one
// batch. The handset is built only if the player comes to the west tracks.
const line18=(()=>{
  let root,dial,grip,lens,flare,last,answered;
  const desk=northSites[3];
  const dark=0x122221,black=0x0e1518,iron=0x585452,brass=0xcb9553,
    red=0xa42813,ivory=0xe0c698,teal=0x1f5047;
  function make(){
    root=groupIn(scene,desk.x,0,desk.z);
    root.name="West telephone";
    gateworks17.hardware(root,(b,r)=>{
      // Red canopy posts, stamped plate, coin return and the two brass forks.
      for(const k of [-1,1]){
        b(red,k*.74,1.22,.33,.14,2.45,.31);
        b(0xd34e2a,k*.712,1.21,.495,.03,2.45,.02);
        b(dark,k*.74,.14,.32,.18,.28,.36);
        b(brass,k*.738,.307,.334,.156,.041,.332);
        b(red,k*.74,2.371,.52,.136,.242,.18);
      }
      b(dark,0,2.387,.55,1.596,.111,.08);
      b(0xffd880,0,2.379,.598,1.402,.041,.018);
      b(dark,0,1.341,.538,1.215,1.126,.09);
      b(teal,0,1.35,.591,1.144,1.025,.026);
      b(brass,0,1.328,.61,.025,1.001,.014);
      b(brass,0,1.832,.614,1.12,.022,.015);
      b(brass,0,.865,.61,1.116,.029,.016);
      for(const k of [-1,1]){
        for(const j of [1.799,.91,1.174])r(iron,k*.53,j,.618,.035,.021,0,true);
        for(let j=0;j<4;j++)b(black,.246+j*.057,1.692+k*.022,.607,.033,.026,.016);
        b(brass,-.31,1.473+k*.177,.667,.18,.03,.17);
        b(iron,-.3,1.47+k*.177,.722,.076,.05,.047);
      }
      b(black,.171,1.69,.615,.105,.18,.021);
      b(brass,.171,1.69,.633,.064,.144,.019);
      b(black,.171,1.69,.645,.013,.095,.013);
      for(let k=0;k<4;k++)b(black,.282,1.035-k*.033,.622,.265,.014,.013);
      r(brass,-.103,1.696,.633,.121,.065,0,true);
      r(black,.275,1.34,.635,.461,.057,0,true);
      b(dark,0,.69,.429,1.25,.09,.26);
      b(iron,0,.647,.56,1.25,.041,.035);
      // Fixed U-shaped armoured lead from the hook to the base.
      let x=-.362,y=1.243;
      for(let j=1;j<=26;j++){
        const t=j/26;
        const xx=-.362+.301*t-.082*Math.sin(2*pi*t),yy=1.243-.293*t-.582*Math.sin(pi*t);
        r(j%2?black:iron,(x+xx)*.5,(y+yy)*.5,.729,.031,Math.hypot(xx-x,yy-y)+.008,-Math.atan2(xx-x,yy-y));
        x=xx;y=yy;
      }
    });
    grip=gateworks17.hardware(root,(b,r)=>{
      b(black,0,0,.029,.093,.421,.084);
      b(0x374141,0,0,.069,.058,.384,.014);
      b(dark,0,0,.077,.031,.314,.006);
      for(const s of [-1,1]){
        r(black,0,s*.216,0,.174,.114,0,true);
        r(iron,0,s*.216,.047,.158,.033,0,true);
        r(black,0,s*.216,.066,.142,.021,0,true);
        for(let j=-1;j<=1;j++)b(0x393835,0,s*.216+j*.029,.079,.091,.011,.008);
      }
    });
    grip.position.set(-.35,1.469,.739);
    dial=gateworks17.hardware(root,(b,r)=>{
      r(iron,0,0,0,.409,.02,0,true);
      r(brass,0,0,.017,.37,.02,0,true);
      r(black,0,0,.03,.203,.017,0,true);
      r(ivory,0,0,.043,.158,.009,0,true);
      for(let j=0;j<10;j++){
        const a=.13+j*.563;
        const x=.142*Math.cos(a),y=.142*Math.sin(a);
        r(iron,x,y,.028,.07,.011,0,true);
        r(black,x,y,.036,.053,.007,0,true);
      }
    });
    dial.position.set(.275,1.34,.684);
    const tag=keepsakes17.label(root,"WEST  /  18","AFTER HOURS  •  02.00",1.083,.618,.392,.141);
    tag.position.x=-.296;
    const pin=keepsakes17.label(root,"017","NIGHT",0,.056,.124,.057);
    dial.add(pin);
    lens=new T.Mesh(new T.SphereGeometry(.047,10,6),new T.MeshBasicMaterial());
    lens.position.set(-.103,1.696,.679);root.add(lens);
    flare=glow(-.103,1.696,.742,0xff6228,.597,.32,root);
  }
  function prepare(id){
    if(id!=="relay")return;
    if(!replayClip){
      answered=!!run?.answered18;
      try{localStorage.setItem("kalang.called",JSON.stringify(answered))}catch{}
    }else answered??=readLocal("kalang.called");
    cuts.relay=answered===true?["call","face","wait18"]:["call","face"];
  }
  function frame(t,menu,name,elapsed){
    const near=(!menu||!!name)&&(cam.position.x-desk.x)**2+(cam.position.z-desk.z)**2<27**2;
    if(!near){if(root)root.visible=false;return}
    if(!root)make();
    root.visible=true;
    const lifting=name==="dial18",here=name==="wait18"||name==="child18";
    const joined=name?here:!!run?.loop;
    const u=lifting?elapsed:t%3.6;
    const taps=lifting?(u<.85?.39:u<1.91?1.06:2.6):(u<.655?.37:.94);
    const move=!joined?Math.max(0,1-Math.abs(u-taps)*4.8):0;
    lens.material.color.setHex(joined?0x84ffcb:move>.1?0xffdb85:0x8c2c15);
    flare.material.opacity=move*.81;
    grip.rotation.z=reduce?0:.078*move;
    grip.position.y=1.469+grip.rotation.z*.11;
    dial.rotation.z=!reduce&&lifting?-1.77*Math.sin(pi*Math.min(u/2.34,1))**2:0;
    if(here){
      negative17.handset(t,elapsed,name==="wait18");
      last=true;
    }else off();
  }
  function off(){
    if(last){negative17.reset();last=false}
  }
  function sound(name){
    if(name==="dial18"){
      ambience.strike("knock",.49,.39,.86,null,-.14);
      ambience.strike("knock",.47,1.06,1.08,null,-.14);
      ambience.strike("knock",.44,2.6,.71,null,.55);
    }
    if(name==="wait18")ambience.strike("bell",.23,1.88,1.05,null,-.43);
  }
  return {prepare,frame,sound,off};
})();
badges.west18=["A Third Knock","Hear the reply at the west phone."];
shots.dial18=[-99.42,1.61,-156.82,-99.98,1.48,-157.32,-100,1.452,-158.33,
  "You tap twice. The third knock comes from behind you."];
shots.child18=[-100.18,1.6,-157.67,-99.72,1.18,-156.21,-99.74,.915,-154.56,
  "“Ratri said if I got lost, I should wait by the phone.”"];
shots.wait18=[-99.28,1.18,-155.04,-99.09,1.04,-154.28,-99.67,1.17,-157.78,
  "“I remember this part. This time I’ll wait with you.”"];
cuts.line18=["dial18","child18"];

function answerAgain() {
  sheet(
    "02.00 / CHANNEL 18",
    "Your voice on the other end",
    "<p>“I can’t go home until someone takes my place.”</p><p>Connect the three witness recordings to unlock a new choice at the gate. The voice on the phone will follow your footsteps.</p>",
    [
      ...(run.read18===7?[["TAP TWICE FIRST",()=>{
        run.answered18=run.loop=true;
        run.pin="main";
        earn("west18");
        saveShift(true);
        beginFilm("line18");
      }]]:[]),
      [
        "CONNECT",
        () => {
          run.loop = true;
          run.pin = "main";
          resume();
          effect(radioFX);
          fright(6, 0.72);
          saveShift(true);
          notify("Channel open. Choose who takes phone duty at the gate.", 6);
        },
      ],
      ["HANG UP", resume],
    ],
  );
}

// Keep the sunrise isolated to the final shot. Restore the night on skip too.
const morning = new T.Color(0xf8be88),
  nightSky = scene.background.clone(),
  blueMoon = moon.color.clone();
function gateScene(open, light) {
  wings[0].position.x = -open * 4.75;
  wings[1].position.x = open * 4.75;
  gatePlate.position.x = -open * 4.75;
  scene.background.copy(nightSky).lerp(morning, light);
  scene.fog.color.copy(scene.background);
  moon.color.copy(blueMoon).lerp(morning, light);
  moon.intensity = 1.13 + light * 3.1;
  hemi.intensity = 0.58 + light * 1.44;
  if (light > 0.25) {
    rain.visible = false;
    flashStorm.intensity = 0;
  }
}
