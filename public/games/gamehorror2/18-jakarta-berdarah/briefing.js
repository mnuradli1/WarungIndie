"use strict";
const chapterNumber = (n) => String(n).padStart(2, "0");
function objectiveHUD(dest, d) {
  const primary = dest === points[g.stage];
  const main = storyStages[g.stage];
  const hunt = g.hunt && !g.boss && !g.relay;
  const title = hunt ? localBoss[g.hunt.local] : primary ? main.destination : dest.name || dest.room;
  const label = hunt ? "HUNT" : primary ? "MISSION " + chapterNumber(g.stage + 1) + "/11" : "LEAD";
  const task = hunt
    ? g.hunt.local === 1
      ? "Dodge red tracks · strike"
      : "Throw a lure during the pulse"
    : primary
      ? storyOrder()
      : sideTask(dest);
  setText("district", label + "  ·  " + title + "  ·  " + Math.round(d) + " m");
  setText("task", task);
  $("mission").classList.toggle("secondary", !primary);
}
function resumeRoute(cp) {
  if (!cp?.field) return cp;
  // Reopen a pinned investigation. Timed escorts and active hunts cannot be
  // reconstructed from a pin alone, so keep the story default for those.
  const f = cp.field;
  const keep = (f.track==="bus" && f.survival?.slips!==255) || f.track==="camp" || /^b\d+$/.test(f.track);
  return { ...cp, field: { ...f, track: keep ? f.track : null } };
}
function briefing(mode) {
  if (mode === "live" && arcadeMode()) return arcadeInfo();
  const newAct = mode === "act";
  const live = mode === "live" || newAct,
    cp = mode === "continue" ? checkpoint : null;
  if (live) {
    if (state !== "paused" && state !== "play") return;
    state = "paused";
    suspend();
  }
  const i = live ? g.stage : cp ? (cp.version === 2 ? cp.stage : legacy[cp.stage]) || 0 : 0;
  const entry = storyStages[i],
    target = points[i];
  const start = live ? g : cp?.field?.respawn || points[i - 1] || safeStreet;
  const goal = live ? g.boss || g.relay || target : target;
  const d = Math.round(Math.hypot(goal.x - start.x, goal.z - start.z));
  const detour = live && (sideGoal() || g.hunt);
  const continuing = !!cp;
  const pinnedBus = continuing && resumeRoute(cp).field?.track === "bus";
  const chapter = chapterNumber(i + 1);
  const label = newAct
    ? "Begin Act " + entry.act
    : live
      ? "Resume"
      : continuing
        ? "Continue Story"
        : "Start Story";
  const lines = storyStages
    .map((s, j) => '<i class="' + (j < i ? "done" : j === i ? "now" : "") + '"></i>')
    .join("");
  const active = live && !newAct ? storyOrder() : entry.destination;
  const prev =
    i > 0
      ? '<details class="archive"><summary>' +
        i +
        (i === 1 ? " mission complete" : " missions complete") +
        " · Read Raka’s log" +
        "</summary>" +
        storyStages
          .slice(0, i)
          .reverse()
          .map(
            (s, j) =>
              "<div><b>✓ " + chapterNumber(i - j) + "　" + s.title + "</b>　" + s.destination +
              "<br><em>" + missionAfterword(i - j - 1, live ? g : cp) + "</em></div>",
          )
          .join("") +
        "</details>"
      : "";
  const clue = pinnedBus ? '<p class="diversion">Night bus 604 is pinned. Use Leads to return to the story route.</p>' :
    live && detour
      ? '<p class="diversion">Active lead · ' +
        (escort
          ? "Escort " + escort.name + ". Switching routes cancels the escort."
          : g.hunt
            ? "Hunt at " + people[g.hunt.local].site.name
            : sideGoal()?.name || sideGoal()?.room || "City lead") +
        "</p>"
      : "";
  const plot = live && g.relay ? (g.relay.split ? "3-stripe panel" : "2-stripe panel") : entry.destination;
  const legend = live && g.boss ? bossName[g.boss.type] : plot;
  const card =
    '<div class="storySheet">' +
    '<div class="storySteps" aria-hidden="true">' +
    lines +
    "</div>" +
    '<div class="storyCols"><div class="storyText"><div class="chapterLine">ACT ' +
    chapterNumber(entry.act) +
    "　/　" +
    (newAct ? (g.runMode === "nightmare" ? "Nightmare · one life" : "Checkpoint saved") : entry.chapter) +
    "</div>" +
    "<h3>" +
    entry.title +
    "</h3><p>" +
    (i === 0 && !live ? "You’re Raka. " : "") +
    entry.why +
    "</p>" +
    '<div class="nextStep"><small>' +
    (live && !newAct ? "CURRENT TASK" : "OBJECTIVE") +
    "</small><b>" +
    active +
    "</b>" +
    (live && !newAct ? storyChecklist(entry, target) : "<p>" + entry.action + "</p>") +
    "</div>" +
    clue +
    '</div><div class="mapBox"><button id="flipPlan" aria-pressed="false" aria-label="Read Raka’s notes"><canvas id="plan" width="640" height="480" aria-label="Objective map"></canvas>' +
    fieldPage(i, live ? g : cp) +
    '<span class="planKey"><span>◆ ' +
    legend +
    "</span><b>" +
    d +
    ' m</b></span><span class="turnPage">Raka’s notes</span></button></div></div>' +
    '<div class="storyActions">' +
    (live
      ? '<button id="briefMap">City Map</button>'
      : storyDial(cp)) +
    (detour ? '<button id="toMain">Track Story</button>' : "") +
    '<button class="primary" id="briefStart">' +
    icon("play") +
    label +
    "</button></div>" +
    prev +
    "</div>";
  dialog(
    "briefing",
    newAct ? "Act " + entry.act + " · " + entry.chapter : "Two Knocks",
    "Story Mode　/　Mission " + chapter + " of 11",
    card,
    [],
  );
  if (!live && !cp) wireStoryDial();
  drawPlan(start, goal, live ? (goal === g.routeGoal ? pathCells : routeTo(goal)) : []);
  const flip = $("flipPlan");
  flip.onclick = () => {
    const reading = flip.getAttribute("aria-pressed") !== "true";
    flip.setAttribute("aria-pressed", String(reading));
    flip.setAttribute("aria-label", reading ? "Return to map" : "Read Raka’s notes");
    flip.querySelector(".turnPage").textContent = reading ? "Back to map" : "Raka’s notes";
    flip.querySelector(".fieldPage").hidden = !reading;
    $("plan").hidden = reading;
    play("reload", 0.12, 0.82, false, 0, 0.1, 0.18);
  };
  if (live) {
    $("briefMap").onclick = () => pauseGame(true);
    if (detour)
      $("toMain").onclick = () => {
        if (g.hunt) abandonHunt();
        selectRoute(null);
      };
  }
  $("briefStart").onclick = () => {
    if (live) return resumeGame();
    if (!cp && checkpoint) {
      dialog(
        "reset",
        "Start over?",
        "Checkpoint saved",
        "<p>Starting a new story will overwrite your checkpoint for mission " +
          chapterNumber((checkpoint.version === 2 ? checkpoint.stage : legacy[checkpoint.stage] || 0) + 1) +
          ".</p>",
        [
          ["Start Over", () => startGame(null, true)],
          ["Cancel", back],
        ],
      );
      return;
    }
    $("briefStart").disabled = true;
    $("briefStart").textContent = "Loading Jakarta…";
    const resume = resumeRoute(cp);
    startGame(resume, !cp);
  };
}
// A north-up street plan in world coordinates. Only painted when the briefing opens.
function drawPlan(from, to, route) {
  const ctx = $("plan").getContext("2d");
  let left = Math.min(from.x, to.x),
    right = Math.max(from.x, to.x),
    top = Math.min(from.z, to.z),
    bottom = Math.max(from.z, to.z);
  for (const [x, z] of route) {
    left = Math.min(left, x);
    right = Math.max(right, x);
    top = Math.min(top, z);
    bottom = Math.max(bottom, z);
  }
  const zoom = Math.min(23, 426 / Math.max(1, right - left), 288 / Math.max(1, bottom - top));
  const X = (x) => 320 + zoom * (x - (left + right) / 2),
    Z = (z) => 240 + zoom * (z - (top + bottom) / 2);
  const path = (pts, ink, size, dash = []) => {
    ctx.beginPath();
    ctx.setLineDash(dash);
    for (const [x, y] of pts) ctx.lineTo(x, y);
    ctx.lineWidth = size;
    ctx.strokeStyle = ink;
    ctx.stroke();
    ctx.setLineDash([]);
  };
  const ring = (x, y, r, fill, stroke, w = 2) => {
    ctx.beginPath();
    ctx.arc(x, y, r, 0, 2 * PI);
    ctx.fillStyle = fill;
    ctx.fill();
    if (stroke) {
      ctx.lineWidth = w;
      ctx.strokeStyle = stroke;
      ctx.stroke();
    }
  };
  // Folded street survey. The printed layer and pen marks use the same world scale.
  let seed = 930;
  const rng = () => (seed = (Math.imul(seed, 1664525) + 1013904223) >>> 0) / 4294967296;
  ctx.fillStyle = "#cec7ab";
  ctx.fillRect(0, 0, 640, 480);
  for (let x = -220; x <= 220; x += 40)
    for (let z = -220; z <= 220; z += 40) {
      if (Math.abs(x) < 30 && Math.abs(z) < 30) continue;
      const u = X(x),
        v = Z(z),
        w = zoom * 14;
      if (u < -w || u > 640 + w || v < -w || v > 480 + w) continue;
      ctx.fillStyle = "#b4b197";
      ctx.fillRect(u - w, v - w, w * 2, w * 2);
      ctx.strokeStyle = "#60645a";
      ctx.lineWidth = 1.4;
      ctx.strokeRect(u - w, v - w, w * 2, w * 2);
      ctx.fillStyle = "#81877a";
      ctx.fillRect(u - w * 0.86, v - w * 0.86, w * 1.72, w * 1.72);
      for (let j = 0; j < 5; j++) {
        const x0 = u - w * 0.8,
          y0 = v + w * (-0.82 + j * 0.345);
        const split = w * (0.24 + rng() * 1.08);
        ctx.fillStyle = "#a5a68e";
        ctx.fillRect(x0, y0, split, w * 0.28);
        ctx.fillStyle = "#929682";
        ctx.fillRect(x0 + split + w * 0.06, y0, w * 1.55 - split, w * 0.26);
      }
      if (w > 31) {
        ctx.save();
        ctx.beginPath();
        ctx.rect(u - w * 0.85, v - w * 0.85, w * 1.7, w * 1.7);
        ctx.clip();
        for (let j = -w * 2; j < w * 2; j += 7)
          path(
            [
              [u + j - w, v - w],
              [u + j + w, v + w],
            ],
            "#565e5059",
            0.8,
          );
        ctx.restore();
      }
    }
  for (let k = -240; k <= 240; k += 40) {
    for (const sign of [-1, 1]) {
      const o = sign * zoom * 4;
      path(
        [
          [X(k) + o, 0],
          [X(k) + o, 480],
        ],
        "#f7ebcd78",
        1.6,
      );
      path(
        [
          [0, Z(k) + o],
          [640, Z(k) + o],
        ],
        "#f7ebcd78",
        1.6,
      );
    }
    path(
      [
        [X(k), 0],
        [X(k), 480],
      ],
      "#545b4d70",
      1.2,
      [8, 6],
    );
    path(
      [
        [0, Z(k)],
        [640, Z(k)],
      ],
      "#545b4d70",
      1.2,
      [8, 6],
    );
  }
  ring(X(0), Z(0), zoom * 23, "#a3ac8f", "#7b8574");
  ring(X(0), Z(0), zoom * 17, "#bbc0a4", "#6c785c");
  ctx.fillStyle = "#545744";
  ctx.font = "bold 19px monospace";
  ctx.textAlign = "center";
  ctx.fillText("MONAS", X(0), Z(0) + 7);
  for (let j = 0; j < 640; j += 48) {
    path(
      [
        [j, 0],
        [j, 480],
      ],
      "#414d4c36",
      1,
    );
    path(
      [
        [0, j],
        [640, j],
      ],
      "#414d4c36",
      1,
    );
  }
  for (const fold of [207, 430]) {
    const crease = ctx.createLinearGradient(fold - 19, 0, fold + 18, 0);
    crease.addColorStop(0, "#64543900");
    crease.addColorStop(0.48, "#35270d3a");
    crease.addColorStop(0.5, "#ffffe56a");
    crease.addColorStop(1, "#f5e9c200");
    ctx.fillStyle = crease;
    ctx.fillRect(fold - 19, 0, 37, 480);
  }
  for (let i = 0; i < 11500; i++) {
    ctx.fillStyle = i % 2 ? "#36291426" : "#fffadc38";
    ctx.fillRect(rng() * 640, rng() * 480, 1 + rng() * 2, 1);
  }
  const edge = ctx.createRadialGradient(328, 235, 140, 328, 235, 395);
  edge.addColorStop(0, "#68493600");
  edge.addColorStop(1, "#5337195c");
  ctx.fillStyle = edge;
  ctx.fillRect(0, 0, 640, 480);
  const a = X(from.x),
    b = Z(from.z),
    tx = X(to.x),
    tz = Z(to.z);
  const pts = [[tx, tz]];
  for (const [x, z] of route) pts.push([X(x), Z(z)]);
  pts.push([a, b]);
  ctx.lineJoin = "round";
  ctx.lineCap = "round";
  path(pts, "#efdeacaa", 10);
  path(pts, "#982d1d", 4, [10, 10]);
  const red = "#9b2b1a",
    blue = "#143e49";
  for (let i = 0; i < 2; i++) {
    ctx.beginPath();
    ctx.ellipse(tx + i * 2, tz + i, 35 + i * 5, 28 + i * 2, -0.35 + i * 0.5, -0.5, 5.56 + i * 0.65);
    ctx.strokeStyle = red;
    ctx.lineWidth = i ? 2 : 3.5;
    ctx.stroke();
  }
  ring(tx, tz, 8, red, "#f1e0bc", 3);
  if (Math.hypot(tx - a, tz - b) > 24) {
    ring(a, b, 15, "#e4d4ac", blue, 4);
    ring(a, b, 8, blue);
    ctx.font = "bold 22px monospace";
    ctx.textAlign = "center";
    ctx.fillStyle = blue;
    ctx.fillText("YOU", a, b + (b >= tz ? 45 : -27));
  }
  ctx.textAlign = "left";
  ctx.font = "bold 18px monospace";
  ctx.fillStyle = "#2b3732";
  ctx.fillRect(16, 15, 170, 36);
  ctx.fillStyle = "#f2ebce";
  ctx.fillText(route.length ? " JKT / ROUTE" : " JKT / BEARING", 20, 39);
  ctx.fillStyle = "#27342f";
  ctx.save();
  ctx.translate(-24,364);
  ctx.fillText("N", 590, 40);
  path(
    [
      [586, 77],
      [596, 52],
      [606, 77],
      [596, 71],
      [586, 77],
    ],
    "#27342f",
    3,
  );
  ctx.restore();
  const scale = zoom > 10 ? 5 : zoom > 5 ? 10 : zoom > 2 ? 20 : 50;
  path(
    [
      [26, 437],
      [26, 447],
      [26 + scale * zoom, 447],
      [26 + scale * zoom, 437],
    ],
    "#283531",
    3,
  );
  ctx.fillText(scale + " m", 26, 428);
}

// Show real remaining work rather than repeating the arrival instructions after a relay trips.
function storyChecklist(entry, target) {
  const steps = [];
  if (g.stage === 2) {
    for (const [i, p] of receivers.entries())
      steps.push([
        g.field.heard & (1 << i),
        "Monitor receiver " + p.name + (i ? " east" : " west") + " of the mast",
      ]);
    steps.push([false, "Compare the knocks. Trust one channel."]);
  } else if (g.stage === 7) {
    steps.push(
      [!!g.relay || g.restored, "Reach the mast"],
      [g.restored, "Disconnect the copied channel"],
      [false, "Bring the live signal back to the mast"],
    );
  } else if (target.hold || (target.exit && g.convoy)) {
    const duration = target.hold || 15;
    const server = !!target.room;
    const remain = Math.max(0, Math.ceil(duration - g.progress));
    steps.push([
      g.zone,
      server
        ? "Enter the server room"
        : target.exit
          ? "Enter the circle under the helicopter"
          : "Enter the gold circle",
    ]);
    if (g.stage === 0) {
      const how = mobile ? "Tap " : "G · ";
      steps.push([
        !!g.restored,
        (g.relay ? how : "When the signal drops, ") + "connect the 2-stripe panel",
      ]);
    }
    steps.push([
      !remain,
      (server
        ? "Stay quiet near the server"
        : target.exit
          ? "Wait for the ambulance"
          : "Defend the transmitter") +
        " · " +
        remain +
        " s left",
    ]);
  } else if (target.boss && g.boss) {
    steps.push(
      [true, "Reached " + entry.destination],
      [false, bossName[g.boss.type] + " · " + Math.ceil((g.boss.hp / g.boss.max) * 100) + "% HP"],
    );
  } else if (target.room) {
    const inside = Math.abs(g.x - target.x) < 12 && Math.abs(g.z - target.z) < 12 && g.y < 1.5;
    steps.push(
      [inside, "Enter " + entry.destination],
      [
        false,
        g.stage === 1
          ? "Take the serum from the center table"
          : g.stage === 4
            ? "Take the fuse in the center of the warehouse"
            : "Choose a broadcast at the center console",
      ],
    );
  }
  if (!steps.length) return "<p>" + entry.action + "</p>";
  return (
    '<ul class="missionList">' +
    steps
      .map(
        ([done, label]) =>
          '<li class="' + (done ? "passed" : "") + '">' + (done ? "✓ " : "○ ") + label + "</li>",
      )
      .join("") +
    "</ul>" +
    (target.boss || g.stage === 8 ? "<p>" + entry.action + "</p>" : "")
  );
}

// The reverse of the street plan only knows what Raka knows at departure.
function fieldPage(index, run) {
  const f = run?.field || {};
  const [dini, iwan, yati] = f.saved || [];
  const [bayu, mira, ratih] = f.quests || [];
  const pages = [
    [
      "Kampung Melayu",
      "Floodwater at the light switch. Two taps through the pipe. I hit it three times with Dad’s wrench. Wait for me. I still carry it.",
      "M6 5v22h38v20M14 5v14h38v28M2 36q6-7 12 0t12 0t12 0M2 43q6-7 12 0t12 0t12 0",
    ],
    [
      "Cikini",
      yati
        ? "Mrs. Yati folds gauze into little birds. Dimas kept one in his good hand all the way out of the ER."
        : "Dimas counts ceiling tiles when he sees a needle. There’s only one panel in the ambulance. Sari drew squares on it for him.",
      "M16 4h22v8H16zM19 12v6l-5 5v24h26V23l-5-5v-6M14 26h26M14 42h26M27 29v10M22 34h10",
    ],
    [
      "Gambir",
      dini
        ? "Dini made me write down who knocks first. I’d almost forgotten. Sari asks if I’m there. I tell her to wait."
        : "Same words. Same pause. I’ve got to remember which side of that wall I was on. Who knocked first?",
      "M3 17h47v28H3zM8 17L39 2M8 24h20v5H8zM8 35h18M8 39h18M35 34a5 5 0 1 0 10 0a5 5 0 1 0-10 0",
    ],
    [
      "Pasar Baru",
      f.deceived
        ? "I fell for three knocks. My own reply. At the market I’m watching its throat. It needs a whole breath to sound like her."
        : "I turned the dial all the way down. The scream kept coming through the shutters. Watch its throat. It has to breathe in first.",
      "M6 22h13L42 7v37L19 31H6zM19 23v8M11 32l4 13h7l-4-13M47 15q9 11 0 21",
    ],
    [
      "Depot 17",
      "It used my voice. It even got the way I stumble over the number seven. I’m writing things down from here on.",
      "M5 17h12v20H5zM37 17h12v20H37zM17 20h20M17 34h20M2 27h20l4-5 4 10 4-5h18",
    ],
    [
      "Kota Tua",
      bayu === 2
        ? "Bayu saved a space in the fridge beside Sari’s lunch. I can picture her writing her name on the lid with her good hand."
        : "I promised Sari I wouldn’t tell Mom. Then I heard her say it again. From the pocket where I keep the spare batteries.",
      "M4 12h46v31H4zM10 43l4-9h26l4 9M11 25a5 5 0 1 0 10 0a5 5 0 1 0-10 0M21 25h12M33 25a5 5 0 1 0 10 0a5 5 0 1 0-10 0",
    ],
    [
      "Glodok",
      iwan && f.shutterHelp
        ? "Iwan got a shutter open for me. That scrape I hear from Glodok sounds the same. Except this time it’s a whole bus."
        : "Loose change rolling down the aisle of the bus. Then rolling back. Something is lifting it.",
      "M3 13h47v26H3zM8 39a5 5 0 1 0 10 0M35 39a5 5 0 1 0 10 0M3 28h47M14 13v15M26 13v15M38 13v15",
    ],
    [
      "Harmoni",
      ratih === 2
        ? "Ratih labelled both wires by touch. A ridge for every stripe. Even in the dark I can find the third one."
        : "The first call again. Even the catch in her throat. Three stripes on the bad line. I drew them on my palm.",
      "M7 6h40v42H7zM15 12v12M26 12v12M37 12v12M11 30h32M18 36v7M26 36v7M34 36v7",
    ],
    [
      "Tanah Abang",
      f.secret
        ? "Mom used to stop us knocking so she could hear the neighbors. I keep thinking there’s someone quieter behind those two taps."
        : mira === 2
          ? "One black line on the tube Mira found. Small enough to slip into a shirt pocket. A whole city could fit in there."
          : "One flight. Three names in the margin. Bayu. Mira. Ratih. If all three answer, I might still get two signals out.",
      "M27 5v39M17 47h20M15 20q0 12 12 12t12-12M21 10q6-9 12 0v11q-6 9-12 0zM17 16H6M37 16h11",
    ],
    [
      "Monas",
      run?.field?.dual
        ? "Two voices came through at once. Bayu has the sample. Sari has the patients. For the first time tonight I want to hear more noise."
        : run?.convoy
          ? "I knocked three times. The ambulance engine turned over. Now I need to get that thing away from the landing zone."
          : "I sent the lab coordinates. My thumb stayed on the switch long after the pilot read them back.",
      "M3 46h47M9 40h35l-4 6H13zM21 40l3-26h5l3 26M18 11h17l-6 4h-5zM24 10l3-8 3 8",
    ],
    [
      "North gate",
      f.dual
        ? "The fridge clicks off. I can hear the wheels of a stretcher. Under that, a sliding door. Where have I heard that before?"
        : run?.convoy
          ? "Six patients and my sister. I’m counting them myself. Nobody shuts that door until I get to seven."
          : "I put Dad’s wrench under my seat. Every time we hit turbulence it’ll knock against the floor. I hope she hears it.",
      "M3 10h45M26 10v10M12 22h22q15 1 15 13H16zM12 22L2 17l3 11 10 3M20 36v6M39 36v6M12 42h34M33 23v8h13",
    ],
  ];
  const [place, body, ink] = pages[index];
  return (
    '<span class="fieldPage" hidden><span class="leafNo">R. / ' +
    chapterNumber(index + 1) +
    '</span><svg viewBox="0 0 54 54" aria-hidden="true"><path d="' +
    ink +
    '"/></svg><strong>' +
    place +
    "</strong><span>" +
    body +
    "</span></span>"
  );
}
