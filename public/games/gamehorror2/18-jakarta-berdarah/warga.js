"use strict";
// Names and locations connect the handwritten notes already in the shops.
const neighbors = [
  {
    name: "Dini",
    place: "Sudirman Auto Repair",
    cx: -20,
    cz: 140,
    look: 2,
    line: "Raka, I'm Dini. Someone was calling me in Mom's voice. Can I come with you?",
    reply: "I'm at the tent now. If you find Iwan at the diner, tell him those two knocks were mine.",
  },
  {
    name: "Iwan",
    place: "Tegal Diner",
    cx: -20,
    cz: 180,
    look: 0,
    line: "I came to pick up Dini. Then something knocked from inside the fridge. Please, get me out of here.",
    reply: "Mom's rice is still warm. I left a portion for her on the table at camp.",
  },
  {
    name: "Mrs. Yati",
    place: "24h Pharmacy",
    cx: 60,
    cz: 140,
    look: 1,
    line: "I'm Dini's mother. My phone's back home, Raka. Why can I hear my own voice on the radio?",
    reply: "I'm at camp now, dear. The radio in the tent keeps calling my name.",
  },
];
const shelter = { x: 4, z: 150, name: "Safe Camp 04" };
let escort = null,
  tent,
  zoneRing;
function setupNeighbors() {
  for (const [i, n] of neighbors.entries()) {
    n.id = i;
    n.b = shopRooms.get(lot(n.cx, n.cz));
    n.rig = survivor(n.look, true);
    n.rig.root.visible = false;
    const pin = box(n.rig.root, "!#ffcf66", 0, 2.13, 0, 0.148, 0.148, 0.148);
    pin.rotation.z = PI / 4;
    n.pin = pin;
  }
  tent = group(scene, shelter.x, 0, shelter.z);
  for (const s of [-1, 1]) {
    for (const k of [-1, 1]) {
      const pole = group(tent, s * 1.77, 0, k * 2.12);
      cyl(pole, 0x859692, 0, 1.425, 0, 0.071, 2.85, 0.071);
      box(pole, 0xf49624, 0, 0.34, 0, 0.14, 0.68, 0.14);
      for (let i = 0; i < 3; i++) box(pole, 0x30302a, 0, 0.21 + i * 0.16, 0, 0.146, 0.073, 0.146);
      solid(shelter.x + s * 1.77, shelter.z + k * 2.12, 0.14, 0.14, 2.87);
    }
    box(tent, 0xbe7724, s * 0.95, 3.18, 0, 2.21, 0.105, 4.72).rotation.z = -s * 0.392;
    box(tent, 0x173c3b, 0, 2.651, s * 2.16, 3.76, 0.63, 0.12);
    sign(tent, "SAFE CAMP 04", 0, 2.65, s * 2.235, 3.59, 0.537, "#126152", "#fff7d9").rotation.y =
      s < 0 ? PI : 0;
    box(tent, "!#a9fff0", 0, 2.29, s * 2.16, 2.14, 0.043, 0.08);
    box(tent, 0x134037, s * 1.799, 2.65, 0, 0.083, 0.49, 4.41);
    for (const k of [0, 1])
      box(tent, "!#daf7e7", s * 1.862, 2.65, 0, 0.03, k ? 0.355 : 0.086, k ? 0.09 : 0.355);
  }
  // Field dispatch table on the kerb side, leaving both approaches clear.
  const desk = group(tent, 1.52, 0, 0);
  box(desk, 0x456765, 0, 0.825, 0, 0.69, 0.094, 2.68);
  solid(shelter.x + 1.52, shelter.z, 0.69, 2.68, 0.9);
  for (const s of [-1, 1]) {
    for (const k of [-1, 1]) box(desk, 0x8c9e91, s * 0.235, 0.42, k * 1.19, 0.049, 0.83, 0.053);
    box(desk, 0x374039, 0, 0.31, s * 0.626, 0.635, 0.621, 1.02);
    for (const k of [-1, 1]) box(desk, 0x8f8156, 0, 0.315, s * 0.626 + k * 0.31, 0.65, 0.64, 0.052);
    box(desk, 0x178571, 0.03, 1.05, s * 1.02, 0.458, 0.363, 0.459);
    for (const k of [0, 1])
      box(desk, 0xf2ecd7, -0.21, 1.056, s * 1.02, 0.032, k ? 0.236 : 0.061, k ? 0.061 : 0.236);
    flat(desk, 0xb2aa96, -0.09, 0.884, s * 0.397, 0.34, 0.28).rotation.z = 0.31 * s;
  }
  box(desk, 0x152126, 0.034, 1.07, 0, 0.35, 0.41, 0.58);
  box(desk, "!#ffb358", -0.149, 1.12, 0, 0.015, 0.097, 0.43);
  cyl(desk, 0x303337, 0.116, 1.565, 0.198, 0.021, 0.69, 0.021);
  for (let i = 0; i < 6; i++) box(desk, 0x607279, -0.151, 1.024, -0.167 + i * 0.069, 0.027, 0.053, 0.039);
  flat(tent, lamps.pool, 0, 0.04, 0, 5.2, 6.1);
  batch(tent);
  freezeScenery(tent);
  buildWard();
  zoneRing = mesh(
    scene,
    new T.RingGeometry(1.73, 1.82, 28),
    new T.MeshBasicMaterial({ color: 0x69fcd9, transparent: true, opacity: 0.72, depthWrite: false }),
    shelter.x,
    0.055,
    shelter.z,
  );
  zoneRing.rotation.x = -PI / 2;
  zoneRing.visible = false;
}
function returnHome(n) {
  Object.assign(n, {
    x: n.cx + 3.83,
    z: n.cz - 5.38,
    phase: 0,
    pace: 0, motion: 0, forward: 1, lateral: 0, peril: 0, guided: false, threat: null,
    crouch: 1,
    walk: 0,
    fear: 0,
    wait: 0,
    arrive: 0, gateGrace: 0,
    next: null,
  });
  n.rig.root.visible = false;
}
function resetNeighbors() {
  escort = null;
  for (const n of neighbors) {
    returnHome(n);
    if (g.field.saved[n.id]) settleNeighbor(n);
  }
  zoneRing.visible = false;
}
function trackedNeighbor() {
  const k = g.field.track;
  return typeof k === "string" && k[0] === "r" ? neighbors[Number(k.slice(1))] : null;
}
function escortGoal() {
  if (!escort) return null;
  return escort.fear || escort.wait ? escort : shelter;
}
function inviteNeighbor(n) {
  if (escort) return note("Escort " + escort.name + " to camp first", 2);
  if (g.field.saved[n.id]) return;
  n.peril = 0;
  escort = n;
  g.field.track = "r" + n.id;
  saveProgress(n.b);
  plotRoute();
  radio(n.name.toUpperCase() + " · " + n.line, 5.5);
  note("Escort to the green circle at Safe Camp 04", 2.1);
}
function settleNeighbor(n) {
  Object.assign(n, {
    x: shelter.x - 0.97,
    z: shelter.z + (n.id - 1) * 1.11,
    fear: false, threat: null, guided: false, pace: 0,
    wait: false,
    walk: 0,
  });
}
function completeEscort(n) {
  g.field.saved[n.id] = true;
  escort = null;
  g.field.track = null;
  g.field.parts += 1;
  g.med = Math.min(5, g.med + 1);
  settleNeighbor(n);
  saveProgress(shelter);
  plotRoute();
  const total = g.field.saved.filter(Boolean).length;
  radio(
    total === 3
      ? "DINI · All three of us are in the tent, Raka. Please turn off that radio. There's a fourth voice."
      : n.name.toUpperCase() + " · " + n.reply,
    6,
  );
  play("reload", 0.43, 1.22);
  note("Rescued " + total + "/3 · +1 part", 2.5);
}
function escortTask(dest) {
  const n = escort || trackedNeighbor();
  if (!n) return "";
  if (!escort) return "Find at " + n.place;
  if (n.fear) return (n.canGuide ? "Sneak away with " : "Protect ") + n.name + " · " + Math.ceil(8-n.peril) + "s";
  if (n.guided) return "Stay close · guide " + n.name + " away";
  if (n.wait) return g.y > 1.45 ? "Get back to street level with " + n.name : "Return to " + n.name;
  if (n.arrive && (delta(shelter.x, shelter.z) >= 2.35 || g.y >= .35))
    return n.gateGrace ? "Get back inside the camp ring" : "Return · losing camp progress";
  if (n.arrive) return "Defend camp · " + Math.ceil(3 - n.arrive) + "s";
  return "Escort " + n.name + " · " + Math.round(delta(n.x, n.z)) + " m";
}
function pathClear(n, x, z) {
  const d = delta(x, z, n);
  if (d < 0.01) return true;
  const dx = (x - n.x) / d,
    dz = (z - n.z) / d;
  for (const off of [0, -0.32, 0.32])
    if (wallDist(n.x + dz * off, n.z - dx * off, dx, dz, d, 0, 0.55) < d - 0.02) return false;
  return true;
}
// Use the horde's existing distance field. One adult walks on the ground at a time.
function rescueCycle(n, pace) {
  return (1.24 + 1.63 * smooth01((pace - 1.05) / 4.9)) * n.rig.root.scale.x;
}
function followStep(n, dt, d) {
  n.walk = 0;
  if (d < 1.27 || g.hiding || g.y > 1.45) return;
  let target = g;
  if (pathClear(n, g.x, g.z)) n.next = null;
  else {
    if (!n.next || delta(n.next.x, n.next.z, n) < 0.18 || !pathClear(n, n.next.x, n.next.z)) {
      const i = cell(n.x, n.z);
      let best = 1e6;
      n.next = null;
      for (const step of [-1, 1, N, -N, -N + 1, N - 1, N + 1, -N - 1, 0]) {
        const k = i + step,
          score = flow[k];
        if (score >= best || score > flow[i]) continue;
        const x = ((k % N) - 125) * 2,
          z = (Math.floor(k / N) - 125) * 2;
        if (delta(x, z, n) < 0.16 || !pathClear(n, x, z)) continue;
        n.next = { x, z };
        best = score;
      }
    }
    if (!n.next) return;
    target = n.next;
  }
  const dx = target.x - n.x,
    dz = target.z - n.z,
    len = Math.hypot(dx, dz);
  if (len < 0.01) return;
  // Match the player's pace in open space and shorten steps before stopping.
  const limit = g.sneak ? 3.18 : 5.65;
  const wanted = Math.min(limit, .51 + (d-1.27)*2.18);
  n.pace = Math.min(wanted, (n.pace||0) + dt*13);
  const step = Math.min(len, dt * n.pace);
  const x = n.x,
    z = n.z;
  move(n, (dx * step) / len, (dz * step) / len, 0.295);
  n.walk = Math.hypot(n.x - x, n.z - z);
  n.phase += n.walk * 2*PI / rescueCycle(n,n.pace);
  if(n.walk>.00001){
    n.dir = Math.atan2(n.x-x,n.z-z);
    legDirection(n,n.x-x,n.z-z,n.rig.root.rotation.y,dt);
  }
}
function campHold(n, secure, dt) {
  if (secure) {
    n.arrive += dt;
    n.gateGrace = 1;
  } else if (n.arrive) {
    const lost = Math.max(0, dt - n.gateGrace);
    n.gateGrace = Math.max(0, n.gateGrace - dt);
    n.arrive = Math.max(0, n.arrive - lost);
  }
  return secure && n.arrive >= 3;
}
function guideNeighbor(dt) {
  const n = escort;
  if (!n) return;
  const d = delta(n.x, n.z),
    atPost = delta(shelter.x, shelter.z, n) < 3 && delta(shelter.x, shelter.z) < 2.35;
  let closest=atPost ? 5 : 2.45;
  n.threat=null;
  if(!g.cover) for(const e of enemies){
    if(e.dead || e.sleep || e.floor>=1.5) continue;
    const r=delta(e.x,e.z,n);
    if(r<closest && pathClear(n,e.x,e.z)){
      closest=r;
      n.threat=e;
    }
  }
  // Within arm's reach a threat must be dealt with. Outside it, stay
  // close on the safe side and crouch to lead them away.
  n.canGuide=!!n.threat && !atPost && closest>1.42;
  n.guided=n.canGuide && !!g.sneak && d<3.35 && !g.hiding && g.y<.45 &&
    pathClear(n,g.x,g.z) && (g.x-n.x)*(n.threat.x-n.x)+(g.z-n.z)*(n.threat.z-n.z)<0;
  const fear=!!n.threat && !n.guided;
  if (neighborDanger(n, dt, fear)) return;
  const wait = d > (n.wait ? 10 : 13) || g.y > 1.45 || !!g.hiding;
  if (fear !== n.fear || wait !== n.wait) {
    n.fear = fear;
    n.wait = wait;
    plotRoute();
  }
  n.walk = 0;
  const secure = !fear && !wait && atPost && g.y < .35;
  if (campHold(n, secure, dt)) return completeEscort(n);
  if (fear || wait || secure) {
    n.pace = 0;
    return;
  }
  followStep(n, dt, d);
  if(!n.walk) n.pace=0;
}
function showNeighbors(t) {
  tent.visible = delta(shelter.x, shelter.z) < 64;
  zoneRing.visible = !!escort && tent.visible;
  for (const n of neighbors) {
    const { root, legs, head, arm } = n.rig;
    const safe = g.field.saved[n.id];
    const guide = safe && n.id === 0 && stationActive() && delta(120, 0) < 30;
    const stand = guide ? { x: receivers[g.field.channel].x, z: -1.09 } : n;
    n.pin.visible = !safe;
    root.visible = !kit().lost[n.id] && delta(stand.x, stand.z) < (n === escort ? 45 : safe ? 12 : 22);
    if (!root.visible) continue;
    const walking = n === escort && n.walk > 0.0001;
    // Lower the hips as the knees fold. Stand up on recruitment.
    const low = n.fear || (!safe && n !== escort) ? 1 : n === escort && g.sneak ? .38 : 0;
    const dt = clamp(t - (n.rig.lastT ?? t - 0.025), 0, 0.1);
    n.rig.lastT = t;
    n.crouch += clamp(Number(low) - n.crouch, -dt * 2.6, dt * 2.6);
    n.motion = (n.motion || 0) + (Number(walking) - (n.motion || 0)) * (1 - Math.exp(-dt * 15));
    const bend = smooth01(n.crouch),
      amount = n.motion * (1-smooth01((bend-.42)/.58)),
      run = smooth01(((n.pace||0)-1.45)/2.65),
      stride = (.34+.44*run)*Math.cos(n.phase-.16)*amount;
    const sink = .818*(1-Math.cos(1.08*bend))+.023*(1-bend)+
      amount*(.041 + .034*Math.cos(2*n.phase-(.18+run*1.46)));
    root.position.set(stand.x, (roomAt(stand.x, stand.z) ? 0.165 : 0) - sink * root.scale.y, stand.z);
    const dir = guide
      ? Math.atan2(g.x - stand.x, g.z - stand.z)
      : walking
        ? n.dir
        : safe
          ? PI / 2 + 0.18 * Math.sin(n.id + t)
          : Math.atan2(g.x - n.x, g.z - n.z);
    root.rotation.y += angleDiff(dir, root.rotation.y) * (1 - Math.exp(-dt * 10));
    const peer=safe&&g.pace?.tentAt-g.time>13?g.pace.speaker:null;
    const glance=peer&&peer!==n?angleDiff(Math.atan2(peer.rig.root.position.x-stand.x,peer.rig.root.position.z-stand.z),root.rotation.y):n.threat ? angleDiff(Math.atan2(n.threat.x-n.x,n.threat.z-n.z),root.rotation.y) :
      angleDiff(Math.atan2(g.x-stand.x,g.z-stand.z),root.rotation.y);
    n.rig.glance=(n.rig.glance||0)+(clamp(glance,-.83,.83)-(n.rig.glance||0))*(1-Math.exp(-dt*8));
    head.rotation.x = .074 + .22*bend + .036*Math.sin(3*t) - .075*run*amount;
    if(peer===n)head.rotation.x+=.068*Math.sin(9*t);
    head.rotation.y = .064*Math.sin(t*1.68+n.id)+n.rig.glance*(n.threat?.96:.58);
    arm.rotation.x = guide ? -2.42 + .22*Math.sin(t*4) : -.11-.83*bend+stride*.89;
    n.rig.attention=glance;
    n.rig.stress=n.threat?1:n.fear?.86:walking?.28:safe?0:.41;
    n.rig.relief=safe&&!guide?(peer?.87:.48):n.guided?.36:0;
    actSurvivor(n.rig,t,delta(stand.x,stand.z),stride,bend,guide);
    const r=n.rig, wave=Math.sin(n.phase)*amount;
    if(peer===n){
      const talkingNow=clamp(g.pace.tentAt-g.time-13,0,1);
      r.spine.rotation.x+=talkingNow*(.05+.037*Math.sin(t*4.5));
      r.arms[1].knee.rotation.x-=talkingNow*(.7+.36*Math.sin(t*3.1));
      r.mouth.rotation.x=Math.max(r.mouth.rotation.x,.126*talkingNow*Math.abs(Math.sin(10*t)*Math.cos(3.2*t)));
    }
    r.hip.position.x=.011*Math.sin(t*1.2+n.id)-.031*wave;
    r.hip.rotation.y=.18*stride;
    r.hip.rotation.z=.043*wave;
    r.spine.rotation.y=-.37*stride+.034*Math.sin(t*.94);
    r.spine.rotation.x+=.152*run*amount;
    r.arms[1].rotation.x-=1.52*stride;
    for(let i=0;i<2;i++){
      const leg=legs[i], hand=r.arms[i], side=i?1:-1;
      const contact=.535-.282*run;
      const phase=(n.phase/(2*PI)+i*.5)%1;
      const sw=clamp((phase-contact)/(1-contact),0,1);
      const step=footArc(phase,contact,sw)*amount*rescueCycle(n,n.pace||0)/root.scale.y;
      const clear=Math.sin(PI*sw)*amount;
      const toe=(.094+.17*run)*clear*(1+.25*Math.cos(PI*sw));
      plantLeg(leg,leg.knee,leg.end,side*.097+step*(n.lateral||0),
        .092+sink+toe,step*(n.forward??1),clear*(.16+.74*Math.cos(PI*sw)),side*.092);
      hand.knee.rotation.x-=run*amount*(.49+side*.27*stride);
      hand.end.rotation.z=side*(.12+.19*bend)+wave*.12;
      hand.rotation.z+=side*.17*run*amount;
      if(!guide) hand.rotation.x-=bend*bend*(i?.46:.16);
    }
    fearPose(n.rig,!!n.threat&&!safe,dt,run*amount);
    n.rig.shade.position.y = 0.024 + sink;
  }
}
// The forearm comes up before the shoulders tuck in. Release slowly once
// the guide is safe. All rotations are relative to this frame's walking pose.
function fearPose(r,danger,dt,run){
  const old=r.flare||0;
  const f=r.flare=old+(Number(danger)-old)*(1-Math.exp(-dt*(danger?9:3.4)));
  if(f<.005)return;
  const arm=r.arms[1], brace=f*(1-.65*run);
  arm.rotation.x-=.43*brace;
  arm.knee.rotation.x-=1.41*brace;
  arm.rotation.z+=.21*brace;
  r.head.rotation.x+=.11*f;
  r.head.rotation.z+=.14*f;
  r.spine.rotation.x+=.085*f;
}
function neighborLog() {
  const saved = g.field.saved;
  return neighbors
    .map((n) =>
      saved[n.id]
        ? "<section><small>SAFE CAMP 04　/　" + n.name + "</small><p>" + n.reply + "</p></section>"
        : "",
    )
    .join("");
}
function neighborLeads() {
  return neighbors
    .map((n) => {
      if (kit().lost[n.id]) return "<button disabled>" + n.name + " · Lost</button>";
      const done = g.field.saved[n.id],
        active = n === escort || n === trackedNeighbor();
      return (
        '<button data-go="r' +
        n.id +
        '" ' +
        (done || (escort && n !== escort) ? "disabled" : "") +
        ' class="' +
        (active ? "active" : "") +
        '"><span>SURVIVOR　/　' +
        (done
          ? "Safe"
          : n === escort
            ? "Escorting"
            : n.place + " · " + Math.round(delta(n.x, n.z)) + " m") +
        "</span>" +
        n.name +
        "<small>" +
        (done
          ? campPerks[n.id] + (g.field.rescueUsed & (1 << n.id) ? " · Used" : "")
          : n === escort
            ? "Stay close. Hold the camp circle for three seconds."
            : "Escort to Safe Camp 04. " + campPerks[n.id]) +
        "</small></button>"
      );
    })
    .join("");
}
function mapNeighbors(c, big) {
  c.fillStyle = "#72ffd8";
  c.fillRect(shelter.x - 2.5, shelter.z - 2.5, 5, 5);
  for (const n of neighbors) {
    if (kit().lost[n.id] || g.field.saved[n.id] || (!big && delta(n.x, n.z) > 46)) continue;
    c.fillStyle = n.fear ? "#ff905d" : "#ffda6b";
    c.beginPath();
    c.arc(n.x, n.z, big ? 4 : 2, 0, PI * 2);
    c.fill();
  }
}
