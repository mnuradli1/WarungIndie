"use strict";
const audio = ["malam", "terkam", "buru", "rayap", "ratap", "rantai"].map(
  (n) => new Audio(n + ".mp3"),
);
let [night, cry, breath] = audio,
  muted = false;
audio.push(...storyAudio, ...Object.values(fxBank));
night.loop = breath.loop = true;
night.volume = 0.42;
cry.volume = 0.46;
breath.volume = 0;
function play(a) {
  if(!a.muted)a.play().catch(() => {});
}
function roar(rate = 1) {
  cry.pause();
  cry.currentTime = 0;
  cry.playbackRate = rate;
  play(cry);
}
$("sound").onclick = () => {
  config.quiet = !muted;
  applySettings();
};
let technician = false;
let evidence = false;
const surgery = { x: 0, z: -78.32 };
let hasPass = false,
  mode = "title",
  p = {},
  hunter = {},
  yaw = 0,
  pitch = 0,
  time = 0,
  clock = 0,
  step = 0,
  stamina = 100,
  cool = 0,
  hidden = false,
  hideTime = 0,
  stun = 0,
  active = false,
  grace = 0,
  target,
  think = 0,
  scare = 0,
  kind = 0,
  events = new Set(),
  messageUntil = 0,
  death = false,
  keys = {},
  joyX = 0,
  joyY = 0,
  drag,
  stickId,
  dragX,
  dragY;
const mobile = matchMedia("(pointer:coarse)").matches;
let reduce = matchMedia("(prefers-reduced-motion: reduce)").matches;
const count = () => relays.filter((a) => a.done).length;
const title = desk17.title();
// Let the OS deliver a tap and show the next screen before starting
// another slice of background scenery. Holding or dragging can't starve it.
let ticketUntil17=0;
function ticketInput17(){
  if(!playingShift&&(mode==="title"||mode==="book"))ticketUntil17=performance.now()+85;
}
$("screen").addEventListener("pointerdown",ticketInput17,{capture:true,passive:true});
$("screen").addEventListener("pointerup",ticketInput17,{capture:true,passive:true});
function page(name, html, buttons) {
  endMonitor();
  relayVoice17.interrupt();
  rollCall17.clear(enclosure);
  if (playingShift && mode === "play" && !death) saveShift(name === "pause");
  mode = name;
  $("card").className = "";
  // Reset scroll once, after laying out the new ticket and its actions.
  $("card").innerHTML = html;
  $("screen").className =
    name === "book"
      ? "log"
      : name === "map"
        ? "map"
        : name === "title"
          ? "front"
          : "";
  for (let [label, fn] of buttons) {
    let btn = document.createElement("button");
    btn.textContent = label;
    btn.onclick = fn;
    if (label === buttons[0][0]) btn.className = "primary";
    $("card").append(btn);
  }
  desk17.page(name);
  if(name==="book")ticketInput17();
  $("hud").hidden = true;
  $("rainGlass").hidden = true;
  document.body.classList.remove("nv");
  $("screen").hidden = false;
  $("card").scrollTop = 0;
  $("sound").hidden = name === "book" || name === "map" || name === "panel";
  keys = {};
  thumbs17.listen=thumbs17.run=null;
  resetStick();
  drag = null;
  document.exitPointerLock?.();
  stopTape();
  audio.forEach((a) => a.pause());
  ambience.halt();
  if (name==="book"||name==="map") ambience.paper($("difficulty17")?"ticket":"log");
}
function home() {
  if (playingShift) saveShift(true);
  dreadClear();
  clearWeathering();
  playingShift = false;
  practiceShift = false;
  hideEcho();
  page(
    "title",
    title +
      '<p>' +
      (saved.has("true")
        ? "Ratri went home. Who's still knocking?"
        : hasEnding()
          ? "You made it out. Why is the gate locked from the outside?"
          : "Every animal is locked in.<br>So what's walking around out there?") +
      "</p>",
    homeActions(),
  );
  if(checkpoint&&transientSlots17.has(currentSlot)){
    const flag=document.createElement("strong");
    flag.textContent="THIS TAB ONLY";
    flag.className="transient17";
    $("card").querySelector(".primary i").replaceWith(flag);
  }
  const q=checkpoint?.notes?.route;
  if(q?.mode==="campaign" && chapters[q.chapter]) {
    $("card").querySelector("p").textContent=chapterLabel(q.chapter)+" · "+chapters[q.chapter][1]+
      " / "+formatRouteTime(checkpoint.time);
    const stub=$("card").querySelector(".primary i");
    if(stub)stub.textContent="RE-ENTRY";
  }
}
function help(){handbook17.open(false)}
function notify(msg, d = 3.6) {
  $("note").classList.toggle("dialHint", /^(Compass|Kompas) ·/.test(msg));
  $("note").textContent = msg;
  messageUntil = time + d;
}
function start(retry, data = null, level = "normal") {
  const retryRoad=retry && run?.route?.mode==="campaign" && run.route.chapter>0
    ? junction17() : null;
  quickCycle17 = false;
  chargeReadUntil = 0;
  borrowed17.reset();
  senses17.reset();
  spoor17.reset();
  playingShift = true;
  signature = "";
  hideEcho();
  resetPens(retry);
  resetStory(retry);
  breath.volume = 0;
  if (!retry) {
    time = 0;
    relays.forEach((r) => delete r.circuit);
    resetThreats();
    ambience.reset();
    events.clear();
    evidence = false;
    hasPass = false;
    relays.forEach((a) => setRelay(a, false));
    if (data) loadShift(data);
  }
  $("note").textContent = $("hint").textContent = "";
  // Centre a tall view between the brass bell and Ratri, not on the bell alone.
  p = fieldMode==="campaign"&&cam.aspect<.86 ? {x:-5.46,z:61.96} : { x: expedition ? -5 : 0, z: 62 };
  yaw = pitch = step = cool = stun = scare = think = 0;
  uvLightUntil = 0;
  gait17.reset();
  winded = false;
  stamina = 100;
  death = hidden = false;
  active = !!count();
  dogTimer = 0;
  dogNext = time + 18 + Math.random() * 10;
  species = spawnOrder[count() - 1] ?? 0;
  ambush = charge = 0;
  watching = false;
  nextEvent = time + 9 + Math.random() * 10;
  hunter = { x: 20, z: 20 };
  rules17(level,retry,data);
  grace = duty17.grace;
  if (retryRoad) p={x:retryRoad.x,z:retryRoad.z};
  else if (retry && count() === 6) {
    p = { x: -20, z: 20 };
    yaw = -pi / 2;
  }
  if (data)
    fieldMode = run.plus
      ? "plus"
      : run.nightmare
        ? "nightmare"
        : expedition
          ? "expedition"
          : technician
            ? "technician"
            : "classic";
  if (data) {
    p = { x: data.road[0], z: data.road[1] };
    if (blocked(p.x, p.z)) p = { x: 0, z: 62 };
  }
  messageUntil=0;
  relayVoice17.reset();
  kitReset(retry, data);
  resetExpansion();
  resetFrontier();
  chronicleReset(retry, data);
  campaignReset(retry, data);
  dreadReset(retry, data);
  resetWeathering();
  ecosystem.reset();
  fieldHands.reset();
  resetField();
  tanksReset();
  openingReset();
  memory17.reset();
  predatorsReset();
  trialReset();
  if (retryRoad || data) {
    if (!visitorCanWalk(p.x,p.z)) {
      const safe=junction17();
      p={x:safe.x,z:safe.z};
    }
    if(run.route.mode==="campaign"){
      const [goal]=objective();
      yaw=Math.atan2(p.x-goal.x,p.z-goal.z);
    }
  }
  if ((retry || data) && active) spawn(39);
  saveShift(true);
  if (!data && !retry && run.route?.mode === "campaign") rememberChapter();
  if (data) {
    if (run.route.mode==="campaign" && run.route.pendingCall && nightLine[run.route.chapter])
      return routeBrief();
    resume();
    const m=missionReadout();
    notify(m.action + " · " + m.sector + " · " + Math.ceil(distance(p,m.goal)) + " m",5);
    return;
  }
  if (retry && config.assist && !run.nightmare && run.deaths >= 2) {
    grace = 18;
    run.bag.bandages = Math.max(1, run.bag.bandages);
  }
  if (retry) {
    resume();
    if(retryRoad) notify("Back at the junction. "+missionReadout().action,4);
  }
  else beginFilm(campaignIntro());
  if (run.route.mode === "campaign") return;
  if (run.route.mode === "vigil") return notify("Clear all five field stations. Track them in Log → Field stations.",6);
  notify(
    retry
      ? expedition
        ? "Secured enclosures stay locked."
        : "Powered relays stay on."
      : expedition
        ? "Enter any six enclosures. Find the yellow terminal in each."
        : technician
          ? "Technician • Solve the circuit at each relay."
          : "Your first relay is straight ahead. Approach the red light.",
    5,
  );
}
function lock() {
  if (!mobile && (navigator.userActivation?.isActive ?? true))
    renderer.domElement.requestPointerLock?.()?.catch(() => {});
}
function resume() {
  stopTape();
  if ($("card").querySelector("[data-testing]")) ambience.halt();
  mode = "play";
  $("hud").hidden = false;
  $("screen").hidden = $("sound").hidden = true;
  lock();
  if(!muted)ambience.begin();
  play(night);
  play(breath);
  play(lament);
  play(score);
  play(pursuit);
}
function pause() {
  if (mode !== "play" || death) return;
  gait17.brakeNow();
  pauseCard17();
}
function pauseCard17(){
  page(
    "pause",
    "<small>SHIFT ON HOLD / " + duty17.name.toUpperCase() + "</small><h2>Paused</h2>" +
      '<section id="transfer17"><b></b><strong></strong><span></span></section>' +
      '<p id="saveLine17"></p>',
    [
      ["RESUME", resume],
      ["SHIFT LOG", () => journal()],
      ["BAG", pack],
      ["PHOTO MODE", photoStudio],
      ["7 WATCH POSTS", () => wingsMenu()],
      ["HANDBOOK", () => handbook17.open(true)],
      ["SETTINGS", () => preferences(true)],
      ["MAIN MENU", home],
    ],
  );
  const m=missionReadout(),q=run.route,stub=$("transfer17");
  stub.firstChild.textContent=q.mode==="campaign"
    ? chapterLabel(q.chapter)+" / "+chapters[q.chapter][1] : modeName(q.mode);
  stub.children[1].textContent=m.action;
  stub.lastChild.textContent=m.sector+" / "+m.title;
  $("saveLine17").textContent=(practiceShift?"Chapter replay · Progress will not be saved":
    saveLocal?"Saved to slot 0"+(currentSlot+1):"This tab only · Keep this page open")+
    "  ·  "+formatRouteTime(time);
  terrorPause();
}
function finish() {
  if (campaignDeath()) return;
  saveShift(true);
  let t = Math.floor(time / 60) + " min " + Math.floor(time % 60) + " sec";
  page(
    "end",
    "<small>" +
      (expedition ? completed + " / 15 ENCLOSURES" : count() + " / 6 RELAYS") +
      " &nbsp; • &nbsp; " +
      t +
      "</small><h2>" +
      "They found you.</h2><p>" +
      (casualty
        ? casualty.title + " caught you. " + casualty.tip
        : run.lastWound ||
          "" +
            [
              "The Horned One caught you. Flash it with UV and take a different path.",
              "The Crawler heard you running. Walk or use UV when it lunges.",
              "Mother Mist moves when you look away. Keep facing her as you back up.",
            ][species] +
            "") +
      "</p>",
    [
      ["RETRY", () => start(true)],
      ["MAIN MENU", home],
    ],
  );
}
function atlas(floor) {
  const cycle = typeof floor === "number";
  if (mode === "map" && !cycle) {
    resume();
    return;
  }
  if ((!cycle && mode !== "play") || death) return;
  if (!cycle) floor = p.x > 107 ? 3 : p.z < -114 ? 1 : 0;
  page(
    "map",
    '<div id="paperPlan17"><canvas width="740" height="740" id="map" aria-label="Visitor map"></canvas></div><p id="keyPlan17"></p>',
    [
      ["CLOSE MAP", resume],
      ["PARK", () => atlas(0)],
      ["NORTH", () => atlas(1)],
      ["ALL", () => atlas(2)],
      ["EAST", () => atlas(3)],
    ],
  );
  let c = $("map").getContext("2d");
  c.fillStyle="#0e1b18";c.fillRect(0,0,740,740);
  $("card").querySelectorAll("button")[floor + 1].classList.add("chosen");
  c.translate([370, 370, 230, -307][floor], [477, 943, 580, 712][floor]);
  c.letterSpacing = "0px";
  const zoom = floor === 2 ? 1.98 : floor === 3 ? 3.8 : 3.32;
  c.scale(zoom, zoom);
  c.textAlign = "center";
  c.font = "bold 5.6px monospace";
  c.fillStyle = "#293738";
  c.fillRect(-108, -168, 216, 236);
  drawNorthMap(c);
  c.save();
  expansionMap(c);
  c.restore();
  c.save();
  frontierMap(c);
  c.restore();
  desk17.parkPlan(c);
  desk17.fold(c,floor);
  for (let a of expedition ? spots : [...spots, ...relays]) {
    c.fillStyle = a.done ? "#86ee95" : a.light ? "#fa5444" : "#59cee7";
    c.beginPath();
    c.arc(a.x, a.z, 2.65, 0, 7);
    c.fill();
  }
  if (count() === 6) {
    c.fillStyle = "#293738";
    c.fillRect(-3, -16, 6, 32);
    c.fillStyle = "#e7dbbe";
    c.fillText("QUARANTINE", 0, -7);
    if (!hasPass) {
      c.fillStyle = "#ffdc49";
      c.fillRect(-1.5, -2, 6, 4);
    }
  }
  c.fillStyle = "#ffcb86";
  c.font = "6px Georgia";
  c.fillText("◆", 0, 68);
  c.fillText("N", 0, -278);
  c.save();
  dreadMap(c);
  kitMap(c);
  chronicleMap(c);
  campaignMap(c);
  c.restore();
  grid17.map(c);
  let [g] = objective();
  missionMap(c, floor);
  if(floor===0 && !bossActive() && ![-2,0].includes(campaignNight()))desk17.mapPins(c);
  c.strokeStyle = "#fff6bc";
  c.beginPath();
  c.arc(g.x, g.z, 7, 0, 7);
  c.stroke();
  c.translate(p.x, p.z);
  c.rotate(-yaw);
  c.fillStyle = "white";
  c.beginPath();
  c.moveTo(0,-4.2);c.lineTo(3.4,3.3);c.lineTo(0,2);c.lineTo(-3.4,3.3);
  c.closePath();c.strokeStyle="#0e1c18";c.lineWidth=1.6;c.stroke();c.fill();
}
function near(list, r = 2.9) {
  return list.find((a) => distance(a, p) < r);
}
const relayLenses17=[0xff3017,0x83ffac].map(color=>new T.MeshBasicMaterial({color}));
const sealedLens17=new T.MeshBasicMaterial({color:0x98ffdf});
function setRelay(a, on) {
  a.done = on;
  a.light.material.color.setHex(on ? 0x26ff87 : 0xff2410);
  a.bulb.material = relayLenses17[+!!on];
}
function spawn(min = 26) {
  let choices = nodes
    .filter((n) => distance(n, p) > min)
    .sort((a, b) => distance(a, p) - distance(b, p));
  hunter = { ...choices[Math.floor(Math.random() * 2)] };
  think = 0;
  stun = 0;
}
let scareSide = 1;
function fright(n, d = 0.65) {
  scareSide = Math.random() < 0.5 ? -1 : 1;
  if (death) return;
  memory17.afterScare(10);
  kind = n;
  if (n === 6)
    ambience.sound(
      "bisik",
      0.73,
      { x: p.x + Math.cos(yaw), z: p.z - Math.sin(yaw) },
      0.93,
    );
  scare = startleLength = d;
  if (n === 9) {
    roar(0.76);
    return;
  }
  if (n === 5 || n === 6) {
    cue(n - 2, between(0.8, 1.17));
    return;
  }
  if (n === 3) {
    cue(5, 0.81);
    return;
  }
  roar([1, 0.7, 1.32, 0.86, 1.07][n]);
}
function act() {
  if (field17.cam >= 0) return endMonitor();
  if (mode !== "play" || death) return;
  if (borrowed17.cast()) return;
  if (!hidden && !inRide() && !bossActive() && trialAct()) return;
  if (enclosure && !enclosure.done && distance(enclosure, p) < 3.2) {
    if(rollCall17.openTerminal(enclosure))consolePen(enclosure);
    return;
  }
  if (hidden) {
    hidden = false;
    notify(
      hideTime >= 3
        ? "The path is clear. Run!"
        : "You came out too soon!",
      2,
    );
    grace = hideTime >= 3 ? 5 : 1;
    return;
  }
  if (inRide() && expansionAct()) return;
  if (campaignAct() || dispatchAct() || frontierAct()) return;
  if (tanksAct() || chronicleAct() || expansionAct() || kitAct() || storyAct())
    return;
  if (evidence && !run.imprint.verdict && distance(p,surgery)<3.4) return examine17();
  if (!evidence && distance(p, surgery) < 3.4) {
    evidence = true;
    animateHand();
    earn("archive");
    cool = 0;
    grace = 5;
    ambience.sound("saklar", 0.5, surgery, 0.8);
    notify(
      "File 017 • They turned the keepers into animals. Examine the plates here.",
      6,
    );
    return;
  }
  if (near(spots)) {
    animateHand();
    hidden = true;
    dreadHide();
    ambience.sound("saklar", 0.44, null, 0.7);
    hideTime = 0;
    notify("Stay still. Wait for the breathing to fade.");
    return;
  }
  if (count() === 6 && !hasPass && distance(p, keyDesk) < 3) {
    hasPass = true;
    animateHand();
    ambience.sound("saklar", 0.65, keyDesk, 1.25);
    stamina = 100;
    fright(0, 0.8);
    stun = 4;
    cool = 0;
    const job=run.route?.mode==="campaign" && ["main","route"].includes(run.pin)
      ? campaignSteps().find(step=>!step.done) : null;
    notify(job?"Card acquired. "+job.text+".":
      run.route?.mode==="campaign"?"Card acquired. Follow your ticket.":
      "Card acquired. Leave at the south gate or follow a mission in your log.",5);
    return;
  }
  if (distance(p, exit) < 3.4) {
    if (hasPass) {
      if (!terrorEscape()) chooseExit();
    } else notify("The gate is still locked.");
    return;
  }
  let a = near(relays);
  if (!a || a.done) return grid17.act() || counterfoil17.act() || escort17.find();
  if (expedition) {
    notify("Activate the relay inside the enclosure.");
    return;
  }
  if (technician) return panel(a);
  powerOn(a);
}
function powerOn(a,answered=false) {
  setRelay(a, true);
  animateHand();
  ambience.sound("saklar", 0.68, a);
  active = true;
  let n = count();
  dogTimer = ambush = 0;
  species = spawnOrder[n - 1];
  charge = 0;
  watching = false;
  nextEvent = time + 9 + Math.random() * 11;
  if (n === 1) {
    spawn();
    grace = 6;
    if(!answered)fright(1);
    notify("Find the next relay. Sidestep the lunge or use UV.", 6);
  }
  if (n > 1) {
    let msg = [
      "The Horned One is back. Use UV or a blue locker.",
      "Running draws the Crawler. Walk slowly.",
      "Keep Mother Mist in sight to stop her.",
    ][species];
    if (n === 6) msg += " Enter Quarantine from the north or south.";
    notify(msg, n === 6 ? 8 : 5);
    grace = Math.max(grace, 3.5);
    cool = Math.min(cool, 3);
    if(!answered){
      if (Math.random() < 0.56) fright([1, 5, 6][species], 0.78);
      else cue([5, 3, 4][species], 0.8);
    }
  }
}
let uvLightUntil = 0, chargeReadUntil = 0, quickCycle17 = false;
function counterFlash(who) {
  if (distance(p, who) > 4) return false;
  cool = duty17.charge;
  quickCycle17 = true;
  run.stats.closeShots=(run.stats.closeShots||0)+1;
  const restored = Math.min(30, 100 - stamina);
  stamina += restored;
  if (stamina > 23) winded = false;
  const gain = restored >= 1 ? " +" + Math.floor(restored) + " stamina." : "";
  notify("Close flash." + gain + " UV in " + cool + "s.", 2.3);
  return true;
}
// Resolve a single primary target for both the sight and the trigger. The
// nearest valid contact gets the flash even with a haunt behind it. Keep
// drawing the direction of an off-axis threat without promising a hit.
const sight17={who:null,range:Infinity,kind:"",locked:false};
function beamSight17(){
  const s=sight17;
  s.who=null;s.range=Infinity;s.kind="";s.locked=false;
  if(hidden||death||bossActive()||field17.cam>=0)return s;
  if(doorway?.seen)contact17(lurker.position,"door",.58,15,true);
  if(enclosure){
    if(rollCall17.threat(enclosure))contact17(enclosure.mob,"pen",.55,16,true);
    return s;
  }
  if(blackDog17.threat)contact17(dog.body.position,"dog",.55,15,true);
  if(active&&stun<=0)contact17(hunter,"hunter",.68,15,false);
  const spirit=dread.aim();
  if(spirit)contact17(spirit,"haunt",-2,15.01,true);
  else if(!s.locked){
    const warning=dreadTarget();
    if(warning)contact17(warning,"haunt",2,15,false);
  }
  const side=roadPredators.beam();
  if(side)contact17(side,"side",-2,15,true);
  return s;
}
function contact17(who,kind,threshold,limit,clearPath){
  const s=sight17,range=distance(p,who);
  if(range>=limit)return;
  const hit=range<.001||facing(who)>threshold;
  if((s.locked&&!hit)||(hit===s.locked&&range>=s.range)||(!clearPath&&!clear(p,who)))return;
  s.who=who;s.range=range;s.kind=kind;s.locked=hit;
}
function updateDanger() {
  const b=enclosure, ring=$("alertRing");
  const {who:predator,range,kind,locked}=beamSight17();
  const visible=!!predator && !(kind==="pen" && b?.listening && b.beats);
  hideElement17(ring,!visible);
  const ready = visible && cool <= 0 && locked;
  const closeShot = ready && range <= 4 && kind!=="door" && kind!=="haunt";
  $("reticle17").classList.toggle("pointBlank", closeShot);
  $("dot").classList.toggle("locked", !!ready);
  $("burst").classList.toggle("locked", !!ready);
  if (!visible) return;
  ring.style.transform =
    "translate(-50%,-50%) rotate(" +
    (yaw - Math.atan2(p.x - predator.x, p.z - predator.z)) +
    "rad)";
  ring.classList.toggle("close", range <= 4 || !!(b?.aim && b.age < b.phase));
  ring.classList.toggle("ready", !!ready);
}
function uv() {
  if (mode !== "play" || hidden || death) return;
  fieldHands.lower();
  if (cool <= 0) quickCycle17 = false;
  if (bossActive()) {
    bossUV();
    return;
  }
  if (cool > 0) {
    if (chargeReadUntil <= time) {
      rumble17(32,.08,.13);
      ambience.sound("saklar",.19,null,.69);
    }
    chargeReadUntil = time + .95;
    return;
  }
  if (campaignNight()===-2)return negative17.flash();
  if (tanksUV()) return;
  rumble17(80,.22,.52);
  run.stats.uv++;
  uvLightUntil = time + (reduce ? 0.08 : 0.27);
  cool = duty17.uv;
  const sight=beamSight17(), hit=sight.locked?sight.who:null;
  if (hit && sight.kind==="door") {
    doorway = null;
    cool = 2;
    cue(5, 1.45);
    notify("The shadow is gone. Path clear.", 2);
    return;
  }
  if (dreadUV(hit) || penUV()) return;
  const repelled=roadPredators.beam(true);
  if (hit && sight.kind==="dog") {
    dogTimer = 0;
    if (!counterFlash(dog.body.position)) notify("The black dog fled.", 1.7);
    return;
  }
  if (hit && sight.kind==="hunter") {
    stun = 5;
    stalk17.flash();
    if (!counterFlash(hunter)) notify("Stunned for 5 seconds. Run!");
  } else if(repelled){
    if (!counterFlash(repelled)) notify("UV hit. Eight seconds to get past.",2.2);
  } else {
    const advice = !active ? "No target." :
      distance(p,hunter)>=15 ? "Beyond UV range. Get within 15 m." :
      !clear(p,hunter) ? "Beam blocked. Find a clear angle." :
      "Aim until the sight turns violet.";
    notify(advice+" UV in "+cool+"s.",2.4);
  }
}
function facing(a) {
  return (
    ((p.x - a.x) * Math.sin(yaw) + (p.z - a.z) * Math.cos(yaw)) / distance(a, p)
  );
}
onkeydown = (e) => {
  if (lostView17) {e.preventDefault();return}
  if (bindingKey(e)) return;
  if (mode==="book" && handbook17.key(e.code,true)) {e.preventDefault();return}
  if (e.repeat && e.code==="Enter") { e.preventDefault(); return; }
  if (mode==="book" && line17.active() && (e.repeat || line17.key(e.code))) {
    e.preventDefault();
    return;
  }
  if (menuMove17(e.code)) { e.preventDefault(); return; }
  const mapped = boundCode(e.code);
  if (mapped !== e.code)
    e = {
      code: mapped,
      repeat: e.repeat,
      preventDefault: e.preventDefault.bind(e),
    };
  keys[e.code] = true;
  if (e.repeat) return;
  if (mode === "film") {
    if(windowSeat17.active()&&["KeyE","Space","Enter"].includes(e.code)){
      if(document.activeElement===$("decide").lastElementChild && e.code!=="KeyE")return;
      e.preventDefault();
      if(e.code!=="Space"||!config.bindings?.Space)windowSeat17.knock();
      return;
    }
    if(platform17.key(e.code)){e.preventDefault();return}
    if (["Space", "Escape", "Enter"].includes(e.code)) {
      e.preventDefault();
      skipFilm();
    }
    return;
  }
  if (mode === "book") {
    if (["KeyJ", "KeyB", "KeyR", "Escape"].includes(e.code)) bookBack();
    return;
  }
  if (mode === "play" && !death) {
    if (field17.cam >= 0) {
      if (["Escape", "KeyE"].includes(e.code)) endMonitor();
      return;
    }
    if (e.code === "KeyP") pitch = 0;
    if (e.code === "KeyK") return fieldHands.inspectDial();
    if (e.code === "KeyI") return fieldPanel();
    if (/^Key[ZQVTYG]$/.test(e.code))
      return fieldUse(e.code.at(-1).toLowerCase());
    const tool = { KeyX: "flare", KeyH: "bandage", KeyN: "nv", KeyL: "torch" }[
      e.code
    ];
    if (tool) useGear(tool);
    if (e.code === "KeyB") pack();
    if (e.code === "KeyR") radioPanel();
  }
  if (e.code === "KeyJ" && mode === "play" && !death) journal();
  if (e.code === "KeyF") photograph();
  if (mode === "panel" && /^Digit[1-9]$/.test(e.code))
    $("switches").children[Number(e.code.slice(-1)) - 1]?.click();
  if (e.code === "KeyM") atlas();
  if (e.code === "KeyE") act();
  if (e.code === "Space" && mode === "play") {
    e.preventDefault();
    uv();
  }
  if (e.code === "Escape") {
    if (mode === "panel" || mode === "map" || mode === "pause") resume();
    else pause();
  }
};
onkeyup = (e) => {
  if (mode==="book")handbook17.key(e.code,false);
  // Two rebound keys can be held together. Release only this physical key's action.
  keys[config.bindings?.[e.code] || e.code] = false;
};
onblur = pause;
document.onpointerlockchange = () => {
  if (!document.pointerLockElement && mode === "play" && !death) pause();
};
$("pause").onclick = pause;
$("atlas").onclick = atlas;
$("use").onclick = act;
$("burst").onclick = uv;
$("level17").onclick = () => {
  pitch = 0;
  field17.lean = 0;
};
// Secondary touch pointers do not reliably produce a click while the stick is held.
for (const id of [
  "pause",
  "atlas",
  "use",
  "burst",
  "journal",
  "photo",
  "bag",
  "stance17",
  "check17",
  "zone",
  "level17",
  "link17",
]) {
  const button = $(id),
    invoke = button.onclick;
  let touchTime = -Infinity;
  button.onpointerdown = (e) => {
    if (e.pointerType !== "touch" || mode !== "play" || death) return;
    e.preventDefault();
    touchTime = performance.now();
    invoke();
  };
  button.onclick = (e) => {
    if (!e || e.detail === 0 || (e.pointerType!=="touch" &&
        !e.sourceCapabilities?.firesTouchEvents && performance.now() - touchTime > 700)) invoke();
  };
}
$("run").onpointerdown = (e) => {
  if (mode!=="play" || death || thumbs17.run!=null) return;
  thumbs17.run=e.pointerId;
  e.currentTarget.setPointerCapture(e.pointerId);
};
$("run").onlostpointercapture = e=>{
  if (thumbs17.run===e.pointerId) thumbs17.run=null;
};
let stickSprint = false;
function resetStick() {
  stickSprint = false;
  $("stick").classList.remove("fast");
  joyX = joyY = 0;
  stickId = null;
  $("stick").firstChild.style.transform = "none";
}
let stickBox17;
function moveStick17(e) {
  const b=stickBox17;
  const x=e.clientX-b.left-b.width/2, y=e.clientY-b.top-b.height/2;
  const len=Math.hypot(x,y), reach=b.width*.34;
  const k=Math.min(1,Math.max(0,(len-5)/(reach-5)))/Math.max(1,len);
  joyX=x*k;
  joyY=-y*k;
  stickSprint=y < -b.height*.41 && len>b.width*(stickSprint?.48:.635);
  $("stick").classList.toggle("fast",stickSprint);
  $("stick").firstChild.style.transform="translate("+reach*joyX+"px,"+-reach*joyY+"px)";
}
$("stick").onpointerdown = (e) => {
  if(stickId!=null || mode!=="play" || death) return;
  stickId=e.pointerId;
  stickBox17=$("stick").getBoundingClientRect();
  $("stick").setPointerCapture(stickId);
  moveStick17(e);
};
$("stick").onlostpointercapture = e=>{if(e.pointerId===stickId)resetStick()};
window.addEventListener("resize",resetStick);
renderer.domElement.onpointerdown = (e) => {
  if (mode === "play" && drag==null) {
    drag = e.pointerId;
    dragX = e.clientX;
    dragY = e.clientY;
    renderer.domElement.setPointerCapture(drag);
    if (e.pointerType === "mouse") lock();
  }
};
onpointerup = (e) => {
  if (e.pointerId === drag) drag = null;
  if (e.pointerId === stickId) resetStick();
};
onpointercancel = onpointerup;
window.addEventListener("blur", () => {
  keys = {};
  thumbs17.listen=thumbs17.run=null;
  drag = null;
  resetStick();
});
onpointermove = (e) => {
  if (mode !== "play") return;
  if (e.pointerId === stickId) return moveStick17(e);
  if (document.pointerLockElement || drag === e.pointerId) {
    let k = e.pointerType === "touch" ? 0.005 : 0.0023;
    let dx = document.pointerLockElement ? e.movementX : e.clientX - dragX,
      dy = document.pointerLockElement ? e.movementY : e.clientY - dragY;
    dragX = e.clientX;
    dragY = e.clientY;
    yaw -= dx * k * config.sensitivity;
    pitch = Math.max(
      -1.49,
      Math.min(1.28, pitch - dy * k * config.sensitivity * (mobile ? 0.64 : 1)),
    );
  }
};
applySettings();
if (!$("intake17")?.querySelector("button")) home();
let huntPhase = 0;
let winded = false;
let lastTask = "";
function visitorCanWalk(x, z, r = 0.36) {
  // Allow the visitor to brush past a locker at 1 m. Use the route
  // planner's wider radius for these fixtures too, so a waypoint never
  // sends a moving player along the exact tangent of a cabinet.
  const fitting2=(.64+r)**2;
  return (
    !keepsakes17.solid(x,z,r) &&
    !(campaignNight()===-2 && penAt(x,z)) &&
    !trialSolid(x,z,r) &&
    !grid17.solid(x,z,r) &&
    !blocked(x, z, r, true) &&
    !(
      Math.abs(x + 16.68) < 0.38 &&
      (Math.abs(z - 47.5) < 0.88 || Math.abs(z + 108) < 0.88)
    ) &&
    !(Math.abs(x) < 1.62 && Math.abs(z + 78.32) < 0.79) &&
    !(
      Math.abs(Math.abs(x) - 9) < 1.08 &&
      Math.abs(z + 80) < 3 &&
      Math.abs(z + 80) > 1.39
    ) &&
    !directionPosts17.some(post =>
      Math.abs(x-post.x)<.29 && Math.abs(z-post.z)<.29
    ) &&
    !lamps.some((l) => (x - l.x) ** 2 + (z - l.z) ** 2 < r * r) &&
    !benchSolid17(x,z,r) &&
    Math.hypot(x - 1.55, z) > 1.22 &&
    !spots.some((a) => (x - a.x) ** 2 + (z - a.z) ** 2 < fitting2) &&
    !relays.some((a) => (x - a.x) ** 2 + (z - a.z) ** 2 < fitting2) &&
    !(z > 66 && Math.abs(x) < 6)
  );
}
let playerSprinting = false;
function showText17(el,s){
  if(el.textContent!==s)el.textContent=s;
}
function hideElement17(el,off){
  if(el.hidden!==!!off)el.hidden=!!off;
}
// Resolve competing prompts in simulation order. Only the final label needs
// to touch the live document. Interactions outside a tick still read the HUD.
const readout17={
  batching:false,
  get hint(){return this.batching?this.pending:$("hint").textContent},
  set hint(text){
    if(this.batching)this.pending=text;
    else showText17($("hint"),text);
  },
  flush(compass){
    this.batching=false;
    showText17($("hint"),this.pending);
    showText17($("zone"),this.zone+"  ·  "+compass);
  }
};
function update(dt) {
  time += dt;
  if (cool > 0 && cool <= dt && !death && !hidden && !bossActive()) {
    ambience.sound("saklar",.24,null,1.46);
    rumble17(42,.12,.09);
  }
  cool = Math.max(0, cool - dt);
  stun -= dt;
  grace -= dt;
  scare -= dt;
  if (death) {
    if (scare <= 0) finish();
    return;
  }
  yaw += ((keys.ArrowLeft ? 1 : 0) - (keys.ArrowRight ? 1 : 0)) * dt * 2.35;
  let f =
    pad17.y +
    joyY +
    (keys.KeyW || keys.ArrowUp ? 1 : 0) -
    (keys.KeyS || keys.ArrowDown ? 1 : 0);
  let s = inRide()
      ? 0
      : pad17.x + joyX + (keys.KeyD ? 1 : 0) - (keys.KeyA ? 1 : 0),
    len = Math.hypot(f, s);
  senses17.begin(dt);
  let sprint =
    !senses17.held && (pad17.run || stickSprint || thumbs17.run!=null || keys.ShiftLeft || keys.ShiftRight) &&
    len > 0.2 &&
    stamina > 0 &&
    !hidden;

  if (winded && stamina > 23) winded = false;
  if (field17.cam >= 0) {
    f = s = len = 0;
  }
  sprint = sprint && !winded && !inRide() && !field17.stance && len > 0;
  if (sprint && stamina <= dt * duty17.sprint) {
    winded = true;
    sprint = false;
  }
  tickField(dt, len > 0.1, sprint);
  if (holdingBreath()) stamina = Math.max(0, stamina - 23 * dt);
  else if (senses17.held) stamina = Math.max(0, stamina - 8 * dt);
  else if (sprint)
    stamina = Math.max(0, stamina - dt * duty17.sprint);
  else stamina = Math.min(100, stamina + dt * 10);
  if (hidden) {
    hideEcho();
    senses17.walk(dt,0,0);
    gait17.advance(dt,0,0);
    const hidingStep = dt * (holdingBreath() ? 2 : 1);
    hideTime += hidingStep;
    if (
      active &&
      !holdingBreath() &&
      hideTime > 1.2 &&
      !events.has("locker") &&
      distance(hunter, p) < 18
    ) {
      events.add("locker");
      fright(0, 0.4);
    }
    if (hideTime >= 3 && hideTime - hidingStep < 3) {
      spawn(45);
      notify("The footsteps are fading. You can come out.");
    }
  } else {
    // The memory is walked at human scale. Preserve the escape speeds that
    // the night encounters, crossings and timed gates are balanced around.
    const calm=campaignNight()===-2;
    const speed=(senses17.held?.41:1)*travelSpeed(sprint?(calm?5.5:7.8):[calm?2.55:4.15,calm?1.8:2.6,1.35][field17.stance])/Math.max(1,len);
    const travel=gait17.drive(dt,speed*(s*Math.cos(yaw)-f*Math.sin(yaw)),
      -speed*(s*Math.sin(yaw)+f*Math.cos(yaw)));
    const x=p.x+travel.x,z=p.z+travel.z;
    let startX = p.x,
      startZ = p.z;
    if (visitorCanWalk(x, p.z)) p.x = x;
    if (visitorCanWalk(p.x, z)) p.z = z;
    const dx = p.x - startX,
      dz = p.z - startZ;
    echoFrame(dt, dx, dz);
    if (!inRide()) run.stats.meters += Math.hypot(dx, dz);
    playerSprinting = sprint;
    step += Math.hypot(dx, dz) * 2.2;
    senses17.walk(dt,dx,dz);
    gait17.advance(dt,dx,dz);
    changePen(penAt(p.x, p.z));
    if (campaignNight() !== -2) localHunt(dt, dx, dz, sprint, f < 0);
    if (death) return;
  }
  grid17.tick();
  borrowed17.tick();
  classLine17.tick(dt);
  blackDog17.callBack(dt);
  senses17.track();
  const chase = !bossActive() && !inRide() && !enclosure && active &&
    !hidden && stun <= 0 && grace <= 0;
  if (stalk17.tick(dt, sprint, chase)) {
    if(blackDog17.ward())return;
    if (!run.nightmare && run.bag.hp > Math.ceil(60*duty17.damage)) {
      hurt(60, hunterNames[species] + " clawed your shoulder");
      fright([4, 5, 6][species], 0.54);
      stun = 3;
      cool = 0;
      return;
    }
    fright([4, 5, 6][species], 1.42);
    death = true;
    $("note").textContent = $("hint").textContent = "";
    return;
  }
  spoor17.tick();
  let dist = active && !enclosure ? distance(hunter, p) : 999;
  if (!enclosure) {
    if (!inRide() && !bossActive() && campaignNight() !== -2)
      haunting(dt, dist);
    breath.volume = holdingBreath()
      ? 0
      : Math.max(0, 1 - dist / 33) *
        0.78 * (1 - .64*senses17.focus) *
        (hidden ? Math.max(0, 1 - hideTime / 3) : 1);
  } else if (enclosure.done) {
    breath.volume = 0;
    watchDoor(dt);
  }
  if (dist < 13 && !events.has("near")) {
    events.add("near");
    notify("Break sight and hold LISTEN, or aim UV to stun it.");
  }
  if (!enclosure && active && !hidden && scare <= 0) {
    if (Math.abs(p.x) < 3 && Math.abs(p.z) < 12 && !events.has("ward")) {
      events.add("ward");
      fright(3, 0.87);
      notify("Don't look through the bars.", 2);
    }
    if (dist < 9 && facing(hunter) < -0.65 && !events.has("back" + count())) {
      events.add("back" + count());
      roar(0.8);
      notify("Behind you!", 1.5);
    }
  }
  if (time > messageUntil) showText17($("note"),"");
  readout17.batching=true;
  let a = near(relays),
    e = usePrompt17();
  readout17.hint = hidden
    ? e + " LEAVE LOCKER"
    : !evidence && distance(p, surgery) < 3.4
      ? e + " TAKE FILE 017"
      : near(spots)
        ? e + " HIDE"
        : !expedition && a && !a.done
          ? e + " POWER RELAY"
          : count() === 6 && !hasPass && distance(p, keyDesk) < 3
            ? e + " TAKE CARD"
            : distance(p, exit) < 3.4 && hasPass
              ? e + " OPEN GATE"
              : "";
  if (enclosure)
    readout17.hint = enclosure.done || enclosure.listening
      ? ""
      : distance(enclosure, p) < 3.2
        ? e + (rollCall17.calm(enclosure)?" SAVE NAME":rollCall17.tracked(enclosure)?" SEAL WITHOUT NAME":" CONTAIN MUTANT")
        : rush17.prompt(enclosure);
  if($("energy").value!==stamina)$("energy").value=stamina;
  showText17($("flash"),
    cool > 0
      ? "UV " + Math.ceil(cool) + "s"
      : mobile&&!pad17.using
        ? "UV READY"
        : "["+control17("Space")+"] UV");
  const statusLine = hasPass
    ? run.route?.mode==="campaign" && run.route.chapter<7 ? "CARD IN HAND" : "SOUTH GATE"
    : count() === 6
      ? "QUARANTINE CARD"
      : expedition ? "PENS SECURED" : "RELAYS ONLINE";
  // The first night asks for one relay. The six notches belong to the
  // quarantine card, several chapters later. Keep the animal cue below.
  const label17=enclosure&&run.route?.mode==="campaign"&&run.route.chapter===1
    ? "NIGHT 1 · RELAY "+Math.min(1,count())+"/1"
    : count()+"/6 · "+statusLine;
  let taskText =
    "<b>" + label17 + "</b><br>" +
    (hidden
      ? "HIDING"
      : enclosure
        ? enclosure.done
          ? "SAFE " + completed + "/15"
          : rollCall17.calm(enclosure)
            ? "SETTLED · GO TO TERMINAL"
          : enclosure.distracted
            ? "INVESTIGATING"
          : enclosure.restUntil>enclosure.age
            ? "RECOVERING"
          : enclosure.freeze > 0
            ? "STUNNED " + Math.ceil(enclosure.freeze) + " sec"
            : bearing(enclosure.mob) + " " + enclosure.title.toUpperCase()
        : dist < 14
          ? stun > 0
            ? "STUNNED"
            : (watching ? "STILL · " : stalk17.state==="recover" ? "WINDED · " : "⚠ ") + hunterNames[species].toUpperCase()
          : mobile
            ? count() < 6
              ? expedition
                ? "FIND A GREEN GATE"
                : "FIND THE RED LIGHT"
              : hasPass
                ? "FIND THE MARK ◆"
                : "ENTER FROM N / S"
            : pad17.using ? "LS · LB · A" : document.pointerLockElement
              ? walkKeys17()+" · SHIFT · "+labels17.KeyE
              : "CLICK TO AIM");
  if (bossActive())
    taskText =
      "<b>OPERATOR · " +
      (broadcast.stage + 1) +
      " / 3</b><br>" +
      (broadcast.armed ? operatorCue17(broadcast).toUpperCase() : "FIND THE GOLD RING");
  taskText = guideTask(campaignTask(taskText, dist), dist);
  if (taskText !== lastTask) {
    $("task").innerHTML = taskText;
    lastTask = taskText;
  }
  let compass = ["N", "NE", "E", "SE", "S", "SW", "W", "NW"][
    ((Math.round((-yaw * 4) / pi) % 8) + 8) % 8
  ];
  let area = blocks.map((b) => distance(b, p));
  readout17.zone =
    p.z > 59 && Math.abs(p.x) < 9
      ? "SOUTH GATE"
      : names[area.indexOf(Math.min(...area))];
  memory17.tick(dt,dist);
  storyTick(dt, dist);
  expansionTick(dt);
  frontierTick(dt);
  chronicleTick(dt);
  if (campaignNight() !== -2) dreadTick(dt);
  kitTick(dt, dist);
  campaignTick(dt);
  tanksTick(dt);
  updateDanger();
  if (mode === "play" && !death) {
    instinctsTick(dt);
    dispatchTick(dt);
    if (mode==="play" && !death) {
      predatorsTick(dt);
      if(evidence && !run.imprint.verdict && !hidden && distance(p,surgery)<3.4)
        readout17.hint=e+" EXAMINE PLATES";
      trialFrame(dt);
      guideTick();
      grid17.hint();
      counterfoil17.tick(dt);
      if (escort17.greeting) readout17.hint="";
      else if (escort17.available(run.route)) readout17.hint=e+" WAVE TO RATRI";
      const q=run.route;
      const spot=q.mode==="campaign" && !hidden && !inRide() && !escort17.greeting && missionStop();
      const nearbyStory=spot && distance(p,spot)<=2.9;
      if(nearbyStory)readout17.hint=e+" "+stopAction17(spot);
      else if(spot && !q.chapter && !q.step && !readout17.hint && distance(p,spot)<6.5){
        if(facing(spot)>.9){
          const walk=pad17.using?"LEFT STICK":mobile?"DRAG STICK":control17("KeyW");
          readout17.hint="["+walk+"] WALK TO THE BELL";
        }else{
          const turn=pad17.using?"RIGHT STICK":mobile?"SWIPE":"MOUSE";
          readout17.hint="["+turn+"] FIND THE BELL";
        }
      }
      $("hint").classList.toggle("storyAction17",!!nearbyStory);
      const bite=blackDog17.prompt(),tell=bite||stalk17.prompt();
      if (tell && (bite || !readout17.hint || stalk17.state==="brace")) readout17.hint=tell;
      const call=!tell&&!readout17.hint&&blackDog17.reply();
      if(call)readout17.hint=call;
      $("hint").classList.toggle("counter17",!!call||!!tell&&readout17.hint===tell);
      $("hint").classList.toggle("hound17",!!bite);
      $("hud").classList.toggle("recall17",!!call);
      borrowed17.hud();
      classLine17.hud();
      senses17.hud();
      // With pointer lock the label at the edge cannot be clicked.
      // Offer the same turn on Use, behind every nearby interaction.
      if(!readout17.hint && !$("beckon17").hidden && !escort17.greeting)
        readout17.hint=e+" FACE RATRI";
      desk17.update();
    }
  }
  saveShift();
  readout17.flush(compass);
}
let grainFrame = -1;
function render(yieldForMenu=false) {
  torch.target.position.set(0,-.25,-6);
  shutters.forEach((o) => (o.visible = count() < 6));
  passGlow.visible = !hasPass;
  let menu = ["title", "help"].includes(mode),
    t = clock;
  let j = reduce ? 0 : scare > 0 ? 0.035 : 0;
  hideElement17($("level17"),!mobile || Math.abs(pitch) < 0.69 || hidden || inRide());
  adaptView(menu);
  if (menu) {
    const narrow = cam.aspect < 0.8;
    const drift = reduce ? 0 : Math.sin(t * 0.18);
    cam.position.set(0, narrow ? 2.29 : 2.17, 58.55);
    cam.rotation.set(
      (narrow ? 0.095 : 0.24) + drift * 0.009,
      -pi + (narrow ? 0.04 : Math.min(0.55, 0.32 * cam.aspect)) + 0.012 * drift,
      0,
    );
    beast.body.position.set(narrow ? 0.045 : -0.18, 0, narrow ? 61.55 : 61.1);
    beast.body.rotation.y = pi - (hasEnding() ? 0.48 : 0.09);
    torch.intensity = 1.4;
    scene.fog.density = 0.054;
  } else {
    const motion=hidden||reduce?0:config.bob;
    const bob=motion*(gait17.rise+gait17.dip-.012*gait17.stop);
    const sway=motion*gait17.sway;
    const impact = reduce ? 0 : Math.max(0, (hurtUntil-time-1.91)/.49);
    cam.position.set(p.x+.019*sway*Math.cos(yaw), hidden ? 1.25 : 1.65 + bob, p.z-.019*sway*Math.sin(yaw));
    cam.rotation.set(
      pitch + bob * .22 + between(-j, j) - .04 * Math.sin(impact * pi * 1.25) * impact,
      yaw + between(-j, j),
      sway * .005 + between(-j, j) + .055 * impact * impact + motion*(senses17.bank+gait17.bank),
    );
    beast.body.position.set(hunter.x, 0, hunter.z);
    if(active && !hidden && distance(p,hunter)<1.05){
      const dx=hunter.x-p.x, dz=hunter.z-p.z;
      const dir=dx||dz ? Math.atan2(dx,dz):stalk17.heading+pi;
      beast.body.position.set(p.x+1.05*Math.sin(dir),0,p.z+1.05*Math.cos(dir));
    }
    beast.body.rotation.y = stalk17.heading + (senses17.scan ? .64 * Math.sin(t * 2.6) : 0);
    torch.intensity = hidden
      ? 0
      : time < uvLightUntil
        ? 430
        : scare > 0 && kind === 3
          ? 0
          : 68 + between(-1, 1);
    torch.color.setHex(
      time < uvLightUntil ? 0x8570ff : 0xffedd0,
    );
    scene.fog.density = hidden ? 0.23 : 0.038;
  }
  beast.body.visible = menu || active;
  beast.head.rotation.z =
    Math.sin(t * 1.15) * 0.13 + (stun > 0 && !menu ? 0.7 : 0);
  $("shade").style.boxShadow = menu
    ? "none"
    : hidden
      ? "inset 0 0 20vw 21vw #000"
      : scare > 0
        ? death
          ? "inset 0 0 37vmax 4vmin #120205"
          : "inset 0 0 22vw #a00"
        : "none";
  $("shade").style.backgroundColor =
    !menu && hidden
      ? "#0009"
      : !menu && scare > 0 && kind === 3
        ? "#000e"
        : "transparent";
  expansionRender(t, menu);
  frontierRender(t, menu);
  weathering(t, menu);
  monitorView();
  ash.position.copy(cam.position);
  ash.position.y += Math.sin(t * 0.4);
  ash.rotation.y = t * 0.014;
  if (!reduce && (!compactGPU || Math.floor(t * 20) !== grainFrame)) {
    grainFrame = Math.floor(t * 20);
    $("grain").style.backgroundPosition =
      ((t * 319) | 0) + "px " + ((t * 197) | 0) + "px";
  }
  illuminate(cam.position);
  if (menu) {
    pools[0].color.setHex(0xff3916);
    pools[0].position.set(-1.6, 3.4, 61.86);
    pools[0].intensity = 46 + 4 * Math.sin(t*1.5);
    pools[1].color.setHex(0x7dcce6);
    pools[1].position.set(1.6, 4.1, 59.62);
    pools[1].intensity = 9;
  }
  weather(t, menu);
  ambience.frame();
  moveMonsters(t, menu);
  placeExpansionActors(menu);
  frontierActors(menu);
  drawPens(t, menu);
  exhibits(t, menu);
  if (nearEcho >= 0 && !menu && !death)
    poseWitness(
      witnesses[nearEcho],
      t,
      nearEcho,
      nearEcho !== 1 || time % 4 < 1.8,
    );
  else if (witness) witness.root.visible = false;
  dreadRender(t, menu);
  chronicleRender(t, menu);
  campaignRender(t, menu);
  fieldView(menu);
  keeperEffects(t, menu);
  detailFrame(t, menu);
  wildlifeFrame(t, menu);
  tanksFrame(t, menu);
  ecosystem.frame(t, menu);
  dispatchFrame(t, menu);
  livingFrame(t, menu);
  instinctsFrame(t, menu);
  verge17();
  memory17.render(menu);
  predatorsRender(t);
  trialRender(t);
  openingFrame(t);
  line18.frame(t,menu);
  senses17.pose();
  // The lamp has a broad reflector. Anchor its throw at ten metres and
  // flatten the near falloff so the keeper can read wood, skin and fur.
  torch.decay = 1.4;
  if (!menu && time >= uvLightUntil && !inRide() && field17.cam<0 && !nightVision()) {
    torch.decay = .58;
    torch.intensity *= .15136;
  }
  propFinish17.frame();
  gateworks17.frame(t,menu);
  habitatLife17.frame(t,menu);
  borrowed17.render(menu);
  grid17.render();
  spoor17.draw(menu);
  counterfoil17.frame(t,menu);
  const waiting=cinema17.draw(yieldForMenu && menu)===false;
  if(waiting!==$("screen").classList.contains("dusk17"))$("screen").classList.toggle("dusk17",waiting);
  // On contact the overlaid dog fills the sight. Suppress only the aim
  // and route clutter. Live radio captions and touch controls stay usable.
  $("hud").classList.toggle("inBite17",mode==="play" && kind===9 && scare>0);
  if (!menu && scare > 0 && kind !== 3) apparition(t);
}
// Backgrounded mobile canvases can be reclaimed. Stop simulation before
// accepting any more input. Keep a puzzle open and only resume from Pause.
let lostView17=false;
const cutout17=$("cutout17");
cutout17.oncancel=e=>e.preventDefault();
cutout17.querySelector("button").onclick=()=>location.reload();
renderer.domElement.addEventListener("webglcontextlost",e=>{
  e.preventDefault();
  if(lostView17)return;
  lostView17=true;
  pause();
  keys={};thumbs17.listen=thumbs17.run=null;resetStick();drag=null;
  if(playingShift&&mode!=="pause")saveShift(true);
  audio.forEach(a=>a.pause());
  ambience.halt();
  $("cutoutSave17").textContent=!playingShift?"":practiceShift?"This is a practice shift. Wait here to keep playing.":
    (death&&run.route.mode==="permadeath")?"Your shift has ended.":
    saveLocal?"Reloading returns you to your last checkpoint in slot 0"+(currentSlot+1)+".":
    "No saved checkpoint. Keep this tab open to recover.";
  if(cutout17.showModal)cutout17.showModal();
  else cutout17.setAttribute("open","");
});
renderer.domElement.addEventListener("webglcontextrestored",()=>{
  if(!lostView17)return;
  resize(true);
  if(cutout17.close)cutout17.close();else cutout17.removeAttribute("open");
  lostView17=false;
  queued17.clear();
  foyer17=null;
  prev=performance.now();
  if(mode==="film"){
    // Replay only the affected shot so a spoken line never loses its opening.
    if(film.id!=="depot"){
      film.t=film.start17||0;
      film.last=-1;
      film.subtitle=undefined;
    }
    if(!muted)ambience.begin();
    play(lament);
  }
});
let prev = performance.now(),
  lastBackdrop = 0;
if (mode==="title") $("screen").classList.add("dusk17");
function loop(now) {
  if(lostView17){requestAnimationFrame(loop);return}
  let dt = Math.max(0,Math.min(0.09, (now - prev) / 1000));
  monitorFrames((now - prev) / 1000);
  prev = now;
  clock += dt;
  const runningCut = mode==="film" ? film : null;
  gamepad17(dt);
  if(mode==="book"){line17.tick(dt);handbook17.tick(dt)}
  // Start the first background task after a painted ticket. Controller
  // polling stays live even when the player goes straight to difficulty.
  if (!playingShift && (mode==="title" || mode==="book") &&
      (!lastBackdrop || now<ticketUntil17 || !livingFrame.prime())) {
    lastBackdrop = now;
    requestAnimationFrame(loop);
    return;
  }
  if (mode === "gallery") {
    galleryTick(dt);
    requestAnimationFrame(loop);
    return;
  }
  if (mode === "film") {
    // An action that opened this shot already presented filmTick(0).
    if (runningCut===film) filmTick(dt);
    requestAnimationFrame(loop);
    return;
  }
  if (mode === "play") {
    update(dt);
    // A relay may finish inside the simulation and cut to the next night.
    // Keep the new camera and let its own loop advance from the first frame.
    if(mode!=="play"){
      requestAnimationFrame(loop);
      return;
    }
    if (death) {
      if (!deathLogged) {
        memory17.record();
        recordLastWalk();
        dreadDeath();
        deathLogged = true;
      }
      hideEcho();
      $("hud").hidden = true;
    }
  }
  if (
    mode === "play" ||
    (!["pause", "map", "panel", "book", "end"].includes(mode) &&
      now - lastBackdrop >= 40)
  ) {
    render(mode==="title");
    lastBackdrop = now;
  }
  requestAnimationFrame(loop);
}
requestAnimationFrame(loop);

// Three five-switch puzzles. Build every board from a reachable target.
function panel(a) {
  const index = relays.indexOf(a),
    type = index % 3,
    weights = [2, 3, 5, 7, 11];
  const flips = [3, 7, 14, 28, 24];
  const total = (m) => weights.reduce((v, w, i) => v + ((m >> i) & 1) * w, 0);
  const slots = [0, 1, 2, 3, 4];
  if (!a.circuit) {
    let mask = shuffled([...slots])
      .slice(0, 3)
      .reduce((v, i) => v | (1 << i), 0);
    let state = 0;
    if (type === 1) {
      state = 31;
      slots.forEach((i) => {
        if (mask & (1 << i)) state ^= flips[i];
      });
      if (state === 31) state ^= flips[1];
    }
    a.circuit = {
      state,
      target: total(mask),
      dials: slots.map(() => Math.floor(Math.random() * 3)),
    };
  }
  let board = a.circuit;
  let title = ["Electrical load", "Crossed switches", "Current direction"][type];
  let instructions = [
    "Switch on fuses to hit the exact target.",
    "Light all five lamps. Each switch toggles its lamp and its immediate neighbors.",
    "Point every arrow right. Each button rotates one arrow clockwise.",
  ][type];
  page(
    "panel",
    '<section id="board"><small>RELAY 0' +
      (index + 1) +
      " / " +
      names[
        blocks.findIndex(
          (b) => Math.abs(a.x - b.x) < 16 && Math.abs(a.z - b.z) < 19,
        )
      ] +
      "</small><h2>" +
      title +
      "</h2><p>" +
      instructions +
      '</p><div id="switches"></div><output id="readout"></output></section>',
    [["CLOSE PANEL", resume]],
  );
  $("screen").className = "panel";
  $("card").classList.add("terminal17");
  for (let i of slots) {
    let button = document.createElement("button");
    button.dataset.number=i+1;
    button.onclick = () => {
      if (mode !== "panel") return;
      if (type === 2) board.dials[i] = (board.dials[i] + 1) % 4;
      else board.state ^= type === 0 ? 1 << i : flips[i];
      ambience.paper("contact");
      draw();
      if (
        type === 0
          ? total(board.state) === board.target
          : type === 1
            ? board.state === 31
            : board.dials.every((v) => v === 3)
      ) {
        resume();
        powerOn(a);
      }
    };
    $("switches").append(button);
  }
  function draw() {
    let lit = 0;
    for (let i of slots) {
      let btn = $("switches").children[i],
        on = type === 2 ? board.dials[i] === 3 : !!(board.state & (1 << i));
      lit += Number(on);
      btn.setAttribute("aria-pressed", String(on));
      btn.textContent =
        type === 0
          ? weights[i] + " A"
          : type === 1
            ? on
              ? "●"
              : "○"
            : ["↓", "←", "↑", "→"][board.dials[i]];
    }
    $("readout").textContent =
      (type === 0
        ? total(board.state) + " A / " + board.target + " A"
        : lit + " / 5") + (mobile ? "" : "   ·   KEYS 1–5");
  }
  draw();
}
