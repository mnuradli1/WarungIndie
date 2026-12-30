"use strict";
// All routes share the authored park. Only the current slot owns its story,
// patrol seed, visited anchors and optional Night 0 branch.
const chapters = [
  [
    "PROLOGUE",
    "The Last Visitor",
    "In the daylight beneath the clock, Ratri holds out the last ticket. You smell burning wires by the deer fence.",
    [-4, 2, 58, -2, 1.5, 61, 0, 3.8, 67],
    "“We’re the last visitors. Keep this ticket.”",
  ],
  [
    "NIGHT 1",
    "Closing Time",
    "The lights go out. Closing orders come over the radio. Enter a green gate. Use UV or answer the animal’s knock, then solve the yellow terminal.",
    [-6, 2, 58, -5, 1.6, 56, -5, 1.8, 43],
    "Fifteen voices answer the closing call.",
  ],
  [
    "NIGHT 2",
    "Feeding Time",
    "Two feeding pens stand open. The scent of blood draws the pack onto the road. Find the feed crate and decide who eats.",
    [-52, 1.4, 20, -46, 2, 20, -40, 2, 14],
    "One ration left for two enclosures.",
  ],
  [
    "NIGHT 3",
    "Missing Children",
    "Two yellow wristbands turned up in the eastern passage. Follow the trail of the school group that disappeared after the last tour.",
    [133, 1.7, -120, 141, 1.6, -121, 157, 2, -138],
    "One name appears twice on the register.",
  ],
  [
    "NIGHT 4",
    "The Experiment",
    "The key from the Ranger House opens the lab. Find Ratri’s recording there and listen to the end.",
    [35, 2, -187, 35, 1.5, -193, 35, 2, -205],
    "“Please don’t read this patient’s name aloud.”",
  ],
  [
    "NIGHT 5",
    "Blackout",
    "Three fuses have blown in the north. Restore the emergency circuits. Each repair recharges your flashlight a little.",
    [-70, 4, -120, -76, 2, -127, -78, 4, -139],
    "The power’s out. All you have left is your flashlight.",
  ],
  [
    "NIGHT 6",
    "The Other Keeper",
    "Find the three assigned tapes, activate six relays and take the card from Quarantine. Meet the Operator east of the lab. Every copy has your memories.",
    [6, 1.7, -233, 6, 2.1, -239, 6, 1.4, -251],
    "“If you’re 017, who’s wearing your uniform?”",
  ],
  [
    "NIGHT 7",
    "Extinction",
    "Take the card to the south gate or find a way into Sector 0. Choose who remembers tonight.",
    [0, 1.6, -8, 0.6, 1.3, -5, 1.5, 1.4, 0],
    "An extermination permit is printed on the back of the card.",
  ],
  [
    "NIGHT 0",
    "Before Everything",
    "Before the fire, Ratri hid two things of yours in Sector 0. Bring them together before returning to the gate.",
    [225, 2, -55, 225, 1.6, -52, 225, 1.6, -42],
    "Someone crossed out a date on the back of the ticket.",
  ],
];
chapters.forEach((row, i) => {
  const key = "chapter" + i;
  shots[key] = [...row[3], row[4]];
  cuts[key] = [key];
  badges[key] = [row[1], "Complete " + row[0].toLowerCase() + " in Story mode"];
});
Object.assign(badges, {
  routeRandom: ["A Map Without a Key", "Finish Random World"],
  routeDaily: ["Today at Kalang", "Finish Daily mode"],
  routePermadeath: ["No Safety Net", "Finish Permadeath"],
  routeSpeedrun: ["Beat the Bell", "Finish a Speedrun"],
  routeEndless: ["Double Shift", "Survive three waves in Endless"],
  routeSix: ["Before Dawn", "Survive six waves in Endless"],
  routeS: ["Perfect Score", "Earn an S rank"],
  routeThree: ["Three Fates", "Finish three different modes"],
  routePhotos: ["Class Trip", "Find both yellow wristbands"],
  routeWarm: ["Dinner Time", "Feed the injured animal"],
  routeFreeze: ["One Ration", "Save the supplies for the trapped keeper"],
  routeDawn: ["Before the Fire", "Bring both time tickets to the gate"],
  routeFirst: ["Take a Number", "Finish a run without using bandages"],
  margin17: ["Between the Lines", "Sidestep all three street hunters in one shift"],
  routeTwo: ["Silent Witness", "Finish a shift without using UV"],
});
const nightStops = [
  [
    [-5, 58, "Last ticket"],
    [-18.68, 39, "Deer fence"],
    [-20, 20, "Fire alarm"],
  ],
  [],
  [
    [-38, 20, "Feed crate"],
    [-53, -20, "Empty trough"],
  ],
  [
    [169, -122, "First wristband"],
    [231, -120, "Yellow wristband"],
  ],
  [],
  [
    [-69, -129, "West fuse"],
    [8, -133, "Platform fuse"],
    [72, -129, "Pump fuse"],
  ],
  [],
  [],
  [
    [218, -50, "Ratri’s ticket"],
    [232, -50, "017 ticket"],
  ],
].map((list) => list.map(([x, z, label]) => ({ x, z, label })));
let gallery = null,
  replayClip = false,
  runWall = null,
  barricadeRig = null;
const marks = readLocal("kalang.scores.v2") || {};
function keepScore() {
  try {
    localStorage.setItem("kalang.scores.v2", JSON.stringify(marks));
  } catch {}
}

function campaignStart() {
  selectDuty17("campaign");
}

function modeName(m) {
  return (
    {
      vigil: "Field Vigil",
      campaign: "Story",
      daily: "Daily",
      random: "Random World",
      speedrun: "Speedrun",
      permadeath: "Permadeath",
      endless: "Endless",
      plus: "New Game +",
      nightmare: "Nightmare",
      classic: "Classic",
      technician: "Technician",
    }[m] || "Expedition"
  );
}
function campaignIntro() {
  return run.route.mode === "campaign" ? "chapter0" : "intro";
}
function dateSeed() {
  return new Date().toISOString().slice(0, 10);
}
function routePlan(seed) {
  let n = seed >>> 0;
  function pick(list) {
    n = (Math.imul(1664525, n) + 1013904223) >>> 0;
    return list.splice(n % list.length, 1)[0];
  }
  let pool = [...pens.keys()],
    targets = Array.from({ length: 3 }, () => pick(pool));
  let cells = [
    [-60, 4],
    [-20, -6],
    [20, 7],
    [60, 3],
    [-60, -41],
    [20, -45],
    [60, -35],
    [-20, -57],
    [60, -69],
    [-60, -75],
  ];
  let walls = Array.from({ length: 6 }, () => {
    let [x, z] = pick(cells);
    return { x: x + pick([-1.1, 1.1]), z };
  });
  return { targets, walls };
}
function campaignReset(retry, data) {
  if (runWall) {
    scene.remove(runWall);
    runWall = null;
  }
  keepsakes17.hide();
  if (!run.route) {
    const today = dateSeed(),
      seed =
        fieldMode === "daily"
          ? Number(today.replaceAll("-", ""))
          : Math.floor(Math.random() * 1e8);
    let plan = routePlan(seed);
    // Story follows a fixed tape trail from the pump back to quarantine.
    if (fieldMode === "campaign" && !retry && !data)
      run.archive.targets = [18, 10, 5];
    run.route = {
      mode: fieldMode,
      seed,
      today,
      chapter: 0,
      step: 0,
      choices: [],
      wave: 0,
      targets: plan.targets,
      started: false,
      lap: 0,
      spent: 0,
    };
  }
  const q = run.route;
  fieldMode = q.mode;
  if (data || retry) {
    q.spent = q.lap;
    q.liveSince = 0;
  }
  if (q.mode === "random" || q.mode === "daily") {
    q.walls = routePlan(q.seed).walls;
    buildDetours(q.walls);
  }

  if (q.mode === "campaign" && q.chapter === 0) grace = 1e5;
  if (data && campaignSolid(p.x, p.z)) p = { x: -5, z: 62 };
}
function campaignSolid(x, z) {
  if (!runWall || !run?.route?.walls) return false;
  return run.route.walls.some(
    (w) => Math.abs(x - w.x) < 2.4 && Math.abs(z - w.z) < 0.73,
  );
}
function buildDetours(walls) {
  if (!barricadeRig) {
    barricadeRig = new T.Group();
    for (let x of [-1.66, 1.66])
      box(0x633628, x, 0.82, 0, 0.2, 1.6, 0.24, 0, 0, 0, barricadeRig);
    for (let i = -6; i <= 6; i++)
      box(
        i % 2 ? 0xd78d35 : 0x333233,
        i * 0.32,
        0.93,
        0,
        0.31,
        0.67,
        0.25,
        0,
        0,
        -0.15,
        barricadeRig,
      );
    compact(barricadeRig);
  }
  runWall = groupIn(scene);
  for (let w of walls) {
    let o = barricadeRig.clone();
    runWall.add(o);
    o.position.set(w.x, 0, w.z);
  }
}
function stopAction17(spot){
  return ({"Empty trough":"OFFER FEED","Deer fence":"LOOK THROUGH VIEWER",
    "Fire alarm":"RING ALARM","Feed crate":"OPEN FEED CRATE","Last ticket":"TAKE TICKET"})[spot.label]||spot.label.toUpperCase();
}
function stopLabel(spot) {
  return spot.label;
}
function chapterLabel(i) {
  return i === 0 ? "PROLOGUE" : "NIGHT " + (i === 8 ? 0 : i);
}
function missionStop() {
  return nightStops[run.route.chapter]?.[run.route.step];
}
function routePen(list) {
  let target = closest(list.map((id) => pens.get(id)).filter((b) => !b.done));
  if (!target) return null;
  if (target === enclosure) return [target, "Terminal"];
  return threshold17(target);
}
function campaignGoal() {
  const q = run?.route;
  if (!q || bossActive() || !["main", "route"].includes(run.pin)) return null;
  if (["endless", "daily", "random"].includes(q.mode))
    return routePen(q.targets);
  if (q.mode !== "campaign") return null;
  if (q.chapter === 7)
    return q.eastTrail ? frontierObjective() : [exit, "South gate"];
  if (q.chapter === 8 && q.step >= 2) return [exit, "South gate"];
  let spot = missionStop();
  if (spot) return [spot, stopLabel(spot)];
  if (q.chapter === 4) {
    if (!run.labKey && !run.labOpen) return [{ x: 35, z: -211 }, "Lab key"];
    if (!run.labOpen) return [{ x: -31, z: -243 }, "Lab entrance"];
    return [keeperTapes[28], "Tape 29"];
  }
  if (q.chapter === 6) {
    const id = run.archive.targets.find((i) => !run.archive.tapes.includes(i));
    if (id !== undefined) return [keeperTapes[id], "Tape " + tapeNo(id)];
    if (hasPass) return [keepers[0], "Operator"];
  }
  return null;
}

// Keep scene briefings, the chapter book, and the live guide on the same facts.
// Step completion comes from world state, including work done ahead of schedule.
function campaignSteps() {
  const q = run?.route;
  if (q?.mode !== "campaign") return [];
  const rows = [];
  const add = (done, eng) => rows.push({ done: !!done, text: eng });
  const gate = () => add(false, "Open the south gate");
  const spots = nightStops[q.chapter];
  if (spots.length) {
    const verbs = {
      0: ["Take", "Follow Ratri to the", "Ring"],
      2: ["Open", "Deliver feed to"],
      3: ["Collect"],
      5: ["Repair"],
      8: ["Take"],
    }[q.chapter];
    spots.forEach((s, i) => {
      const eng = verbs[i] || verbs[0];
      add(
        i < q.step,
        eng + " " + s.label.toLowerCase().replace("ratri", "Ratri"),
      );
    });
    if (q.chapter === 8) gate();
  } else if (q.chapter === 1) {
    add(completed >= 1, "Secure one enclosure");
  } else if (q.chapter === 4) {
    add(run.labKey || run.labOpen, "Get the key at the Ranger House");
    add(run.labOpen, "Unlock the northern lab");
    add(run.archive.tapes.includes(28), "Take tape 29 inside the lab");
  } else if (q.chapter === 6) {
    const a = run.archive;
    for (const id of a.targets) {
      const no = tapeNo(id);
      add(
        a.tapes.includes(id),
        "Collect tape " + no + " · " + keeperTapes[id].title,
      );
    }
    add(count() === 6, "Secure enclosures · " + count() + "/6");
    add(hasPass, "Take the card in Quarantine");
    add(chronicleExit(), "Face the Operator east of the lab");
  } else if (q.chapter === 7) {
    if (q.eastTrail) {
      const done = run.frontier.done;
      const n = done.filter((i) => i < 9).length;
      add(n === 9, "Clear the east wing · " + n + "/9");
      add(done.includes(9), "Check your ID in Sector 0");
    } else gate();
  }
  return rows;
}
function chapterChecklist() {
  const steps = campaignSteps(),
    active = steps.find((s) => !s.done);
  const items = steps.map((s) =>
    s === active
      ? '<b style="color:#ffce86">◆ ' + s.text + "</b>"
      : s.done
        ? '<span style="color:#95d7bc">✓ ' + s.text + "</span>"
        : "○ " + s.text,
  );
  return (
    '<div class="line"><strong>' +
    "OBJECTIVES" +
    " · " +
    steps.filter((s) => s.done).length +
    "/" +
    steps.length +
    "</strong>" +
    items.join("<br>") +
    "</div>"
  );
}
function followChapter(east) {
  const q = run.route;
  if (q.chapter === 7) q.eastTrail = east;
  run.pin = "main";

  saveShift(true);
  resume();
  const next = campaignSteps().find((s) => !s.done);
  if (next && (q.chapter || q.step)) notify(chapterLabel(q.chapter) + " · " + next.text, 4);
}
// The last ticket can take you back through three consequences of the
// night's choices. Nothing is spent if the game closes before the last cut.
cuts.return17=["lastCircuit","lastRation","lastPunch"];
Object.assign(shots,{
  lastCircuit:[-66.85,1.66,-128.1,-67.51,1.17,-129.1,-68.75,1.27,-129,""],
  lastRation:[-54,1.04,-17.8,-52.25,1.18,-18.2,-52.4,.83,-20,""],
  lastPunch:[-4.42,1.11,59.6,-5.1,1.69,60.1,-5,1.32,58,""]
});
function canReturn17(){
  const q=run.route;
  return q.mode==="campaign" && (q.chapter===7 || (q.chapter===8&&q.step>=2)) &&
    !q.returned && distance(p,exit)>35 && !inRide() && !hidden && !enclosure &&
    !bossActive() && !death;
}
function return17(){
  if(!canReturn17())return followChapter(false);
  beginFilm("return17");
}
function recallFrame17(name){
  const q=run.route,[ration,voice,call]=q.choices;
  const stage=film.last;
  const lines=[
    voice==="boy"?"Bima taps twice on the glass. This time I stop.":"I hear my own voice asking permission. I wait for his answer.",
    ration==="satwa"?"The fawn lifts her head. There are two sets of steps on the gravel.":"The keeper counts to seventeen. This time he gets to put the radio down.",
    q.chapter===8?"One stitch. The tickets hang together.":call==="park"?
      "A name over the loudspeaker. A mother on the other side of the gate.":
      "Mum’s still on the line. I hear her turn the key in the front door."
  ];
  if(film.subtitle!==stage){
    film.subtitle=stage;
    if(stage===0){
      ambience.strike("knock",.34,.27,.95,null,-.22);
      ambience.strike("knock",.26,.64,1.12,null,.25);
    }else if(stage===2)ambience.strike("bell",.18,.41,.93);
    $("sub").textContent=lines[stage];
    $("reel").textContent="017   /   RETURN TRIP     ·     0"+(3-stage);
  }
  const spot=[nightStops[5][0],nightStops[2][1],nightStops[0][0]][stage];
  keepsakes17.recall(spot,film.t);
  campaignSky([5,2,8][stage]);
  torch.intensity=stage===0?8:stage===1?11:0;
  torch.angle=.86;
}
function leaveEcho17(){
  const q=run.route;
  q.returned=true;
  q.eastTrail=false;
  run.pin="main";
  p={x:0,z:60};
  yaw=pi; pitch=step=0;
  gait17.reset();
  fieldHands.lower();
  trail=null;
  grace=10;
  scare=charge=ambush=0;
  keepsakes17.hide();
  resume();
  saveShift(true);
  notify("The south gate. Choose whose story leaves with you.",5);
}
function chapterButtons(brief) {
  const q = run.route;
  // The reply takes the place of Continue. A save made during the film can
  // still be answered from Chapters, up to the first fuse or the next night.
  const line = nightLine[q.chapter];
  if (line && !q.step && !q.choices[line.slot]) {
    return line.options.map(([key, label]) => [
      label,
      () => {
        q.choices[line.slot] = key;
        q.pendingCall = false;
        followChapter(false);
      },
    ]);
  }
  const lift=["FOLLOW THE ECHO",return17];
  if (q.chapter !== 7){
    const list=[[brief ? "CONTINUE" : "TRACK CHAPTER", () => followChapter(false)]];
    if(canReturn17())list.push(lift);
    return list;
  }
  const south = ["SOUTH GATE", () => followChapter(false)];
  const east = ["SECTOR 0 TRAIL", () => followChapter(true)];
  const list=q.eastTrail ? [east, south] : [south, east];
  if(canReturn17())list.push(lift);
  return list;
}
function campaignJournal() {
  const q = run.route;
  if (q.mode === "campaign") {
    const links = chapterButtons(false);
    links.push(["BACK", () => journal()]);
    const history = chapters.slice(0, q.chapter).map((row, i) =>
      '<div class="line"><strong>✓ ' + chapterLabel(i) + " · " +
      row[1] + "</strong>" + nightEntry(i) + "</div>"
    ).join("");
    sheet(
      chapterLabel(q.chapter),
      chapters[q.chapter][1],
      "<p>" + nightEntry(q.chapter) + "</p>" +
        chapterChecklist() +
        "<p>" +
        chapterNote(q.chapter) +
        "</p>" +
        (history ? '<details><summary style="cursor:pointer">Chapter history</summary>' +
          history + "</details>" : "") +
        nightPrompt(),
      links,
      () => journal(),
    );
    return;
  }

  let msg =
    modeName(q.mode) +
    " · " +
    Math.floor(time / 60) +
    " min · " +
    run.deaths +
    (run.deaths===1?" death":" deaths");
  msg += reportLosses(q);
  if (["daily", "endless", "random"].includes(q.mode))
    msg +=
      "<br>" +
      q.targets
        .map((id) => (pens.get(id).done ? "✓ " : "○ ") + names[id])
        .join(" · ");
  else
    msg +=
      "<br>Activate six relays, take the card from Quarantine and return to the gate.";
  sheet(
    "LOGBOOK",
    "Active route",
    "<p>" + msg + "</p>",
    [
      [
        "TRACK ROUTE",
        () => {
          run.pin = "main";
          resume();
        },
      ],
      ["BACK", () => journal()],
    ],
    () => journal(),
  );
}
function chapterOpen(i) {
  const q = run.route;
  earn("chapter" + q.chapter);
  q.chapter = i;
  q.step = 0;
  // Only an unanswered call is pending. Loading a pre-existing slot with
  // older, incomplete dialogue must not rewind the player's progress.
  q.pendingCall = !!nightLine[i] && !q.choices[nightLine[i].slot];
  run.pin = "main";
  grace = 8;
  stamina = 100;
  cool = 0;
  if (i === 2 && count() && active) {
    spawn(29);
    grace = 5;
  }
  if (i === 5) {
    run.bag.cell = Math.min(run.bag.cell, 32);
    run.bag.lit = false;
  }
  if (i === 6) {
    run.bag.lit = true;
    run.bag.cell = Math.max(50, run.bag.cell);
  }
  saveShift(true);
  rememberChapter();
  beginFilm("chapter" + i);
}

function chapterNote(i) {
  const action = control17("KeyE");
  const uv = control17("Space");
  const note = [
    "Follow the gold marker. Press " +
      action +
      " nearby. Try " + uv + " at the ticket bell. The alarm ends this visit.",
    "Use a green gate. Stun the mutant with " +
      uv +
      ", press " +
      action +
      " at the yellow terminal and solve its puzzle. Or hold "+control17("KeyC")+" and follow the animal’s cue. Release on its second knock to calm it.",
    "Find the western crate. At the trough, decide who gets your help.",
    "Pass through the east gate. Inspect both bands with "+action+". If you see a boy in blue, hold "+control17("KeyC")+" and walk with him for eight steps.",
    "Find the key at the Ranger House, then unlock the lab. The two bands share your name. Walk eight steps on open ground. Raise the compass, then press " + action + " to send your footsteps back the way you came. "+(classLine17.free(run?.route)?"He saved you a place. Your first replay is free. Later ones cost 18 stamina.":"This costs 18 stamina.")+" Mother Mist won’t follow them.",
    "Begin in the west. Match two contacts on each dial to restore power. Choose Manual to stop the needle and set it yourself.",
    "Each enclosure terminal restores one relay. Earlier ones count. Enter Quarantine from the north or south.",
    "The south gate leads to the ending choice. The optional eastern trail takes you through nine sites to Sector 0. Switch in Log → Chapters.",
    "Take both tickets from the filing cabinets in Sector 0 and return to the south gate.",
  ];
  return note[i]+(canReturn17()?" Follow the Echo takes you straight back to the south gate once. You can still explore.":"");
}
// Slot zero is the ration. Keep the other replies on the same route, so a
// chapter replay, a retry and each save slot have independent conversations.
const nightLine = {
  5: {
    slot: 1,
    prompt: "Ratri on the emergency line · “Who am I talking to?”",
    options: [
      ["me", "“IT’S ME, RATRI.”", "You tell Ratri it’s you."],
      ["boy", "“LET HIM ANSWER.”", "You ask her to let the boy answer."],
    ],
  },
  6: {
    slot: 2,
    prompt: "Ratri has his home number. You can patch Tape 29 through to his mother alone, or put the whole confession on the park speakers.",
    options: [
      ["home", "CALL HIS MOTHER", "You play the tape for his mother alone."],
      ["park", "BROADCAST TAPE 29", "You put Ratri’s confession on every speaker in Kalang."],
    ],
  },
};
function nightPrompt() {
  const q = run.route, line = nightLine[q.chapter];
  return line && !q.step && !q.choices[line.slot]
    ? '<div class="line"><strong>CHOICE / 0' + (line.slot + 1) + "</strong>" +
      line.prompt + "</div>"
    : "";
}
function fuseReply(step) {
  const replies = {
    me: [
      "Ratri laughs. “Sorry. I was so sure I’d never hear you say that again.”",
      "Someone speaks under your voice. “It’s me, too.”",
    ],
    boy: [
      "Ratri sets the receiver down. You hear her pull a chair up to the glass.",
      "“Take your time,” she says. “I can wait.” A child clears his throat.",
    ],
  };
  const q=run.route;
  // Bima can recognise a particular visitor before he has a name.
  if(step===2 && q.pairSteps17===8 && q.choices[1]==="boy"){
    return "Platform fuse · Light recharged. "+(q.pairUsed17
      ?"Eight steps crackle down the line. “Did it follow the footsteps? Did you get away?”"
      :"“You waited for me,” the child says. “Everyone else went two by two.”");
  }
  const reply = replies[q.choices[1]]?.[step - 1];
  return (step === 1 ? "West" : "Platform") + " fuse · Light recharged. " + (reply || "");
}
function nightEntry(i) {
  const q = run.route, [ration, voice, call] = q.choices;
  const step = i < q.chapter ? nightStops[i].length : q.step;
  const line = nightLine[i];
  const reply = line?.options.find(([key]) => key === q.choices[line.slot]);
  const text = [
    "Ratri offers you the last ticket. Her thumb finds the gap in the scar on your left palm. “I still owe you one stitch.” By the deer fence you smell burning wire.",
    "The bell goes quiet. Ratri’s gone. You remember her stitching your hand, her wrist resting in your good one. Two taps meant stop. She stopped with one stitch to go.",
    "The first relay brings the radio back. A keeper at the west pens is counting children. He gets to sixteen, swears under his breath and starts again.",
    (ration === "satwa"
      ? "The fawn noses a school photo out of the straw. You wipe it clean on your sleeve."
      : "The keeper gives you a school photo. He’s worn a hole in it counting heads.") +
      " Seventeen children in yellow wristbands. Two bands hang on the east fence." +
      (step ? "<br>" + firstBand : ""),
    "Both bands bear your name. Under the second clasp, in a child’s handwriting, “He left the queue to get me out.” A lab tag covers the boy’s original name.",
    "You died in the fire. Ratri copied your memories into the boy you pulled out. On the back of the consent form she wrote, “I felt him tap twice. I told them to keep going.”",
    (voice === "me" ? "Ratri asks the second voice its name." :
      voice === "boy" ? "You hold your breath so he can speak." : "The last fuse brings the line back.") +
      " “Bima. B, I, M, A.” He spells it twice. “Mum sewed it into my collar in case I got lost.” Behind him, the Operator starts spelling along.",
    (call === "home"
      ? "Ratri stays on the line after the tape runs out. “I signed the form,” she says. Bima’s mother asks her to read every word of it. She does."
      : call === "park"
        ? "When the Operator falls silent, every keeper has heard what Ratri did. She takes the microphone back. “I have a correction to the register.” She reads out Bima’s name."
        : "The Operator falls silent. Your card opens the gate, but there’s still one missing night."),
    "Daylight again. Before the fire, Ratri left two tickets here. There’s a needle stuck through the paper and a length of blue thread." +
      (step ? "<br>" + firstTicket : "") + (step > 1 ? "<br>" + joinedTickets : ""),
  ];
  let entry = text[i] + (reply ? "<br><b>" + reply[2] + "</b>" : "");
  if(q.third17 && i===3)entry+="<br>The boy at the ticket bell wore his band inside out. You turn the first one over. Two dents. The width of his thumbnail.";
  if(q.pairSteps17===8 && i===3)entry+="<br>On my eighth step he turned and waved. The teacher in the photograph has her hand out. She’s waiting for us to make a pair.";
  if(q.pairSteps17===8 && i===4)entry+=q.pairUsed17?
    "<br>I heard him take those eight steps for me.":
    "<br>He left me eight steps. I can send them back once without spending stamina.";
  if(q.pairSteps17===8 && i===6)entry+="<br>It was Bima who waited on the road. The other children ran ahead in pairs.";
  if(q.third17 && i===6)entry+="<br>It was Bima at the bell. He was trying to tell me to stop.";
  if (i === 5) {
    if (step) entry += "<br>" + fuseReply(1);
    if (step > 1) entry += "<br>" + fuseReply(2);
  }
  return entry;
}
const firstBand = "Your name on the first band. On the back, “Find my friend on the east side.”";
const firstTicket = "Under the scratched-out date, your birthday. Find the second ticket.";
const joinedTickets = "One stitch joins the tickets. Take them to the south gate.";
function routeBrief() {
  const i = run.route.chapter;
  grace = 10;
  const previous = i > 0 ? "✓ " + chapterLabel(i - 1) + " COMPLETE · " : "";
  sheet(
    previous + chapterLabel(i),
    chapters[i][1],
    "<p>" +
      nightEntry(i) +
      "</p>" + (i===2&&rollCall17.kept().length?"<p>The terminal printed a keeper’s name. Find it in Log → Night Roster. Three names open a new choice at the gate.</p>":"")+
      (i === 7 ? "" : chapterChecklist()) +
      "<p>" +
      chapterNote(i) +
      "</p>" + nightPrompt(),
    chapterButtons(true),
    run.route.pendingCall ? () => {
      // Back is always safe. Never silently discard a story decision.
      sheet("LINE 017", "Leave the call?",
        "<p>This line will stay open. Continue your shift to hear the question again.</p>",
        [["BACK TO CALL",routeBrief],["SAVE AND QUIT",home]],routeBrief);
    } : resume,
  );
}

function campaignAct() {
  const q = run?.route;
  if (q?.mode !== "campaign" || bossActive() || inRide() || hidden)
    return false;
  const spot = missionStop();
  if (!spot || distance(spot, p) > 2.9) return escort17.signal(q);
  animateHand();
  if(q.chapter===5){line17.open();return true}
  sfx("click", 0.32);
  if(!q.chapter && !q.step)ambience.strike("bell",.26,.05,1,{...spot,height:1.7});
  if(q.chapter===8)ambience.strike("knock",.24,.02,.82,spot);
  q.step++;
  if (q.chapter === 0) {
    if (q.step === 3) chapterOpen(1);
    else if (q.step === 2) beginFilm("deerWatch");
    else {
      if(q.ink17)negative17.develop(q);
      notify("Follow Ratri to the deer fence.",5);
    }
  } else if (q.chapter === 2) {
    if (q.step === 1) notify("Crate open. Take the ration to the trough.", 4);
    else {
      q.step = 1;
      const decide = (feed) => {
        q.choices[0] = feed ? "satwa" : "korban";
        // The next relay releases the stalker attracted by this ration.
        if (count() < 6) spawnOrder[count()] = feed ? 1 : 2;
        if (feed) {
          earn("routeWarm");
          run.bag.flares += 2;
        } else {
          earn("routeFreeze");
          run.bag.bandages += 2;
        }
        chapterOpen(3);
      };
      sheet(
        "CHOICE / 01",
        "One ration left",
        "<p>A fawn shivers next to the trough. A keeper is trapped to the east. Feed the fawn and you’ll get two flares, but the scent will attract the Crawler. Help the keeper and he’ll give you two bandages, but his voice will draw Mother Mist.</p>",
        [
          ["FEED THE DEER", () => decide(true)],
          ["HELP THE KEEPER", () => decide(false)],
        ],
        resume,
      );
    }
  } else if (q.chapter === 3) {
    if (q.step === 1)
      notify(firstBand, 6);
    else {
      earn("routePhotos");
      chapterOpen(4);
    }
  } else if (q.chapter === 8) {
    if (q.step === 2) {
      earn("chapter8");

      if(canReturn17())sheet("NIGHT 0  /  ADMIT TWO","The last stitch",
        "<p>"+joinedTickets+" The sound of the ticket bell leads straight back there.</p>",
        [["FOLLOW THE ECHO",return17],["WALK BACK",()=>followChapter(false)]],resume);
      else notify(joinedTickets, 6);
    } else notify(firstTicket, 5);
  }
  saveShift(true);
  return true;
}

function campaignTask(text, dist) {
  const q = run?.route;
  if (!q || hidden || enclosure || bossActive() || inRide() || dist < 14)
    return text;
  if (["random", "daily", "endless"].includes(q.mode)) {
    const left = q.targets.filter((id) => !pens.get(id).done).length;
    return left
      ? "<b>" + (3 - left) + " / 3</b> " + "TARGET PENS<br>FOLLOW GOLD MARKS"
      : text;
  }
  if (q.mode !== "campaign") return text;
  const i = q.chapter;
  if (i === 1 || (i === 6 && !hasPass && tuned())) return text;
  const chapter = chapterLabel(i);
  const titles = [
    "FOLLOW GOLD SIGNS",
    "",
    "DELIVER FEED",
    "TRACE WRISTBANDS",
    "FIND TAPE 29",
    "RESTORE POWER",
    tuned() ? "FACE THE OPERATOR" : "COLLECT 3 TAPES",
    "EAST OR SOUTH GATE",
    q.step < 2 ? "JOIN BOTH TICKETS" : "SOUTH GATE",
  ];
  const n = nightStops[i].length;
  return (
    "<b>" +
    chapter +
    "</b>" +
    (n ? " · " + q.step + "/" + n : "") +
    "<br>" +
    titles[i]
  );
}
function campaignTick(dt) {
  if (!run.route || death || mode !== "play") return;
  const q = run.route;
  if (q.mode==='campaign' && !q.chapter && (q.step===1||q.step===2)) escort17.tick(q,dt);
  if(q.mode==="campaign"&&q.chapter===0)negative17.tick(q,dt);
  if (enclosure && !saved.has("model" + enclosure.id))
    earn("model" + enclosure.id);
  if ((q.bookCount || 0) !== Object.keys(run.book).length) {
    for (let n of Object.keys(run.book))
      if (!saved.has("model:" + n)) earn("model:" + n);
    q.bookCount = Object.keys(run.book).length;
  }
  if (!q.started) {
    q.started = true;
    if (q.mode === "random" || q.mode === "daily")
      notify(
        "Route " +
          (q.mode === "daily" ? q.today : q.seed) +
          " · Secure the three gold enclosures, then bring six relays online. Red marks barricades. Open Log → Chapters.",
        6,
      );
    if (q.mode === "endless")
      notify(
        "Clear the three marked enclosures. Survive as long as you can.",
        6,
      );
    if (q.mode === "permadeath")
      notify("If you get caught, you lose this save slot.", 6);
  }
  if (q.mode === "speedrun") {
    if (!q.liveSince) q.liveSince = performance.now();
    q.lap = q.spent + (performance.now() - q.liveSince) / 1000;
    readout17.zone = "⏱ " + formatRouteTime(q.lap);
  }
  if (q.mode === "campaign") {
    const n = q.chapter;
    const spot = missionStop();
    if (n === 0) {
      grace = 6;
      dogTimer = ambush = 0;
    }
    if (n === 1 && completed >= 1) return chapterOpen(2);
    if (n === 4 && run.labOpen && run.archive.tapes.includes(28))
      return chapterOpen(5);
    if (n === 6 && chronicleExit()) return chapterOpen(7);
    if (n === 7 && run.frontier?.done.includes(9)) return chapterOpen(8);
    if (spot && distance(p, spot) < 2.9 && !inRide() && !hidden)
      readout17.hint =
        (usePrompt17()) + " " + stopLabel(spot).toUpperCase();
    if (!bossActive()) readout17.zone = chapterLabel(n);
  }
  if (["daily", "random"].includes(q.mode))
    readout17.zone =
      modeName(q.mode).toUpperCase() +
      " • " +
      q.targets.filter((id) => pens.get(id).done).length +
      "/3";
  if (q.mode === "endless") {
    readout17.zone = "WAVE " + (q.wave + 1);
    if (q.targets.every((id) => pens.get(id).done)) {
      q.wave++;
      q.total = (q.total || 0) + 3;
      if (q.wave === 3) earn("routeEndless");
      if (q.wave === 6) earn("routeSix");
      const pool = [...pens.keys()].filter((id) => id !== enclosure?.id);
      q.targets = shuffled(pool).slice(0, 3);
      for (let id of q.targets) {
        let b = pens.get(id);
        if (b.done) {
          completed--;
          b.done = false;
          b.puzzle = null;
          b.rest = null;
          b.bulb.material = materials["#ffaf39"];
          b.beacon.material.color.setHex(0xff9c24);
        }
      }
      run.pin = "main";
      cool = 0;
      grace = 5;
      species = q.wave % 3;
      spawn(32);
      nextEvent = time + 4;
      run.bag.hp = Math.min(100, run.bag.hp + 15);
      notify(
        "Wave " +
          (q.wave + 1) +
          " · " +
          q.targets.map((id) => names[id]).join(" • "),
        6,
      );
      saveShift(true);
    }
  }
}
function campaignMap(c) {
  const q = run?.route;
  if (!q) return;
  c.save();
  c.fillStyle = "#e96543";
  for (let wall of q.walls || [])
    c.fillRect(wall.x - 2.6, wall.z - 0.9, 5.2, 1.8);
  if (["daily", "endless", "random"].includes(q.mode)) {
    c.strokeStyle = "#edb05a";
    c.lineWidth = 0.85;
    for (let id of q.targets) {
      let b = pens.get(id);
      if (!b.done) c.strokeRect(b.x - 14, b.z - 14, 28, 28);
    }
  }
  c.restore();
}
function campaignSky(i) {
  if (i === 0 || i === 8) {
    scene.background.setHex(i ? 0xb99881 : 0x91bdd2);
    scene.fog.color.copy(scene.background);
    scene.fog.density = 0.024;
    hemi.intensity = 2.12;
    moon.intensity = 2.4;
    moon.color.setHex(0xffdfb5);
    rain.visible = false;
    flashStorm.intensity = 0;
    torch.intensity = 0;
  } else if (i === 5) {
    scene.background.setHex(0x090f18);
    scene.fog.color.copy(scene.background);
    scene.fog.density = 0.051;
    if (!nightVision()) hemi.intensity = 0.21;
    moon.intensity = 0.37;
    flashStorm.intensity = 0;
    for (let lamp of pools) lamp.intensity = 0;
  } else if (i === 2 || i === 7) {
    scene.background.setHex(i === 2 ? 0x47222d : 0x462f36);
    scene.fog.color.copy(scene.background);
    scene.fog.density = 0.05;
  }
}
function campaignRender(t, menu) {
  keepsakes17.hide();
  if (runWall) runWall.visible = !menu;
  if (menu || run?.route?.mode !== "campaign") return;
  const q = run.route;
  campaignSky(q.chapter);
  if (q.chapter === 0) {
    for (let b of pens.values()) if (b.rig) b.rig.root.visible = false;
    beast.body.visible = false;
  }
  keepsakes17.frame(t,q,missionStop());
}
function campaignFilm(name, u) {
  keepsakes17.hide();
  if (runWall) runWall.visible = false;
  if (film.id==="return17")return recallFrame17(name);
  if (name.startsWith("chapter")) {
    const i = Number(name.slice(7));
    $("reel").textContent = chapterLabel(i) + "  /  " + chapters[i][1];
    campaignSky(i);
  }
}
function skipCampaignFilm() {
  const deer = film.id === "deerWatch";
  const returning=film.id==="return17";
  if (!returning && !deer && !replayClip && !film.id.startsWith("chapter")) return false;
  openingReset();
  chronicleFilm("", 0);
  gateScene(0, 0);
  hideEcho();
  $("film").hidden = true;
  doubles.forEach((o) => (o.visible = false));
  torch.color.setHex(0xffedd0);
  if(returning){leaveEcho17();return true}
  if (deer) {
    resume();
    notify("Smoke at the pump house. Ring the red bell at the crossroads!", 5);
    return true;
  }
  if (replayClip) {
    replayClip = false;
    if (film.id.startsWith("chapter")) chapterShelf();
    else endingGallery();
  } else routeBrief();
  return true;
}
function campaignExit() {
  const q = run.route;
  if (!q) return false;
  if(q.mode==="vigil" && run.trials.length<5){
    run.pin="trials";
    notify("Field Vigil · Finish all five stations. Use Log → Field stations.",5);
    return true;
  }
  let note = "";
  if (
    q.mode === "campaign" &&
    (q.chapter < 7 || (q.chapter === 8 && q.step < 2))
  )
    note = "Finish the current chapter first. Open Log → Chapters.";
  if (
    ["daily", "random"].includes(q.mode) &&
    !q.targets.every((id) => pens.get(id).done)
  )
    note = "Secure the three enclosures marked in gold on the map.";
  if (note) {
    run.pin = "main";
    notify(note, 5);
    return true;
  }
  if (q.mode === "endless") {
    sheet(
      "ENDLESS",
      "End patrol?",
      "<p>Waves cleared · " + q.wave + ". Your score will be recorded.</p>",
      [
        [
          "END PATROL",
          () => {
            playingShift = false;
            campaignEnd("escape");
          },
        ],
        ["CONTINUE", resume],
      ],
    );
    return true;
  }

  if (q.mode === "speedrun" && q.liveSince)
    q.lap = q.spent + (performance.now() - q.liveSince) / 1000;
  return false;
}
function formatRouteTime(n) {
  return Math.floor(n / 60) + "m " + Math.floor(n % 60) + "s";
}
function campaignDeath() {
  const q = run.route;
  if (!q) return false;
  const result =
    casualty?.title || run.lastWound || hunterNames[species] || "Mist";
  q.losses ??= [];
  q.losses.push(String(result).slice(0, 56));
  if (!["permadeath", "endless"].includes(q.mode)) return false;
  playingShift = false;
  retireSlot();
  run.deaths++;
  if (q.mode === "endless") return campaignEnd("escape", true);
  sheet(
    "PERMADEATH",
    "Shift over",
    "<p>Slot " +
      (currentSlot + 1) +
      " closed. " +
      completed +
      " enclosures · " +
      formatRouteTime(time) +
      ".</p>",
    [
      ["TRY AGAIN", () => newShift("permadeath",run.difficulty)],
      ["MAIN MENU", home],
    ],
    home,
  );
  return true;
}
function reportLosses(q) {
  const freq = new Map();
  for (const note of q.losses || []) {
    const key = String(note).replace(/[<>&]/g, "").slice(0, 56);
    freq.set(key, 1 + (freq.get(key) || 0));
  }
  return freq.size
    ? '<br><span class="loss17">Causes of death · '+
        Array.from(freq, ([key, n]) => key + " × " + n).join(" · ")+"</span>"
    : "";
}
function nightAftermath(id) {
  const q = run.route;
  if(id==="roll17"&&film?.sequence?.includes("window17")){
    return "<p>"+(film.second17
      ?"You take the aisle seat. All the way home Bima counts the yellow cars. At seventeen he loses count and starts again."
      :"At six the bus pulls away. There are fifteen signatures in the log. A small hand has drawn a paw in the margin.")+"</p>";
  }
  const waiting=id==="relay"&&run.answered18 ?
    "The first train comes at six. Bima has fallen asleep against your sleeve. You let it go by." : "";
  if (q.mode !== "campaign") return waiting?"<p>"+waiting+"</p>":"";
  const [ration, voice, call] = q.choices;
  const witness = ration === "satwa"
    ? "At dawn, the fawn stands on the other side of the fence."
    : "The keeper you helped crosses your name off the casualty list.";
  const stitch = q.chapter === 8
    ? " The blue thread holds. The tickets now bear different dates." : "";
  // Each coda follows the ending already chosen. Older saves without a
  // conversation keep the original witness and tickets.
  const coda = {
    roll17: voice==="boy"
      ?"Bima takes the pencil. In the space for the next keeper, he writes his own name."
      :"Ratri crosses out 017. Next to the last name there’s room for your signature.",
    escape: call === "home"
      ? "Your phone lights up. Bima’s mother wants to know if you can hear him in there."
      : "A voice from the trunk spells a name. By the second letter you know who got out with you.",
    proof: call === "home"
      ? "Bima’s mother is already at the station. She unfolds a school shirt and shows the officer the name inside the collar."
      : "The officer puts the call on hold. Fifteen keepers have come to give statements against Ratri.",
    sister: voice === "boy"
      ? "In her sleep, Ratri asks Bima if he wants the window seat. Your mouth says yes."
      : "You tap her wrist twice. Even asleep, she lets go of your hand.",
    heal: "At the lost property desk, a keeper unpicks a number from a school shirt. Four blue letters underneath.",
    dawn: "When Ratri calls Bima, you feel your lips part. You wait. He answers for himself.",
    relay: waiting || "You tell the caller to take his time. A small voice asks if you can put him through to his mum.",
    true: call === "home"
      ? "Outside, a woman is waiting with a school shirt across her knees. Ratri sits beside her. They stay until the last name is called."
      : "Ratri signs her confession at the gate. Under WITNESSES, the keepers line up to sign.",
    keeper17: "Every morning she brings a needle. Every morning you tap twice and she puts it away.",
    ash17: "On the back of one print, in Ratri’s hand, a name spelled out very slowly. B, I, M, A.",
    patient17: "Someone asks you to state your name. You turn down the collar of your shirt to check.",
    lastVisitor: "At the crossing a woman buttons a boy’s school shirt. Ratri mouths his name. This time he has no idea who she is.",
  };
  if(q.pairSteps17===8 && voice==="boy"){
    if(id==="true" && call==="home"){
      coda.true=q.pairUsed17
        ?"His mother hears eight steps skip past the gate. “He did that on the stairs,” she tells Ratri. “So I’d know it was him.”"
        :"His mother waits outside with the school shirt. Ratri takes eight steps towards her. The last two sound like four.";
    }else if(id==="dawn"){
      coda.dawn="Bima waits at the crossing. His hand finds yours. “You can stop counting now,” he says. You walk the rest of the way in step.";
    }
  }
  return "<p>" + witness + stitch + "</p>" +
    ((call || voice || waiting) && coda[id] ? "<p>" + coda[id] + "</p>" : "");
}
// The conductor punches the same enclosure numbers as the Night Roster.
// Keep the order of the pens, even if the player returned the names out of order.
function exitSlip17(id,rank,score,elapsed,row,gain=0,quicker=0) {
  const q=run.route,s=run.stats,saved=rollCall17.kept(),n=saved.length;
  const level=({easy:"Easy",hard:"Hard"})[run.difficulty]||"Normal";
  const plural=(v,one,many=one+"s")=>(v||0)+" "+(v===1?one:many);
  const ticket=[...pens.values()].map(b=>{
    const got=saved.includes(b.id);
    return '<i'+(got?' class="punched"':'')+'>'+String(b.id+1).padStart(2,"0")+'</i>';
  }).join("");
  const invitation=q.mode==="endless"?"":n===0
    ?"Next visit, answer a keeper’s two knocks before you seal a pen."
    :n<3?"Bring "+plural(3-n,"more name")+" to the gate to open a different way out."
    :n===pens.size?(id==="roll17"?"The night roster is full. No one is missing.":"All fifteen names. Read the night roster at the gate to call the bus.")
    :id==="roll17"?"There’s room on the bus for "+plural(pens.size-n,"more keeper")+"."
    :"Take your names to the exit and let the keepers clock out.";
  const tally=[
    plural(completed,"enclosure"),plural(run.photos.size,"photo"),plural(run.deaths,"death"),
    plural(s.rewinds,"echo","echoes"),plural(s.slips,"sidestep"),plural(s.closeShots,"close flash","close flashes"),
    s.uv+" UV",plural(s.scars,"wound"),Math.round(s.meters)+" m"
  ].map(x=>'<span>'+x+'</span>').join(" ");
  const record=(gain>0?"New best (+"+gain+")":"Personal best")+" · "+row.best+" points · "+
    formatRouteTime(row.fast)+(quicker>=1?" · "+formatRouteTime(quicker)+" faster":"");
  return '<section class="exit17" aria-label="Shift ticket">'+
    '<div class="exitRoute17"><span>'+modeName(q.mode)+' / '+level+'</span><time>'+formatRouteTime(elapsed)+'</time></div>'+
    '<div class="audit17"><strong>'+rank+'</strong><div><b>'+score+' / 100</b> · '+plural(n,"name")+
    '<div class="holes17" aria-label="Returned IDs '+(n?saved.map(k=>k+1).join(", "):"none")+'">'+ticket+'</div></div></div>'+
    '<div class="tally17">'+tally+'</div>'+reportLosses(q).replace("<br>","")+
    '<div class="exitRecord17">'+record+'</div></section>'+
    (invitation?'<p class="next17">'+invitation+'</p>':"");
}
function campaignEnd(id, fallen = false) {
  const q = run.route;
  if (!q || !endings[id]) return false;
  const key = q.mode === "daily" ? q.today : q.mode + (["easy","hard"].includes(run.difficulty) ? "/"+run.difficulty : ""),
    elapsed = q.mode === "speedrun" ? q.lap : time;
  let scoreValue = Math.max(
    0,
    Math.min(
      100,
      68 +
        completed +
        rollCall17.kept().length +
        Math.min(10, run.photos.size) +
        Math.min(8, run.archive.tapes.length) +
        Number(!!run.rescue) * 8 +
        Number(chronicleExit()) * 9 +
        Number(!run.deaths) * 10 -
        run.deaths * 11 -
        Math.min(16, run.stats.scars * 2),
    ),
  );
  if (q.mode === "endless") scoreValue = Math.min(100, q.wave * 11 + 35);
  const rank =
    scoreValue >= 92
      ? "S"
      : scoreValue >= 80
        ? "A"
        : scoreValue >= 65
          ? "B"
          : scoreValue >= 45
            ? "C"
            : "D";
  if (q.mode === "campaign") {
    earn("chapter7");
    if (q.chapter === 8) earn("routeDawn");
  }
  if(q.mode==="vigil" && run.trials.length===5) earn("vigil17");
  if (rank === "S") earn("routeS");
  if (!run.stats.heals && !fallen && q.mode !== "endless") earn("routeFirst");
  if (!run.stats.uv && !fallen && q.mode !== "endless") earn("routeTwo");
  if (["random", "daily", "speedrun", "permadeath"].includes(q.mode))
    earn("route" + q.mode[0].toUpperCase() + q.mode.slice(1));
  if (!marks[key]) marks[key] = { runs: 0, best: 0 };
  const row = marks[key];
  const gain=row.runs?scoreValue-row.best:0;
  const quicker=row.runs?Math.floor(row.fast)-Math.floor(elapsed):0;
  row.runs++;
  row.best = Math.max(row.best, scoreValue);
  row.fast = Math.min(row.fast ?? Infinity, elapsed);
  row.wave = Math.max(row.wave || 0, q.wave);
  if (
    new Set(Object.keys(marks).map((k) => (k.match(/^\d{4}-/) ? "daily" : k.split("/")[0])))
      .size >= 3
  )
    earn("routeThree");
  keepScore();
  const [title, , body] = endings[id],
    endless = q.mode === "endless";
  sheet(
    (endless
      ? "ENDLESS"
      : "ENDING " +
        (Object.keys(endings).indexOf(id) + 1) +
        " / " +
        Object.keys(endings).length) +
      " · " +
      rank,
    endless ? (fallen ? "Patrol interrupted" : "Patrol complete") : title,
    "<p>" +
      (endless
        ? q.wave + " waves cleared. Personal best " + row.wave + "."
        : body) +
      "</p>" +
      nightAftermath(id) +
      dispatchEpilogue() + counterfoil17.epilogue() +
      (run.stats.bara===1?"<p>You hear two taps against the turnstile. A brass tag catches on your shoelace. Bara has been waiting here all night.</p>":
        run.stats.bara===2?"<p>You whistle once. For a long time there’s only rain. Then a red collar slips under the gate. A cold nose follows.</p>":"") +
      exitSlip17(id,rank,scoreValue,elapsed,row,gain,quicker),
    [
      ["PLAY AGAIN", () => newShift(q.mode,run.difficulty)],
      ["ACHIEVEMENTS", () => journal(2, true)],
      ["MAIN MENU", home],
    ],
    home,
  );
  return true;
}

function galleryMenu() {
  let rows = Object.entries(marks)
    .sort((a, b) => b[1].best - a[1].best)
    .slice(0, 9);
  sheet(
    "DIVISION 17",
    "Gallery",
    "<p>Replay unlocked endings or examine the creatures in your logbook.</p>" +
      rows
        .map(
          ([id, row]) =>
            '<div class="line"><strong>' +
            (/^\d{4}-\d\d-\d\d$/.test(id) ? id : modeName(id.split("/")[0]) + (id.includes("/") ? " / " + (id.endsWith("/easy") ? "Easy" : "Hard") : "")) +
            " · " +
            Number(row.best) +
            " / 100</strong>" +
            Number(row.runs) +
            " runs · " +
            formatRouteTime(Number(row.fast)) +
            "</div>",
        )
        .join(""),
    [
      ["3D CREATURES", () => openSpecimen(0)],
      ["ENDING GALLERY", endingGallery],
      ["SELECT CHAPTER", chapterShelf],
      ["ARCHIVE 017", archiveStart],
      ["BACK", home],
    ],
    home,
  );
}
// The slip number matches the closing report, even when two outcomes
// cannot both be earned during the same shift.
function slips17(ids,archive=false){
  const card=$("card"),catalog=Object.keys(endings);
  card.classList.add("slips17");
  const buttons=card.querySelectorAll(":scope > button");
  ids.forEach((id,i)=>{
    const b=buttons[i],number=String(catalog.indexOf(id)+1).padStart(2,"0");
    b.dataset.take=number;
    b.setAttribute("aria-label",b.textContent+", recording "+number);
    if(!archive&&saved.has(id)){
      b.dataset.seen="";
      b.setAttribute("aria-label",b.getAttribute("aria-label")+", previously seen");
    }
  });
}
const leads17={
  escape:"At the south gate, try leaving on your own.",
  proof:"Check the files at the clinic. Take what you find to the gate.",
  sister:"Watch the three women at the platform. Only one remembers your signal.",
  heal:"An isolation order hangs on each of the fifteen gates.",
  dawn:"Get Ratri out. The pump can carry a cure if every pen is secure.",
  relay:"Answer the phone again when you have heard all three witnesses.",
  true:"Follow the operator’s voice to its source and silence it.",
  keeper17:"Try all five field stations and secure at least six enclosures.",
  ash17:"Cut life support. Who is left to flush the pipes?",
  patient17:"Read all three clues before deciding who needs life support.",
  lastVisitor:"Try Night 0 with all five stations finished and the patient still breathing.",
  roll17:"Listen to the animals. Put three keepers’ names back on the roster."
};
function nextLead17(missing){
  let i=0;
  return [missing.length>1?"SHOW A CLUE":"SHOW LAST CLUE",function(){
    const hint=$("lead17");
    if(missing.length===1&&!hint.hidden){
      hint.hidden=true;
      this.textContent="SHOW LAST CLUE";
      return;
    }
    const id=missing[i++ % missing.length];
    hint.hidden=false;
    hint.textContent="Reel "+String(Object.keys(endings).indexOf(id)+1).padStart(2,"0")+"  /  "+leads17[id];
    this.textContent=missing.length>1?"NEXT CLUE":"HIDE CLUE";
    this.scrollIntoView({block:"nearest"});
  }];
}
function endingGallery() {
  const missing=Object.keys(endings).filter(id=>!saved.has(id));
  const list = Object.keys(endings).filter((id) => saved.has(id));
  sheet(
    "RECORDINGS",
    "Ending gallery",
    "<p>" +
      list.length +
      " / " +
      Object.keys(endings).length +
      (list.length?" saved. Replay any recording.":" saved. Finish a shift at the south gate to leave a recording.")+"</p>",
    [
      ...list.map((id) => [
        endings[id][0],
        () => {
          replayClip = true;
          beginFilm(id);
        },
      ]),
      ...(missing.length?[nextLead17(missing)]:[]),
      ...(saved.has("busReel17")?[["WINDOW SEAT  /  EXTRA",()=>{
        replayClip=true;
        beginFilm("window17");
      }]]:[]),
      ["BACK", galleryMenu],
    ],
    galleryMenu,
  );
  slips17(list,true);
  if(missing.length){
    const p=document.createElement("p");
    p.id="lead17";p.hidden=true;p.setAttribute("aria-live","polite");
    const b=$("card").querySelectorAll(":scope > button")[list.length];
    b.before(p);
    b.setAttribute("aria-controls","lead17");
  }
}
function specimenList() {
  const list = hunters.map((h, i) => ({
    name: hunterNames[i],
    model: () => h.body.clone(),
  }));
  const seen = new Set(
    slotCache.flatMap((c) => Object.keys(c?.notes?.book || {})),
  );
  for (let b of pens.values())
    if (seen.has(b.title) || saved.has("model" + b.id)) {
      list.push({
        name: b.title,
        model: () => {
          b.rig ??= organism(b);
          b.rig.root.visible = false;
          return b.rig.root.clone();
        },
      });
    }
  if (typeof dreadModels === "function")
    for (let r of dreadModels())
      if (seen.has(r.name) || saved.has("model:" + r.name)) list.push(r);
  if (saved.has("crown"))
    list.push({
      name: "Operator",
      model: () => {
        keeperBoss ??= createOperator();
        keeperBoss.root.visible = false;
        return keeperBoss.root.clone();
      },
    });
  return list;
}
function openSpecimen(index) {
  const list = specimenList();
  index = (index + list.length) % list.length;
  let specimen = list[index];
  page("gallery", "", []);
  $("sound").hidden = true;
  const view = new T.Scene(),
    eye = new T.PerspectiveCamera(44, cam.aspect, 0.03, 180),
    model = specimen.model();
  model.rotation.set(0, 0, 0);
  model.position.set(0, 0, 0);
  model.visible = true;
  view.background = new T.Color(0x091317);
  const swivel = groupIn(view);
  swivel.add(model);
  model.updateMatrixWorld(true);
  const hi = new T.Vector3(-Infinity, -Infinity, -Infinity),
    lo = new T.Vector3(Infinity, Infinity, Infinity);
  model.traverseVisible((o) => {
    if (!o.isMesh) return;
    if (!o.geometry.boundingBox) o.geometry.computeBoundingBox();
    const bounds = o.geometry.boundingBox.clone().applyMatrix4(o.matrixWorld);
    hi.max(bounds.max);
    lo.min(bounds.min);
  });
  let span = hi.clone().sub(lo);
  model.position.copy(lo).add(hi).multiplyScalar(-0.5);
  const key = new T.DirectionalLight(0xffdda5, 2.2);
  key.position.set(-4, 5, 3);
  const rim = new T.DirectionalLight(0xff4930, 2.1);
  rim.position.set(3, 1, -4);
  view.add(key, rim, new T.HemisphereLight(0xc6eaff, 0x2d2036, 0.97));
  gallery = {
    view,
    eye,
    swivel,
    model,
    span,
    yaw: -0.42,
    tilt: 0,
    zoom: 1,
    spin: !reduce,
  };
  $("screen").hidden = true;
  const holder = document.createElement("div");
  holder.style.cssText =
    "position:fixed;inset:0;display:flex;flex-direction:column;align-items:center;justify-content:space-between;text-align:center;padding:4vh 3vw;background:linear-gradient(#020505bb,transparent 26%,transparent 70%,#020505ee);touch-action:none;z-index:10";
  holder.id = "examine";
  document.body.append(holder);
  holder.innerHTML =
    "<div><b>COLLECTION " +
    (index + 1) +
    " / " +
    list.length +
    '</b><h2 style="font-size:clamp(25px,5vw,48px);margin-top:8px">' +
    specimen.name +
    '</h2></div><div><div style="font-size:10px;color:#c1ccbe;margin-bottom:8px">DRAG TO ROTATE</div><div id="previewButtons"></div></div>';
  let touch = null;
  holder.onpointerdown = (e) => {
    if (e.target.tagName === "BUTTON") return;
    touch = [e.clientX, e.clientY];
    holder.setPointerCapture(e.pointerId);
    gallery.spin = false;
  };
  holder.onpointermove = (e) => {
    if (!touch) return;
    gallery.yaw += (e.clientX - touch[0]) * 0.014;
    gallery.tilt = T.MathUtils.clamp(
      gallery.tilt + (e.clientY - touch[1]) * 0.01,
      -1,
      1,
    );
    touch = [e.clientX, e.clientY];
  };
  holder.onlostpointercapture = () => (touch = null);
  function close() {
    holder.remove();
    gallery = null;
    window.removeEventListener("keydown", keyListener);
  }
  function keyListener(e) {
    if (e.code === "Escape") {
      close();
      galleryMenu();
    } else if (e.code === "ArrowLeft" || e.code === "ArrowRight") {
      close();
      openSpecimen(index + (e.code === "ArrowLeft" ? -1 : 1));
    }
  }
  window.addEventListener("keydown", keyListener);
  for (let [text, fn] of [
    [
      "‹",
      () => {
        close();
        openSpecimen(index - 1);
      },
    ],
    ["−", () => (gallery.zoom = Math.max(0.7, gallery.zoom - 0.25))],
    ["+", () => (gallery.zoom = Math.min(2.8, gallery.zoom + 0.25))],
    ["↻", () => (gallery.spin = !gallery.spin)],
    [
      "›",
      () => {
        close();
        openSpecimen(index + 1);
      },
    ],
    [
      "BACK",
      () => {
        close();
        galleryMenu();
      },
    ],
  ]) {
    const b = document.createElement("button");
    b.textContent = text;
    b.onclick = fn;
    b.style.cssText =
      "padding:13px 11px;border:1px solid #eee3;margin:1px;background:#102123;color:#ffe6bc";
    $("previewButtons").append(b);
  }
  galleryTick(0);
}
function galleryTick(dt) {
  const g = gallery;
  if (!g) return;
  g.eye.aspect = innerWidth / innerHeight;

  if (g.spin) g.yaw += dt * 0.42;
  g.swivel.rotation.set(g.tilt, g.yaw, 0);
  g.eye.position.z =
    (Math.max(
      g.span.y * 2.05,
      (Math.max(g.span.x, g.span.z) * 1.4) / g.eye.aspect,
    ) +
      g.span.z * 0.4) /
    g.zoom;
  g.eye.far = Math.max(180, g.eye.position.z * 3);
  g.eye.updateProjectionMatrix();
  renderer.render(g.view, g.eye);
}
