"use strict";

// A few painted chevrons on the same walkable corridor as the map. The
// distance field and its route are already rebuilt when a shutter changes.
let routeCues;
function setupRouteCues() {
  const map = texture(96, 128, (c) => {
    c.lineJoin = "round";
    for (const [y, w, alpha] of [
      [20, 13, 1],
      [61, 6, 0.68],
    ]) {
      c.beginPath();
      c.moveTo(13, y + 44);
      c.lineTo(48, y);
      c.lineTo(83, y + 44);
      c.lineWidth = w + 6;
      c.strokeStyle = "#0e191cc7";
      c.stroke();
      c.lineWidth = w;
      c.globalAlpha = alpha;
      c.strokeStyle = "#fff";
      c.stroke();
      c.globalAlpha = 1;
    }
  });
  const ink = new T.MeshBasicMaterial({ map, transparent: true, depthWrite: false });
  routeCues = fuelPool(planeG, ink, 4);
  routeCues.visible = false;
  routeCues.renderOrder = 1;
}

function drawRouteCues() {
  const marks = routeCues;
  marks.visible = false;
  if (
    opt.unobtrusive ||
    (state !== "play" && state !== "bench") ||
    g.shock ||
    g.hiding ||
    g.climbing ||
    g.boss ||
    g.hunt ||
    g.y > 1.45
  )
    return;

  if(stationActive()&&delta(120,0)<17&&travelTarget()===points[2])return;
  const main = points[g.stage],
    goal = g.relay || travelTarget();
  if (!goal) return;
  const range = delta(goal.x, goal.z);
  if (range < 2.5) return;
  if (goal === main && (main.hold || (main.exit && g.convoy)) && range < (main.room ? 5 : 8)) return;
  if (goal !== main && !g.relay && (g.generator || escort?.arrive) && range < 5) return;

  const cache = marks.userData;
  marks.material.opacity = (opt.calm ? 0.84 : 0.81 + 0.09 * Math.sin(elapsed * 3)) * (1 - 0.68 * g.zoom);
  if (
    cache.path !== pathCells ||
    cache.goal !== goal ||
    delta(cache.x, cache.z) > 0.55 ||
    cache.until <= elapsed
  ) {
    cache.path = pathCells;
    cache.goal = goal;
    cache.x = g.x;
    cache.z = g.z;
    cache.until = elapsed + 0.2;
    marks.material.color.setHex(goal === main || g.relay ? 0xffc95e : 0x75ffdb);
    layRouteCues(marks, goal);
  }
  marks.visible = marks.count > 0;
}

function cueLaneClear(x, z, tx, tz) {
  const d = Math.hypot(tx - x, tz - z);
  if (d < 0.06) return true;
  const dx = (tx - x) / d,
    dz = (tz - z) / d;
  // Test only the visible stretch. A thin pole can fit between two raycasts.
  for (let t = 0.24; t <= Math.min(15, d); t += 0.24)
    if (collides(x + dx * t, z + dz * t, 0.365)) return false;
  return true;
}

function layRouteCues(marks, goal) {
  marks.count = 0;
  // pathCells runs backwards, from the destination to the player. Only look
  // ahead a few cells and skip intermediate turns with enough shoulder room.
  const turn = delta(goal.x, goal.z) > 4 ? routeTurn(goal) : null;
  let i = pathCells.length - 1,
    x = g.x,
    z = g.z,
    offset = 0,
    firstTurn = -1;
  if (turn) {
    // Share the next bend with the HUD when the corridor has enough room.
    let j = i;
    while (j >= 0 && (pathCells[j][0] !== turn.x || pathCells[j][1] !== turn.z)) j--;
    if (j >= 0 && cueLaneClear(x, z, turn.x, turn.z)) firstTurn = j;
  }
  for (let step = 0; step < 7 && marks.count < 4; step++) {
    let tx = goal.x,
      tz = goal.z,
      next = -1;
    if (step === 0 && firstTurn >= 0) {
      tx = turn.x;
      tz = turn.z;
      next = firstTurn;
    } else if ((!step && turn) || (step && i > 10) || !cueLaneClear(x, z, tx, tz)) {
      for (let j = Math.max(0, i - 8); j <= i; j++) {
        const p = pathCells[j];
        if (!cueLaneClear(x, z, p[0], p[1])) continue;
        next = j;
        tx = p[0];
        tz = p[1];
        break;
      }
      if (next < 0) break;
    }
    const len = Math.hypot(tx - x, tz - z);
    // Anchor the spacing to the bend, so walking forward doesn't drag the markings.
    if (!step) {
      offset = 2.04 + ((len + Math.max(0, next) * 2 + 2.2) % 3);
      if (next < 0) offset = Math.min(offset, Math.max(1.5, len - 1));
    }
    if (len > 0.01) {
      const dx = (tx - x) / len,
        dz = (tz - z) / len;
      while (offset <= len && marks.count < 4) {
        const u = x + dx * offset,
          v = z + dz * offset;
        if (Math.hypot(u - goal.x, v - goal.z) > 0.88 && !collides(u, v, 0.45)) {
          // Pavement and interior floor heights differ from the asphalt.
          const curb =
            Math.abs(u - Math.round(u / 40) * 40) >= 6.35 &&
            Math.abs(v - Math.round(v / 40) * 40) >= 6.35;
          fuelInstance(marks, u, curb ? 0.225 : 0.061, v, 0.89, 1.35, 1, Math.atan2(-dx, -dz), -PI / 2);
        }
        offset += 3;
      }
      offset -= len;
    }
    if (next <= 0) break;
    i = next - 1;
    x = tx;
    z = tz;
  }
  if (marks.count) marks.instanceMatrix.needsUpdate = true;
}
