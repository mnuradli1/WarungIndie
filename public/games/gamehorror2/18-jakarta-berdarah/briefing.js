"use strict";
const chapterNumber = (n) => String(n).padStart(2, "0");
function objectiveHUD(dest, d) {
  const primary = dest === points[g.stage];
  const main = storyStages[g.stage];
  const hunt = g.hunt && !g.boss && !g.relay;
  const title = hunt ? localBoss[g.hunt.local] : primary ? main.destination : dest.name || dest.room;
  const label = hunt ? "BURU" : primary ? "MISI " + chapterNumber(g.stage + 1) + "/11" : "JEJAK";
  const task = hunt
    ? g.hunt.local === 1
      ? "Hindari rel merah · serang"
      : "Lempar umpan saat gelombang"
    : primary
      ? storyOrder()
      : sideTask(dest);
  setText("district", label + "  ·  " + title + "  ·  " + Math.round(d) + " m");
  setText("task", task);
  $("mission").classList.toggle("secondary", !primary);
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
  const chapter = chapterNumber(i + 1);
  const label = newAct
    ? "Mulai babak " + entry.act
    : live
      ? "Kembali bermain"
      : continuing
        ? "Lanjutkan cerita"
        : "Mulai cerita";
  const lines = storyStages
    .map((s, j) => '<i class="' + (j < i ? "done" : j === i ? "now" : "") + '"></i>')
    .join("");
  const active = live && !newAct ? storyOrder() : entry.destination;
  const prev =
    i > 0
      ? '<details class="archive"><summary>' +
        i +
        " misi selesai</summary>" +
        storyStages
          .slice(0, i)
          .reverse()
          .map(
            (s, j) =>
              "<div><b>✓ " + chapterNumber(i - j) + "　" + s.title + "</b>　" + s.destination + "</div>",
          )
          .join("") +
        "</details>"
      : "";
  const clue =
    live && detour
      ? '<p class="diversion">Jejak aktif · ' +
        (escort
          ? "Kawal " + escort.name + ". Ganti rute untuk membatalkan pengawalan."
          : g.hunt
            ? "Perburuan di " + people[g.hunt.local].site.name
            : sideGoal()?.name || sideGoal()?.room || "Jejak kota") +
        "</p>"
      : "";
  const plot = live && g.relay ? (g.relay.split ? "Panel 3 garis" : "Panel 2 garis") : entry.destination;
  const legend = live && g.boss ? bossName[g.boss.type] : plot;
  const card =
    '<div class="storySheet">' +
    '<div class="storySteps" aria-hidden="true">' +
    lines +
    "</div>" +
    '<div class="storyCols"><div class="storyText"><div class="chapterLine">BABAK ' +
    chapterNumber(entry.act) +
    "　/　" +
    (newAct
      ? g.runMode === "nightmare"
        ? "Nightmare · satu nyawa"
        : "Checkpoint tersimpan"
      : entry.chapter) +
    "</div>" +
    "<h3>" +
    entry.title +
    "</h3><p>" +
    (i === 0 && !live ? "Kamu Raka. " : "") +
    entry.why +
    "</p>" +
    '<div class="nextStep"><small>' +
    (live && !newAct ? "SEKARANG" : "TUJUAN") +
    "</small><b>" +
    active +
    "</b>" +
    (live && !newAct ? storyChecklist(entry, target) : "<p>" + entry.action + "</p>") +
    "</div>" +
    clue +
    '</div><div class="mapBox"><canvas id="plan" width="640" height="480" aria-label="Peta lokasi tujuan"></canvas><div class="planKey"><span>◆ ' +
    legend +
    "</span><b>" +
    d +
    " m</b></div></div></div>" +
    '<div class="storyActions">' +
    (live
      ? '<button id="briefMap">Peta kota</button>'
      : '<span class="storyTotal">3 BABAK　 /　11 MISI</span>') +
    (detour ? '<button id="toMain">Ikuti cerita</button>' : "") +
    '<button class="primary" id="briefStart">' +
    icon("play") +
    label +
    "</button></div>" +
    prev +
    "</div>";
  dialog(
    "briefing",
    newAct ? "Babak " + entry.act + " · " + entry.chapter : "Dua Ketuk",
    "Mode cerita　/　Misi " + chapter + " dari 11",
    card,
    [],
  );
  drawPlan(start, goal, live ? (goal === g.routeGoal ? pathCells : routeTo(goal)) : []);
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
        "Mulai dari awal?",
        "Checkpoint tersimpan",
        "<p>Cerita baru akan mengganti progres misi " +
          chapterNumber(
            (checkpoint.version === 2 ? checkpoint.stage : legacy[checkpoint.stage] || 0) + 1,
          ) +
          ".</p>",
        [
          ["Mulai dari awal", () => startGame(null, true)],
          ["Batal", back],
        ],
      );
      return;
    }
    $("briefStart").disabled = true;
    $("briefStart").textContent = "Menyiapkan Jakarta…";
    // Start at the last checkpoint with the main story highlighted. Keep side progress.
    const resume = cp?.field ? { ...cp, field: { ...cp.field, track: null } } : cp;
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
  ctx.fillStyle = "#0c191c";
  ctx.fillRect(0, 0, 640, 480);
  for (let x = -220; x <= 220; x += 40)
    for (let z = -220; z <= 220; z += 40) {
      if (Math.abs(x) < 30 && Math.abs(z) < 30) continue;
      const px = X(x),
        pz = Z(z),
        tile = zoom * 13.5;
      if (px < -tile || px > 640 + tile || pz < -tile || pz > 480 + tile) continue;
      ctx.fillStyle = "#213437";
      ctx.fillRect(px - tile, pz - tile, 2 * tile, 2 * tile);
      ctx.strokeStyle = "#496063";
      ctx.lineWidth = 1.36;
      ctx.strokeRect(px - tile, pz - tile, 2 * tile, 2 * tile);
      ctx.fillStyle = "#18292f";
      for (let k = -1; k <= 1; k++)
        ctx.fillRect(
          px - 10 * zoom,
          pz + (k * 7 - 2) * zoom,
          zoom * (15 + ((x + z + k * 43 + 520) % 5)),
          zoom * 4,
        );
    }
  for (let k = -240; k <= 240; k += 40) {
    path(
      [
        [X(k), 0],
        [X(k), 480],
      ],
      "#79999c57",
      1.7,
      [9, 8],
    );
    path(
      [
        [0, Z(k)],
        [640, Z(k)],
      ],
      "#79999c57",
      1.7,
      [9, 8],
    );
  }
  ring(X(0), Z(0), zoom * 24, "#183435", "#446767");
  ring(X(0), Z(0), zoom * 17, "#1d4241", "#446767");
  ctx.fillStyle = "#82a39d";
  ctx.font = "bold 20px monospace";
  ctx.textAlign = "center";
  ctx.fillText("MONAS", X(0), Z(0) + 7);
  for (let j = 0; j < 480; j += 4) {
    ctx.fillStyle = "#050b0b2b";
    ctx.fillRect(0, j, 640, 1);
  }
  const a = X(from.x),
    b = Z(from.z),
    tx = X(to.x),
    tz = Z(to.z);
  const pts = [[tx, tz]];
  for (const [x, z] of route) pts.push([X(x), Z(z)]);
  pts.push([a, b]);
  path(pts, "#121616", 10);
  path(pts, "#ffcb64", 5, [12, 8]);
  const gold = "#ffd273",
    mint = "#86ffda";
  ring(tx, tz, 41, "#ffd06615", "#ffd06673", 2);
  ctx.save();
  ctx.translate(tx, tz);
  ctx.rotate(PI / 4);
  ctx.fillStyle = "#152127";
  ctx.fillRect(-13, -13, 26, 26);
  ctx.strokeStyle = gold;
  ctx.lineWidth = 5;
  ctx.strokeRect(-13, -13, 26, 26);
  ctx.restore();
  ring(tx, tz, 5, gold);
  if (Math.hypot(tx - a, tz - b) > 24) {
    ring(a, b, 17, "#153535", mint, 3);
    ring(a, b, 7, mint);
    ctx.font = "bold 21px monospace";
    ctx.textAlign = "center";
    ctx.fillStyle = mint;
    ctx.fillText("KAMU", a, b + (b >= tz ? 45 : -27));
  }
  ctx.textAlign = "left";
  ctx.font = "bold 19px monospace";
  ctx.fillStyle = "#c5dbd6";
  ctx.fillText(route.length ? "JKT  /  RUTE" : "JKT  /  ARAH", 24, 39);
  ctx.fillText("U", 590, 40);
  path(
    [
      [586, 77],
      [596, 52],
      [606, 77],
    ],
    "#dce6df",
    4,
  );
  const scale = zoom > 10 ? 5 : zoom > 5 ? 10 : zoom > 2 ? 20 : 50;
  path(
    [
      [26, 437],
      [26, 447],
      [26 + scale * zoom, 447],
      [26 + scale * zoom, 437],
    ],
    "#a3beb8",
    3,
  );
  ctx.fillText(scale + " m", 26, 428);
}

// Show real remaining work rather than repeating the arrival instructions after a relay trips.
function storyChecklist(entry, target) {
  const steps = [];
  if (target.hold || (target.exit && g.convoy)) {
    const duration = target.hold || 15;
    const server = !!target.room;
    const remain = Math.max(0, Math.ceil(duration - g.progress));
    steps.push([
      g.zone,
      server
        ? "Masuk ke ruang server"
        : target.exit
          ? "Masuk ke lingkaran di bawah heli"
          : "Masuk ke lingkaran kuning",
    ]);
    if (g.stage === 0 || g.stage === 7) {
      const how = mobile ? "Ketuk " : "G · ";
      steps.push([
        !!g.restored,
        (g.relay ? how : "Saat sinyal putus, ") +
          (g.stage === 0 ? "sambung panel 2 garis" : "cabut panel 3 garis"),
      ]);
    }
    steps.push([
      !remain,
      (server ? "Jaga server" : target.exit ? "Tunggu ambulans" : "Pertahankan pemancar") +
        " · " +
        remain +
        " dtk lagi",
    ]);
  } else if (target.boss && g.boss) {
    steps.push(
      [true, entry.destination + " tercapai"],
      [false, bossName[g.boss.type] + " · " + Math.ceil((g.boss.hp / g.boss.max) * 100) + "% HP"],
    );
  } else if (target.room) {
    const inside = Math.abs(g.x - target.x) < 12 && Math.abs(g.z - target.z) < 12 && g.y < 1.5;
    steps.push(
      [inside, "Masuk ke " + entry.destination],
      [
        false,
        g.stage === 1
          ? "Ambil serum di meja tengah"
          : g.stage === 4
            ? "Ambil sekring di tengah gudang"
            : "Pilih siaran di konsol tengah",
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
