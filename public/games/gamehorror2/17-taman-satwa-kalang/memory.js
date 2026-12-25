"use strict";
// Traces are per save slot. Only a short trail of quantized poses persists.
// A previous shift can haunt the next one without storing any camera pixels.
const memory17 = (window.memory17 = (() => {
  let trail,
    angle,
    turns,
    nextPose,
    nextBeat,
    lastCell,
    previous,
    nextBreath,
    behind,
    lastHidden,
    absence,
    settled,
    quietUntil,
    stopped,
    pressure,
    noticed,
    echoPen;
  const traceKey = () => "kalang.trace." + currentSlot;
  const seen = () => run.imprint;
  const cell = () =>
    Math.floor((p.x + 10) / 20) + ":" + Math.floor((p.z + 10) / 20);
  function reset() {
    run.trials ??= [];
    run.imprint ??= {
      visits: {},
      seen: [],
      species: [],
      locks: 0,
      switches: 0,
      trips: 0,
      clues: [],
      spared: false,
    };
    const old = readLocal(traceKey());
    previous = Array.isArray(old)
      ? old
          .filter(
            (a) =>
              Array.isArray(a) && a.length === 3 && a.every(Number.isFinite),
          )
          .slice(-96)
      : [];
    trail = [];
    shadowUntil = 0;
    turns = settled = pressure = 0;
    angle = yaw;
    nextPose = time;
    nextBeat = time + 24;
    lastCell = cell();
    nextBreath = 0;
    behind = 0;
    lastHidden = false;
    absence = 0;
    quietUntil = time + 10;
    stopped = 0;
    noticed = 0;
    echoPen = null;
    if (run.route.mode === "vigil" && run.trials.length < 5) run.pin = "trials";
    render(true);
  }
  function record() {
    if (!trail?.length || practiceShift) return;
    try {
      localStorage.setItem(traceKey(), JSON.stringify(trail));
    } catch {}
  }
  function sighting(name, hint) {
    if (!seen().species.some((e) => e[0] === name)) {
      seen().species.push([name, hint]);
      if (seen().species.length === 7) earn("observer17");
    }
  }
  function afterScare(seconds = 9) {
    quietUntil = Math.max(quietUntil || 0, time + seconds);
    nextEvent = Math.max(nextEvent, quietUntil + 5);
    nextBeat = Math.max(nextBeat || 0, quietUntil + 9);
  }
  function beat() {
    const loc = {
      x: p.x + Math.sin(yaw) * 2.4,
      z: p.z + Math.cos(yaw) * 2.4,
      height: 0.15,
    };
    const m = seen();
    if (stopped > 0.28 && stopped < 3) {
      ambience.sound("sole2", 0.38, loc, 0.87);
      behind = time + 2.1;
    } else if (m.locks >= 2 && !lastHidden && m.trips % 2 === 0) {
      ambience.sound("bisik", 0.26, { ...loc, height: 1.55 }, 0.82);
      notify("A breath catches inside your bag.", 2.6);
    } else if ((m.visits[lastCell] || 0) >= 2 && turns < 1.8) {
      // Reuse the protagonist's recorded instruction after the event it describes.
      ambience.speak("warning", true);
      notify("01:17  /  DELAYED SIGNAL  ·  " + ratriClips.warning.text, 6);
    } else {
      shadowUntil = time + 4.6;
      ambience.sound("rattle", 0.2, loc, 0.76);
    }
    m.trips++;
    nextBeat = time + 32 + 18 * (1 - pressure);
    afterScare(7);
  }
  let shadowUntil = 0,
    shade,
    stranger,
    warningSign;
  function tick(dt, dist) {
    if (mode !== "play" || death) return;
    const m = seen();
    if (time >= nextPose) {
      nextPose = time + 0.42;
      trail.push([
        Math.round(p.x * 10) / 10,
        Math.round(p.z * 10) / 10,
        Math.round(yaw * 100) / 100,
      ]);
      if (trail.length > 96) trail.shift();
    }
    if (campaignNight() === -2 || inRide() || bossActive()) return;
    const change = Math.abs(
      Math.atan2(Math.sin(yaw - angle), Math.cos(yaw - angle)),
    );
    turns = turns * Math.exp(-dt * 0.21) + change;
    angle = yaw;
    if (cell() !== lastCell && time >= noticed) {
      lastCell = cell();
      noticed = time + 1;
      m.visits[lastCell] = Math.min(8, (m.visits[lastCell] || 0) + 1);
    }
    // A repeated stop at the same pen overwrites its visitor-facing sign.
    if (enclosure && !m.seen.includes(enclosure.id)) m.seen.push(enclosure.id);
    if (
      enclosure &&
      enclosure !== echoPen &&
      !enclosure.done &&
      m.seen.includes(enclosure.id)
    ) {
      echoPen = enclosure;
      if (m.left === enclosure.id && time > messageUntil) {
        notify("The sign has changed. This enclosure is registered to you.", 3);
        m.switches++;
      }
    } else if (!enclosure && echoPen) {
      m.left = echoPen.id;
      echoPen = null;
    }
    const near =
      dist < 13 ||
      scare > 0 ||
      (enclosure && !enclosure.done && distance(p, enclosure.mob) < 9);
    if (!lastHidden && hidden) m.locks++;
    lastHidden = hidden;
    absence = hidden ? absence + dt : 0;
    if (near) {
      afterScare(11);
      settled = 0;
    } else settled += dt;
    const a = trail.at(-2);
    stopped = a && Math.hypot(a[0] - p.x, a[1] - p.z) < 0.14 ? stopped + dt : 0;
    const confidence =
      Math.min(0.24, run.stats.meters / 1600) + Number(playerSprinting) * 0.17;
    const target = Math.min(
      1,
      0.16 +
        settled * 0.014 +
        confidence +
        Math.min(0.23, (m.visits[lastCell] || 0) * 0.045) -
        Math.min(0.3, turns * 0.034) -
        Math.min(0.23, run.deaths * 0.06),
    );
    pressure += (Math.max(0, target) - pressure) * Math.min(1, dt * 0.45);
    if (absence > 4 && time > nextBreath && !holdingBreath()) {
      ambience.sound(
        "bisik",
        0.16,
        { x: p.x + 0.3, z: p.z, height: 1.25 },
        0.71,
      );
      nextBreath = time + 50;
    }
    if (behind > time && turns > 2.7) {
      behind = 0;
      earn("turn17");
    }
    if (
      time > quietUntil &&
      time > nextBeat &&
      grace <= 0 &&
      !hidden &&
      !ambience.duck() &&
      time > messageUntil &&
      !enclosure &&
      field17.cam < 0 &&
      !near
    )
      beat();
    if (
      run.route.mode === "vigil" &&
      run.trials.length === 5 &&
      run.pin === "trials"
    ) {
      run.pin = "main";
      notify(
        "All five stations are clear. Secure six habitats, then leave through the south gate.",
        6,
      );
    }
  }
  function render(off) {
    if (shade) shade.visible = false;
    if (stranger) stranger.visible = false;
    if (warningSign) warningSign.visible = false;
    if (
      off ||
      mode !== "play" ||
      !run?.imprint ||
      death ||
      campaignNight() === -2
    )
      return;
    if (shadowUntil > time && !hidden && field17.cam < 0 && !inRide()) {
      if (!shade) {
        const tex = texture(128, 256, (c) => {
          c.fillStyle = "#070309";
          c.filter = "blur(3px)";
          c.beginPath();
          c.arc(64, 33, 17, 0, 2 * pi);
          c.fill();
          c.beginPath();
          c.moveTo(54, 39);
          c.lineTo(25, 60);
          c.lineTo(9, 170);
          c.lineTo(18, 168);
          c.lineTo(44, 80);
          c.lineTo(37, 245);
          c.lineTo(94, 245);
          c.lineTo(82, 81);
          c.lineTo(102, 160);
          c.lineTo(111, 154);
          c.lineTo(102, 56);
          c.lineTo(73, 39);
          c.fill();
        });
        shade = new T.Mesh(
          new T.PlaneGeometry(1.32, 3.6),
          new T.MeshBasicMaterial({
            map: tex,
            transparent: true,
            depthWrite: false,
          }),
        );
        scene.add(shade);
      }
      const d = yaw + 0.19;
      shade.visible = true;
      shade.material.opacity = Math.min(0.78, (shadowUntil - time) * 0.6);
      shade.position.set(
        p.x - Math.sin(d) * 2,
        0.025 + expansionY(p.x, p.z) + frontierY(p.x, p.z),
        p.z - Math.cos(d) * 2,
      );
      shade.rotation.set(-pi / 2, d, 0, "YXZ");
    }
    if (field17.cam >= 0 && previous.length) {
      if (!stranger) {
        stranger = lurker.clone();
        scene.add(stranger);
      }
      stranger.visible = true;
      const [x, z] = liveCams[field17.cam];
      stranger.position.set(x - 0.9, 0, z - 4);
      stranger.rotation.y = pi * 0.12;
    }
    const b = echoPen;
    if (b && seen().left === b.id && !b.done && !hidden) {
      if (!warningSign) {
        const map = texture(512, 96, (c) => {
          c.fillStyle = "#200707";
          c.fillRect(0, 0, 512, 96);
          c.fillStyle = "#e2cca5";
          c.font = "bold 34px monospace";
          c.textAlign = "center";
          c.fillText("OCCUPANT   /   017", 256, 60);
        });
        warningSign = new T.Mesh(
          new T.PlaneGeometry(2.4, 0.45),
          new T.MeshBasicMaterial({ map, side: T.DoubleSide }),
        );
        scene.add(warningSign);
      }
      warningSign.position.set(b.x, 2.25, b.z);
      warningSign.lookAt(cam.position.x, 2.25, cam.position.z);
      warningSign.visible = true;
    }
  }
  return {
    reset,
    tick,
    render,
    sighting,
    afterScare,
    record,
    get pressure() {
      return pressure || 0;
    },
    get previous() {
      return previous || [];
    },
    get quiet() {
      return time < quietUntil;
    },
  };
})());

// Film negatives record a future timestamp. Their marks are also readable
// without colour or sound in the incident log.
const exposure17 = [
  [
    "02:11",
    "A split in the left antler. The reflection is holding your camera.",
  ],
  [
    "02:17",
    "A human rib cage inside the animal. A white thread at the throat.",
  ],
  [
    "02:21",
    "The clinic monitor is still beating. The name on the screen is yours.",
  ],
];
function expose17(c) {
  const k = run.imprint.clues.length;
  if (k >= 3) return;
  const ctx = c.getContext("2d"),
    w = c.width,
    h = c.height;
  ctx.save();
  ctx.translate(0.74 * w, 0.45 * h);
  ctx.globalCompositeOperation = "screen";
  ctx.lineWidth = 1.25;
  ctx.strokeStyle = "#f8edcb9a";
  ctx.fillStyle = "#add7bc38";
  ctx.beginPath();
  ctx.ellipse(0, -13, 8, 12, 0, 0, 2 * pi);
  ctx.fill();
  for (let s of [-1, 1]) {
    ctx.beginPath();
    ctx.moveTo(s * 2, 0);
    ctx.lineTo(s * 16, 7);
    ctx.lineTo(s * 19, 41);
    ctx.stroke();
    if (!k) {
      ctx.beginPath();
      ctx.moveTo(s * 4, -20);
      ctx.lineTo(s * 13, -27);
      ctx.lineTo(s * 15, -35);
      ctx.moveTo(s * 12, -27);
      ctx.lineTo(s * 9, -34);
      ctx.stroke();
    } else
      for (let i = 0; i < 7; i++) {
        ctx.beginPath();
        ctx.moveTo(0, 5 + i * 3);
        ctx.quadraticCurveTo(s * 19, i * 3, s * 10, 10 + i * 3);
        ctx.stroke();
      }
  }
  ctx.restore();
  ctx.fillStyle = "#071515dd";
  ctx.fillRect(2, h - 19, w - 4, 17);
  ctx.font = "bold 10px monospace";
  ctx.fillStyle = "#c3ffe3";
  ctx.fillText("TOMORROW  " + exposure17[k][0], 7, h - 7);
  run.imprint.clues.push(k);
}
function imprintLog() {
  const m = run.imprint;
  const diagnosis = m.verdict
    ? m.verdict === "keep"
      ? "The specimen is still breathing."
      : "Specimen released. The monitor is silent."
    : "Take File 017 in the north clinic, then examine the scan at the same desk.";
  const evidenceRows = m.clues
    .map(
      (i) =>
        "<p><b>TOMORROW  /  " +
        exposure17[i][0] +
        "</b><br>" +
        exposure17[i][1] +
        "</p>",
    )
    .join("");
  sheet(
    "FILE 017   /   " + m.clues.length + " OF 3 EXPOSURES",
    "The second shadow",
    "<p>Ratri wrote this inside your camera case. “Take a photo in three different habitats. Check the time on each print. I haven’t taken you to the clinic yet.”</p>" +
      evidenceRows +
      "<p>" +
      diagnosis +
      "</p><p>Field stations cleared · " +
      run.trials.length +
      "/5<br>Unusual sightings · " +
      m.species.length +
      "/7</p>" +
      m.species
        .map(([name, hint]) => "<p><b>" + name + "</b><br>" + hint + "</p>")
        .join("") +
      "<p>After the fire, join the two tickets in Sector 0. If the patient lives and you have all three prints, bring the whole file and all five station records to the south gate.</p>",
    [
      [
        "TRACK CLINIC",
        () => {
          run.pin = "scan17";
          resume();
        },
      ],
      [
        "TRACK PHOTOS",
        () => {
          run.pin = "radio";
          resume();
        },
      ],
      ["FIELD STATIONS", () => trialJournal(imprintLog)],
      ["BACK", () => journal()],
    ],
    () => journal(),
  );
}
function examine17(page = 0, error = "") {
  const m = run.imprint;
  const cases = [
    [
      "The ribs",
      "A keeper has twelve pairs of ribs. A stag has thirteen. Count the pairs on the plate.",
      ["ELEVEN", "TWELVE", "THIRTEEN"],
      1,
    ],
    [
      "Foreign body",
      "The white thread runs behind the windpipe, not through the lungs. Find its end on the plate.",
      ["NECK", "LEFT LUNG", "PELVIS"],
      0,
    ],
    [
      "The transplant",
      "The patient responds to two knocks. Ratri puts her ear to the glass. Your heartbeat slows. So does theirs.",
      ["KEEP LIFE SUPPORT ON", "DISCONNECT SUPPORT"],
      -1,
    ],
  ];
  const [title, question, choices, correct] = cases[page];
  let ribs = "";
  for (let i = 0; i < 12; i++) {
    const w = 36 + 22 * Math.sin(i * 0.34),
      y = 39 + i * 8;
    for (let side of [1, -1])
      ribs +=
        '<path d="M130 ' + y + " q" + side * w + " -10 " + side * w + ' 7"/>';
  }
  const plate =
    '<svg viewBox="0 0 260 160" style="width:100%;max-height:23vh;background:#081e24" aria-label="Twelve pairs of ribs and a white filament ending in the neck"><g fill="none" stroke="#a8dad3" stroke-width="3" opacity=".76">' +
    ribs +
    '<path d="M130 4V150M120 25Q50 12 50 62M140 25Q210 12 210 62"/></g><path d="M125 129Q81 115 129 68T137 19" stroke="#fff" fill="none"/><circle cx="137" cy="19" r="4" fill="white"/></svg>';
  const leave = () => {
    grace = Math.max(grace, 4);
    resume();
  };
  sheet(
    "VETERINARY CLINIC  /  PLATE 0" + (page + 1),
    title,
    plate +
      "<p>" +
      question +
      "</p>" +
      (error ? "<p><b>" + error + "</b></p>" : ""),
    [
      ...choices.map((label, i) => [
        label,
        () => {
          if (correct === -1) {
            m.verdict = i ? "disconnect" : "keep";
            earn("scan17");
            leave();
            saveShift(true);
            notify(
              i
                ? "The pumps stop. Your pulse skips a beat."
                : "The patient taps twice. You tap back.",
              5,
            );
          } else if (i === correct) examine17(page + 1);
          else
            examine17(
              page,
              page
                ? "Trace the line up to the glowing dot."
                : "Count one side only. Each bar is a pair.",
            );
        },
      ]),
      ["STEP AWAY", leave],
    ],
    leave,
  );
}
Object.assign(badges, {
  scan17: [
    "Second Opinion",
    "Read the plates at the clinic and decide the patient’s fate",
  ],
  observer17: ["Seven Strangers", "Identify all seven roaming anomalies"],
  turn17: ["Out of Step", "Turn around when you hear the extra footstep"],
  vigil17: [
    "Last Rounds",
    "Complete all five field stations and leave on the Field Vigil shift",
  ],
  last17: [
    "No One Left Behind",
    "Return with the original ticket, the patient and every field record",
  ],
});
endings.escape[0] = "Escape";
endings.sister[0] = "Reunion";
Object.assign(endings, {
  keeper17: [
    "The Keeper",
    "Sign the night register",
    "Ratri leaves the park. For the next thirty years you open the gates at nine. Every morning she is the first child in line.",
  ],
  ash17: [
    "Extinction",
    "Drain the memory tanks",
    "The last tank drains. The city celebrates the end of the outbreak. When you open your family album, every photograph is a picture of an empty chair.",
  ],
  patient17: [
    "Patient Zero",
    "Return the memories to 017",
    "There was no fire on your side of the glass. Only a child dreaming in a vat. You lift the lid and breathe for the first time.",
  ],
  lastVisitor: [
    "The Last Visitor",
    "Give Ratri the original ticket",
    "You hand Ratri the ticket before the fire. This time she reads the date and walks away with you. The two children in the first photograph were never visitors. They were a warning.",
  ],
});
Object.assign(shots, {
  signed17: [
    -5,
    1.8,
    63,
    -3,
    1.12,
    60,
    -5,
    1,
    57,
    "Your name is the only one left on tomorrow’s roster.",
  ],
  dry17: [
    -67,
    2,
    -124,
    -70,
    1.6,
    -127,
    -69,
    1,
    -129,
    "One by one, the pipes fall silent.",
  ],
  mirror17: [
    0,
    2,
    -72,
    1,
    1.35,
    -76,
    0,
    1,
    -78,
    "A single pulse. Yours, on both screens.",
  ],
  date17: [
    -5,
    1.6,
    62,
    -5,
    1.25,
    59.6,
    -5,
    1,
    58,
    "Tomorrow’s date. The ticket was a warning.",
  ],
  clear17: [
    -3,
    2,
    56,
    0,
    1.45,
    62,
    0,
    2,
    66,
    "For the first time, you leave before closing.",
  ],
});
Object.assign(cuts, {
  keeper17: ["signed17", "stag", "empty"],
  ash17: ["dry17", "water", "empty"],
  patient17: ["mirror17", "face", "hall"],
  lastVisitor: ["date17", "chapter0", "clear17"],
});
function imprintEndings() {
  const m = run.imprint;
  return {
    keeper17: run.trials.length === 5 && completed >= 6,
    ash17: m.verdict === "disconnect" && run.pump,
    patient17: m.verdict === "keep" && m.clues.length === 3,
    lastVisitor:
      m.verdict === "keep" &&
      m.clues.length === 3 &&
      run.trials.length === 5 &&
      run.route.chapter === 8 &&
      run.route.step >= 2,
  };
}
function imprintFilm(name) {
  if (film.id === "lastVisitor") {
    campaignSky(0);
    if (name === "clear17") gateScene(1, 1);
  }
  if (name === "dry17") campaignSky(5);
  if (name === "mirror17") {
    torch.color.setHex(0x71bcc8);
    torch.intensity = 38;
  }
}
