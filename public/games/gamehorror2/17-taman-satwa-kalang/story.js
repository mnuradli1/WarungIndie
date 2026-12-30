"use strict";
const storyAudio = ["sunyi", "kejar", "radio", "gerbang", "lament"].map(
  (n) => new Audio(n + ".mp3"),
);
const [score, pursuit, radioFX, gateFX, lament] = storyAudio;
score.loop = pursuit.loop = lament.loop = true;
lament.volume = 0;
score.volume = 0.28;
pursuit.volume = 0;
function effect(a) {
  a.currentTime = 0;
  a.volume = 0.48;
  play(a);
}
const badges = {
  atHeel17:["At Heel","Call the Black Dog after it misses you in Story or Expedition"],
  looseLead17:["Off the Lead","Sidestep the Black Dog after it plants its feet"],
  third17:["Third in Line", "Find the visitor left behind at the ticket bell"],
  firstKnock:["Two Knocks", "Secure a habitat before the animal wakes"],
  rollCall:["Roll Call", "Return three keeper IDs in one shift"],
  fullHouse17:["Every Seat Taken","Return all fifteen keeper IDs in one shift"],
  retrace17:["A Second Pair", "Lead a hunter away with eight borrowed footsteps"],
  counterfoil: ["Off the Clock", "Settle the keeper's fare in Story mode"],
  vanish: ["Cold Trail", "Break sight and stay quiet until the hunter loses you"],
  livewire: ["Live Wire", "Lure a hunter across an armed UV tripline"],
  first: ["Chain Breaker", "Isolate one habitat"],
  archive: ["Eyewitness", "Find Archive 017 in the Clinic"],
  photo: ["Three Faces", "Photograph three mutant species"],
  radio: ["Shortwave", "Make radio contact with Ratri"],
  rescue: ["Flesh and Blood", "Recognize your sister at the Depot"],
  pump: ["Clean Water", "Flush the sedative pipes"],
  phone: ["Dead Line", "Answer the phone at the end of the tracks"],
  full: ["Head Keeper", "Secure all 15 habitats"],
  clean: ["One Life", "Finish without getting caught"],
  all: ["End of Shift", "Discover the five main endings"],
  negative: ["Darkroom", "Photograph all three witnesses on Channel 18"],
};
const endings = {
  escape: [
    "You Made It Out",
    "Open the gate alone",
    "In the shift log, your name appears under Escaped Animals. Three knocks come from the trunk.",
  ],
  proof: [
    "Last Broadcast",
    "Hand over Archive 017",
    "You take the list of victims to the police station. As the officer reads it, the phone rings. Your own voice asks to withdraw the report.",
  ],
  sister: [
    "Two Tickets",
    "Take the train with Ratri",
    "Ratri falls asleep on your shoulder. In the window, her reflection is still standing on the platform. She waves until the tracks bend out of sight.",
  ],
  heal: [
    "Kalang Recovers",
    "Lift all isolation orders",
    "Fifteen terminals go dark at once. The keepers walk out of the enclosures. No one remembers who started the pump.",
  ],
  dawn: [
    "Names Restored",
    "Send the antidote through the pipes",
    "Ratri reads the victims’ names over the radio. One by one, they answer in human voices. This time, when the shift log closes, every name is accounted for.",
  ],
  relay: [
    "The Eighteenth Shift",
    "Take over phone duty",
    "Through the glass of the phone booth, the park is whole again. Ratri, still nine years old, points at the ringing phone. On the other end, you hear yourself begging for help.",
  ],
};
let saved = new Set(),
  persist = true,
  run,
  bookBack,
  awardUntil=0;
const awards17=[];
try {
  saved = new Set(JSON.parse(localStorage.getItem("kalang.017") || "[]"));
} catch {
  persist = false;
}
function earn(id) {
  if (saved.has(id)) return;
  saved.add(id);
  try {
    localStorage.setItem("kalang.017", JSON.stringify([...saved]));
  } catch {
    persist = false;
  }
  if (badges[id]) {
    awards17.push(badges[id][0]);
    advanceAwards17();
  }
}
function advanceAwards17(){
  if(mode!=="play" || death || time<awardUntil)return;
  if(awards17.length){
    $("award").textContent="✦  "+awards17.shift();
    awardUntil=time+3.1;
  }else if(awardUntil){
    $("award").textContent="";
    awardUntil=0;
  }
}
function resetStory(retry) {
  $("award").textContent = "";
  awardUntil=awards17.length=0;
  if (retry) {
    run.deaths++;
    return;
  }
  run = {
    photos: new Map(),
    traces: [],
    freq: shuffled([2, 4, 6, 7, 9]).slice(0, 3),
    sister: Math.floor(Math.random() * 3),
    pin: "main",
    deaths: 0,
    chapter: 0,
  };
  lament.currentTime = score.currentTime = pursuit.currentTime = 0;
  pursuit.volume = 0;
}
function closest(list) {
  return list.reduce(
    (a, b) => (!a || distance(p, b) < distance(p, a) ? b : a),
    null,
  );
}
function objective() {
  if (!bossActive()) {
    if(run.pin==="roster"){
      const target=rollCall17.goal();
      if(target)return target;
      run.pin="main";
    }
    if(run.pin==="counterfoil" && counterfoil17.goal()) return counterfoil17.goal();
    if(run.pin==="scan17" && !run.imprint?.verdict)return [surgery,evidence?"Examine plates":"Clinic archive"];
    if(run.pin==="trials" && trialGoal())return trialGoal();
  }
  if (run.pin === "silver" && !bossActive())
    return [closest(silverSites), "Mirror 017"];
  if (run.pin === "trace9" && run.dispatch?.cache && !bossActive())
    return [run.dispatch.cache, "Old bag"];
  if (run.pin === "signal" && !bossActive()) return signalGoal();
  const g = campaignGoal();
  if (g) return g;
  if (run.pin === "east" && !bossActive() && !run.frontier?.done.includes(9))
    return frontierObjective();
  let remaining = [...pens.values()].filter((b) => !b.done);
  function pen(b) {
    if (!b) return;
    if (enclosure === b) return [b, "Terminal"];
    return threshold17(b);
  }
  if (bossActive() || run.pin === "story") return chronicleObjective();
  if (run.pin === "tape") {
    const a = nextTape();
    if (a) return [a, "Tape"];
  }
  if (run.pin === "crate") {
    const a = closest(crates.filter((x) => !run.crates.includes(x.id)));
    if (a) return [a, "Crate"];
  }
  switch (run.pin) {
    case "echo":
      if (!run.loop) {
        if (!run.phone || run.traces.length === 3)
          return [northSites[3], "Phone"];
        let w = nextWitness();
        return [w, w.label];
      }
      break;
    case "archive":
      if (!evidence) return [surgery, "Clinic archive"];
      break;
    case "radio":
      if (run.photos.size < 3) {
        let b =
          enclosure && !run.photos.has(enclosure.id)
            ? enclosure
            : closest([...pens.values()].filter((x) => !run.photos.has(x.id)));
        if (enclosure === b)
          return [
            b.done ? b.rig?.root.position || b : b.mob,
            "Photo " + b.title,
          ];
        return pen(b);
      }
      if (!run.radio) return [northSites[0], "Radio"];
      if (!run.rescue) return [northSites[1], "Depot"];
      break;
    case "pump":
      if (!evidence) return [surgery, "Clinic archive"];
      if (!run.pump) return [northSites[2], "Pump"];
      break;
    case "full":
      if (remaining.length) return pen(closest(remaining));
      break;
  }
  if (!["main", "route"].includes(run.pin)) {
    // A completed optional objective should immediately restore the chapter.
    run.pin = "main";
    const restored = campaignGoal();
    if (restored) return restored;
  }
  if (hasPass) return [exit, "Gate"];
  if (count() === 6) return [keyDesk, "Keycard"];
  if (expedition)
    return pen(enclosure && !enclosure.done ? enclosure : guidedPen(remaining));
  return [closest(relays.filter((r) => !r.done)), "Relay"];
}
const logbook = {
  1: "“I locked the gate myself. If those bars are still shaking, something got out with you.”",
  3: "“We used to play hide and seek here. I'd know your footsteps anywhere. Those weren't yours.”",
  5: "“Hear those two knocks? That was our secret. Now every cage answers.”",
  2: "“Remember that deer we raised? He can whistle now. Sounds just like Dad.”",
  4: "“If I start to change, find the flushing instructions at the clinic. Those pipes run to every enclosure.”",
  6: "“Quarantine's open. The exit card's on the desk. You can get in from the north or the south.”",
};
for (const n in logbook) {
  const message = ratriClips["r" + n]?.text;
  if (message) logbook[n] = "“" + message + "”";
}
const warningLine = ratriClips.warning.text;
function replayRatri(key) {
  return config.voice && !muted && ratriClips[key]
    ? '<button class="cassette" data-ratri="' +
        key +
        '">◉ RATRI · ' +
        "REPLAY" +
        "</button>"
    : "";
}
// count() can change on the exact frame a chapter film takes over. A call
// is consumed after the line, not at the moment a panel/cut interrupts it.
const relayVoice17=(()=>{
  const sub=$("radio17");
  let active=null,after=0;
  function clear(played=false){
    if(active && played) {
      if(active.number)run.chapter=active.number;
      else run.ratriWarning=true;
    }
    sub.hidden=true;
    $("hud").classList.remove("radioOn17");
    active=null; after=time+1.3;
  }
  function tick(danger){
    if(active){
      if(time>=active.end && ambience.speaking()!==active.key)clear(true);
      return;
    }
    if(time<after || danger || death || hidden || inRide() || bossActive() || field17.cam>=0 ||
       mode!=="play" || campaignNight()===-2 || campaignNight()===0 ||
       scare>0 || fieldHands.reading || ambience.duck() || time<messageUntil || senses17.held)return;
    const number=count()>(run.chapter||0)?(run.chapter||0)+1:0;
    if(!number && (run.ratriWarning || time<9 || enclosure))return;
    if(run.route.mode==="campaign" && run.route.chapter===1 && completed)return;
    const key=number?"r"+number:"warning";
    const text=number?logbook[number]:warningLine;
    active={number,key,end:time+Math.max(ratriClips[key]?.length||0,text.length/16)+.46};
    sub.querySelector("span").textContent=text;
    sub.hidden=false;
    $("hud").classList.add("radioOn17");
    if(number) {effect(radioFX);ambience.transmission(number)}
    ambience.speak(key,!!number);
  }
  return {tick,interrupt(){if(active)clear(time>=active.end-.5)},reset(){clear();after=time+2}};
})();
function storyTick(dt, dist) {
  advanceAwards17();
  if (completed) earn("first");
  if (completed === 15) earn("full");
  if (p.z < -108) readout17.zone = "NORTH SECTOR";
  let site = near(northSites, 3.6);
  if (site)
    readout17.hint =
      (usePrompt17()) + " " + site.name.toUpperCase();
  let danger =
    !hidden &&
    ((dist < 15 && stun <= 0) ||
      (rollCall17.threat(enclosure) &&
        distance(p, enclosure.mob) < 10));
  relayVoice17.tick(danger);
  const soundBed=1-.76*senses17.focus;
  pursuit.volume += ((danger ? (ambience.duck() ? .15 : .38)*soundBed : 0) - pursuit.volume) * dt * 1.7;
  const memory =
    !danger &&
    !bossActive() &&
    (campaignNight() === -2 ||
      campaignNight() === 0 ||
      hidden ||
      run.rescue ||
      time % 118 < 28);
  const tension = danger || bossActive() || scare > 0;
  const fade = 1 - Math.exp(-dt * (senses17.held ? 8 : tension ? 3.8 : 0.86));
  lament.volume +=
    ((memory ? (ambience.duck() ? 0.1 : 0.42) : 0)*soundBed - lament.volume) * fade;
  score.volume +=
    ((memory ? 0 : danger ? 0.055 : ambience.duck() ? 0.085 : 0.235)*soundBed -
      score.volume) *
    fade;
  night.volume +=
    ((hidden || ambience.speaking()
      ? 0.1
      : expansionInside(p.x, p.z) || frontierInside(p.x, p.z)
        ? 0.18
        : 0.42)*soundBed -
      night.volume) *
    fade;
}
function drawNorthMap(c) {
  c.fillStyle = "#172525";
  c.fillRect(-108, -168, 216, 59);
  c.fillStyle = "#81674d";
  c.fillRect(-108, -154, 216, 1);
  for (let s of northSites) {
    if (s.id === "phone" && !run.phone) continue;
    c.fillStyle =
      run[s.id] || (s.id === "depot" && run.rescue) ? "#78eca3" : "#ffc281";
    c.fillRect(s.x - 2, s.z - 2, 4, 4);
    c.fillText(s.name, s.x, s.z + 8);
  }
}
function photograph() {
  if (mode !== "play" || death) return;
  if (dispatchPhoto()) return;
  if (nearEcho >= 0) return captureWitness();
  if (dreadPhoto()) {
    sfx("click");
    return;
  }
  let b = enclosure;
  if (!b || !b.rig || !b.rig.root.visible)
    return notify("Enter the enclosure and center the dot on the mutant.");
  if (run.photos.has(b.id)) return notify("Already photographed. Find another species.");
  const pos = b.rig.root.position;
  let center = new T.Vector3(pos.x, pos.y + 1.3, pos.z).project(cam);
  if (
    distance(p, pos) > 16 ||
    center.z > 1 ||
    center.z < -1 ||
    Math.abs(center.x) > 0.7 ||
    Math.abs(center.y) > 0.82
  )
    return notify("Get within 16 m and aim at the mutant’s body.");
  let c = document.createElement("canvas"),
    src = renderer.domElement;
  c.width = Math.round(280 * Math.min(1, src.width / src.height));
  c.height = Math.round(280 * Math.min(1, src.height / src.width));
  ecosystem.frame(clock, true);
  if (mode === "film") {
    dispatchFrame(clock, true);
    livingFrame(clock, true);
    instinctsFrame(clock, true);
  }
  propFinish17.frame();
  habitatLife17.frame(clock, false);
  gateworks17.frame(clock,mode==="film");
  cinema17.draw();
  c.getContext("2d").drawImage(src, 0, 0, c.width, c.height);
  let digit = run.freq[run.photos.size];
  if (digit) {
    let ink = c.getContext("2d");
    ink.fillStyle = "#100b06ca";
    ink.fillRect(6, 6, 94, 19);
    ink.font = "bold 13px monospace";
    ink.fillStyle = "#ffba58";
    ink.fillText("ID 017 / " + digit, 12, 20);
  }
  expose17(c);
  run.photos.set(b.id, { img: c.toDataURL("image/jpeg", 0.68), digit });
  sfx("click");
  animateHand();
  notify(
    b.title +
      " · " +
      (digit ? "Collar digit  " + digit : "Photo saved.") +
      "  Log → Second shadow.",
  );
  if (run.photos.size === 3) earn("photo");
}
$("photo").onclick = photograph;
$("journal").onclick = () => {
  if (!death) journal();
};
function sheet(kicker, heading, content, actions, back = resume) {
  bookBack = back;
  page(
    "book",
    "<small>" + kicker + "</small><h2>" + heading + "</h2>" + content,
    actions,
  );
}
function missionFloor(point) {
  return point.x > 107 ? 3 : point.z < -114 ? 1 : 0;
}
function missionReadout() {
  const [goal, label] = objective();
  const pinned = !bossActive() && !["main", "route"].includes(run.pin);
  const floor = missionFloor(goal);
  const sector = (
    ["Park", "North", "All", "East"]
  )[floor];
  const type = bossActive()
    ? "Operator"
    : pinned
      ? "Tracked"
      : "Main";
  return {
    goal,
    floor,
    pinned,
    sector,
    action: guideAction(goal, label),
    title: type + " · " + label + " · " + Math.ceil(distance(p, goal)) + " m",
  };
}
function missionMap(c, floor) {
  const current = missionReadout();
  const { goal, sector, action, title, pinned } = current;
  const legend = $("keyPlan17");
  const transform = c.getTransform();
  const screen = transform.transformPoint({ x: goal.x, y: goal.z });
  const outside =
    floor !== 2 &&
    (screen.x < 0 ||
      screen.y < 0 ||
      screen.x > c.canvas.width ||
      screen.y > c.canvas.height);
  legend.innerHTML =
    '<b style="color:#ffcf90">' +
    title +
    (outside ? " → " + sector : "") +
    "</b><br>" +
    action +
    "<br>" +
    ("▲ You · ○ Goal · ■ Terminal · + Crate<br>Blue locker · Gold tape · Green safe · \u03df UV line");
  const buttons = $("card").querySelectorAll("button");
  const target = buttons[current.floor + 1];
  target.textContent = "◎ " + target.textContent;
  target.style.color = "#ffcf90";
  if (pinned) {
    const reset = document.createElement("button");
    reset.textContent = "MAIN";
    reset.onclick = () => {
      run.pin = "main";
      saveShift(true);
      atlas(missionFloor(objective()[0]));
    };
    $("card").append(reset);
  }
  // A newly selected objective may still be searching when the map pauses play.
  // Continue in slices, discarding this drawing if the player changes maps.
  function trace() {
    if (mode !== "map" || $("map") !== c.canvas) return;
    const next = guideWaypoint(goal);
    if (next === p && trail?.search) return requestAnimationFrame(trace);
    if (next === p || distance(p, goal) < 4 || bossActive() || inRide()) return;
    c.save();
    c.setTransform(transform);
    c.strokeStyle = "#9ce5cf";
    c.lineWidth = 1;
    c.setLineDash([2, 2]);
    c.beginPath();
    c.moveTo(p.x, p.z);
    c.lineTo(next.x, next.z);
    const route = trail?.route;
    const start = route?.indexOf(next) ?? -1;
    if (start >= 0) {
      for (let i = start + 1; i < route.length; i++)
        c.lineTo(route[i].x, route[i].z);
    }
    c.stroke();
    if (distance(next, goal) > 1) {
      c.fillStyle = "#9ce5cf";
      c.beginPath();
      c.arc(next.x, next.z, 1.8, 0, 2 * Math.PI);
      c.fill();
    }
    c.restore();
  }
  trace();
}
function journal(tab = 0, homeOnly = false) {
  let back = homeOnly ? home : resume;
  let html = homeOnly
    ? ""
    : "<nav>" +
      ["Missions", "Notes", "Achievements", "Archive", "Wildlife"]
        .map(
          (s, i) =>
            '<button class="' +
            (i === tab ? "sel" : "") +
            '">' +
            s +
            "</button>",
        )
        .join("") +
      "</nav>";
  const tasks = [];
  function item(id, name, msg, done) {
    tasks.push(id);
    return (
      '<button class="line" ' +
      (done ? "disabled" : "") +
      "><strong>" +
      (done ? "✓ " : run.pin === id ? "◎ " : "○ ") +
      name +
      "</strong>" +
      msg +
      "</button>"
    );
  }
  if (tab === 0) {
    const current = missionReadout();
    const q = run.route;
    const story = q?.mode === "campaign";
    const targetMode = ["endless", "daily", "random"].includes(q?.mode);
    const routeName = story
      ? chapterLabel(q.chapter) + " · " + chapters[q.chapter][1]
      : targetMode
        ? modeName(q.mode)
        : "Escape Kalang";
    const routeTask = story
      ? chapters[q.chapter][2]
      : targetMode && q.targets.some((id) => !pens.get(id).done)
        ? q.targets
            .map((id) => (pens.get(id).done ? "✓ " : "○ ") + names[id])
            .join(" · ")
        : null;
    html +=
      '<p><b style="color:#ffcf90">' +
      current.title +
      "</b><br>" +
      current.action +
      '</p><button id="focusMission" class="cassette" style="display:inline-block">◎ ' +
      "MAP" +
      " · " +
      current.sector.toUpperCase() +
      "</button>";
    if (story && !bossActive()) {
      const steps = campaignSteps();
      html +=
        '<button id="focusChapter" class="cassette" style="display:inline-block">' +
        "CHAPTER" +
        " · " +
        steps.filter((s) => s.done).length +
        "/" +
        steps.length +
        " ›</button>";
    }
    if(![-2,0].includes(campaignNight())||rollCall17.kept().length)
      html+='<button id="focusRoll17" class="cassette" style="display:inline-block">NIGHT ROSTER  ·  '+rollCall17.kept().length+'/15</button>';
    if (story)
      html += '<button id="focusCounterfoil" class="cassette" style="display:inline-block">TORN TICKETS</button>';
    if (bossActive())
      html +=
        "<p>" +
        ("Finish the encounter to change missions.") +
        "</p>";
    else {
      html += item(
        "main",
        (current.pinned
          ? "Resume main · "
          : "Main · ") + routeName,
        routeTask ||
          (hasPass
            ? "Use the card at the south gate to choose an ending."
            : count() === 6
              ? "Enter Quarantine from the north or south. Take the card in the center."
              : count() +
                "/6 · " +
                (expedition
                  ? "Go through the green gates and solve the yellow terminals in any six enclosures."
                  : "Activate six red relays.") +
                " Take the card from Quarantine, then head south."),
      );
      html +=
        "<p>" +
        ("Optional missions · Select one to track it.") +
        "</p>";
      html += item(
        "story",
        "Archive 017 / Inside the Lab",
        run.archive.targets.filter((i) => run.archive.tapes.includes(i))
          .length +
          "/3 · Look for tapes marked in gold. Open the Archive for locations.",
        chronicleExit(),
      );
      html += item(
        "archive",
        "Eyewitness",
        "Enter the Clinic corridor from the east or west. Take the file in the center.",
        evidence,
      );
      html += item(
        "radio",
        "Find Ratri",
        run.radio
          ? "Watch the three figures at the Depot. Read Ratri’s message in Notes."
          : run.photos.size >= 3
            ? "Take the three collar digits to the Radio in the northwest."
            : run.photos.size +
              "/3 · Photograph different mutants with "+control17("KeyF")+" within 16 m. UV can help. Take the code to the Radio.",
        run.rescue,
      );
      html += item(
        "pump",
        "Antidote",
        "Take the file to the Pump in the northeast and flush the drug line.",
        run.pump,
      );
      html += item(
        "full",
        "Total Isolation",
        completed +
          "/15 · Solve every terminal. Rescue Ratri and prepare the antidote to unlock an ending.",
        completed === 15,
      );
      html += item(
        "east",
        "East Sector",
        "Cross the east fence on the northern trail. Complete tasks at ten sites.",
        run.frontier?.done?.length === 10,
      );
      if (run.phone || run.rescue)
        html += item(
          "echo",
          "Channel 18",
          run.phone
            ? run.traces.length === 3
              ? "Turn the negatives over in Notes. Connect the recordings at the phone booth."
              : run.traces.length +
                "/3 · Aim at witnesses from 2–15 m away. Follow the focus prompts and press PHOTO."
            : "Read Ratri’s ticket. Find the booth at the west end of the tracks.",
          run.loop,
        );
    }
  } else if (tab === 1) {
    html +=
      "<p><b>01.56 · Voicemail</b><br>“It’s Ratri. They replaced our name tags with numbered collars. Photograph three collars. Tune the radio in the order you took the photos.”</p>";
    if (run.route?.third17)
      html+="<p><b>Under the ink</b><br>In the blue light, a boy stood where Ratri had been. He tapped his yellow band twice. When I looked down, I was doing it too.</p>";
    if (run.route?.nod17)
      html+="<p><b>At the gate</b><br>I raised my hand. Two short nods from Ratri, just like when we were little and the school gates were packed.</p>";
    if (run.ratriWarning)
      html +=
        "<p><b>Ratri</b><br>“" + warningLine + "”</p>" + replayRatri("warning");
    for (let [num, line] of Object.entries(logbook))
      if (count() >= Number(num))
        html +=
          "<p><b>Relay 0" +
          num +
          " / Transmission</b><br>" +
          line +
          "</p>" +
          replayRatri("r" + num);
    if (evidence)
      html +=
        "<p><b>02.00 · Procedure 017</b><br>Tonight’s subjects are the staff from the last shift. Sedative mist is delivered through the drinking water pipes. To flush the pipes, shut off the drug supply before turning on the water. Open the drain last.</p>";
    if (run.radio)
      html +=
        "<p><b>02.07 · Radio</b><br>“I’m on the platform. Our doubles can only shake their heads. I’ll nod.”</p>";
    if (run.pump)
      html +=
        "<p><b>Pump log</b><br>Pressure steady. Once all fifteen isolation valves are closed, Ratri can release the antidote from the platform.</p>";
    if (run.rescue)
      html +=
        "<p><b>Ratri’s ticket</b><br>On the back it says, “Find the red booth at the west end of the tracks. If I answer, don’t say my name.”</p>";
    if (run.phone)
      html +=
        "<p><b>02.00 · A call from tomorrow</b><br>“This is Keeper 18. Photograph the three witnesses before they forget your face.”</p>";
    html +=
      witnessSheet17() +
      '<div class="prints">' +
      [...run.photos]
        .map(
          ([id, o]) =>
            '<figure><img src="' +
            o.img +
            '"><figcaption>' +
            names[id] +
            "  /  " +
            (o.digit || "–") +
            "</figcaption></figure>",
        )
        .join("") +
      "</div>";
    html += dreadAlbum();
  } else {
    html +=
      "<p>" +
      Object.keys(badges).filter((k) => saved.has(k)).length +
      " / " +
      Object.keys(badges).length +
      " achievements · " +
      Object.keys(endings).filter((k) => saved.has(k)).length +
      " / " +
      Object.keys(endings).length +
      " endings<br>" +
      (persist
        ? "Saved in this browser."
        : "Available only while this page stays open.") +
      "</p>";
    for (let [k, [title, tip]] of Object.entries({ ...endings, ...badges }))
      html +=
        '<div class="line"><strong>' +
        (saved.has(k) ? "✦ " : "○ ") +
        (endings[k] && !saved.has(k) ? "Hidden ending" : title) +
        "</strong>" +
        tip +
        "</div>";
  }
  sheet(
    "DIVISION 17",
    homeOnly ? "Achievements" : "Shift log",
    html,
    homeOnly
      ? [["BACK", back]]
      : [
          ...(tab === 0
            ? [
                ["FIELD STATIONS",()=>trialJournal(()=>journal())],
                ["SECOND SHADOW",imprintLog],
                ["RADIO 03", dispatchBook],
                ["7 LOOKOUTS", () => wingsMenu()],
              ]
            : []),
          ...(tab === 0 && run.route?.mode === "campaign"
            ? []
            : [["CHAPTERS", campaignJournal]]),
          ["BACK", back],
        ],
    back,
  );
  document
    .querySelectorAll("nav button")
    .forEach(
      (el, i) =>
        (el.onclick = () =>
          i === 3 ? chronicleJournal() : i === 4 ? bestiary() : journal(i)),
    );
  document
    .querySelectorAll("[data-ratri]")
    .forEach(
      (el) =>
        (el.onclick = () =>
          ambience.speak(el.dataset.ratri, el.dataset.ratri !== "warning")),
    );
  if(tab===1)bindPlates17();
  const focus = $("focusMission");
  if (focus) focus.onclick = () => atlas(missionFloor(objective()[0]));
  const chapter = $("focusChapter");
  if (chapter) chapter.onclick = campaignJournal;
  if($("focusRoll17"))$("focusRoll17").onclick=()=>rollCall17.book();
  const tickets = $("focusCounterfoil");
  if (tickets) tickets.onclick = () => counterfoil17.journal(() => journal());
  document.querySelectorAll("button.line").forEach(
    (el, i) =>
      (el.onclick = () => {
        run.pin = tasks[i];
        if (run.pin === "story") run.archive.pin = null;
        resume();
        const current = missionReadout();
        notify(current.title + " · " + current.action, 4);
      }),
  );
}

function storyAct() {
  let s = near(northSites, 3.6);
  if (!s) return false;
  if (s.id === "phone") {
    if (run.loop) {
      notify("The line is dead. Take the recording to the gate.");
      return true;
    }
    if (run.traces.length === 3) {
      answerAgain();
      return true;
    }
    run.pin = "echo";
    run.phone = true;
    earn("phone");
    effect(radioFX);
    fright(2, 0.55);
    notify(
      "“This is Keeper 18. Photograph the three witnesses before they forget your face.”  •  New mission in Log",
      6,
    );
  } else if (s.id === "radio") {
    if (run.radio) notify("Ratri is waiting at the Depot. Find the one who nods.");
    else if (run.photos.size < 3)
      notify("Signal lost. Photograph three different mutants from inside their enclosures.");
    else codePanel(false);
  } else if (s.id === "pump") {
    if (run.pump) notify("Pressure steady. Antidote ready for release.");
    else if (!evidence) notify("Find the flushing procedure in the Clinic archive.");
    else codePanel(true);
  } else if (run.rescue) notify("Ratri is aboard the train. Open the south gate.");
  else if (!run.radio) notify("The platform is empty. Find Ratri’s frequency at the Radio.");
  else beginFilm("depot");
  return true;
}
function codePanel(pump, seq = [], err = false) {
  let code = pump ? [1, 2, 0] : run.freq,
    labels = pump
      ? ["Drain waste", "Shut off drug supply", "Turn on water"]
      : ["2", "4", "6", "7", "9"];
  let hint = pump
    ? "Turn on the water after shutting off the drug supply. Drain the waste last."
    : "Enter the collar digits in photo order. The negatives show " +
      [...run.photos.values()]
        .slice(0, 3)
        .map((o) => o.digit)
        .join(" · ");
  let actions = labels.map((v, i) => [
    v,
    () => {
      let next = [...seq, pump ? i : Number(v)];
      if (next.length < 3) return codePanel(pump, next);
      if (next.join() != code.join()) {
        codePanel(pump, [], true);
        effect(radioFX);
        return;
      }
      if (pump) return pressurePanel();
      run.radio = true;
      earn("radio");
      resume();
      grace = 6;
      effect(radioFX);
      notify(
        "“I’m at the Depot. I’ll nod. They can only shake their heads.”",
        7,
      );
    },
  ]);
  sheet(
    "NORTH SECTOR",
    pump ? "Flush pipes" : "Frequency 017",
    "<p>" +
      hint +
      "</p><p><b>" +
      (err
        ? "Wrong sequence. Try again."
        : seq.map((v) => (pump ? labels[v] : v)).join(" → ") || "—  —  —") +
      "</b></p>",
    [...actions, ["RESET", () => codePanel(pump)], ["BACK", resume]],
  );
}
function chooseExit() {
  if (campaignExit()) return;
  const open = {
    escape: true,
    ...imprintEndings(),
    relay: run.loop,
    proof: evidence,
    sister: run.rescue,
    heal: completed === 15,
    dawn: run.rescue && run.pump && completed === 15,
    true: chronicleExit(),
    roll17: rollCall17.kept().length>=3,
  };
  saveShift(true);
  const ids=Object.keys(open).filter(k=>open[k]).reverse();
  let actions = ids.map((k) => [
      endings[k][1],
      () => {
        memory17.record();
        if(k==="lastVisitor")earn("last17");
        earn(k);
        if (!run.deaths) earn("clean");
        if (
          Object.keys(endings)
            .slice(0, 5)
            .every((e) => saved.has(e))
        )
          earn("all");
        beginFilm(k);
      },
    ]);
  sheet(
    "SOUTH GATE",
    "Who goes home?",
    "<p>" +
      actions.length +
      " of " +
      Object.keys(endings).length +
      " ways out. Pick one to end this shift or go back to the park.</p>",
    [...actions, ["BACK", resume]],
  );
  slips17(ids);
}
// Each shot contains start/end camera positions, target and subtitle.
const shots = {
  call: [
    -96,
    1.22,
    -150,
    -100,
    1.7,
    -155,
    -100,
    1.52,
    -159,
    "02.00  /  Incoming call from the south gate.",
  ],
  face: [
    -100,
    1.6,
    -149,
    -100,
    2,
    -154,
    -100,
    2,
    -156,
    "“Hey... why haven't you gone home yet?”",
  ],
  tower: [
    -68,
    4,
    -118,
    -75,
    2,
    -126,
    -78,
    6,
    -138,
    "01.56  /  Incoming signal from the west tower.",
  ],
  hall: [
    -10,
    1.3,
    -80,
    -4,
    1.65,
    -80,
    0,
    1.4,
    -78.7,
    "“Whatever you do, don't trust the names on the cages.”",
  ],
  gate: [
    -4,
    1,
    54,
    0,
    1.7,
    59,
    0,
    3,
    66,
    "“Photograph all three collars. Then find me on the radio.”  — Ratri",
  ],
  depot: [
    5,
    1.65,
    -143.6,
    5,
    1.65,
    -143.6,
    5,
    1.6,
    -148,
    "Ratri nods. The others shake their heads.",
  ],
  train: [
    18,
    1,
    -144,
    29,
    2,
    -146,
    28,
    2.4,
    -153,
    "The last train leaves without a driver.",
  ],
  water: [
    68,
    2,
    -124,
    76,
    4,
    -129,
    78,
    4,
    -141,
    "The old pipe shudders. Then you hear breathing.",
  ],
  return: [
    -78,
    2,
    -124,
    -76,
    3,
    -129,
    -78,
    2,
    -134,
    "One name is called. Fifteen voices answer.",
  ],
  stag: [
    0,
    1.35,
    55,
    0,
    1.65,
    60,
    0,
    2,
    64,
    "Behind you, something else slips out.",
  ],
  empty: [
    0,
    1.6,
    59,
    0,
    2.15,
    63,
    0,
    2.3,
    69,
    "05.12  /  The last shift ends.",
  ],
};
const cuts = {
  relay: ["call", "face"],
  intro: ["tower", "hall", "gate"],
  escape: ["stag"],
  proof: ["hall", "tower"],
  sister: ["train"],
  heal: ["water", "empty"],
  dawn: ["return", "train", "empty"],
  depot: ["depot"],
};
let film;
let doubles = [];
// Platform 03. Inspect a person in the scene before making a commitment.
// Focus changes the camera only. The real sister is read only at confirmation.
const platform17 = (() => {
  let focus = -1,
    approach = 0,
    offset = 0,
    aim = 0,
    waveAt = -10,
    confirm,
    back,
    signal;
  const pos = new T.Vector3();
  const active = () => mode === "film" && film?.id === "depot";
  const names = ["Left", "Center", "Right"];
  function caption() {
    const hint =
      config.guided || reduce
        ? "Ratri nods twice. The others shake their heads."
        : run.route?.nod17
          ? "Remember the signal at the gate."
          : "Wave and watch their heads.";
    $("sub").textContent =
      focus < 0
        ? hint +
          " " +
          (mobile
            ? "Tap a person to step closer."
            : pad17.using
              ? "Use the D-pad."
              : "Click a person or use the arrow keys.")
        : "Watch closely before you take her hand.";
    confirm.hidden = focus < 0;
    back.textContent = focus === -1 ? "Leave" : "Step back";
  }
  function choose(i) {
    if (!active()) return;
    focus = i;
    if (i >= 0) offset = i - 1;
    caption();
  }
  function wave() {
    if (!active() || film.t - waveAt < 1.8) return;
    waveAt = film.t;
    $("sub").textContent = reduce ? "Watch for her reply." : "";
    sfx("click", 0.13);
  }
  function answer() {
    if (
      !active() ||
      focus < 0 ||
      approach < 0.82 ||
      Math.abs(aim - offset) > 0.08
    )
      return;
    const right = focus === run.sister;
    skipFilm();
    if (right) {
      run.rescue = true;
      earn("rescue");
      effect(gateFX);
      notify(
        "Ratri boards the train. There’s writing on her ticket. Check Notes.",
        6,
      );
    } else {
      fright(1, 0.82);
      run.sister = (run.sister + 1 + Math.floor(Math.random() * 2)) % 3;
      notify("A double! They’ve switched places. Watch again.");
    }
  }
  function exit() {
    if (focus >= 0) choose(-1);
    else skipFilm();
  }
  function start(option) {
    focus = -1;
    approach = offset = aim = 0;
    waveAt = -10;
    $("film").classList.add("depot17");
    // Visible text controls remain available with assisted navigation.
    if (config.guided)
      names.forEach((name, i) => option(name, () => choose(i)));
    signal = option("Wave", wave);
    signal.id = "wave17";
    confirm = option("Take hand", answer);
    confirm.id = "rescue17";
    back = option("Leave", exit);
    back.id = "return17";
    caption();
  }
  function key(k) {
    if (!active()) return false;
    if (k === "Escape") exit();
    if (k === "KeyK" || k === "Space") wave();
    if (["ArrowLeft", "KeyA", "ArrowRight", "KeyD"].includes(k)) {
      const d = k === "KeyA" || k === "ArrowLeft" ? -1 : 1;
      choose(focus < 0 ? (d < 0 ? 0 : 2) : (focus + 3 + d) % 3);
    }
    if (k === "Enter" || k === "KeyE") {
      if (focus < 0) choose(1);
      else answer();
    }
    return true;
  }
  $("film").addEventListener("click", (e) => {
    if (!active() || e.target.closest("button") || focus >= 0 || approach > 0.1)
      return;
    cam.updateMatrixWorld();
    let found = -1,
      near = Infinity;
    doubles.forEach((o, i) => {
      pos.set(o.position.x, 1.18, o.position.z).project(cam);
      const dx = Math.abs(e.clientX - (innerWidth * (pos.x + 1)) / 2);
      const dy = Math.abs(e.clientY - (innerHeight * (1 - pos.y)) / 2);
      if (
        dx < near &&
        dx < Math.max(48, innerHeight * 0.125) &&
        dy < innerHeight * 0.256
      ) {
        near = dx;
        found = i;
      }
    });
    if (found >= 0) choose(found);
  });
  function frame(dt) {
    const u = focus < 0 ? 0 : 1;
    approach += T.MathUtils.clamp(u - approach, -dt * 2.55, dt * 2.55);
    if (reduce) approach = u;
    const zoom = T.MathUtils.smoothstep(approach, 0, 1);
    // Frame both end faces with a touch margin, even before FOV adaptation.
    const distance = Math.max(
      3.48,
      2.24 / (Math.tan((cam.fov * pi) / 360) * cam.aspect),
    );
    const z = cam.aspect < 0.81 ? 0.94 : 1.28;
    aim += (offset - aim) * (reduce ? 1 : 1 - Math.exp(-dt * 15));
    cam.position.set(
      5 + aim * 1.55 * zoom,
      1.46,
      -148 + distance * (1 - zoom) + z * zoom,
    );
    cam.lookAt(cam.position.x, 1.09 + 0.32 * zoom, -148);
    confirm.disabled = approach < 0.82 || Math.abs(aim - offset) > 0.08;
    const age = film.t - waveAt;
    if (age > 1.92 && waveAt >= 0) {
      waveAt = -10;
      caption();
    }
    signal.disabled = age < 1.8;
    const raised = age < 0.72 && !reduce ? Math.sin((pi * age) / 0.72) : 0;
    fieldHands.answerWave(raised);
    return zoom;
  }
  return {
    start,
    key,
    frame,
    get phase() {
      return waveAt < 0 ? film.t : Math.max(0, film.t - waveAt - 0.55);
    },
    get responding() {
      return waveAt >= 0;
    },
    get focus() {
      return focus;
    },
  };
})();
function makeDoubles() { return depotCast(); }
function beginFilm(id) {
  borrowed17.reset();
  memory17.render(true);
  counterfoil17.frame(0,true);
  keeperEffects(clock, true);
  tanksFrame(0, true);
  wildlifeFrame(0, true);
  splash17.visible = false;
  adaptView(true);
  keeperBody.visible = false;
  hideEcho();
  dreadClear();
  clearWeathering();
  chronicleRender(clock, true);
  page("film", "", []);
  if (!muted && (config.voice || id==="deerWatch" || id==="chapter1" || id==="return17" || id==="roll17" || id==="line18" || id==="window17" || id==="relay")) ambience.begin();
  $("screen").hidden = $("sound").hidden = true;
  $("film").hidden = false;
  // A player can start Story before the title has drawn a single frame.
  // Start the tape motor on the gesture, but hold the cut and voice until
  // its programs link. Skip remains usable while the leader is running.
  const leader17=(id==="chapter0"||id==="intro") && lastBackdrop>0 &&
    (!queued17.size || !!foyer17) && renderer.extensions.has("KHR_parallel_shader_compile");
  film = { id, t: 0, last: -1, leader17 };
  $("film").classList.toggle("leader17",leader17);
  $("film").classList.toggle("fieldGlass17",id==="deerWatch");
  if(id==="roll17")rollCall17.prepare();
  if(id==="true")ticketReel17();
  line18.prepare(id);
  if (id === "depot" && !doubles.length) doubles = makeDoubles();
  $("decide").innerHTML = "";
  function option(text, fn) {
    let el = document.createElement("button");
    el.textContent = text;
    el.onclick = fn;
    $("decide").append(el);
    return el;
  }
  if(id==="depot")platform17.start(option);
  else option("Skip  ›",skipFilm);
  lament.volume = 0.43;
  score.volume = 0;
  play(lament);
  if(id!=="window17")effect(id === "intro" || id === "depot" ? radioFX : gateFX);
  $("shade").style.cssText = "background:transparent;box-shadow:none";
  instrument.visible =
    haze.visible =
    warning.visible =
      false;
  moveMonsters(clock, true);
  drawPens(clock, true);
  filmTick(0);
}
function skipFilm() {
  if (mode !== "film") return;
  $("film").classList.remove("depot17","fieldGlass17","leader17");
  fieldHands.left.visible=false;
  torch.angle=.55;
  ambience.halt();
  windowSeat17.off();
  rollCall17.off();
  line18.off();
  if (skipCampaignFilm()) return;
  chronicleFilm("", 0);
  gateScene(0, 0);
  hideEcho();
  $("film").hidden = true;
  doubles.forEach((o) => (o.visible = false));
  torch.color.setHex(0xffedd0);
  if(film.id==="line18"){
    grace=Math.max(grace,14);
    stamina=100;
    resume();
    notify("Channel 18 open. The phone bought you 14 seconds. Choose phone duty at the gate.",6);
    return;
  }
  if (film.id === "intro" || film.id === "depot") {
    grace = 8;
    resume();
    return;
  }
  playingShift = false;
  if (campaignEnd(film.id)) return;
  let [title, , body] = endings[film.id];
  sheet(
    "ENDING " +
      (Object.keys(endings).indexOf(film.id) + 1) +
      " / " +
      Object.keys(endings).length,
    title,
    "<p>" +
      body +
      "</p><p>" +
      completed +
      " enclosures · " +
      run.photos.size +
      " photos · " +
      run.deaths +
      " deaths · " +
      Math.floor(time / 60) +
      "m " +
      Math.floor(time % 60) +
      "s</p>",
    [
      ["PLAY AGAIN", () => newShift(fieldMode,run.difficulty)],
      ["ACHIEVEMENTS", () => journal(2, true)],
      ["MAIN MENU", home],
    ],
    home,
  );
}
function filmTick(dt) {
  let { id,leader17 } = film;
  if(leader17){
    if(film.submitted17 && menuLink17())return;
    dt=0;
  }
  torch.decay=1.4;
  film.t += dt;
  const lengthOf = (name) =>
    name==="window17"?(film.windowEnd||10.1):
    name==="punch17"?film.registerSeconds:
    config.voice && !muted && ratriClips[name]
      ? Math.max(3.6, ratriClips[name].length + 0.45)
      : 3.6;
  const sequence=film.sequence||cuts[id];
  let index = 0,
    elapsed = film.t,
    name = sequence[index];
  while (id !== "depot" && name && elapsed >= lengthOf(name)) {
    elapsed -= lengthOf(name);
    name = sequence[++index];
  }
  if (!name) return skipFilm();
  let a = shots[name],
    u = reduce ? 0.5 : (elapsed / lengthOf(name)) % 1;
  if (film.last !== index) {
    film.start17=film.t-elapsed;
    film.last = index;
    if(!leader17)ambience.speak(name);
    lament.volume = ambience.speaking() ? 0.1 : 0.43;
    $("reel").textContent =
      "KALANG   /   017     •     " +
      (id === "intro" ? "RECORDING" : id === "depot" ? "PLATFORM 03" : "EPILOGUE") +
      "   0" +
      (index + 1);
    if(name!=="depot")$("sub").textContent=ratriClips[name]?.text||a[9];
    if(id==="line18")$("reel").textContent="WEST TELEPHONE    /    CHANNEL 18";
    line18.sound(name);
    if (name === "face") effect(radioFX);
    if (name === "empty") effect(gateFX);
  }
  let at = (i) => a[i] + (a[i + 3] - a[i]) * u;
  cam.position.set(at(0), at(1), at(2));
  if(name==="dial18"){
    // Leave room for the receiver on narrow portrait screens.
    cam.position.z=Math.max(cam.position.z,-158.2+.797*cam.projectionMatrix.elements[0]);
  }
  const approach=name==="depot"?platform17.frame(dt):0;
  if(name==="window17")windowSeat17.focus(elapsed);
  else if(name!=="depot")cam.lookAt(a[6], a[7], a[8]);
  beast.body.visible = name === "stag";
  if (beast.body.visible) {
    chest17.rotation.set(0,0,0);
    beast.body.position.set(0, 0, 64);
    beast.body.rotation.y = pi;
    beast.head.rotation.z = 0.3 * Math.sin(clock * 2);
  }
  if (name === "depot")
    doubles.forEach((o, i) => {
      o.visible = true;
      o.position.set(5 + (i - 1) * 1.55, 0, -148);
      const real=i===run.sister;
      const copy=(i-run.sister+3)%3;
      let wave=Math.sin(film.t*4)*(reduce?.25:.41);
      // One copy blinks on a mechanical interval. The other looks past you.
      // Their gestures stay legible if the player has reduced motion enabled.
      const t=film.t;
      const pulse=real?3.2+.27*Math.sin(.82*t):copy===1?1.22:5.8;
      const blink=reduce?0:1-T.MathUtils.smoothstep(Math.abs((t+.62)%pulse-.18),.023,.116);
      const gaze=reduce?0:real?.38*Math.sin(1.67*t):copy===1?0:1.14;
      o.depotFace.express(blink,0,gaze,real?.2:0);
      o.depotShoulders.rotation.z=reduce?0:real?.026*Math.sin(1.4*t):copy===2?.026*Math.sin(t*4):0;
      if(!real&&!reduce)wave*=copy===1?.76+.22*Math.cos(.9*t):.8;

      if (real) {
        const answer=platform17.phase%2.24;
        wave=answer<1.25?(reduce?.17:.36)*Math.sin(answer*pi*1.6)**2:0;
      }
      if(!real&&platform17.responding)wave=.39*Math.sin(platform17.phase*(copy===1?7:4.5))*(reduce?.55:1);
      o.getObjectByName("visitor-head").rotation.set(
        i === run.sister ? wave : 0,
        i === run.sister ? 0 : wave,
        0,
      );
      o.rotation.set(
        i === run.sister ? 0.12 * (wave + 0.66) : 0,
        i === run.sister ? 0 : wave * 0.44,
        0,
      );
    });
  if (name === "face") poseWitness({ x: -100, z: -156 }, clock, 2, u < 0.78);
  else if (witness) witness.root.visible = false;
  torch.intensity = name==="dial18"?6.6*(158.32+cam.position.z)**1.4:
    name==="wait18"?26:name === "depot" ? 24*(1-approach)+3*approach : 86;
  torch.angle=name==="depot"?1.14:.55;
  torch.target.position.set(0,-.25,-6);

  torch.color.setHex(id === "dawn" ? 0xffbf80 : 0xbbdeff);
  ash.position.copy(cam.position);
  scene.fog.density = 0.034;
  illuminate(cam.position);
  weather(clock, true);
  if (name === "empty") {
    let t = u * u * (3 - 2 * u);
    gateScene(reduce ? 1 : t, t * (id === "dawn" ? 1 : 0.62));
  }
  chronicleFilm(name, u);
  campaignFilm(name, u);
  if (mode === "film") {
    dispatchFrame(clock, true);
    livingFrame(clock, true);
    instinctsFrame(clock, true);
  }
  predatorsRender(clock);
  trialRender(clock);
  openingFrame(clock);
  line18.frame(clock,true,name,reduce?1.4:elapsed);
  rollCall17.filmFrame();
  if(name==="window17")windowSeat17.frame(elapsed);
  imprintFilm(name);
  verge17();
  propFinish17.frame();
  habitatLife17.frame(clock, false);
  gateworks17.frame(clock,true);
  spoor17.draw(true);
  if(!leader17)cinema17.draw();
  else if(cinema17.draw(true)===false){
    film.submitted17=true;
    $("reel").textContent="KALANG   /   RECORDING  017";
    $("sub").textContent=id==="chapter0"?chapters[0][1]:"The Night Shift";
  }else{
    film.leader17=false;
    film.last=-1;
    $("film").classList.remove("leader17");
  }
  cueCut17(true);
}

// Bypass has a hard limit. All target pressures are reachable from zero.
function pressurePanel(value = 0, overload = false) {
  const goal = (run.pressure ??= 4 + Math.floor(Math.random() * 5));
  if (value === goal) {
    run.pump = true;
    earn("pump");
    resume();
    grace = 6;
    effect(gateFX);
    notify("Antidote ready. Secure every enclosure and find Ratri.", 6);
    return;
  }
  sheet(
    "PUMP / 02",
    "Back pressure",
    "<p>Reach <b>" +
      goal +
      ' bar</b> to release the antidote. Above 9 bar, the safety valve empties the tank.</p><div class="gauge">' +
      Array.from(
        { length: 9 },
        (_, i) =>
          '<i class="' +
          (i < value ? "fill " : "") +
          (i + 1 === goal ? "goal" : "") +
          '"></i>',
      ).join("") +
      "</div><p>" +
      (overload ? "Pressure too high. Tank drained. " : "") +
      value +
      " / 9 bar</p>",
    [
      ["+3 BAR", () => pressurePanel(value > 6 ? 0 : value + 3, value > 6)],
      ["−2 BAR", () => pressurePanel(Math.max(0, value - 2))],
      ["BACK", resume],
    ],
  );
}
