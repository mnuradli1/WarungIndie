"use strict";
function guidedPen(remaining) {
  const keep = pens.get(run.guidePen);
  const next = keep && !keep.done ? keep : closest(remaining);
  run.guidePen = next?.id;
  return next;
}
function guideAction(goal, label) {
  const q = run.route,
    en = config.lang === "en",
    use = mobile ? (en ? "ACT" : "AKSI") : "E";
  const say = (id, eng) => (en ? eng : id);
  if (run.pin === "silver" && !bossActive()) return "Hadap cermin";
  if (run.pin === "trace9" && !bossActive()) return "Ambil bekal";
  if (run.pin === "signal" && !bossActive()) return signalAction();
  if (bossActive())
    return broadcast.armed
      ? say("UV ke mata putih", "UV at white eyes")
      : say("Aktifkan cincin", "Activate ring");
  if (q?.mode === "campaign" && missionStop() === goal) {
    const i = q.chapter,
      j = q.step;
    return (
      {
        0: [
          say("Ambil dua karcis", "Take both tickets"),
          say("Temui Ratri", "Meet Ratri"),
          say("Tekan bel merah", "Ring the red bell"),
        ],
        2: [
          say("Ambil ransum", "Take feed"),
          say("Bawa ransum", "Deliver feed"),
        ],
        3: [
          say("Ambil gelang 1/2", "Take band 1/2"),
          say("Ambil gelang 2/2", "Take band 2/2"),
        ],
        5: Array(3).fill(say("Pulihkan daya", "Restore power")),
        8: Array(2).fill(say("Satukan karcis", "Join tickets")),
      }[i]?.[j] || label
    );
  }
  if (goal === keyDesk) return say("Ambil kartu keluar", "Take exit pass");
  if (goal === exit) return say("Pilih akhir shift", "Choose ending");
  if (label.startsWith("Pintu ") && label !== "Pintu lab")
    return say("Masuk pintu hijau", "Enter green gate");
  if (label === "Terminal")
    return enclosure?.freeze > 0 || distance(p, goal) < 3.2
      ? say("Pecahkan puzzle", "Solve puzzle")
      : say("UV lalu ke terminal", "UV then terminal");
  if (label.startsWith("Foto"))
    return say("Bidik lalu FOTO", "Aim and photograph");
  if (keeperTapes.includes(goal))
    return say("Ambil pita", "Take tape") + " · " + goal.title;
  if (label === "Kunci lab")
    return say("Cari di rumah dinas", "Search staff house");
  if (label === "Pintu lab") return say("Buka lab", "Unlock lab");
  if (label === "Operator" || goal === keepers[0])
    return say("Aktifkan pemancar", "Start transmitter");
  if (label === "Relai")
    return say("Aktifkan relai merah", "Activate red relay");
  if (label === "Radio") return say("Masukkan kode foto", "Enter photo code");
  if (label === "Depo") return say("Cari yang mengangguk", "Find who nods");
  if (label === "Pompa") return say("Bilas saluran", "Flush pipes");
  if (label === "Gerbang timur") return say("Lewati gerbang", "Cross gate");
  return say("Periksa lokasi", "Inspect site") + " · " + use;
}
function guideTask(fallback, dist) {
  if (
    hidden ||
    bossActive() ||
    inRide() ||
    dist < 14 ||
    (enclosure && !enclosure.done)
  )
    return fallback;
  const [goal, label] = objective(),
    q = run.route,
    en = config.lang === "en";
  const main = ["main", "route"].includes(run.pin);
  let heading = main ? (en ? "MAIN" : "UTAMA") : en ? "TRACKED" : "PILIHAN";
  if (main && q?.mode === "campaign") {
    heading = chapterLabel(q.chapter);
    const n = nightStops[q.chapter].length;
    if (n) heading += " · " + q.step + "/" + n;
    else if (q.chapter === 6 && !tuned())
      heading +=
        " · " +
        run.archive.targets.filter((i) => run.archive.tapes.includes(i))
          .length +
        "/3";
    else if (q.chapter === 6 && !hasPass) heading += " · " + count() + "/6";
  } else if (main) {
    if (
      ["daily", "random", "endless"].includes(q?.mode) &&
      q.targets.some((i) => !pens.get(i).done)
    )
      heading =
        modeName(q.mode) +
        " · " +
        q.targets.filter((i) => pens.get(i).done).length +
        "/3";
    else
      heading +=
        (expedition ? (en ? " · PENS " : " · KANDANG ") : " · RELAI ") +
        count() +
        "/6";
  }
  return "<b>" + heading + "</b><br>" + guideAction(goal, label);
}

// Search the visitor walkways in small slices. Never route through an
// unrelated pen as a shortcut. Sample each edge as well as its endpoints.
let trail = null;
function walkableGuide(x, z) {
  if (!visitorCanWalk(x, z, 0.42)) return false;
  const pen = penAt(x, z);
  return !pen || pen === enclosure;
}
function straightGuide(a, b) {
  const n = Math.ceil(distance(a, b) / 0.66);
  for (let i = 1; i <= n; i++)
    if (
      !walkableGuide(a.x + ((b.x - a.x) * i) / n, a.z + ((b.z - a.z) * i) / n)
    )
      return false;
  return true;
}
function* findGuide(start, goal) {
  const heap = [],
    best = new Map();
  function push(node) {
    const key = (node.x + 110) * 400 + node.z;
    if (best.has(key) && best.get(key) <= node.cost) return;
    best.set(key, node.cost);
    node.key = key;
    node.score = node.cost + 1.25 * distance(node, goal);
    let i = heap.length;
    while (i > 0) {
      const j = (i - 1) >> 1;
      if (heap[j].score <= node.score) break;
      heap[i] = heap[j];
      i = j;
    }
    heap[i] = node;
  }
  for (let x = Math.floor(start.x / 2) * 2 - 2; x <= start.x + 3; x += 2)
    for (let z = Math.floor(start.z / 2) * 2 - 2; z <= start.z + 3; z += 2) {
      const a = { x, z };
      if (straightGuide(start, a)) push({ ...a, cost: distance(start, a) });
    }
  let limit = 0;
  while (heap.length && limit++ < 12000) {
    if (limit % 12 === 0) yield;
    const node = heap[0],
      tail = heap.pop();
    if (heap.length) {
      let i = 0;
      while (2 * i + 1 < heap.length) {
        let j = 2 * i + 1;
        if (heap[j + 1]?.score < heap[j].score) j++;
        if (heap[j].score >= tail.score) break;
        heap[i] = heap[j];
        i = j;
      }
      heap[i] = tail;
    }
    if (node.cost !== best.get(node.key)) continue;
    if (distance(node, goal) < 2.65) {
      const route = [];
      for (let n = node; n; n = n.prev) route.push({ x: n.x, z: n.z });
      return route.reverse();
    }
    for (const [dx, dz] of [
      [2, 0],
      [-2, 0],
      [0, 2],
      [0, -2],
    ]) {
      const x = node.x + dx,
        z = node.z + dz;
      if ((best.get((x + 110) * 400 + z) ?? Infinity) <= node.cost + 2)
        continue;
      if (walkableGuide(x, z) && walkableGuide(x - dx / 2, z - dz / 2))
        push({ x, z, cost: node.cost + 2, prev: node });
    }
  }
  return [];
}
function guideWaypoint(goal) {
  if (distance(p, goal) < 4 || bossActive() || inRide()) return goal;
  const key = [
    goal.x | 0,
    goal.z | 0,
    enclosure?.id,
    count(),
    run.labOpen,
    run.route?.chapter,
    run.frontier?.done.length,
  ].join("/");
  if (
    !trail ||
    trail.key !== key ||
    trail.run !== run ||
    distance(p, trail.from) > 12 ||
    time < trail.time
  ) {
    const from = { x: p.x, z: p.z };
    trail = {
      run,
      key,
      from,
      time,
      next: from,
      search: findGuide(from, goal),
      check: -1,
    };
  }
  if (trail.search) {
    const until = performance.now() + 1.1;
    do {
      const step = trail.search.next();
      if (step.done) {
        trail.route = step.value;
        trail.search = null;
        break;
      }
    } while (performance.now() < until);
    if (trail.search) return p;
  }
  if (time >= trail.check) {
    trail.check = time + 0.16;
    const path = trail.route;
    let i = 0;
    for (let j = 1; j < path.length; j++)
      if (distance(p, path[j]) < distance(p, path[i])) i = j;
    trail.next = null;
    for (let j = i; j < path.length && j < i + 10; j++) {
      if (!straightGuide(p, path[j])) {
        if (trail.next) break;
        continue;
      }
      trail.next = path[j];
    }
    if (trail.next && distance(trail.next, goal) < 2.7) trail.next = goal;
    if (!trail.next || distance(p, trail.next) < 0.85) {
      trail.next = p;
      if (time - trail.time > 1) trail.key = "";
      return p;
    }
  }
  return trail.next || p;
}
function guideTick() {
  const marker = $("waypoint");
  if (enclosure && !enclosure.done) run.guidePen = enclosure.id;
  if (hidden || inRide() || death || field17.cam >= 0) {
    $("track").textContent = "";
    marker.hidden = true;
    return;
  }
  const [goal, label] = objective(),
    d = distance(p, goal);
  const next = guideWaypoint(goal);
  const turn = next !== p && distance(next, goal) > 0.1;
  const aim = turn ? next : goal;
  const close = d < 2.85;
  const key = mobile ? (config.lang === "en" ? "ACT" : "AKSI") : "E";
  const caption =
    close &&
    !(run.pin === "signal" && run.dispatch?.stage === 1) &&
    (!label.startsWith("Pintu ") || label === "Pintu lab") &&
    !label.startsWith("Foto") &&
    !bossActive()
      ? "[" + key + "]"
      : bearing(aim);
  const textGoal = caption + " " + label + " · " + Math.ceil(d) + " m";
  if ($("track").textContent !== textGoal) $("track").textContent = textGoal;
  marker.hidden = close || next === p || !!bossActive() || scare > 0;
  if (marker.hidden) return;
  const delta = Math.atan2(p.x - aim.x, p.z - aim.z) - yaw;
  const angle = Math.atan2(Math.sin(delta), Math.cos(delta));
  const fov = Math.atan(Math.tan((cam.fov * Math.PI) / 360) * cam.aspect);
  const edge = Math.abs(angle) > fov * 0.85;
  const offset = edge
    ? Math.sign(angle) * 0.42
    : (Math.tan(angle) / Math.tan(fov)) * 0.49;
  marker.style.left = (50 - offset * 100).toFixed(1) + "%";
  marker.className = turn ? "turn" : "";
  const arrow = edge ? (angle > 0 ? "◀" : "▶") : turn ? "◇" : "◆";
  const text = arrow + " " + Math.ceil(distance(p, aim)) + " m";
  if (marker.textContent !== text) marker.textContent = text;
}
for (const id of ["task", "track"])
  $(id).onclick = () => {
    if (mode === "play") atlas(missionFloor(objective()[0]));
  };
