"use strict";
function guidedPen(remaining) {
  const keep = pens.get(run.guidePen);
  const next = keep && !keep.done ? keep : closest(remaining);
  run.guidePen = next?.id;
  return next;
}
// Aim at the threshold until the visitor is lined up. Then point *through*
// the opening, so the compass never tells someone in the gate to turn around.
function threshold17(b) {
  const side=p.z>b.z ? 1 : -1;
  const aligned=Math.abs(p.x-(b.x-5))<1.28 && Math.abs(p.z-b.z)<19.5;
  return [{x:b.x-5,z:b.z+side*(aligned?14:17)}, "Gate to "+names[b.id]];
}
function eastAction17(label){
  const q=run.route;
  if(bossActive()||!(run.pin==="east"||(["main","route"].includes(run.pin)&&q?.chapter===7&&q.eastTrail)))return;
  if(/^Room 1[678]$/.test(label))return "Search "+label.toLowerCase();
  if(label==="Tower"&&frontierState.scope)return scopeTarget()?"Lock on":"Find the red eyes";
  return {
    "East gate":"Cross the east gate","Drain pump":"Drain the pool","Animal Hospital":"Save the animal",
    "Ramp B2":"Descend to B2",Bunker:"Rebuild the timeline",Prism:"Read the wing shapes",
    "Start line":"Start the doll game",Statue:"Reach the doll",
    Crematorium:"Stabilize the furnace",School:"Ring school bell",Market:"Ring market bell",
    Dock:"Ring dock bell",Tower:"Climb to the scope","Guest book":"Identify the room",
    "Gate Zero":"Check the seal","Sector 0":"Verify your ID"
  }[label];
}
function guideAction(goal, label) {
  const east=eastAction17(label);
  if(east)return east;
  if (run.pin==="counterfoil" && !bossActive()) return counterfoil17.action();
  const q = run.route,
    use = control17("KeyE");
  if (run.pin === "silver" && !bossActive()) return "Face the mirror";
  if (run.pin === "trace9" && !bossActive()) return "Take supplies";
  if (run.pin === "signal" && !bossActive()) return signalAction();
  if (bossActive())
    return operatorCue17(broadcast);
  if (q?.mode === "campaign" && missionStop() === goal) {
    const i = q.chapter,
      j = q.step;
    return (
      {
        0: ["Take the last ticket", "Follow Ratri", "Ring the red bell"],
        2: ["Take feed", "Deliver feed"],
        3: ["Take band 1/2", "Take band 2/2"],
        5: ["Repair west fuse", "Repair platform fuse", "Repair pump fuse"],
        8: Array(2).fill("Join tickets"),
      }[i]?.[j] || label
    );
  }
  if(run.pin==="echo"&&!run.loop){
    if(goal===northSites[3])return run.traces.length===3?"Connect the line":"Answer the phone";
    if(witnesses.includes(goal))return echoReady?"Take photo":distance(p,goal)<2?"Back away":"Frame the witness";
  }
  if(run.pin==="trials"){
    const task=fieldTrials.ticket(goal);
    if(task)return task;
  }
  if(goal===surgery) return evidence ? "Examine plates" : "Take File 017";
  if (goal === keyDesk) return "Take exit pass";
  if (goal === exit) return "Choose ending";
  if (label.startsWith("Gate to "))
    return "Enter green gate";
  if (label === "Terminal")
    return rollCall17.calm(enclosure) ? "Secure the name" :
      rollCall17.tracked(enclosure)?rollCall17.task(enclosure):
      enclosure?.freeze > 0 || distance(p, goal) < 3.2 ? "Solve puzzle" : "UV or listen";
  if (label.startsWith("Photo")) return "Aim and photograph";
  if (keeperTapes.includes(goal)) return "Take tape" + " · " + goal.title;
  if (label === "Lab key") return "Search the Ranger House";
  if (label === "Lab entrance") return "Unlock lab";
  if (label === "Operator" || goal === keepers[0]) return "Start transmitter";
  if (label === "Relay") return "Activate red relay";
  if (label === "Radio") return "Enter photo code";
  if (label === "Depot") return config.guided||reduce?"Find the one who nods":"Find Ratri";
  if (label === "Pump") return "Flush pipes";
  if (label === "East gate") return "Cross gate";
  return "Inspect site" + " · " + use;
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
    q = run.route;
  const main = ["main", "route"].includes(run.pin);
  let heading = main ? "MAIN" : "TRACKED";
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
    else heading += (expedition ? " · PENS " : " · RELAYS ") + count() + "/6";
  }
  if(run.pin==="trials" && fieldTrials.ticket(goal))heading="TRAIL · "+run.trials.length+"/5";
  if(eastAction17(label))heading="EAST · "+run.frontier.done.length+"/10";
  if(run.pin==="echo"&&!run.loop)heading="CHANNEL 18 · "+run.traces.length+"/3";
  return "<b>" + heading + "</b><br>" + guideAction(goal, label);
}

// Search the visitor walkways in small slices. Never route through an
// unrelated pen as a shortcut. Sample each edge as well as its endpoints.
let trail = null;
function walkableGuide(x, z, radius=.42) {
  if (!visitorCanWalk(x, z, radius)) return false;
  const pen = penAt(x, z);
  return !pen || pen === enclosure;
}
// A small signpost can fit between two probes on a diagonal. Test the
// whole line against its footprint, including a stride of space on approach.
// A player already inside that margin can always walk away from the post.
function clearsBoards17(a,b){
  const dx=b.x-a.x,dz=b.z-a.z;
  const width=Math.abs(dx)+Math.abs(dz);
  if(!width)return true;
  for(const post of directionPosts17){
    const x=a.x-post.x,z=a.z-post.z;
    const r=Math.min(.66,Math.max(Math.abs(x),Math.abs(z))-.00001);
    if(x>=r&&x+dx>=r || x<=-r&&x+dx<=-r ||
       z>=r&&z+dz>=r || z<=-r&&z+dz<=-r)continue;
    // The segment normal is the last separating axis for a square.
    if(Math.abs(x*dz-z*dx)<r*width)return false;
  }
  return true;
}
// Check the closest point on the whole segment. A lamp narrower than
// a step can catch a player even when both sampled steps are clear.
function clearsLamps17(a,b){
  const x=b.x-a.x,z=b.z-a.z,sq=x*x+z*z;
  if(!sq)return true;
  const r=.74,left=Math.min(a.x,b.x)-r,right=Math.max(a.x,b.x)+r;
  const front=Math.min(a.z,b.z)-r,back=Math.max(a.z,b.z)+r;
  for(const l of lamps){
    if(l.x<left||l.x>right||l.z<front||l.z>back)continue;
    const u=l.x-a.x,v=l.z-a.z,dot=u*x+v*z;
    if(dot<=0)continue;
    const k=Math.min(1,dot/sq);
    if((u-k*x)**2+(v-k*z)**2<r*r)return false;
  }
  return true;
}
function straightGuide(a, b) {
  if(!clearsBoards17(a,b)||!clearsLamps17(a,b))return false;
  const n = Math.ceil(distance(a, b) / 0.54);
  for (let i = 1; i <= n; i++)
    if (
      !walkableGuide(a.x + ((b.x - a.x) * i) / n, a.z + ((b.z - a.z) * i) / n, i<=3?.36:.42)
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
      // Search and steering must agree on the full clearance at a lamp.
      // A walkable grid point can still lie inside the turning margin.
      if (walkableGuide(x,z) && walkableGuide(x-dx/2,z-dz/2) &&
          clearsBoards17(node,{x,z}) && clearsLamps17(node,{x,z}))
        push({ x, z, cost: node.cost + 2, prev: node });
    }
  }
  return [];
}
function guideWaypoint(goal) {
  const d=distance(p,goal);
  if(d<4 || bossActive() || inRide())return goal;
  // Story fixtures such as the ticket booth are solid. We only need to
  // reach the interaction apron, never walk through the centre of the prop.
  if(d<8 && run.route?.mode==="campaign" && goal===missionStop()){
    const f=2.45/d;
    if(straightGuide(p,{x:goal.x+(p.x-goal.x)*f,z:goal.z+(p.z-goal.z)*f}))return goal;
  }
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
    // The closest node can be across a rail. Recover the way onto the
    // path instead of leaving a player in the pocket without an arrow.
    for(let j=i-1;!trail.next && j>=0 && j>=i-4;j--)
      if(straightGuide(p,path[j]))trail.next=path[j];
    // A reached route node can still be on the opposite side of a tree,
    // locker or ticket fitting. Only straighten the last leg if it is clear.
    if (trail.next && distance(trail.next,goal)<2.7 && straightGuide(p,goal)) trail.next=goal;
    if (!trail.next || distance(p, trail.next) < 0.22) {
      trail.next = p;
      if (time - trail.time > .25) trail.key = "";
      return p;
    }
  }
  return trail.next || p;
}
function guideTick() {
  const marker = $("waypoint");
  const beckon=escort17.showTag();
  if (enclosure && !enclosure.done) run.guidePen = enclosure.id;
  if (hidden || inRide() || death || field17.cam >= 0) {
    hideElement17($("check17"),true);
    $("track").textContent = "";
    hideElement17(marker,true);
    return;
  }
  const [goal, label] = objective(),
    d = distance(p, goal);
  const next = guideWaypoint(goal);
  const turn = next !== p && distance(next, goal) > 0.1;
  const aim = turn ? next : goal;
  const close = !label.startsWith("Gate to ") &&
    (run.route?.mode==="campaign" && goal===missionStop()
      ? d<=2.9 : d<(keeperTapes.includes(goal) || label==="Lab key" ? 2.55 : 2.85));
  const key = control17("KeyE");
  const witnessGoal=run.pin==="echo"&&witnesses.includes(goal);
  if(close && run.pin==="trials"){
    const station=fieldTrials.guide(goal);
    if(station){
      showText17($("track"),station.text);
      routeWatch17.update(goal,station.panel,station.at,distance(p,station.at),false,true);
      hideElement17(marker,true);
      return;
    }
  }
  const atScope=frontierState.scope;
  const working=frontierState.play||atScope||frontierState.slide;
  if(working){
    const text=atScope?"Scope · Move to leave":frontierState.play?"Stay in the lane":"Slide · "+key+" to exit";
    showText17($("track"),text);
    routeWatch17.update(goal,label,next,d,turn);
    hideElement17(marker,true);
    return;
  }
  const caption = witnessGoal
    ? echoReady?"["+control17("KeyF")+"]":d<2?"BACK UP":bearing(aim)
    : close &&
    !(run.pin === "signal" && run.dispatch?.stage === 1) &&
    !label.startsWith("Gate to ") &&
    !label.startsWith("Photo") &&
    !bossActive()
      ? "[" + key + "]"
      : bearing(aim);
  const textGoal = caption + " " + label + " · " + Math.ceil(d) + " m";
  if ($("track").textContent !== textGoal) $("track").textContent = textGoal;
  const assisted=routeWatch17.update(goal,label,next,d,turn);
  hideElement17(marker,beckon || !assisted || close || next === p || !!bossActive() || scare > 0 || escort17.greeting);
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
