"use strict";
// Each chapter has a departure call and an intercept on approach.
const calls = [
  [
    "SARI · Raka, I'm trapped in the ambulance with six patients. Get the transmitter at Bundaran HI online. I'm scared they'll hear my voice.",
    "RAKA · If you can't speak, knock twice, Sari. Just like we did during the flood in Kampung Melayu.",
  ],
  [
    "SARI · There's serum in the Cikini ER. Bring every vial. The bite on Dimas's hand is turning black.",
    "RAKA · Seven vials? Sari, you only have six patients. Who else got bitten?",
  ],
  [
    "93 FM · Bring the serum to Gambir, Raka. Come alone. I'll wait on platform two.",
    "RAKA · Platform two is empty. I can hear my sister taking a breath over the loudspeaker. Again. The exact same breath.",
  ],
  [
    "SARI · I'm still in the ambulance! That voice in Pasar Baru is drawing them right to us. Make it stop!",
    "SCREAMER · Seven vials? Sari, you only have six patients. Who else got bitten?",
  ],
  [
    "RAKA · That's my voice. It's copying me. I need the outbreak records. The server fuse is at Depot 17.",
    "SARI · Yes, Raka. The seventh one's for me. Don't tell Mom yet.",
  ],
  [
    "RAKA · I've got the fuse. I'm heading to the City Archives in Kota Tua. I need to know what the first patient heard.",
    "ARCHIVE 01 · The patient repeated the nurse's last sentence. Six hours later, he was still calling for her child.",
  ],
  [
    "RAKA · It started at Monas. Everything we say goes straight to their nest. Sari, can you hear me?",
    "SARI · We're behind a bus in Glodok. Something's pounding the pavement with its bare hands. Raka, the bus just moved.",
  ],
  [
    "RAKA · The road's clear. I'm heading to Harmoni. The second that third transmitter comes online, kill your mic.",
    "93 FM · Raka, I'm trapped in the ambulance with six patients. Get the transmitter at Bundaran HI online. I'm scared they'll hear my voice.",
  ],
  [
    "PILOT · One flight left. The studio in Tanah Abang can send pickup coordinates or open a convoy route. Choose at the console.",
    "RAKA · Two knocks on a steel door. When the floodwater rose, I'd knock back three times on the pipe. It meant wait for me.",
  ],
  [
    "PILOT · The Broodmother is blocking our approach to Monas. Take her down before we land.",
    "BROODMOTHER · Don't tell Mom yet.",
  ],
  [
    "PILOT · The helicopter's north of the monument. Get aboard now. We'll take the serum to the lab.",
    "93 FM · Raka, the seventh one's for me.",
  ],
];
function transmission(stage, near = false) {
  if (g.field.dual && stage === 9 && !near)
    return "RATIH · Both channels are live. Bayu has the cold sample. Sari has the patients. Clear a path at Monas!";
  if (g.field.dual && stage === 10 && near)
    return "MIRA · Get all seven vials ready, Raka. I'll take the sample tube to the lab myself.";
  if (g.convoy && stage === 9 && !near)
    return "SARI · Three knocks. I hear you, Raka! We're rolling. Clear the Broodmother out of Monas. We're right behind you.";
  if (g.convoy && stage === 10)
    return near
      ? "SARI · Dimas is still breathing. I'm turning at the end of the fence. Wait for me!"
      : "PILOT · Hold the pickup zone north of the monument for 15 seconds. Give the ambulance room to pull in.";
  return calls[stage][+near];
}
function dispatch(near = false) {
  radio(transmission(g.stage, near), near ? 5.8 : 7.4);
  if (near && g.stage === 8) signal(2);
}
function signal(count) {
  g.knocks = count;
  g.nextKnock = 0.35;
}
function endingIndex() {
  return fourthSignal() ? 3 : g.field.dual ? 2 : g.convoy ? 0 : 1;
}
function storeTape() {
  const mask = (read("endings") | 0) & 15;
  save("endings", mask | (1 << endingIndex()));
}
function tapeShelf() {
  const mask = (read("endings") | 0) & 15;
  const tapes = [
    ["Three Knocks", "Let the ambulance follow your signal.", "06:03 · Ciliwung. Sari wants me to erase the last knock. I can hear wind, rotor blades, and a fingernail dragging across the outside of my window."],
    ["Dead Air", "Send the flight coordinates alone.", "06:18 · Lab loading dock. The first crate has my sister’s name on it. I sit on the curb with a marker and write it on every other crate."],
    ["Two Channels", "Finish all three leads before you go on air.", "06:27 · Pluit. Ratih ties a red thread around one aerial and a white one around the other. She lets the kids take turns reading out the street names."],
    ["The Real Voice", "Help both groups. Bring the family to camp, find the tape and listen to the platform in silence.", "06:41 · Gate B. Thirty-one paper cups. A ring of water where the thirty-second should be. Dimas puts his hand over the mark. It fits."],
  ];
  return '<div class="tapeShelf">' + tapes.map(([title,hint,entry],i) => {
    const found = mask & (1<<i);
    return '<section class="' + (found ? "found" : "") + '"><small>0' + (i+1) +
      ' / ' + (found ? title : "Signal missing") + '</small><p>' + (found ? entry : hint) + '</p></section>';
  }).join("") + '</div>';
}
function openTapes() {
  dialog("modes", "After the flight", "93 FM　/　Raka’s field notes", tapeShelf(), [["Back", chooseTrial]]);
}
function journal() {
  state = "paused";
  suspend();
  let logs = signalLog() + witnessLog();
  if (read("endings")) logs += '<details class="archive"><summary>After the flight</summary>' + tapeShelf() + '</details>';
  for (let i = g.stage; i >= 0; i--) {
    logs +=
      "<section><small>" +
      String(i + 1).padStart(2, "0") +
      "　/　" +
      points[i].name +
      "</small><p>" +
      transmission(i) +
      "</p>";
    if (i < g.stage || g.whispered) logs += "<p>" + transmission(i, true) + "</p>";
    logs += "</section>";
  }
  dialog("journal", "Two Knocks", "Radio log　/　93 FM", '<div id="logs">' + logs + "</div>", [
    ["Continue", resumeGame],
  ]);
  replayControls();
}
function studio() {
  state = "paused";
  suspend();
  const f = g.field;
  const missing = ["Bayu", "Mira", "Ratih"].filter((_, i) => f.quests[i] !== 2);
  const memory = f.secret
    ? "You remember Mom asking for quiet. Under the two taps, you can just hear a door slide shut."
    : f.saved[0] && f.saved[1] && f.saved[2]
      ? "For a moment the camp mic opens. Dini, Iwan and their mother are eating together. You can hear the spoons."
      : f.deceived
        ? "At Gambir you trusted the wrong voice. This time you wait. Two taps on steel, then the click of a turn signal."
        : "Two taps on steel. In your hand, the wrench still bears a rust line from the flood.";
  dialog(
    "studio",
    "Two Knocks",
    "Radio 93 FM　//　Tanah Abang",
    "<p>The main channel repeats “Come alone, Raka.” You open the ambulance line.</p><p>" +
      memory +
      '</p><div id="decision"><section><small>KNOCK BACK THREE TIMES</small><p>Give all seven doses to Sari and the patients. The horde will follow. Hold the pickup zone for 15 seconds.</p></section><section><small>SEND COORDINATES ONLY</small><p>Fly the serum to the lab to make more doses. Board immediately. The ambulance loses its guide.</p></section></div>' +
      (readyDual()
        ? "<p><b>Dual Broadcast</b> · Bayu has Mira’s culture on ice. Ratih can draw the horde away. Hold for 15 seconds to get both the patients and the sample out.</p>"
        : "<p>Dual Broadcast needs " + missing.join(" · ") + ". Finish the remaining leads to save the patients and the sample.</p>"),
    [
      ...(readyDual() ? [["Dual Broadcast", () => decide(true, true)]] : []),
      ["Knock back three times", () => decide(true)],
      ["Send coordinates only", () => decide(false)],
      ...(!readyDual()
        ? [
            [
              "Find survivors first",
              () => {
                g.leaveStudio = true;
                ledger();
              },
            ],
          ]
        : []),
    ],
    false,
  );
  if (soundBank.studio) sayLine("93 FM · Come alone, Raka.");
}
function decide(convoy, dual = false) {
  stopDialogue();
  captureBooth();
  g.field.dual = dual && readyDual();
  g.convoy = convoy;
  advance();
  if (convoy) signal(3);
  resumeGame();
}
function endingVoices() {
  if (fourthSignal()) return ["end-secret-a", "film-13", "end-secret-b"];
  if (g.field.dual) return g.field.secret ? ["end-dual", "end-mother"] : ["end-dual"];
  return g.convoy ? ["end-convoy"] : ["end-lab", "end-dimas"];
}
function ending() {
  if (fourthSignal()) return lastSignal;
  if (g.field.dual)
    return (
      "Bayu unplugs the fridge as Mira takes the tube. Seven empty vials roll together across the helicopter floor. Sari squeezes my hand. Two knocks on Ratih's radio, then three. This time from Pluit. I take the mic. “Tell us how many people. We're turning back.”" +
      (g.field.secret ? " Mom's voice on the tape finally makes sense. We fall silent and listen." : "")
    );
  return g.convoy
    ? "The ambulance doors open. Sari almost falls into my arms. Six vials for the patients, one for my sister. As we fly over the Ciliwung, the black stain on her arm begins to fade. Dimas knocks twice on the cabin wall. All seven of us knock back. Something answers from outside."
    : "At the lab they replicate the serum before dawn. Thousands of doses ready to ship. I play the last recording from the ambulance. Two knocks. A long pause. Then Dimas, barely audible. “Sari, your brother can hear us, right?”";
}
const bossName = { 3: "Broodmother", 4: "Screamer", 5: "Butcher" };
const legacy = [0, 1, 3, 8, 10];
let quake, objectiveProp, scorch, burstLight, chargeLane;
const missionItems = [];
function missionModels() {
  buildRelays();
  quake = new T.Mesh(
    new T.RingGeometry(4.62, 4.91, 64),
    new T.MeshBasicMaterial({ color: 0xff2811, transparent: true, depthWrite: false }),
  );
  quake.rotation.x = -PI / 2;
  scene.add(quake);
  // One ground decal for the locked direction of the Monas charge.
  const stripe = texture(128, 512, (c) => {
    c.fillStyle = "#ff26122e";
    c.fillRect(0, 0, 128, 512);
    c.fillStyle = "#ff3414";
    for (const x of [0, 124]) c.fillRect(x, 0, 4, 512);
    c.strokeStyle = "#ff5e32";
    c.lineWidth = 7;
    for (let i = 20; i < 512; i += 74) {
      c.beginPath();
      c.moveTo(17, i);
      c.lineTo(64, i + 29);
      c.lineTo(111, i);
      c.stroke();
    }
  });
  chargeLane = flat(
    scene,
    new T.MeshBasicMaterial({ map: stripe, transparent: true, depthWrite: false }),
    0,
    0.07,
    0,
    3.4,
    12.32,
  );
  chargeLane.visible = quake.visible = false;
  burstLight = new T.PointLight(0xff6925, 0, 12);
  scene.add(burstLight);
  for (let kind = 0; kind < 3; kind++) {
    objectiveProp = group(scene);
    missionItems.push(objectiveProp);
    box(objectiveProp, 0x324649, 0, 0.58, 0, 1.54, 1.13, 0.89);
    box(objectiveProp, 0x13191b, 0, 1.18, 0, 1.6, 0.16, 1.05);
    for (let s of [-1, 1]) {
      box(objectiveProp, 0x182228, 0.71 * s, 0.595, 0, 0.092, 1.15, 0.954);
      box(objectiveProp, 0x65726f, 0.707 * s, 0.952, 0.488, 0.087, 0.183, 0.032);
      evidence(objectiveProp, 6, 0, 0.556, s * 0.45, 1.22, 0.61, s < 0 ? PI : 0);
    }
    if (kind === 0) {
      for (let i = -3; i <= 3; i++) {
        const x = i * 0.18;
        cyl(objectiveProp, 0xc0ebdf, x, 1.51, 0, 0.124, 0.52, 0.124);
        cyl(objectiveProp, 0xa53129, x, 1.398, 0, 0.13, 0.236, 0.13);
        cyl(objectiveProp, 0xeae3c2, x, 1.578, 0, 0.13, 0.094, 0.13);
        cyl(objectiveProp, "!#ff3623", x, 1.77, 0, 0.139, 0.07, 0.139);
      }
      for (let s of [-1, 1]) {
        box(objectiveProp, 0x455352, 0.662 * s, 1.443, 0, 0.056, 0.438, 0.302);
        box(objectiveProp, 0x1d3034, 0, 1.488, 0.105 * s, 1.33, 0.046, 0.044);
      }
    }
    if (kind === 1) {
      for (let j = -1; j <= 1; j++) {
        cyl(objectiveProp, 0xddad68, j * 0.37, 1.57, 0, 0.18, 0.65, 0.18);
        for (let side of [-1, 1])
          cyl(objectiveProp, 0x343a3b, j * 0.37, 1.55 + side * 0.23, 0, 0.246, 0.125, 0.246);
      }
      sign(objectiveProp, "FUSE", 0, 0.58, 0.46, 1.36, 0.34, "#994c16");
    } else if (kind === 2) {
      box(objectiveProp, 0x122124, 0, 1.66, 0, 1.24, 0.87, 0.3);
      for (let s of [-1, 1]) {
        const screen = group(objectiveProp);
        screen.rotation.y = s === 1 ? 0 : Math.PI;
        box(screen, "!#14393a", 0, 1.66, 0.154, 1.11, 0.76, 0.01);
        for (let k = 0; k < 7; k++)
          box(
            screen,
            "!#71ffd6",
            -0.11,
            1.445 + k * 0.07,
            0.16,
            0.51 + Math.sin(k * 17) * 0.32,
            0.021,
            0.011,
          );
      }
      cyl(objectiveProp, 0x242829, 0.655, 1.82, 0, 0.028, 1.26, 0.028);
      cyl(objectiveProp, "!#ff4434", 0.655, 2.46, 0, 0.055, 0.081, 0.055);
    }
    box(objectiveProp, "!#ffbf30", 0, 0.91, 0, 1.56, 0.095, 0.9);
    batch(objectiveProp);
    sprite(objectiveProp, glowMap, 0, 1.61, 0, 2.5, 2.5, 0xffa027).material.opacity = 0.54;
    objectiveProp.visible = false;
  }
}
function updateObjective() {
  resetRelays();
  const d = points[g.stage];
  g.boss = null;
  g.zone = g.ambush = g.whispered = false;
  g.progress = g.blackout = 0;
  quake.visible = chargeLane.visible = false;
  beacon.position.set(d.x, d.room ? 0.17 : 0, d.z);
  beacon.visible = g.stage !== 2 && (d.exit ? g.convoy : !d.room);
  g.archiveJam = 0;
  if (g.stage !== 0) {
    g.remindControls = false;
    g.coldOpen = false;
  }
  beacon.children.forEach((o) => {
    if (o.geometry?.type === "RingGeometry") o.scale.setScalar(1);
    o.visible = !d.exit || o.geometry?.type === "RingGeometry";
    if (o.isSprite) o.material.opacity = 0.71;
  });
  for (let prop of missionItems) prop.visible = false;
  objectiveProp = missionItems[d.kind || 0];
  objectiveProp.visible = !!d.room;
  objectiveProp.position.set(d.x, 0.17, d.z);
}
function advance() {
  g.stage++;
  // Keep an active escort or timed defense, release an old map pin on completion.
  if (!escort && !g.generator && !g.hunt) g.field.track = null;
  if (g.stage === 9) {
    abandonHunt();
    g.field.track = null;
    g.generator = 0;
  }
  updateObjective();
  plotRoute();
  g.hp = Math.min(100, g.hp + 29);
  g.med = Math.min(5, g.med + 1);
  resupply([1.25, 0.82, 0.57][g.mode]);
  g.safe = 2.2;
  g.stamina = 100;
  saveProgress(points[g.stage - 1]);
  note(
    "Mission " +
      chapterNumber(g.stage) +
      (g.runMode === "nightmare" ? " complete · One life" : " complete · Checkpoint saved"),
    3.25,
  );
  play("reload", 0.57, 1.18);
  if (state === "play" && !sideGoal() && storyStages[g.stage].act !== storyStages[g.stage - 1].act) {
    g.pendingVoice = transmission(g.stage);
    briefing("act");
  } else dispatch();
}
function objective(dt) {
  const dest = points[g.stage],
    d = delta(dest.x, dest.z);
  if (d < (dest.exit ? 28 : 39) && !g.whispered && g.radio < 2.6 && !talking) {
    g.whispered = true;
    g.blackout = 6.1;
    dispatch(true);
    play("stalker", 0.52, 0.74, false, 0, -0.84);
  }
  if (!g.ambush && d < (dest.room ? 11 : 27) && !dest.exit) {
    g.ambush = true;
    if ([6, 9].includes(g.stage)) scare();
    if ([1, 4].includes(g.stage)) {
      signal(2);
      play("knock", 0.4, 0.62, false, 0, -0.84);
    }
    if (g.stage !== 2) {
      spawn(true, survivalPace() && g.stage < 2 ? 0 : 1);
      if (g.stage > 1) spawn(true);
    } else {
      director.quiet = 11;
      g.spawn = 10;
    }
  }
  if (g.stage === 2) return;
  if (g.stage === 7) {
    if (g.relay) relayTick(dt);
    else if (!g.restored && d < 7) tripRelay(dest);
    else if (g.restored && d < 2.45) advance();
    return;
  }
  if (dest.exit) {
    if (!g.convoy) {
      if (d < 5) endGame(true);
      return;
    }
    if (d < 8) {
      if (!g.zone) {
        g.zone = true;
        spawn(true);
        spawn(true, 1);
        radio("PILOT · Hold the circle! The ambulance is almost there.", 3);
      }
      const prior = g.progress;
      g.progress += dt;
      if (prior < 5 && g.progress >= 5) {
        radio("SARI · See the red light up north? That's us, Raka!", 4);
        spawn(true, 1);
        spawn(true, 1);
      }
      if (g.field.dual && prior < 9 && g.progress >= 9) relief();
      if (prior < 12 && g.progress >= 12) signal(2);
      if (g.progress >= 15) endGame(true);
    }
    return;
  }
  if (dest.boss) {
    if (!g.boss && d < 17) {
      beacon.visible = false;
      let x = dest.x,
        z = dest.z + (dest.boss === 3 ? -6.8 : -4);
      if (delta(x, z) < 4) z = dest.z + 5;
      g.boss = enemy(x, z, dest.boss);
      play(dest.boss === 4 ? "scream" : "titan", 1);
      radio(
        [
          "",
          "",
          "",
          "Keep your distance. When she lowers her head, dodge the charge!",
          "Shoot the Screamer as it inhales to stop it calling the others.",
          "It's targeting you. Get out of the red circle!",
        ][dest.boss],
        4,
      );
    }
    if (g.boss?.dead) advance();
    return;
  }
  if (dest.room) {
    objectiveProp.visible = d > 1.3;
    if (!dest.hold) {
      if (g.stage === 8 && d > 3.15) g.leaveStudio = false;
      if (d < 2.45 && !g.leaveStudio) g.stage === 8 ? studio() : advance();
      return;
    }
  }
  const inside = d < (dest.room ? 5 : 8);
  for (let c of beacon.children) {
    c.visible = c.geometry?.type === "RingGeometry" || d > 2.6;
    if (c.isSprite) c.material.opacity = clamp((d - 2.6) * 0.1, 0, 0.86);
  }
  if (inside && !g.zone) {
    g.zone = true;
    g.spawn = survivalPace() ? 5 : 0.21;
    spawn(survivalPace());
    if (!survivalPace() || (g.stage > 0 && g.mode)) spawn();
    radio(dest.room ? "Copying data. Stay by the server!" : "Signal locked. Hold the yellow circle!", 3);
  }
  if (g.relay) {
    relayTick(dt);
    return;
  }
  if (g.stage === 5) {
    g.archiveJam = Math.max(0, g.archiveJam - dt);
    if (g.archiveJam) return;
  }
  if (inside) g.progress += dt;
  if (g.stage === 0 && !g.restored && g.progress >= dest.hold * 0.46) {
    tripRelay(dest);
    return;
  }
  if (g.progress >= dest.hold) advance();
}
// A failed interrupt and the half-health roar share one wave. Never dump a backlog
// on a player who has just cleared a crowd. The queue dies with the boss.
function bossReinforcements(e, dt, count = 0, heavy = false) {
  if (count) {
    if (g.runMode !== "story") {
      for (let j = 0; j < count; j++) spawn(true, heavy && !j ? 2 : 1);
      return;
    }
    e.backup = Math.min(2 + g.mode, (e.backup || 0) + count);
    e.heavyFirst = heavy || e.heavyFirst;
    e.nextBackup = 0.85;
  }
  if (!e.backup || (e.nextBackup -= dt) > 0) return;
  let nearby = 0;
  for (const other of enemies)
    if (other !== e && !other.dead && delta(other.x, other.z) < 15) nearby++;
  if (nearby < 2 + g.mode) spawn(true, e.heavyFirst ? 2 : g.mode ? 1 : 0);
  e.heavyFirst = false;
  e.backup--;
  e.nextBackup = 1.15 - g.mode * 0.21;
}
function bossPower(e, d, dir, clear, dt) {
  if (e.backup) bossReinforcements(e, dt);
  if (!e.fury && e.hp <= e.max * 0.5) {
    e.fury = true;
    e.speed *= 1.28;
    e.special = Math.min(e.special, 1.6);
    bossReinforcements(e, 0, e.type === 3 ? 4 : 2);
    play("titan", 1.12, 0.86);
    note("HORDE INBOUND");
  }
  e.special -= dt;
  if (e.special <= 0 && clear && (e.type !== 3 || d > 4)) {
    e.special = e.type === 4 ? 5.6 : 6;
    e.yaw = dir;
    e.warning = e.type === 4 ? 1.65 : 1.17;
    e.castHp = e.hp;
    if (e.type === 3) {
      const dx = Math.sin(dir),
        dz = Math.cos(dir);
      const length = wallDist(e.x, e.z, dx, dz, 12.32, 0, 0.42);
      chargeLane.visible = true;
      chargeLane.position.set(e.x + dx * length * 0.5, e.floor + 0.062, e.z + dz * length * 0.5);
      chargeLane.rotation.set(-PI / 2, dir, 0, "YXZ");
      chargeLane.scale.y = length;
    }
    if (e.type === 5) {
      quake.visible = true;
      quake.position.set(g.x, g.room ? 0.195 : 0.065, g.z);
      note("SLAM  //  MOVE!", 1.3);
    } else note(e.type === 4 ? "SCREAM  //  SHOOT!" : "CHARGE  //  DODGE!", 1.25);
    play(e.type === 4 ? "stalker" : "roar", 0.69, 0.71);
  }
  if (e.warning <= 0) return;
  e.warning -= dt;
  e.swing = 0;
  if (e.type === 4 && e.castHp - e.hp >= 165) {
    e.warning = 0;
    note("Scream interrupted");
    return;
  }
  if (e.warning > 0) return;
  if (e.type === 4) {
    play("scream", 0.9, 1.07);
    bossReinforcements(e, 0, 4, true);
    if (d < 9 && clear) hurt(14, dir, "scream");
  } else if (e.type === 5) {
    e.slam = 0.49;
    e.stagger = 0.37;
    blast(quake.position.x, quake.position.z, 0);
    quake.visible = false;
    if (delta(quake.position.x, quake.position.z) < 4.91) hurt(32, dir, "slam");
  } else {
    chargeLane.visible = false;
    e.charge = 0.88;
  }
}
const reserveLimit = [150, 35, Infinity, 168, 36, 9, 0, 0, 0, 18, 24];
const supplyRounds = [48, 12, 0, 64, 9, 3, 0, 0, 0, 4, 6];
function resupply(q = 1) {
  supplyRounds.forEach(
    (n, i) => (g.reserve[i] = Math.min(reserveLimit[i], g.reserve[i] + Math.round(q * n))),
  );
}
