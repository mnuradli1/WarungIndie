"use strict";
// Inventory and sound are bound only after all classic scripts have loaded.
const fxBank = Object.fromEntries(
  ["click", "engine", "train", "lock", "flare", "giant", "glass", "abyss"].map(
    (n) => [n, new Audio(n + ".mp3")],
  ),
);
fxBank.abyss.loop = true;
let motor = null,
  handTime = -1,
  hurtUntil = 0,
  flare = null,
  fieldMode = "expedition",
  deathLogged = false;
function sfx(id, volume = 0.4, rate = 1) {
  const a = fxBank[id];
  if (!a) return;
  a.volume = Math.min(1, Math.max(0, volume));
  a.currentTime = 0;
  a.playbackRate = rate;
  play(a);
}
function loopRide(id) {
  if (motor === id && (!id || !fxBank[id].paused)) return;
  if (motor) fxBank[motor].pause();
  motor = id;
  if (id) {
    fxBank[id].loop = true;
    sfx(id, 0.37);
  }
}
function nightVision() {
  return !!(run?.bag?.nv && run.bag.cell > 0);
}
function flareActive() {
  return !!flare && time < flare.until;
}
function animateHand() {
  handTime = time;
}
function logCreature(name, description) {
  if (!run?.book) return;
  if (!run.book[name]) run.book[name] = description;
}
function kitReset(retry, data) {
  if (!retry && !data) {
    run.nightmare = fieldMode === "nightmare";
    run.plus = fieldMode === "plus";
  }
  run.bag ??= {
    hp: 100,
    cell: 100,
    bandages: duty17.bandages,
    flares: duty17.flares,
    nv: false,
    lit: true,
  };
  run.book ??= {};
  run.stats ??= { meters: 0, shots: 0, uv: 0, scars: 0, supplies: 0 };
  run.lastWound = "";
  run.crates ??= [];
  run.channel ??= 0;
  if (retry || data?.recovering || (data && run.bag.hp<=0)) {
    run.bag.hp = 100;
    run.bag.cell = Math.max(50, run.bag.cell);
    run.bag.nv = false;
  }
  deathLogged = false;
  hurtUntil = 0;
  flare = null;
  handTime = -1;
  loopRide(null);
  $("hold").hidden = true;
}
function woundNote17(msg,b){
  const action=!b.bandages?"Find a green crate":
    pad17.using?(b.hp<=40?"Y then A · Bandage":"Y → Bandage"):
    mobile?"Bag → Bandage":"["+control17("KeyH")+"] Bandage";
  return msg+" · "+b.hp+" HP · "+action;
}
function hurt(amount, msg) {
  if (death || time < hurtUntil || inRide()) return false;
  let b = run.bag;
  b.hp = Math.max(0, b.hp - Math.ceil(amount * duty17.damage));
  run.stats.scars++;
  hurtUntil = time + 2.4;
  rumble17(165,.76,.33);
  if (!b.hp) {
    run.lastWound = msg;
    fright(4, 1.24);
    death = true;
    return true;
  }
  grace = Math.max(grace, 3);
  notify(woundNote17(msg,b),4);
  return true;
}
function useGear(id) {
  if (death) return;
  let b = run.bag;
  if (mode === "book") resume();
  if (mode !== "play") return;
  if (id === "torch") {
    b.nv = false;
    b.lit = !b.lit;
    fieldHands.press();
    notify(b.lit ? "Flashlight on" : "Flashlight off · Charging");
  }
  if (id === "nv") {
    if (!b.nv && b.cell < 6)
      return notify("Switch off your flashlight to recharge.");
    b.nv = !b.nv;
    notify(b.nv ? "Night vision on" : "Night vision off");
  }
  if (id === "bandage") {
    if (!b.bandages || b.hp === 100)
      return notify(
        b.hp === 100
          ? "No wounds to treat."
          : "Out of bandages. Find a green crate.",
      );
    b.bandages--;
    run.stats.heals = (run.stats.heals || 0) + 1;
    b.hp = Math.min(100, b.hp + 55);
    notify("Wound dressed · " + b.hp + " HP");
  }
  if (id === "flare") {
    if (!b.flares || inRide() || hidden || bossActive())
      return notify(
        !b.flares
          ? "Out of flares. Find a green crate."
          : "You can’t light a flare here.",
      );
    b.flares--;
    let x = p.x,
      z = p.z;
    for (let d = 1; d <= 8; d += 0.4) {
      let a = p.x - Math.sin(yaw) * d,
        c = p.z - Math.cos(yaw) * d;
      if (blocked(a, c, 0.23, true)) break;
      x = a;
      z = c;
    }
    flare = { x, z, until: time + 9 };
    think = 0;
    animateHand();
    sfx("flare", 0.52);
    notify("Flare lit for 9 seconds. Circle around it.");
    return;
  }
  animateHand();
  ambience.sound("saklar", 0.32, null, 1.1);
}
const supplySites = [
  [-12, 60],
  [60, 20],
  [-60, -20],
  [20, -60],
  [-20, -100],
  [60, -120],
  [-62, -139],
  [17, -154],
  [48, -180],
  [-54, -221],
  [60, -226],
];
const crates = supplySites.map(([x, z], id) => {
  const root = groupIn(scene, x, 0, z);
  function part(col, y, w, h, d, offset = 0) {
    box(col, 0, y, offset, w, h, d, 0, 0, 0, root);
  }
  part(0x203d35, 0.43, 1.23, 0.8, 0.81);
  part(0x446257, 0.87, 1.31, 0.15, 0.87);
  for (let k of [-1, 1]) {
    part("#81edb3", 0.49, 0.38, 0.09, 0.018, k * 0.412);
    part("#81edb3", 0.49, 0.09, 0.38, 0.019, k * 0.412);
    box(iron, k * 0.49, 0.47, 0, 0.06, 0.94, 0.9, 0, 0, 0, root);
  }
  part("#81edb3", 0.96, 0.41, 0.012, 0.09);
  part("#81edb3", 0.96, 0.09, 0.012, 0.41);
  compact(root);
  glow(0, 1.11, 0, 0x46edbc, 2, 0.32, root);
  return { x, z, id, root };
});
function kitAct() {
  const a = near(crates, 2.45);
  if (!a || run.crates.includes(a.id)) return false;
  run.crates.push(a.id);
  run.stats.supplies++;
  let b = run.bag;
  b.cell = 100;
  b.bandages++;
  b.flares++;
  run.field.glass += 2;
  run.field.boards++;
  animateHand();
  sfx("lock");
  notify("Medical crate · Battery full · +1 bandage · +1 flare");
  saveShift(true);
  return true;
}
function kitMap(c) {
  c.fillStyle = "#94ffd6";
  c.font = "bold 6px monospace";
  for (let a of crates)
    if (!run.crates.includes(a.id)) c.fillText("+", a.x, a.z + 2);
}
function pack() {
  const b=run.bag,need=b.hp<=40;
  const note=need ? b.bandages
      ? "Use a bandage to recover 55 HP. You’ll have "+(b.hp+55)+" HP."
      : "Out of bandages. Look for a green crate marked +."
    : "Turn off your flashlight to recharge. Crates marked with a green + contain batteries, bandages and flares. UV works even with a dead battery.";
  sheet(
    "EQUIPMENT / 017",
    "Keeper’s bag",
    "<p><b>" +
      b.hp +
      " HP · " +
      Math.ceil(b.cell) +
      "% battery</b><br>"+note+"</p>"+(need?"":"<p>Flares distract hunters and ground mutants for 9 seconds. Stay out of their path. When hiding in a locker, hold your breath to lose pursuers faster.</p>")+"<p>" +
      [
        run.stats.bara===1?"Bara · One rescue from a street hunter":run.stats.bara===2?"Bara · Rescue used":"",
        hasPass ? "Gate card" : "",
        evidence ? "Archive 017" : "",
        run.labKey ? "Lab key" : "",
        run.labOpen ? "Lab unlocked" : "",
      ]
        .filter(Boolean)
        .join(" · ") +
      "</p>",
    [
      [shortcut17("KeyL")+"FLASHLIGHT " + (b.lit ? "ON" : "OFF"), () => useGear("torch")],
      [shortcut17("KeyN")+"NIGHT VISION " + (b.nv ? "ON" : "OFF"), () => useGear("nv")],
      [shortcut17("KeyH")+"BANDAGE ×" + b.bandages, () => useGear("bandage")],
      [shortcut17("KeyX")+"FLARE ×" + b.flares, () => useGear("flare")],
      [shortcut17("KeyR")+"RADIO", radioPanel],
      ["BESTIARY", bestiary],
      [shortcut17("KeyI")+"TACTICS", fieldPanel],
      ["CCTV", monitorMenu],
      ["BACK", resume],
    ],
  );
  $("card").className = "tools";
  const aid=$("card").querySelectorAll(":scope > button")[2];
  aid.id="firstAid17";
  aid.disabled=!b.bandages || b.hp>=100;
  if(b.hp<100 && !aid.disabled){
    if(need)aid.classList.add("triage17");
    if(need&&pad17.using){
      aid.focus({preventScroll:true});
      aid.scrollIntoView({block:"nearest"});
    }
  }
}
function marginNotes17(s) {
  const lines = [
    "The Horned One left two holes in the asphalt. Exactly where my boots had been.",
    "The Crawler scraped a straight line through the chalk. It heard me run. It never heard me turn.",
    "Mother Mist reached for my shadow. When I turned back, she was standing still again."
  ];
  return lines.map((line,i)=>s.readMask & (1<<i)
    ? '<div class="line"><strong>'+hunterNames[i]+'</strong>'+line+'</div>' : "").join("");
}
function bestiary() {
  const fieldText = (value) =>
    String(value)
      .replaceAll("&", "&amp;")
      .replaceAll("<", "&lt;")
      .replaceAll(">", "&gt;");
  let list = Object.entries(run.book),
    s = run.stats;
  sheet(
    "FIELD NOTES",
    "Bestiary",
    "<p>" +
      list.length +
      " species recorded · " +
      Math.round(s.meters) +
      " m walked<br>" +
      s.uv +
      " UV shots · " +
      s.scars +
      " wounds · " +
      s.supplies +
      " crates · " +
      run.deaths +
      " deaths</p>" +
      "<p><b>Ticket 017 / In the margins</b><br>Step sideways as a street hunter lunges. A clean dodge restores up to 12 stamina. Gold teeth on the sight mean a close UV hit restores up to 30.</p>" +
      "<p>Between the Lines / " + [1,2,4].filter(bit=>s.readMask & bit).length +
      " of 3 hunters<br>" + (s.slips||0) + " sidesteps / " + (s.closeShots||0) + " close flashes</p>" +
      (run.route?.mode==="campaign" && run.route.chapter>=4 ?
        "<p><b>Borrowed footsteps · "+(s.rewinds||0)+" used</b><br>Walk eight steps outside. Raise the compass away from other interactions and use Replay Steps. Costs 18 stamina. The Horned One and Crawler follow the sound.</p>":"") +
      "<p><b>Keeper’s Knock · "+rollCall17.kept().length+" names</b><br>Follow the cue, hold Listen and let go at the second knock. Secure the terminal before the animal wakes. Three names unlock a new choice at the gate. See Log → Night Roster.</p>"+
      marginNotes17(s) +
      list
        .map(
          ([k, v]) =>
            '<div class="line"><strong>' +
            fieldText(k) +
            "</strong>" +
            fieldText(v) +
            "</div>",
        )
        .join("") +
      (list.length
        ? ""
        : "<p>Enter enclosures and approach animal tracks to add entries.</p>"),
    [["BACK", pack]],
    pack,
  );
}
function radioPanel() {
  const a = nextTape(),
    ch = run.channel,
    titles = ["Patrol", "Field tapes", "Emergency channel"];
  let target =
    ch === 0
      ? objective()[0]
      : ch === 1
        ? a
        : closest(crates.filter((v) => !run.crates.includes(v.id)));
  let msg =
    ch === 0
      ? "Active objective · " + objective()[1]
      : ch === 1
        ? a
          ? "Nearest tape · " + a.title
          : "All tapes found."
        : target
          ? "Nearest medical crate"
          : "All crates collected.";
  sheet(
    "RECEIVER / FM",
    ["87.9", "94.6", "107.1"][ch] + " MHz",
    "<p>" +
      titles[ch] +
      " · " +
      msg +
      '</p><div class="tuning"><i style="left:' +
      [9, 40, 88][ch] +
      '%"></i></div><p>' +
      (target
        ? bearing(target) + " " + Math.ceil(distance(p, target)) + " m"
        : "Signal lost") +
      "</p>",
    [
      [
        "TURN DIAL",
        () => {
          run.channel = (ch + 1) % 3;
          radioPanel();
        },
      ],
      ...(ch && target
        ? [
            [
              "TRACK",
              () => {
                run.pin = ch === 1 ? "tape" : "crate";
                resume();
              },
            ],
          ]
        : []),
      ["ARCHIVE", chronicleJournal],
      ["BACK", pack],
    ],
    pack,
  );
  effect(radioFX);
}
function kitTick(dt, dist) {
  const b = run.bag;
  b.cell = Math.min(
    100,
    Math.max(
      0,
      b.cell +
        dt *
          (hidden || (!b.nv && !b.lit)
            ? 1.8
            : -(b.nv ? 1.25 : 0.19) * duty17.cell),
    ),
  );
  if (!b.cell && (b.nv || b.lit)) {
    b.nv = b.lit = false;
    notify(
      "Battery empty. Wait for it to recharge, then turn the flashlight on in your bag.",
    );
  }
  const text =
    b.hp +
    " HP  ·  " +
    (b.nv ? "NV " : !b.lit ? "OFF " : "") +
    Math.ceil(b.cell) +
    "%";
  if ($("vitals").textContent !== text) $("vitals").textContent = text;
  $("vitals").classList.toggle("injured", b.hp < 50);
  if (enclosure) logCreature(enclosure.title, enclosure.tip);
  if (dist < 19)
    logCreature(
      hunterNames[species],
      [
        "Use UV, then break its line of sight.",
        "Walk slowly. It follows running footsteps.",
        "Keep it in sight as you back away.",
      ][species],
    );
  if (dogTimer > 0) logCreature("Black Dog", "Follow the growl. Aim UV or move across its path as its front paws plant. It cannot turn in midair.");
  let a = near(crates, 2.45);
  if (a && !run.crates.includes(a.id) && !hidden && (campaignNight()!==-2 || facing(a)>.33))
    readout17.hint = (usePrompt17()) + " TAKE SUPPLIES";
  const boss = bossActive();
  if (boss) {
    lament.volume = score.volume = 0;
    pursuit.volume = 0;
    if (fxBank.abyss.paused) {
      fxBank.abyss.volume = 0.44;
      play(fxBank.abyss);
    }
  } else if (!fxBank.abyss.paused) fxBank.abyss.pause();
  if (motor) {
    if (!inRide()) loopRide(null);
    else if (fxBank[motor].paused) loopRide(motor);
  }
}
// A lifted finger must not release the same action held on another device.
const thumbs17={listen:null,run:null};
function listening17(){
  return !!(keys.KeyC || pad17.listen || thumbs17.listen!=null);
}
function holdingBreath() {
  return hidden && listening17() && stamina > 2;
}
$("bag").onclick = () => {
  if (!death) pack();
};
$("hold").onpointerdown = (e) => {
  if (mode !== "play" || death || thumbs17.listen!=null) return;
  thumbs17.listen=e.pointerId;
  // One thumb steers, the other can sweep the listening direction.
  if (!hidden && e.pointerType === "touch") {
    drag = e.pointerId;
    dragX = e.clientX;
    dragY = e.clientY;
  }
  e.currentTarget.setPointerCapture(e.pointerId);
};
$("hold").onlostpointercapture = (e) => {
  if (drag === e.pointerId) drag = null;
  if (thumbs17.listen===e.pointerId) thumbs17.listen=null;
};

// Fragments of the actual park audio beneath each recovered transcript.
const tapeTimers=[];
let tapeMedia=null;
function stopTape(){
  ambience.stopVoice();
  for(const timer of tapeTimers)clearTimeout(timer);
  tapeTimers.length=0;
  if(tapeMedia){
    for(const source of tapeMedia)source.pause();
    tapeMedia=null;
  }
}
function playTape(id){
  stopTape();
  const clip=ratriClips["t"+id],voiced=clip&&config.voice&&window.AudioContext;
  const btn=document.createElement("button");
  btn.className="cassette";
  $("card").append(btn);
  if(muted){
    btn.disabled=true;
    btn.textContent="Audio muted";
    return;
  }
  const ids=["lock","giant","glass","click","train","flare","engine"];
  const palette=[0,1,2,3,0,1,3,2,5,3,2,1,4,0,1,5,3,1,4,4,2,2,0,1,0,2,6,1,0,3];
  const cue=ids[palette[id]],tail=ids[(id+3)%7];
  const name=voiced?keeperTapes[id].speaker.split(" ")[0].toUpperCase():"AMBIENCE";
  function stop(){
    stopTape();
    btn.classList.remove("rolling");
    btn.textContent="REPLAY "+name;
    btn.onclick=start;
  }
  function start(){
    stopTape();
    const media=tapeMedia=[radioFX,fxBank[cue],fxBank[tail]];
    if(voiced)ambience.speak("t"+id,true);
    effect(radioFX);
    btn.classList.add("rolling");
    btn.textContent="STOP TAPE"+(voiced?" · "+Math.ceil(clip.length)+" s":"");
    btn.onclick=stop;
    const later=(fn,ms)=>tapeTimers.push(setTimeout(fn,ms));
    later(()=>sfx(cue,voiced?.09:.29,.8+(id%6)*.053),720);
    later(()=>sfx(tail,voiced?.06:.15,.78+(id%4)*.075),2650);
    // The recording length can vary with the decoder. Wait for all sources
    // to finish, including the last cue on recordings without dialogue.
    later(()=>{
      const finish=()=>{
        if(tapeMedia!==media)return;
        if(!btn.isConnected||(!ambience.speaking()&&media.every(a=>a.paused||a.ended)))stop();
        else tapeTimers[2]=setTimeout(finish,180);
      };
      finish();
    },2900);
  }
  start();
}
