"use strict";

// Side missions share the campaign checkpoint but never change its primary stage.
const people = [
  {
    x: 20,
    z: 140,
    name: "Bayu",
    role: "Ambulance mechanic",
    title: "Last Current",
    place: "Sudirman Clinic",
    task: "Start the generator",
    min: 0,
    site: { x: 60, z: 100, name: "Electrical shop" },
    offer:
      "When the flood hit, Sari pulled me out from under a car. Now I'm the one with her ambulance keys. The fridge in the back is dead, Raka. Help me start the generator at the electrical shop.",
    clue: "Take my bow. It's quiet. Once the engine starts, guard the panel for nine seconds. The needle needs to get back to two.",
    done: "The fridge is cold again. There's room for one small tube next to Sari's lunch. I'll save that spot for the doctor.",
    reward: "Silent bow on acceptance • Faster reloads on completion",
  },
  {
    x: 100,
    z: 60,
    name: "Dr. Mira",
    role: "ER doctor",
    title: "Empty Hands",
    place: "Cikini ER",
    task: "Hunt the Conductor",
    min: 2,
    site: { x: 80, z: -40, name: "Rail crossing" },
    offer:
      "I put Dimas in that ambulance. He was clutching his mother's sample tube the whole way. It wasn't until the doors closed that I saw his hands were empty.",
    clue: "The Conductor has the specimen bag strapped to his chest. Find him by the tracks after you get the serum. Look for one black line on the label. One, not seven.",
    done: "That tube holds the original serum culture. Some cells are still alive. If Bayu can keep it cold, we can use all seven vials tonight.",
    reward: "Original sample • Medkits restore 75 HP",
  },
  {
    x: -100,
    z: -100,
    name: "Ratih",
    role: "93 FM technician",
    title: "A Voice in the Rain",
    place: "Harmoni Clinic",
    task: "Silence the Broadcaster",
    min: 6,
    site: { x: -120, z: 0, name: "West crossing" },
    offer:
      "I was reading the names of the missing on air. At two, Mom called. She said she'd made it home. My mother died seven years ago. Seven. I still have the recording.",
    clue: "Once you've copied the archive, find the Broadcaster at the western crossroads. Throw a radio lure when it starts drawing in sound. I need that frequency to guide the lab team and the ambulance at the same time.",
    done: "Both channels are clear. One for Sari, one for the lab. Choose Dual Broadcast at the studio. This time we decide who gets to speak.",
    reward: "Second channel • Lure cooldown reduced to 12s",
  },
];
const secretSite = { x: -20, z: 100, name: "Post Office 217" };
const safeStreet = { x: 0, z: 142 };
function resetField(cp) {
  const s = cp?.field;
  g.field = {
    quests: s?.quests?.slice() || [0, 0, 0],
    checked: { ...s?.checked },
    raised: { ...s?.raised },
    broken: { ...s?.broken },
    taken: { ...s?.taken },
    meals: s?.meals || 0,
    saved: s?.saved?.slice() || [false, false, false],
    spent: s?.spent?.slice() || [],
    fuelKills: s?.fuelKills || 0,
    parts: s?.parts || 0,
    coil: !!s?.coil,
    secret: !!s?.secret,
    dual: !!s?.dual,
    track: s?.track ?? null,
    respawn: s?.respawn || null,
  };
  resetFrequency(cp);
  resetFuel(g.field.spent);
  resetNeighbors();
  restoreShops();
  resetSurvival(cp);
  resetNight(cp);
  g.hunt = null;
  g.generator = 0;
  g.near = null;
  g.beam = 0;
  if (dangerZone) dangerZone.visible = false;
}
// Keep one snapshot from just before the broadcast. It cannot contain itself.
function captureBooth() {
  if (g.runMode !== "story" || g.stage !== 8) return;
  const {x,z} = points[8];
  const field = JSON.parse(JSON.stringify(g.field));
  field.respawn = {x,z};
  field.track = null;
  g.booth = {version:2, inventory:g.pace&&packInventory(), stage:8, mode:g.mode, time:g.time, kills:g.kills, med:g.med,
    headshots:g.headshots, convoy:false, field};
}
function saveProgress(at = null) {
  if (g.runMode !== "story") return;
  if (at) g.field.respawn = { x: at.x, z: at.z };
  checkpoint = {
    booth: g.booth,
    inventory:g.pace&&packInventory(),
    version: 2,
    convoy: g.convoy,
    stage: g.stage,
    mode: g.mode,
    kills: g.kills,
    med: g.med,
    headshots: g.headshots,
    time: g.time,
    field: JSON.parse(JSON.stringify(g.field)),
  };
  save("checkpoint", checkpoint);
}
function readyDual() {
  return g.field.quests.every((q) => q === 2);
}
function sideGoal() {
  const f = g.field,
    i = f.track;
  if (escort) return escortGoal();
  if(g.aidRoute && aidTarget())return g.aidRoute;
  if (trackedNeighbor()) return trackedNeighbor();
  if (i === null) return null;
  if(i==="camp")return shelter;
  if (i === "bus") return busTarget();
  if (i === "secret") return secretSite;
  if (i === "tins") return kit().tin ? null : tinTarget();
  if (typeof i === "string") {
    const room=shopRooms.get(+i.slice(1));
    return room?.ferry ? ferryTarget(room.ferry) : room;
  }
  const n = people[i];
  if (!n || f.quests[i] === 2 || g.stage > 8) return null;
  if (!f.quests[i]) return n;
  if (n.min <= g.stage) return n.site;
  return null;
}
function travelTarget() {
  if (arcadeMode()) return arcadeTarget();
  const main = points[g.stage];
  if (g.boss || g.relay || (g.zone && delta(main.x, main.z) < (main.room ? 5 : 8))) return main;
  if (g.hunt) return people[g.hunt.local].site;
  return sideGoal() || main;
}
function sideTask(o) {
  if(g.field.track==="camp"&&o===shelter)return atTent()?"Use the camp table":"Reach the field tent";
  if(o && o===g.aidRoute)return g.y>1 ? "Get down to the street" : delta(o.x,o.z)>2.4 ? "Reach the green case" : "Take a medkit or heal here";
  if (o && o === g.busStop)
    return g.y >= 1.5 ? "Get down to the shop" : delta(o.x, o.z) < 2
      ? (mobile ? "Tap Read dispatch" : "G · Read dispatch") : "604 · Red printer by glass door";
  if (o?.bay) return districtTask(o.bay.b);
  if (o?.district) return districtTask(o);
  if (escort || trackedNeighbor()) return escortTask(o);
  const i = g.field.track,
    n = people[i];
  if (i === "tins")
    return o === shelter
      ? atTinTable() ? "Inspect the fourth tin" : "Return the tins to Camp 04"
      : "Search the center of " + o.room;
  if (!n)
    return o === secretSite
      ? "Open the post office locker"
      : g.near === o
        ? mobile
          ? "Tap Inspect"
          : "G · Inspect building"
        : "Inspect " + o.room;
  if (o === n)
    return (delta(n.x, n.z) < 5 ? (mobile ? "Tap to meet " : "G · Meet ") : "Meet ") + n.name;
  if (i === 0 && g.generator > 0)
    return delta(o.x, o.z) < 5
      ? "Guard generator · " + Math.ceil(9 - g.generator) + "s"
      : "Return to the generator";
  return n.task;
}
function selectRoute(i) {
  g.aidRoute=null;
  if (g.hunt && g.hunt.local !== i) abandonHunt();
  if (escort && i !== "r" + escort.id) {
    const n = escort;
    escort = null;
    returnHome(n);
    note(n.name + " went back into hiding", 2.3);
  }
  if (i !== "bus") {
    g.busStop = null;
    delete kit().busPin;
  }
  g.field.track = i;
  if (i === "bus") kit().busPin = busTarget()?.id;
  plotRoute();
  if (checkpoint) saveProgress();
  resumeGame();
  if (!sideGoal() && typeof i === "number") note("Continue the main story first", 2);
}
function witnessLog() {
  const f = g.field;
  let entries = "";
  people.forEach((n, i) => {
    if (f.quests[i])
      entries +=
        "<section><small>" +
        n.name +
        "　/　" +
        n.title +
        "</small><p>" +
        n.offer +
        "</p><p>" +
        n.clue +
        "</p>" +
        (f.quests[i] === 2 ? "<p>" + n.done + "</p>" : "") +
        "</section>";
  });
  if (f.secret)
    entries +=
      "<section><small>SIDE B　/　KAMPUNG MELAYU</small><p>“Once you can hear each other, stop knocking. Mom needs to hear the other neighbors too.”</p></section>";
  return ferryLog()+tinLog() + dispatchLog() + entries + neighborLog();
}
function ledger() {
  if (arcadeMode() && g.runMode !== "roam") return arcadeInfo();
  if (state !== "play" && state !== "paused") return;
  state = "paused";
  suspend();
  const f = g.field,
    route = travelTarget();
  let html = arcadeMode()
    ? '<div class="dossier"><button data-go="main">Return to camp</button>'
    : '<div class="dossier"><button data-go="main" class="mainLead"><span>MAIN STORY　/　' +
      chapterNumber(g.stage + 1) +
      " OF 11</span>" +
      storyStages[g.stage].destination +
      " · " +
      storyOrder() +
      "<small>" +
      (route === points[g.stage] ? "Tracking" : "Return to the yellow route") +
      '</small></button><div class="leadLabel">Optional · Unlock Dual Broadcast</div>';
  if (!arcadeMode())
    people.forEach((n, i) => {
      let q = f.quests[i],
        locked = g.stage > 8 || q === 2,
        wait = q === 1 && g.stage < n.min;
      let target = q ? n.site : n;
      let info =
        q === 2
          ? "Complete"
          : locked
            ? "Channel closed"
            : wait
              ? "Finish at " + points[n.min - 1].name + " first"
              : (q ? n.task : n.place) + " · " + Math.round(delta(target.x, target.z)) + " m";
      html +=
        '<button data-go="' +
        i +
        '" ' +
        (locked || wait ? "disabled" : "") +
        ' class="' +
        (route === target ? "active" : "") +
        '"><span>' +
        n.name +
        "　/　" +
        info +
        "</span>" +
        n.title +
        "<small>" +
        (q === 2 ? n.done : q === 1 ? n.clue : n.reward) +
        "</small></button>";
    });
  html +=
    '<div class="leadLabel">Optional · Rescue survivors</div>' +
    (arcadeMode()?"":campLead())+neighborLeads() +
    (arcadeMode() ? "" : tinLead()) +
    '<div class="leadLabel">Optional · Explore Jakarta</div>' +
    busLead() +
    districtLeads();
  if (arcadeMode()) html += "</div>";
  else
    html +=
      '<div class="leadLabel">Secret</div>' +
      '<button data-go="secret"><span>FREQUENCY 93　/　' +
      (f.secret ? "OPEN" : "LOCKED") +
      "</span>Unmarked locker<small>" +
      (f.secret
        ? "Family tape · Replay it at the post office."
        : "Listen for three digits from Bayu, Mira and Ratih, in that order.") +
      "</small></button></div>";
  dialog(
    "leads",
    "Leads",
    Object.keys(f.checked).length +
      " / " +
      buildings.length +
      " sites searched　·　" +
      f.parts +
      " parts · " +
      f.meals +
      " meals · " +
      f.saved.filter(Boolean).length +
      "/3 rescued",
    html,
    [["Back", resumeGame]],
  );
  $("panel")
    .querySelectorAll("[data-go]")
    .forEach(
      (b) =>
        (b.onclick = () =>
          selectRoute(
            b.dataset.go === "slips" ? "bus" : b.dataset.go === "main"
              ? null
              : /^[0-9]+$/.test(b.dataset.go)
                ? +b.dataset.go
                : b.dataset.go,
          )),
    );
}
function talk(i) {
  const n = people[i],
    f = g.field,
    q = f.quests[i];
  const start = () => {
    if (!q) f.quests[i] = 1;
    f.track = i;
    saveProgress(n);
    plotRoute();
    g.safe = 2;
    if (i === 0 && !q) swap(9);
    resumeGame();
    radio(
      n.name.toUpperCase() +
        " · " +
        (g.stage < n.min
          ? "Finish at " + points[n.min - 1].name + " first. I'll wait for your call."
          : n.clue),
      7,
    );
  };
  dialog(
    "contact",
    n.name,
    n.place + "　/　" + n.role,
    '<div class="testimony"><p>“' +
      (q === 2 ? n.done : n.offer) +
      "”</p>" +
      (q !== 2 ? "<p>" + n.clue + "</p><small>" + n.reward + "</small>" : "") +
      "</div>",
    [
      ...(q === 2 || g.stage > 8 ? [] : [[q ? "Track request" : "Help " + n.name, start]]),
      ["Ask about " + ["Sari", "Dimas", "her mother's voice"][i], () => question(i)],
      ["Continue", resumeGame],
    ],
  );
  const offer = q === 2 ? n.done : n.offer;
  if (q === 2) sayLine(offer);
  else playSequence([voiceId(offer), voiceId(n.clue)]);
}
function question(i) {
  stopDialogue();
  const line = [
    [
      "When did you last see Sari?",
      "Last night, Raka. Sari came back here to borrow a wrench. Said if the signal died, her brother would still know where she was. I didn't get it until I heard that pipe on the radio.",
    ],
    [
      "Why wouldn't Dimas let go of that tube?",
      "His mother was the first researcher to keep the serum alive. Dimas thought as long as the tube stayed cold, part of her was still in there. He was afraid he'd warm it up. He even apologized.",
    ],
    [
      "Was that really your mother's voice?",
      "I played Mom's tape here once. The Broadcaster picks up every voice that ever went through that antenna. But there's one sound on my tape it can't copy. Mom would laugh before I even finished telling the story.",
    ],
  ][i];
  dialog(
    "contact",
    "Off the Air",
    people[i].name + "　/　93 FM",
    '<div class="testimony"><small>RAKA</small><p>' +
      line[0] +
      "</p><small>" +
      people[i].name +
      "</small><p>" +
      line[1] +
      "</p></div>",
    [["Back", () => talk(i)]],
  );
  playInterview(i, line);
}
// A short testimony is paired with location-specific evidence. Recurring sites form a trail.
const voices = [
  "Out back, someone wrote down the addresses of people still answering from the rooftops.",
  "A house key hangs from a nail. The owner's name and phone number are scrawled on the wall.",
  "A rain-soaked map points to Harmoni. In the margin, a warning. “Keep your radio off on the way in.”",
  "Three small handprints on the glass. All on the inside.",
  "The message on the back of the receipt ends halfway through a word. The ink is still wet.",
  "A rope of knotted shoelaces hangs from the air vent all the way to the floor.",
  "An arrow points north. Someone wrote over it. “We've moved.”",
  "The wall clock stopped at 2:10, the moment every phone went dead.",
  "The donation box is full of radio batteries. Nobody touched the money underneath.",
  "Two copies of the same photo lie on the desk. In one, the person in the background is facing the camera.",
  "A classroom duty roster is still taped to the door. Every name on today's list is circled in red.",
  "A portable radio is still playing under the chair. There are no batteries in it.",
];
const finds = [
  "A receipt for eight meals. On the back, a note. “If I'm late, split it evenly.”",
  "Someone circled Sari's ambulance plate number three times on the back of a mechanic's photo. The rear tire was replaced yesterday.",
  "An empty box of bandages. Dimas wrote on it. “I'm not scared of needles. I'm scared of Mom's voice outside.”",
  "A cassette labeled RAIN. The tape is crumpled, as if someone dragged a fingernail through it.",
  "The pot is still warm. Two spoons on the table. A third wedged in the door to keep it open.",
  "Two movie tickets in a paramedic's pocket. Seats together, tomorrow night.",
  "The same name is written on every cup. One has bite marks along the rim.",
  "A technician wired a doorbell to a radio. One word under the diagram is crossed out over and over. CALL.",
];
function searchRoom(b) {
  const f = g.field;
  if (!f.checked[b.id]) {
    f.checked[b.id] = true;
    addSupply(g.runMode === "nightmare" ? 1 : 2);
    f.parts++;
    resupply(0.28);
    if (b.kind === 0) g.med = Math.min(5, g.med + 1);
    if (f.track === "b" + b.id) f.track = null;
    saveProgress(b);
    play("reload", 0.58, 1.16);
    plotRoute();
  }
  const actions = [];
  if (!f.coil && f.parts >= 3)
    actions.push([
      "Craft Arc Rifle · 3 parts",
      () => {
        f.parts -= 3;
        f.coil = true;
        saveProgress(b);
        swap(10);
        resumeGame();
        note("Arc Rifle ready  /  V", 2);
      },
    ]);
  actions.push([
    "Back to the street",
    () => {
      g.safe = 1.65;
      resumeGame();
    },
  ]);
  dialog(
    "find",
    b.room,
    "Block " + (b.id + 1) + "　/　" + f.parts + " parts  ·  " + kit().stash.scrap + " scrap",
    "<p>" +
      finds[b.shop ?? b.id % 8] +
      " " +
      voices[(b.id + Math.floor(b.id / 12) * 5) % 12] +
      "</p>" +
      tinFind(b) +
      "<p>" +
      (!arcadeMode() && [1, 3, 5].includes(Object.keys(f.checked).length)
        ? "Found a recording from Sari. Open your bag to recover it.</p><p>"
        : "") +
      (f.coil
        ? "Trade spare parts for ammo."
        : "Search three different buildings to craft the Arc Rifle. Its charge jumps to nearby enemies.") +
      "</p>",
    actions,
  );
  playSequence(["find" + (b.shop ?? b.id % 8), "trace" + ((b.id + Math.floor(b.id / 12) * 5) % 12)]);
}
function locker(error = false) {
  const f = g.field;
  if (f.secret) {
    dialog(
      "tape",
      "Side B",
      "Kampung Melayu　/　2007",
      "<p>On this tape, little Sari knocks twice. I knock back three times. Then Mom's voice, laughing through the rain.</p><p>“Once you can hear each other, stop knocking. Mom needs to hear the other neighbors too.”</p><p>Three little slashes on the cassette label. Those childhood voices are guiding you home.</p>",
      [["Keep tape", resumeGame]],
    );
    playSequence(["tape-intro", "tape", "tape-outro"]);
    return;
  }
  let code = "";
  dialog(
    "lock",
    "Unmarked locker",
    "Post office　/　Family recording",
    "<p>" +
      (error ? "Still locked. " : "") +
      'Remember the numbers the mechanic, doctor and technician mentioned, in that order.</p><div id="digits">_ _ _</div><div id="pad">' +
      [1, 2, 3, 4, 5, 6, 7, 8, 9, 0].map((v) => "<button>" + v + "</button>").join("") +
      "</div>",
    [["Close locker", resumeGame]],
  );
  $("pad").onclick = (ev) => {
    if (ev.target.tagName !== "BUTTON") return;
    code += ev.target.textContent;
    play("knock", 0.42, 1.18);
    $("digits").textContent = code.padEnd(3, "_").split("").join(" ");
    if (code.length === 3) {
      if (code !== "217") return locker(true);
      f.secret = true;
      f.track = null;
      saveProgress(secretSite);
      plotRoute();
      locker();
    }
  };
}
function inspect() {
  if (state !== "play") return;
  if (atTinTable()) return readTins();
  if (!g.near) return;
  const b = g.near,
    f = g.field,
    i = people.findIndex((n) => n.x === b.x && n.z === b.z);
  state = "paused";
  suspend();
  const actions = [];
  if (arcadeMode()) return searchRoom(b);
  if (i >= 0) actions.push(["Talk to " + people[i].name, () => talk(i)]);
  if (b.id === lot(-20, 100)) actions.push(["Inspect locker", () => locker()]);
  if (b.id === lot(60, 100) && f.quests[0] === 1 && !g.generator)
    actions.push([
      "Start generator",
      () => {
        g.generator = 0.001;
        f.track = 0;
        plotRoute();
        resumeGame();
        spawn(true);
        spawn(true, 1);
        play("thump", 0.8, 0.7);
      },
    ]);
  actions.push([f.checked[b.id] ? "Read evidence" : "Search · +1 part", () => searchRoom(b)]);
  if (f.coil && f.parts > 0)
    actions.push([
      "Trade 1 part for ammo",
      () => {
        f.parts--;
        resupply(0.7);
        saveProgress(b);
        resumeGame();
        note("Ammo replenished");
      },
    ]);
  actions.push(["Continue", resumeGame]);
  dialog(
    "room",
    b.room,
    "Block " + (b.id + 1) + "　/　" + (f.checked[b.id] ? "Searched" : "Unsearched"),
    "<p>" +
      (i >= 0 ? people[i].name + " is waiting by the radio. " : "") +
      "Parts stored　·　" +
      f.parts +
      "</p>",
    actions,
  );
}

const localBoss = ["", "Conductor", "Broadcaster"];
let dangerZone, tracksZone, soundZone;
function huntProps() {
  dangerZone = group(scene);
  tracksZone = group(dangerZone);
  soundZone = group(dangerZone);
  for (let j of [-1, 0, 1]) {
    const lane = group(tracksZone, j * 5, 0, 0);
    for (let k of [-1, 1]) box(lane, "!#ff501e", k * 1.45, 0, 0, 0.094, 0.018, 24);
    for (let l = -11; l < 12; l += 2) box(lane, "!#d63d18", 0, 0.005, l, 2.8, 0.011, 0.07);
  }
  batch(tracksZone);
  for (let r of [4, 8, 12])
    mesh(soundZone, new T.RingGeometry(r - 0.13, r, 48), "!#e34cff", 0, 0, 0).rotation.x = -PI / 2;
  batch(soundZone);
  dangerZone.visible = false;
}
function finishHelp(i) {
  let f = g.field,
    n = people[i];
  f.quests[i] = 2;
  f.track = null;
  g.hunt = null;
  g.generator = 0;
  dangerZone.visible = false;
  g.safe = 3;
  g.hp = 100;
  resupply(1);
  g.med = Math.min(5, g.med + 1);
  saveProgress(n.site);
  plotRoute();
  radio(n.name.toUpperCase() + " · " + n.done, 8);
  note(readyDual() ? "Dual Broadcast unlocked" : "Lead complete  /  " + n.title, 2.7);
}
function abandonHunt() {
  let e = g.hunt;
  if (!e) return;
  const i = enemies.indexOf(e);
  if (i >= 0) {
    retire(e);
    enemies.splice(i, 1);
  }
  g.hunt = null;
  dangerZone.visible = false;
}
function patrol(dt) {
  const f = g.field,
    room = roomAt(g.x, g.z);
  g.near = room && delta(room.x, room.z) < 5 ? room : null;
  if (g.generator > 0 && delta(60, 100) < 5) {
    g.generator += dt;
    if (!g.spark && g.generator >= 4) {
      g.spark = true;
      spawn(true, 1);
      spawn(true);
    }
    if (g.generator >= 9) finishHelp(0);
  }
  if (g.hunt) {
    const e = g.hunt;
    if (e.dead) {
      finishHelp(e.local);
      return;
    }
    if (delta(people[e.local].site.x, people[e.local].site.z) > 44 || g.boss || g.stage > 8) {
      abandonHunt();
      note("Hunt suspended");
    }
    return;
  }
  if (
    g.boss ||
    g.stage > 8 ||
    (points[g.stage].boss && delta(points[g.stage].x, points[g.stage].z) < 24)
  )
    return;
  for (let i of [1, 2]) {
    const n = people[i],
      a = n.site;
    if (f.track !== i || f.quests[i] !== 1 || g.stage < n.min || delta(a.x, a.z) > 16) continue;
    let z = a.z + (g.z > a.z ? -5 : 5);
    if (collides(a.x, z, 0.9)) z = a.z;
    const e = (g.hunt = enemy(a.x, z, i === 1 ? 5 : 4, 8 + i));
    e.local = i;
    e.special = 1.35;
    e.speed = i === 1 ? 2.64 : 3.45;
    e.hp = e.max = (i === 1 ? 1580 : 1340) * (0.68 + 0.32 * level());
    f.track = i;
    plotRoute();
    play("titan", 0.88, i === 1 ? 0.79 : 1.2);
    radio(
      i === 1
        ? "MIRA · Three red lines on the road. Get between them!"
        : "RATIH · Throw a lure when you see the purple wave. Or get at least twelve meters away.",
      5,
    );
  }
}
function areaPower(e, d, dir, clear, dt) {
  const rail = e.local === 1;
  if (!e.fury && e.hp < e.max * 0.5) {
    e.fury = true;
    e.speed *= 1.23;
    spawn(true, 1);
    spawn(true, 1);
    play("roar", 0.68, 1.12);
  }
  e.special -= dt;
  if (e.special <= 0 && clear && d < 19 && e.warning <= 0) {
    e.warning = rail ? 1.55 : 2.1;
    e.special = e.fury ? 4.8 : 6.6;
    e.yaw = dir;
    e.castHp = e.hp;
    dangerZone.visible = true;
    tracksZone.visible = rail;
    soundZone.visible = !rail;
    dangerZone.position.set(rail ? g.x : e.x, g.room ? 0.2 : 0.09, rail ? g.z : e.z);
    dangerZone.rotation.y = rail ? dir : 0;
    play(rail ? "clang" : "radiofx", 0.72, 0.69);
    note(rail ? "Red tracks · Move into a gap" : "Broadcast · Throw a lure!", 1.5);
  }
  if (e.warning <= 0) return;
  e.warning -= dt;
  e.swing = 0;
  if (!rail && g.decoy > 0 && delta(recorder.position.x, recorder.position.z, e) < 17) {
    e.warning = 0;
    dangerZone.visible = false;
    e.stagger = 1.75;
    strike(e, 255, false, false, 10);
    note("Lure disrupted the broadcast");
    return;
  }
  if (e.warning > 0) return;
  dangerZone.visible = false;
  if (rail) {
    const x = g.x - dangerZone.position.x,
      z = g.z - dangerZone.position.z;
    const across = Math.abs(x * Math.cos(e.yaw) - z * Math.sin(e.yaw));
    const along = x * Math.sin(e.yaw) + z * Math.cos(e.yaw);
    if (clear && Math.abs(along) < 12 && (across < 1.45 || Math.abs(across - 5) < 1.45)) hurt(32, dir, "tracks");
    blast(dangerZone.position.x, dangerZone.position.z, 0);
    e.charge = 0.61;
  } else {
    play("scream", 0.71, 0.79);
    if (clear && delta(dangerZone.position.x, dangerZone.position.z) < 12) {
      hurt(19, dir, "pulse");
      g.stamina = 0;
      g.blackout = 3;
    }
    spawn(true, 1);
  }
}
function roomHUD() {
  const b = g.near;
  if (atTinTable()) {
    $("inspect").hidden = false;
    setText("inspect", (controller.used ? "Cross / A · " : mobile ? "" : "G  ") + "The fourth tin");
    return;
  }
  $("inspect").hidden = !b;
  if (b) {
    const local = people.find((n) => n.x === b.x && n.z === b.z);
    setText(
      "inspect",
      (controller.used ? "Cross / A · " : mobile ? "" : "G　") +
        (local
          ? "Meet " + local.name
          : b.id === lot(-20, 100)
            ? "Post office locker"
            : b.id === lot(60, 100) && g.field.quests[0] === 1
              ? "Generator"
              : "Inspect " + b.room),
    );
  }
}
function mapLeads(c, big) {
  const goal = g.relay || travelTarget();
  for (const [i, n] of people.entries()) {
    if (!big && delta(n.x, n.z) > 55) continue;
    c.fillStyle = g.field.quests[i] === 2 ? "#899f98" : "#6affdf";
    const r = big ? 6 : 2.4;
    c.fillRect(n.x - r, n.z - r, r * 2, r * 2);
    if (big) {
      c.fillStyle = "#0b2a24";
      c.font = "bold 10px Arial";
      c.textAlign = "center";
      c.fillText(i + 1, n.x, n.z + 3.5);
    }
  }
  if (goal) {
    c.beginPath();
    c.arc(goal.x, goal.z, big ? 9 : 3.8, 0, 2 * PI);
    c.strokeStyle = g.relay || goal === points[g.stage] ? "#ffdc69" : "#75ffdb";
    c.lineWidth = big ? 2.3 : 1;
    c.stroke();
  }
}
function pinLot(ev) {
  const box = $("atlas").getBoundingClientRect(),
    w = Math.min(box.width, box.height);
  const x = ((ev.clientX - box.x - box.width / 2) * 530) / w,
    z = ((ev.clientY - box.y - box.height / 2) * 530) / w;
  const b = shopRooms.get(lot(Math.floor(x / 40) * 40 + 20, Math.floor(z / 40) * 40 + 20));
  if (!b || delta(b.x, b.z, { x, z }) > 25) return;
  const panel = $("panel").querySelector("p");
  panel.innerHTML =
    '<button id="pin">' +
    b.room +
    " · Block " +
    (b.id + 1) +
    " · " +
    (g.field.checked[b.id] ? "Searched" : "New") +
    "　›</button>";
  $("pin").onclick = () => selectRoute("b" + b.id);
}

// The auxiliary channel turns the evacuation relay into a short-lived distraction.
function relief() {
  play("radiofx", 0.76, 1.08);
  signal(2);
  radio("RATIH · I'm drawing them onto the second channel. Now, Raka!", 3);
  for (const e of enemies) {
    if (e.dead || e.type >= 3 || delta(e.x, e.z) > 17) continue;
    e.windup = 0;
    e.stagger = 2.2;
    e.atk = 2.58;
  }
  g.safe = Math.max(g.safe, 1.18);
  g.stamina = 100;
}
