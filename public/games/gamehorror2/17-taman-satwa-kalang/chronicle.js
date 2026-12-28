"use strict";
// The cassettes have stable IDs. A shift only assigns three of them to the
// intercepted broadcast. The player may still recover the entire catalog.
const keeperTapes = [
  [
    -19,
    60,
    "South gate",
    "Sari · ticket booth",
    "A child is waiting under the big clock with two tickets in hand. I thought he was lost until he called me by my mother’s name.",
  ],
  [
    20,
    46,
    "Giraffe junction",
    "Arga · patrol",
    "I passed this gate twice. The first time, the long-necked one watched me go by. The second time its head was still above the trees, but its footprints were right in front of my boots.",
  ],
  [
    60,
    60,
    "East fence",
    "Ratri · paramedic",
    "If you’re listening to this, touch the scar on your left palm. Remember who stitched it up?",
  ],
  [
    -45,
    60,
    "Deer trail",
    "Sari · ticket booth",
    "We used to ring a bell to call the deer. Since yesterday they’ve been coming before it rings.",
  ],
  [
    -66,
    20,
    "Warehouse trail",
    "Arga · patrol",
    "Separate the tape from its case. Someone’s stealing inventory numbers. Look for two white reels under the blue light.",
  ],
  [
    -20,
    11,
    "Quarantine wall",
    "Damar · technician",
    "Six switches are still live. Each time I turn one on, a name vanishes from the Quarantine door.",
  ],
  [
    20,
    -7,
    "Primate enclosure",
    "Ratri · paramedic",
    "I stood still so long my knees began to shake. The creature across the ditch shook too. We still share some of our memories.",
  ],
  [
    79,
    60,
    "East tower",
    "Damar · technician",
    "If the second set of footsteps stops a second after you do, don’t turn around. Look at the ground. Count the shadows.",
  ],
  [
    -100,
    18,
    "West fence",
    "Arga · patrol",
    "Three knocks came from inside the last locker. When I opened it, I found my own uniform, wet and still warm.",
  ],
  [
    -20,
    -33,
    "Tiger corridor",
    "Sari · ticket booth",
    "The child under the clock came back. This time he was an adult. Both tickets were intact and bore the same date.",
  ],
  [
    10,
    -60,
    "Aviary junction",
    "Arga · patrol",
    "That bird copies the evacuation order. If you hear my voice, wait until I say the date. Birds never remember dates.",
  ],
  [
    60,
    -48,
    "Elephant trail",
    "Ratri · paramedic",
    "The cracked tusk left a mark on the wall. I thought she was trying to attack me. Then I saw what she’d actually hit. The thing behind me.",
  ],
  [
    100,
    -60,
    "Pond edge",
    "Damar · technician",
    "There’s a cable underwater running to the transmitter building. It doesn’t carry electricity. I can hear someone breathing inside it.",
  ],
  [
    -80,
    -100,
    "West tower",
    "Arga · patrol",
    "From up here I can see the whole zoo. Every keeper is facing the gate. Together they form a second fence.",
  ],
  [
    -20,
    -87,
    "Clinic trail",
    "Ratri · paramedic",
    "The drug list is too short for fifteen enclosures. That fluid was meant for a single patient. The rest were just memory donors.",
  ],
  [
    47,
    -100,
    "Marsh edge",
    "Damar · technician",
    "The shift supervisor asked me to set the alarm before two. I did that yesterday. And the day before. I know the exact color of the sky three minutes before it rains.",
  ],
  [
    -86,
    -127,
    "Radio tower",
    "Sari · ticket booth",
    "Three collars transmit digits. Photograph them one by one. Don’t put them in numerical order. The radio knows the order of the shots.",
  ],
  [
    -9,
    -134,
    "Old platform",
    "Ratri · paramedic",
    "We played here as kids. A nod meant follow me. A shake of the head meant hide. If they wear my face, you know what to look for.",
  ],
  [
    87,
    -127,
    "Pump house",
    "Damar · technician",
    "Pressure jumps three bar each time the machine inhales. Open the drain to lower it by two. Above nine bar, the tank empties itself.",
  ],
  [
    59,
    -157,
    "End of the tracks",
    "Arga · patrol",
    "There’s a train car without doors. In the last window I saw myself facing away from me. Across my back were the words DON’T LET HIM OUT.",
  ],
  [
    -80,
    -176.5,
    "West stop",
    "Sari · ticket booth",
    "A train driver asked for two tickets and paid with a coin that had a hole in the middle. I peered through the hole and saw my little sister’s eye blink.",
  ],
  [
    80,
    -176.5,
    "East stop",
    "Damar · technician",
    "The tour tracks end at the fence. Yet every night a carriage returns packed with schoolchildren from thirty years ago.",
  ],
  [
    -80,
    -206,
    "Aquarium",
    "Arga · patrol",
    "The cracks in the glass spread like handwriting. I pressed my palm against it. Something wrote from the other side. My name, complete with a title I haven’t earned yet.",
  ],
  [
    -32,
    -206,
    "Food court",
    "Sari · ticket booth",
    "The soup at table seven never cools. Since the fire, no one has dared to move the spoon beside the second bowl.",
  ],
  [
    4,
    -206,
    "Public restroom",
    "Arga · patrol",
    "In the mirror I saw a man in a white uniform answer the phone. I washed my face. When I looked up again, the receiver was in my hand.",
  ],
  [
    35,
    -206,
    "Ranger House",
    "Ratri · paramedic",
    "I left the lab key in the Ranger House. You can take it. Before you go in, remember that I signed the consent form for that experiment myself.",
  ],
  [
    80,
    -206,
    "Greenhouse",
    "Sari · ticket booth",
    "The roots had grown around a collar. When I lifted it, the leaves whispered in the voice of the child who used to wait under the clock.",
  ],
  [
    -80,
    -241,
    "Service tunnel",
    "Damar · technician",
    "There are three breakers in the yard east of the lab. Step into the glowing ring. Turn around. When the loudspeaker’s mouth turns white, fire UV.",
  ],
  [
    -31,
    -254,
    "Laboratory",
    "Ratri · sealed recording",
    "You died in the fire that night. I copied your memories into the seventeenth patient. Every time you walk out, the whole park relives that night. Find the Operator east of the lab. Silence it before it borrows your voice.",
  ],
  [
    69,
    -245,
    "Safari",
    "Arga · patrol",
    "If your headlights catch a uniform in the middle of the road, don’t honk. The last time I did, every blade of grass stood up and ran after me.",
  ],
].map(([x, z, title, speaker, text], id) => ({
  x,
  z,
  title,
  speaker,
  text,
  id,
}));

Object.assign(badges, {
  tape1: ["Tape Head", "Collect a keeper’s tape"],
  tape10: ["Voices Through the Fence", "Find ten different tapes"],
  tape20: ["Midnight Library", "Find twenty different tapes"],
  tape30: ["Every Voice Accounted For", "Collect all thirty transcripts"],
  tune: ["On the Same Frequency", "Find all three assigned tapes in a single shift"],
  field: ["Model Employee", "Complete the duty keeper’s habitat assignment"],
  northfilm: ["Northbound", "Find the tapes at both tour stops"],
  signatures: ["Four Witnesses", "Collect recordings from Sari, Damar, Arga and Ratri"],
  lablog: ["Consent", "Unlock Ratri’s testimony from the lab"],
  crown: ["Off the Air", "Trip all three of the Operator’s breakers"],
  exact: [
    "No Echo",
    "Defeat the Operator without getting hit by a wave or missing a shot",
  ],
  oddnight: ["Déjà Vu", "Find six recordings in New Game+"],
  neons: ["Half a Roll", "Photograph eight different species"],
  darkroom: ["All Eyes", "Photograph all fifteen mutants in a single shift"],
  hardcard: ["On the Threshold", "Get the Quarantine card in Nightmare mode"],
  turn: ["Second Chance", "Secure six habitats after getting caught"],
  rescuegrid: ["Homecoming Protocol", "Rescue Ratri and prepare the antidote"],
  quietstep: ["Hold Your Breath", "Hide in a locker for six seconds"],
  returnhome: ["The Second Ticket", "Witness Kalang’s true ending"],
});
Object.assign(endings, {
  true: [
    "The Second Ticket",
    "Break loop 017",
    "Ratri opens the door and walks out alone. This time she remembers the fire. Two punched tickets rest in her palm. When the clock strikes 02.01, the keepers in the cages begin to say their own names.",
  ],
});
Object.assign(shots, {
  rewind: [
    6,
    1.8,
    -238,
    6,
    2.65,
    -243,
    6,
    3.85,
    -251,
    "“Specimen 017. Repeat your name.”",
  ],
  sever: [
    9,
    2.3,
    -241,
    6,
    1.55,
    -244,
    6,
    2.8,
    -251,
    "“My name won’t fit on that collar.”",
  ],
  sisterRoad: [
    -5,
    1.45,
    57,
    -1,
    2,
    61,
    0,
    3.5,
    68,
    "Ratri lets go of your hand. For the first time, the clock ticks forward.",
  ],
  secondTicket: [
    0,
    1.6,
    -149,
    0,
    1.35,
    -156,
    -3,
    1.7,
    -162,
    "“Thank you for waiting on the platform.”",
  ],
});
let ticketPlus17;
function ticketReel17(){
  if(!replayClip){
    ticketPlus17=!!run?.plus;
    try{localStorage.setItem("kalang.ticketPlus",JSON.stringify(ticketPlus17))}catch{}
  }else ticketPlus17??=readLocal("kalang.ticketPlus");
  cuts.true=ticketPlus17===true
    ? ["rewind", "sever", "secondTicket", "sisterRoad", "empty"]
    : ["rewind", "sever", "sisterRoad", "empty"];
}
cuts.true = ["rewind", "sever", "sisterRoad", "empty"];

const keeperCenter = { x: 6, z: -251 },
  keepers = [
    { x: 6, z: -242, name: "South" },
    { x: -2, z: -256, name: "West" },
    { x: 14, z: -256, name: "East" },
  ];
let broadcast = null,
  tapeModel = null,
  keeperStage = null,
  keeperBoss = null;
const bossActive = () => !!broadcast;
const chronicleExit = () => !!run?.archive?.defeated;
const bossTarget = () =>
  broadcast ? keepers[broadcast.order[broadcast.stage]] : keepers[0];
const tapeNo = (id) => String(id + 1).padStart(2, "0");
function chronicleReset(retry, data) {
  broadcast = null;
  chronicleFilm("", 0);
  if (!run.archive) {
    const pool = [...pens.keys()];
    run.archive = {
      tapes: [],
      targets: [
        Math.floor(Math.random() * 9),
        9 + Math.floor(Math.random() * 11),
        20 + Math.floor(Math.random() * 8),
      ],
      subject: pool[Math.floor(Math.random() * pool.length)],
      capture: Math.random() < 0.5,
      defeated: false,
    };
  }
}
function nextTape() {
  if (!run?.archive) return null;
  return (
    closest(
      keeperTapes.filter(
        (o) =>
          !run.archive.tapes.includes(o.id) && (o.id !== 28 || run.labOpen),
      ),
    ) || null
  );
}
function tuned() {
  return run.archive.targets.every((id) => run.archive.tapes.includes(id));
}
function subjectDone() {
  const a = run.archive;
  return a.capture ? run.photos.has(a.subject) : pens.get(a.subject).done;
}
function keeperReady() {
  return hasPass && tuned() && run.archive.tapes.includes(28) && run.labOpen;
}
function chronicleObjective() {
  const a = run.archive;
  if (broadcast)
    return broadcast.armed
      ? [keeperCenter, "Operator"]
      : [bossTarget(), "Ring " + bossTarget().name];
  let id = a.pin;
  if (id === "field" && !subjectDone()) {
    const b = pens.get(a.subject);
    if (b === enclosure)
      return a.capture
        ? [b.done ? b.rig?.root.position || b : b.mob, "Photo " + b.title]
        : [b, "Terminal"];
    return threshold17(b);
  }
  if (!Number.isInteger(id) || a.tapes.includes(id))
    id = a.targets.find((i) => !a.tapes.includes(i)) ?? 28;
  if (id === 28 && !a.tapes.includes(id)) {
    if (!run.labKey && !run.labOpen) return [{ x: 35, z: -211 }, "Lab key"];
    if (!run.labOpen) return [{ x: -31, z: -243 }, "Lab entrance"];
  }
  if (!a.tapes.includes(id) && keeperTapes[id])
    return [keeperTapes[id], "Tape " + tapeNo(id)];
  if (!hasPass || a.defeated) {
    run.pin = "main";
    return objective();
  }
  return [keepers[0], "Ring east of lab"];
}
function keeperPin(id) {
  run.archive.pin = id;
  run.pin = "story";
  resume();
  notify("Tracking " + chronicleObjective()[1], 3);
}

function commissioned() {
  const a = run.archive;
  return a.targets
    .map((id) => (a.tapes.includes(id) ? "✓ " : "") + keeperTapes[id].title)
    .join(" · ");
}
function chronicleJournal() {
  const a = run.archive,
    back = () => journal(),
    countNow = a.targets.filter((i) => a.tapes.includes(i)).length;
  const side = (a.capture ? "Photograph " : "Isolate ") + names[a.subject];
  const plus = run.plus
    ? "<p><b>Second loop · A scorched page</b><br>Ratri, in every life before this one, I chose the south gate. This time I want to know who stays behind to turn out the lights.</p>"
    : "";
  let text =
    '<button id="archiveBack" style="float:right;padding:6px 10px;border:1px solid #a79875">← BOOK</button>' +
    "<p><b>Assignment · " +
    countNow +
    "/3</b><br>Collect the tapes under teal lights at these three locations in any order.<br>" +
    commissioned() +
    "</p>" +
    '<button id="trackFiles" class="line"><strong>◎ Track testimony</strong>' +
    (a.defeated
      ? "Return to the south gate."
      : !tuned()
        ? "Find the three tapes marked with triangles on the map."
        : !a.tapes.includes(28)
          ? "Get the key from the Ranger House, then collect tape 29 in the lab."
          : !hasPass
            ? "Take the Quarantine card to power the breakers."
            : "Touch the south breaker in the arena east of the lab.") +
    "</button>" +
    '<button id="trackSubject" class="line"><strong>' +
    (subjectDone() ? "✓ " : "○ ") +
    side +
    "</strong>Random side assignment · " +
    (subjectDone() ? "Complete" : "Track this habitat") +
    "</button>" +
    plus +
    "<p><b>Archive · " +
    a.tapes.length +
    "/30 this shift</b><br>Select a title to track it or read the transcript. A ◇ marks a transcript saved from another shift.</p>";
  for (let t of keeperTapes) {
    let found = a.tapes.includes(t.id);
    text +=
      '<button class="line" data-tape="' +
      t.id +
      '"><strong>' +
      (found ? "✓ " : a.targets.includes(t.id) ? "▲ " : "○ ") +
      tapeNo(t.id) +
      " · " +
      t.title +
      "</strong>" +
      t.speaker +
      (!found && saved.has("tapelog" + t.id) ? " ◇" : "") +
      "</button>";
  }
  sheet("RADIO / 017", "Keeper voices", text, [["BACK", back]], back);
  $("archiveBack").onclick = back;
  $("trackFiles").onclick = () => keeperPin(null);
  $("trackSubject").onclick = () => keeperPin("field");
  document.querySelectorAll("[data-tape]").forEach(
    (btn) =>
      (btn.onclick = () => {
        const id = Number(btn.dataset.tape);
        if (a.tapes.includes(id) || saved.has("tapelog" + id))
          tapeSheet(keeperTapes[id], true);
        else keeperPin(id);
      }),
  );
}
function tapeSheet(t, replay = false) {
  const back = replay ? chronicleJournal : resume;
  let a = run.archive,
    owned = a.tapes.includes(t.id);
  const actions = [[replay ? "BACK" : "RESUME", back]];
  if (!owned) actions.push(["TRACK TAPE", () => keeperPin(t.id)]);
  if (!replay)
    actions.push(
      ["TRACK ASSIGNMENT", () => keeperPin(null)],
      ["ARCHIVE", chronicleJournal],
    );
  let plus = "";
  if (run.plus) {
    const echoes = [
      "Tucked inside the case is a photo of young Ratri at the ticket booth. On the back, someone has replaced the date of the fire with today’s date.",
      "After the recording ends, you hear your own voice naming three keepers who will go missing. All three are still on duty.",
      "There was a loop where Ratri made it home. In that loop, no one brought back the second ticket.",
      "Under the old label, in your handwriting, are the words “If you forget my face, wait until the clock passes two.”",
      "Ratri answers on side B. “This morning I set the table for one. Then I cried. Maybe this is what getting better feels like.”",
    ];
    plus =
      "<p><b>Side B · Second loop</b><br>" +
      echoes[Math.floor(t.id / 6)] +
      "</p>";
  }
  sheet(
    "TAPE " + tapeNo(t.id) + " / " + t.speaker,
    t.title,
    (ratriClips["t" + t.id]?.text
      ? "<p>“" +
        ratriClips["t" + t.id].text +
        "”</p><details class='tapeLog'><summary>" +
        "Archive notes" +
        "</summary><p>" +
        t.text +
        "</p></details>"
      : "<p>“" + t.text + "”</p>") +
      plus +
      (a.targets.includes(t.id)
        ? "<p>Part of your assignment · " +
          a.targets.filter((i) => a.tapes.includes(i)).length +
          "/3</p>"
        : ""),
    actions,
    back,
  );
  playTape(t.id);
}
function collectTape(t) {
  const a = run.archive;
  animateHand();
  a.tapes.push(t.id);
  earn("tapelog" + t.id);
  grace = Math.max(grace, 6);
  dogTimer = ambush = 0;
  if (a.pin === t.id) a.pin = null;
  let n = keeperTapes.filter((o) => saved.has("tapelog" + o.id)).length;
  for (let k of [1, 10, 20, 30]) if (n >= k) earn("tape" + k);
  if (a.tapes.includes(28)) earn("lablog");
  if (tuned()) earn("tune");
  if ([20, 21].every((i) => a.tapes.includes(i))) earn("northfilm");
  if (
    new Set(a.tapes.map((i) => keeperTapes[i].speaker.split(" ")[0])).size === 4
  )
    earn("signatures");
  if (run.plus && a.tapes.length >= 6) earn("oddnight");
  saveShift(true);
  tapeSheet(t);
}
function chronicleMap(c) {
  if (!run?.archive) return;
  c.save();
  for (const t of keeperTapes) {
    if (run.archive.tapes.includes(t.id)) continue;
    if (run.archive.targets.includes(t.id) || (t.id === 28 && tuned())) {
      c.fillStyle = "#ffcf6a";
      c.beginPath();
      c.moveTo(t.x, t.z - 2.5);
      c.lineTo(t.x - 2.3, t.z + 1.5);
      c.lineTo(t.x + 2.3, t.z + 1.5);
      c.fill();
    } else {
      c.fillStyle = "#73ffe5";
      c.fillRect(t.x - 0.9, t.z - 0.9, 1.8, 1.8);
    }
  }
  if (tuned()) {
    c.strokeStyle = "#ff6847";
    c.lineWidth = 0.8;
    c.beginPath();
    c.arc(keeperCenter.x, keeperCenter.z, 11, 0, Math.PI * 2);
    c.stroke();
  }
  c.restore();
}
function chronicleAct() {
  if (!run?.archive || death || hidden || enclosure || inRide()) return false;
  if (broadcast) {
    if (broadcast.armed) notify(operatorCue17(broadcast),1.5);
    else if (distance(p, bossTarget()) < 3.4) {
      // The middle breaker throws its own charge back at the player.
      // It is anchored to the place of use, so any clear direction is safe.
      const span=run.difficulty==="easy"?2.45:run.difficulty==="normal"?1.95:1.59;
      broadcast.wave = broadcast.stage===1 ? {x:p.x,z:p.z,r:2.15,span,elapsed:0} : null;
      broadcast.second=false;
      broadcast.armed = true;
      broadcast.elapsed = 0;
      cool = 0;
      animateHand();
      effect(gateFX);
      if(broadcast.stage===2)notify("Two taps. Fire once for each white light.",1.9);
      else messageUntil=time;
    } else
      notify(
        "Approach the gold ring to the " + bossTarget().name.toLowerCase() + ".",
        2,
      );
    return true;
  }
  if (!run.archive.defeated && near(keepers, 3.4)) {
    if (!keeperReady()) {
      notify(
        !tuned()
          ? "Find the three assigned tapes in the Archive."
          : !run.archive.tapes.includes(28)
            ? "Bring Ratri’s testimony from the lab."
            : "Quarantine card required.",
        4,
      );
      return true;
    }
    sheet(
      "QUARANTINE / EMERGENCY BROADCAST",
      "Operator",
      "<p>“Specimen 017, get back into bed.” On the screen, you see footage of yourself opening your eyes for the first time.</p><p>Use each gold breaker, then fire UV at the white eye. The second breaker electrifies the floor. Step out of the red circle. The last one needs two flashes. Wait for white each time. Leave the arena to cancel.</p>",
      [
        ["CUT BROADCAST", beginBroadcast],
        ["BACK", resume],
      ],
    );
    return true;
  }
  const tape = near(keeperTapes, 2.55);
  if (
    !tape ||
    run.archive.tapes.includes(tape.id) ||
    (tape.id === 28 && !run.labOpen)
  )
    return false;
  collectTape(tape);
  return true;
}
function beginBroadcast() {
  run.pin = "story";
  run.archive.pin = null;
  broadcast = {
    order: shuffled([0, 1, 2]),
    stage: 0,
    elapsed: 0,
    armed: false,
    wave: null,
    wait: 2,
    faults: 0,
  };
  dogTimer = ambush = 0;
  cool = 0;
  grace = 10;
  logCreature(
    "Operator",
    "Kalang’s broadcast supervisor. Dodge the red echoes and activate the gold breakers. Fire UV when its eyes turn white.",
  );
  yaw = Math.atan2(p.x - keeperCenter.x, p.z - keeperCenter.z);
  pitch = 0.09;
  resume();
  notify("Step into the gold ring. Avoid the red circles.", 3);
  sfx("giant", 0.41, 0.82);
}
function operatorCue17(b){
  if(!b.armed)return "Activate ring";
  if(b.wave)return distance(p,b.wave)<b.wave.r?"Leave red circle":"Hold outside ring";
  if(b.stage===2)return b.second?"Second UV flash":"First UV flash";
  return "Aim UV at white eye";
}
function bossUV() {
  const b = broadcast;
  if (!b) return false;
  if (!b.armed) {
    notify("Activate the gold breaker first.", 2);
    return true;
  }
  if (b.wave || b.elapsed < 1) {
    if(!b.wave)notify("Wait for the eye to turn white.",1);
    return true;
  }
  if (!(facing(keeperCenter) >= 0.83) || Math.abs(pitch) > 0.89) {
    notify("Aim at the Operator in the center!", 1);
    return true;
  }
  animateHand();
  run.stats.uv++;
  uvLightUntil = time + (reduce ? 0.08 : 0.27);
  sfx("glass", 0.36, 0.89);
  effect(radioFX);
  b.recoil=time;
  rumble17(105,.29,.54);
  if(b.stage===2&&!b.second){
    b.second=true;
    ambience.strike("knock",.35,.12,.91,null,-.15);
    b.elapsed=0;
    notify("One tap. Wait for the eye to open again.",1);
    return true;
  }
  b.armed = b.second = false;
  b.elapsed = 0;
  b.wave = null;
  b.wait = 2;
  cool = 0;
  b.stage++;
  if (b.stage === 3) {
    run.archive.defeated = true;
    broadcast = null;
    earn("crown");
    if (!b.faults) earn("exact");
    grace = 13;
    run.pin = "main";
    saveShift(true);
    notify("Broadcast cut. Choose Break loop 017 at the south gate.", 7);
  } else notify("Connections cut · " + b.stage + "/3. Find the next breaker.", 3);
  return true;
}
function operatorFight(dt) {
  let b = broadcast;
  if (distance(p, keeperCenter) > 17) {
    broadcast = null;
    grace = 8;
    cool = 0;
    notify("You left the arena. Touch a breaker to try again.", 4);
    return;
  }
  grace = Math.max(3, grace);
  dogTimer = ambush = 0;
  let target = bossTarget(),
    d = distance(p, target),
    action = usePrompt17();
  if (b.armed) {
    if(b.wave){
      const w=b.wave;
      w.elapsed+=dt;
      const inside=distance(p,w)<w.r;
      readout17.hint=inside?"MOVE OUT OF THE RED CIRCLE":"CLEAR · AIM AT THE OPERATOR";
      if(w.elapsed>=w.span){
        if(inside){b.faults++;hurt(18,"Breaker discharge")}
        else {sfx("lock",.3,1.15);rumble17(47,.08,.22)}
        b.wave=null;
        b.elapsed=.64;
      }
      return;
    }
    const before=b.elapsed;
    b.elapsed += dt;
    if(before<1&&b.elapsed>=1)ambience.strike("knock",.32,0,b.second?1.19:1.02,null,.13);
    const limit=run.difficulty==="easy"?8:run.difficulty==="normal"?6:4.5;
    const prefix=b.stage===2?(b.second?"2/2 · ":"1/2 · "):"";
    readout17.hint=prefix+(b.elapsed<1?(b.second?"WAIT FOR WHITE":"AIM AT THE OPERATOR"):
      bearing(keeperCenter)+" FIRE UV · "+Math.max(0,Math.ceil(limit-b.elapsed))+" s");
    if (b.elapsed > limit) {
      b.armed = b.second = false;
      b.elapsed = 0;
      b.wait = 1.6;
      b.faults++;
      hurt(18, "Connection restored");
    }
    return;
  }
  if (d < 3.4)
    readout17.hint = action + " CUT CONNECTION " + (b.stage + 1) + "/3";
  else
    readout17.hint =
      bearing(target) +
      " BREAKER " +
      target.name.toUpperCase() +
      " · " +
      Math.ceil(d) +
      " m";
  if (b.wave) {
    b.wave.elapsed += dt;
    if (distance(p, b.wave) < b.wave.r)
      readout17.hint = "LEAVE THE RED CIRCLE";
    if (b.wave.elapsed > b.wave.span) {
      if (distance(p, b.wave) < b.wave.r) {
        b.faults++;
        hurt(20, "Operator’s echo");
      }
      sfx("lock", 0.38, 0.77);
      b.wave = null;
      b.wait = 1.85 - b.stage * 0.24;
    }
  } else if ((b.wait -= dt) <= 0 && d >= 3.4) {
    b.wave = {
      x: p.x,
      z: p.z,
      r: 2.6 + b.stage * 0.32,
      span: run.nightmare ? 1.35 : 1.82,
      elapsed: 0,
    };
    sfx("giant", 0.28, 1.11);
  }
}
function chronicleTick(dt) {
  if (!run?.archive || death) return;
  if (broadcast) {
    operatorFight(dt);
    return;
  }
  if (subjectDone()) earn("field");
  if (run.photos.size >= 8) earn("neons");
  if (run.photos.size >= 15) earn("darkroom");
  if (run.nightmare && hasPass) earn("hardcard");
  if (completed >= 6 && run.deaths) earn("turn");
  if (run.rescue && run.pump) earn("rescuegrid");
  if (hidden && hideTime >= 6) earn("quietstep");
  if (hidden || inRide() || enclosure) return;
  const action = usePrompt17();
  if (!run.archive.defeated && near(keepers, 3.4))
    readout17.hint = action + " BROADCAST BREAKER";
  const t = near(keeperTapes, 2.55);
  if (t && !run.archive.tapes.includes(t.id) && (t.id !== 28 || run.labOpen))
    readout17.hint = action + " TAKE TAPE " + tapeNo(t.id);
}

function makeCassette() {
  // One shared object, one reprinted label. The ID and station match the
  // archive even when a save/load changes which tape is nearest.
  const root=groupIn(scene);
  const body=(color,x,y,z,w,h,d,r=0)=>box(color,x,y,z,w,h,d,0,0,r,root);
  body(0x212a29,0,0,0,.69,.386,.09);
  body(0x212a29,0,0,0,.658,.423,.09);
  for(const s of [-1,1]){
    body(0x52645e,0,.202*s,0,.64,.013,.094);
    body(0x121614,.338*s,0,0,.012,.37,.097);
    body(0x394744,.212*s,-.164,.052,.016,.093,.025,.35*s);
  }
  body(0x394744,0,-.165,.053,.421,.092,.021);
  body(0x272e2d,0,-.17,.064,.406,.079,.008);
  for(const x of [-.166,-.106,.106,.166])
    shape("pole",0x0e1011,x,-.177,.069,.039,.011,.039,pi*.5,0,0,root);
  compact(root);
  const card=texture(512,320,()=>{}),c=card.image.getContext("2d");
  function circle(g,color,x,y,r){
    g.fillStyle=color;g.beginPath();g.arc(x,y,r,0,2*pi);g.fill();
  }
  const wheel=texture(64,64,g=>{
    circle(g,"#554532",32,32,32);circle(g,"#fff3c6",32,32,29);
    circle(g,"#231d16",32,32,20);
    g.translate(32,32);g.fillStyle="#efdbab";
    for(let i=0;i<6;i++){
      g.fillRect(-3,-21,6,9);g.rotate(pi/3);
    }
  });
  function label(t,mission){
    const pat=c.createLinearGradient(36,0,130,320);
    pat.addColorStop(0,"#636b63");pat.addColorStop(.12,"#303b3c");pat.addColorStop(1,"#111716");
    c.fillStyle=pat;c.fillRect(0,0,512,320);
    c.strokeStyle="#0d1514";c.lineWidth=5;c.strokeRect(7,8,498,304);
    for(const x of [22,490])for(const y of [23,297]){
      circle(c,"#101518",x,y,10);circle(c,"#af9774",x,y,7);
      c.fillStyle="#453431";c.fillRect(x-5,y-1,10,2);c.fillRect(x-1,y-5,2,10);
    }
    c.fillStyle="#e7dabe";c.fillRect(43,24,426,208);
    c.fillStyle=mission?"#f3aa3e":"#4dd4b1";c.fillRect(43,98,426,116);
    c.fillStyle="#202b27";c.fillRect(43,202,426,6);
    c.fillStyle="#a5391f";c.fillRect(50,30,86,61);c.fillStyle="#ffedb8";
    c.font="900 57px Georgia";c.fillText(tapeNo(t.id),58,80);
    c.fillStyle="#38322b";c.font="700 18px monospace";
    c.fillText(mission?"KALANG  /  ASSIGNMENT":"KALANG  /  FIELD RECORD",149,49);
    c.font="italic 700 34px Georgia";c.fillText(t.title,147,84,313);
    c.fillStyle="#0d1514";c.fillRect(99,115,314,76);
    for(const x of [142,370])circle(c,"#13201f",x,153,48);
    c.fillStyle="#70533d";c.fillRect(202,134,108,38);
    c.fillStyle="#aec0a5";c.fillRect(207,139,98,28);
    for(const x of [177,335])circle(c,"#35261d",x,153,36);
    c.fillStyle="#feebc0";
    for(let x=222;x<300;x+=7)c.fillRect(x,148,2,x===257?15:6);
    for(let i=0;i<240;i++){
      c.fillStyle=i%2?"#0002":"#ffffed25";
      c.fillRect(i*173%512,i*i*7%311,1+i%6,1);
    }
    card.needsUpdate=true;
  }
  const face=new T.Mesh(new T.PlaneGeometry(.676,.415),new T.MeshBasicMaterial({map:card}));
  face.position.z=.048;root.add(face);
  const spool=new T.PlaneGeometry(.089,.089),ivory=new T.MeshBasicMaterial({map:wheel,alphaTest:.45});
  const reels=[-1,1].map(s=>{
    const m=new T.Mesh(spool,ivory);m.position.set(s*.15,.009,.051);root.add(m);return m;
  });
  const halo=glow(0,0,-.12,0x69e9bf,2,.57,root);
  let marked=false;
  root.showTape=(t,clock,day)=>{
    const mission=run.archive.targets.includes(t.id);
    if(t.id!==root.tapeId||mission!==marked){
      root.tapeId=t.id;marked=mission;label(t,mission);
      halo.material.color.setHex(mission?0xffbf61:0x69e9bf);
    }
    halo.visible=!day;
    const phase=day||reduce?0:clock;
    halo.material.opacity=.46+.09*Math.sin(phase*2.3);
    reels[0].rotation.z=-.81*phase;
    reels[1].rotation.z=.48-.46*phase;
  };
  root.visible=false;
  return root;
}
function keeperRing(parent, r, w, color) {
  const mesh = new T.Mesh(
    new T.RingGeometry(r - w, r, 42),
    new T.MeshBasicMaterial({
      color,
      side: T.DoubleSide,
      transparent: true,
      opacity: 0.86,
      depthWrite: false,
    }),
  );
  mesh.rotation.x = -pi / 2;
  mesh.position.y = 0.12;
  parent.add(mesh);
  return mesh;
}
// The flat warning ring is underneath the camera when a charge starts.
 // Wrap it with one translucent high-voltage fence at the actual hit radius.
function surgeFence17(floor){
  const map=texture(512,128,c=>{
    const fade=c.createLinearGradient(0,0,0,128);
    for(const [d,v] of [[0,"#ff6b2f00"],[.26,"#ff80211a"],[.62,"#f145113d"],[1,"#ff3f13b3"]])
      fade.addColorStop(d,v);
    c.fillStyle=fade;c.fillRect(0,0,512,128);
    for(let i=0;i<32;i++){
      const x=i*16;
      c.fillStyle="#ffc564ad";c.fillRect(x,85,i%4?2:4,i%4?5:23);
      if(i%4===2){
        c.strokeStyle="#ffaf56c7";c.lineWidth=2;
        c.beginPath();c.moveTo(x-9,56);c.lineTo(x,42);c.lineTo(x+9,56);
        c.closePath();c.stroke();
        c.fillStyle="#fedb86";c.fillRect(x-1,47,2,5);c.fillRect(x-1,53,2,2);
      }
    }
    for(let i=0;i<2;i++){
      c.lineWidth=i?1.4:4;c.strokeStyle=i?"#ffffbc":"#ff421d";
      c.beginPath();
      for(let x=0;x<=512;x+=4){
        const a=x*pi/256;
        c.lineTo(x,72+Math.sin(a*19)*3+Math.sin(a*51)*4+Math.sin(a*7)*3);
      }
      c.stroke();
    }
  });
  map.wrapS=T.RepeatWrapping;map.repeat.x=3;
  const veil=new T.Mesh(new T.CylinderGeometry(1,1,1,48,1,true),
    new T.MeshBasicMaterial({map,transparent:true,side:T.DoubleSide,depthWrite:false,blending:T.AdditiveBlending}));
  veil.name="Breaker discharge";floor.add(veil);
  return veil;
}
function createArena() {
  const floor = groupIn(scene),
    pads = keepers.map(({ x, z }) => {
      const base = groupIn(floor, x, 0, z);
      shape("pole", 0x2e393a, 0, 0.06, 0, 3.85, 0.1, 3.85, 0, 0, 0, base);
      for (let j = 0; j < 3; j++) {
        let y = 0.16 + j * 0.21;
        shape(
          "pole",
          j === 1 ? 0x473b2c : 0x141d1e,
          0,
          y,
          0,
          0.96 - j * 0.12,
          0.22,
          0.96 - j * 0.12,
          0,
          0,
          0,
          base,
        );
      }
      for (let i = 0; i < 12; i++) {
        const a = (i * pi) / 6;
        box(
          0xc2b083,
          1.32 * Math.sin(a),
          0.124,
          1.32 * Math.cos(a),
          0.064,
          0.032,
          0.24,
          0,
          a,
          0,
          base,
        );
      }
      compact(base);
      const ring = keeperRing(base, 1.77, 0.18, 0xffbb44);
      const halo = glow(0, 0.93, 0, 0xffb749, 5, 0.87, base);
      const eye = box(
        "#ffdb84",
        0,
        0.76,
        0,
        0.46,
        0.23,
        0.46,
        0,
        0.44,
        0,
        base,
      );
      return { ring, halo, eye };
    });
  const blast = keeperRing(floor, 1, 0.09, 0xff3c27),
    pulse = keeperRing(floor, 1, 0.3, 0xff6a33);
  return { floor, pads, blast, pulse, fence:surgeFence17(floor) };
}
// The Operator wears the silhouette of a broadcast tower. Its ribs surround
// the suspended signal lamp. Angled loudspeakers fan out behind the mask.
function createOperator() {
  const root = groupIn(scene, keeperCenter.x, 0, keeperCenter.z),
    body = groupIn(root),
    mask = groupIn(body, 0, 4.22, 0.27);
  const brassOx = surface(0x705033),
    ceramic = surface(0xc9bd91),
    tar = surface(0x18161d),
    light = new T.MeshBasicMaterial({ color: 0xff673c });
  const pipe = (part, mat, pts, radii) => sinew(part, mat, pts, radii, 10, 7);
  profile(
    body,
    tar,
    [
      [0.18, 1.08, 0.58],
      [0.35, 0.96, 0.65],
      [1.21, 0.41, 0.39],
      [2.15, 0.3, 0.23],
      [3.4, 0.56, 0.35],
      [3.62, 1.17, 0.32],
      [3.71, 0.35, 0.25],
      [4.32, 0.19, 0.18],
    ],
    (v, a, j) => {
      v[2] += 0.07 * Math.cos(13 * a);
      if (j === 0) v[1] += 0.29 * (1 + Math.cos(19 * a));
    },
    44,
  );
  const arms = [];
  for (let s of [-1, 1]) {
    for (let n = 0; n < 7; n++) {
      const y = 3.51 - 0.18 * n,
        w = 1.07 - n * 0.078;
      pipe(
        body,
        n % 3 === 1 ? brassOx : ceramic,
        [
          [s * 0.18, y, 0],
          [s * w, y + 0.05, 0.34],
          [s * 0.4, y - 0.24, 0.66],
        ],
        [0.072, 0.052, 0.007],
      );
    }
    for (let n = 0; n < 4; n++) {
      const x = s * (1.2 + n * 0.42);
      pipe(
        body,
        tar,
        [
          [s * 0.5, 3.66, -0.12],
          [x, 2.4 - n * 0.31, 0.54],
          [x + s * 0.4, 0.23, 0.66 - n * 0.69],
          [x + s * 1.4, 0.08, 0.92 - n * 0.64],
        ],
        [0.146, 0.063, 0.064, 0.021],
      );
    }
    const arm = groupIn(body, s * 0.98, 3.59, 0);
    arms.push(arm);
    pipe(
      arm,
      brassOx,
      [
        [0, 0, 0],
        [s * 0.83, -1.35, -0.38],
        [s * 0.92, -1.56, -0.24],
        [s * 1.06, -2.26, 0.54],
      ],
      [0.19, 0.108, 0.153, 0.082],
    );
    mass(arm, tar, s * 1.06, -2.36, 0.61, 0.19, 0.34, 0.154);
    for (let i = -2; i <= 2; i++)
      pipe(
        arm,
        ceramic,
        [
          [s * 1.06 + 0.05 * i, -2.42, 0.65],
          [s * 1.13 + 0.112 * i, -2.92, 0.85],
          [s * 1.04 + 0.168 * i, -3.23 + 0.05 * Math.abs(i), 1.36],
        ],
        [0.057, 0.042, 0.002],
      );
    compact(arm);
    for (let i = 0; i < 3; i++) {
      const yy = 4.32 + 0.78 * i,
        xx = s * (2.03 - 0.53 * i);
      pipe(
        body,
        brassOx,
        [
          [s * 0.33, 3.66, -0.22],
          [s * 1.12, yy - 0.43, -0.78],
          [xx, yy, -0.5],
        ],
        [0.131, 0.083, 0.086],
      );
      const speaker = groupIn(body, xx, yy, -0.5);
      speaker.rotation.x = 0.3;
      speaker.rotation.y = s * 0.27;
      const hornBell = profile(
        speaker,
        brassOx,
        [
          [-0.54, 0.13, 0.13],
          [0.17, 0.21, 0.21],
          [0.52, 0.47, 0.47],
          [0.56, 0.47, 0.47],
          [0.53, 0.423, 0.423],
          [0.165, 0.16, 0.16],
        ],
        null,
        15,
      );
      hornBell.rotation.x = pi / 2;
      mass(speaker, pitchMat, 0, 0, 0.33, 0.298, 0.296, 0.083);
      mass(speaker, light, 0, 0, 0.435, 0.067, 0.067, 0.071);
      // Bake each stationary horn into the torso once to reduce draw calls.
      speaker.updateMatrix();
      for (const child of [...speaker.children]) {
        child.updateMatrix();
        child.applyMatrix4(speaker.matrix);
        body.add(child);
      }
      body.remove(speaker);
    }
    mass(
      mask,
      pitchMat,
      s * 0.232,
      0.088,
      0.492,
      0.179,
      0.242,
      0.102,
      s * 0.31,
    );
    mass(mask, light, s * 0.232, 0.082, 0.582, 0.048, 0.105, 0.062);
    pipe(
      mask,
      tar,
      [
        [s * 0.236, 0.056, 0.582],
        [s * 0.212, -0.104, 0.537],
        [s * 0.23, -0.377, 0.423],
      ],
      [0.036, 0.025, 0.002],
    );
    for (let j = 0; j < 6; j++)
      pipe(
        mask,
        ceramic,
        [
          [s * (0.042 + j * 0.034), -0.238, 0.58],
          [s * (0.038 + j * 0.04), -0.398, 0.65],
          [s * (0.029 + j * 0.04), -0.52, 0.614],
        ],
        [0.024, 0.014, 0.002],
      );
  }
  mass(mask, ceramic, 0, 0.05, 0, 0.619, 0.81, 0.56);
  mass(mask, pitchMat, 0, -0.387, 0.43, 0.32, 0.329, 0.214);
  mass(body, light, 0, 2.93, 0.46, 0.23, 0.34, 0.23);
  compact(mask);
  compact(body);
  root.traverse((o) => {
    if (o.isMesh) o.castShadow = false;
  });
  const glowLamp = glow(0, 2.93, 0.75, 0xff4212, 4, 0.46, body);
  shadow(0, 0, 7, 6, root);
  return { root, mask, arms, body, light, glowLamp };
}
function showOperator(t, face, collapse = 0) {
  const r = (keeperBoss ??= createOperator());
  const armed = broadcast?.armed && broadcast.elapsed >= 1;
  r.root.visible = true;
  r.root.rotation.y = Math.atan2(
    face.x - keeperCenter.x,
    face.z - keeperCenter.z,
  );
  const hit=time-(broadcast?.recoil??-9);
  const kick=reduce||hit<0||hit>.71?0:Math.sin(Math.min(1,hit/.71)*pi)*Math.exp(-3*hit);
  const brace=broadcast?.armed&&broadcast.wave?Math.min(1,broadcast.wave.elapsed*3):0;
  r.body.position.y = Math.sin(t * 2) * 0.061 - 4.7 * collapse - .37*brace;
  r.body.rotation.x=-.63*kick+.17*brace;
  r.body.rotation.z = 0.042 * Math.sin(t * 1.5) + collapse * 0.25;
  r.mask.rotation.y = 0.16 * Math.sin(t * 1.96);
  r.mask.rotation.z = 0.27 * Math.cos(t * 2.33);
  r.mask.rotation.x = 0.26 + 0.14 * Math.sin(t * 2) - collapse -.48*kick + .36*brace;
  r.light.color.setHex(armed ? 0xffffff : 0xff5025);
  r.glowLamp.material.color.setHex(armed ? 0xc6eaff : 0xf33416);
  r.glowLamp.material.opacity = armed ? 0.94 : 0.36 + 0.2 * Math.sin(t * 4);
  r.arms.forEach((a, i) => {
    a.rotation.x = -(armed ? 1.27 : 0.37) + Math.sin(t * 2 + i) * 0.21 - .64*brace - .6*kick;
    a.rotation.z = (i ? 1 : -1) * (0.21 + 0.17 * Math.sin(t * 1.7 + i)+1.09*brace+.96*kick);
  });
}
function chronicleRender(t, menu) {
  if (tapeModel) tapeModel.visible = false;
  if (keeperStage) keeperStage.floor.visible = false;
  if (keeperBoss) keeperBoss.root.visible = false;
  if (menu || !run?.archive || death) return;
  const tape = nextTape();
  if (tape && distance(p, tape) < 22) {
    const deck = (tapeModel ??= makeCassette());
    deck.visible = true;
    // In the memory the tape is a lost object. Only the night version levitates.
    const daylight=campaignNight()===-2;
    deck.showTape(tape,t,daylight);
    deck.scale.setScalar(daylight?.57:1);
    deck.position.set(
      tape.x,
      expansionY(tape.x, tape.z) + (daylight?.064:1.14+(reduce?0:.039*Math.sin(t*2.3))),
      tape.z,
    );
    if(daylight)deck.rotation.set(-pi/2,0,.48);
    else deck.rotation.set(0,Math.atan2(p.x-tape.x,p.z-tape.z),reduce?0:.082*Math.sin(t));
  }
  if (distance(p, keeperCenter) > 39) return;
  const { floor, pads, blast, pulse, fence } = (keeperStage ??= createArena());
  floor.visible = true;
  pads.forEach(({ ring, halo, eye }, i) => {
    const active = keepers[i] === bossTarget() && !run.archive.defeated;
    ring.material.color.setHex(active ? 0xffc75c : 0x559897);
    halo.visible = eye.visible = active;
    halo.material.opacity = 0.6 + 0.24 * Math.sin(t * 4);
  });
  const wave = broadcast?.wave;
  fence.visible = blast.visible = pulse.visible = !!wave;
  if (wave) {
    const a=Math.min(1,wave.elapsed/wave.span),inside=distance(p,wave)<wave.r;
    const h=reduce?1.78:1.28+.91*a;
    fence.position.set(wave.x,.14+h*.5,wave.z);
    fence.scale.set(wave.r,h,wave.r);
    fence.material.opacity=inside?.79+.21*a:.38;
    if(!reduce)fence.material.map.offset.x=.05*t;
    blast.position.set(wave.x, 0.18, wave.z);
    blast.scale.setScalar(wave.r);
    pulse.position.set(wave.x, 0.19, wave.z);
    pulse.scale.setScalar((wave.r * wave.elapsed) / wave.span);
  }
  if (broadcast) showOperator(t, p);
}
function chronicleFilm(name, u) {
  if (tapeModel) tapeModel.visible = false;
  if (keeperStage) keeperStage.floor.visible = false;
  if (keeperBoss) keeperBoss.root.visible = false;
  if (name === "rewind" || name === "sever") {
    earn("returnhome");
    showOperator(clock, cam.position, name === "sever" ? u * u : 0);
  }
}
