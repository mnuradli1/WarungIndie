"use strict";

// Live shots use the same world, rigs, effects and camera as gameplay.
let reel = null;
function playFilm(outro = false) {
  if (reel) return;
  stopDialogue();
  hushThreats();
  fadePlace();
  resetInputs();
  state = "film";
  modal = "";
  $("home").hidden = $("overlay").hidden = $("hud").hidden = true;
  $("film").hidden = false;
  reel = { outro, time: 0, shot: -1, loop: 0, actors: [], saved: enemies.map((e) => e.model.visible) };
  if (!outro) {
    for (let i = 0; i < 4; i++) {
      const e = enemy(0, 0, i === 3 ? 1 : 0);
      e.phase = i * 2.51;
      e.walk = 0.83;
      e.hand = i % 2 ? 1 : -1;
      reel.actors.push(e);
    }
  }
  for (const e of enemies) e.model.visible = false;
  beacon.visible = false;
  quake.visible = chargeLane.visible = false;
  debris.count = 0;
  contactShadows.visible = false;
  for (const a of loot) a.model.visible = false;
  flash.intensity = 0;
  burstLight.intensity = 0;
  torch.intensity = 0;
  prev = performance.now();
  filmFrame(0);
}
function finishFilm() {
  if (!reel) return;
  const { actors, outro, saved } = reel;
  filmBeacon(false,0,true);
  reel = null;
  stopDialogue();
  $("film").hidden = true;
  for (const e of actors) {
    retire(e);
    enemies.splice(enemies.indexOf(e), 1);
  }
  enemies.forEach((e, i) => (e.model.visible = saved[i]));
  for (const a of loot) a.model.visible = delta(a.x, a.z) < 45 && (a.model.position.y < 1 || g.y > 2);
  ambulance.visible = false;
  ambulance.rotation.y = 0;
  if (outro) {
    endGame(true, true);
    return;
  }
  updateObjective();
  homeToGame();
  dispatch();
}
// Stage the same street from two angles. Distances are measured from each mark.
function streetBlocking(i,shot,p){
  if(shot===1){
    if(i===0)return {x:1.63-p*.81,z:42.1+p*2.32,yaw:-.336,d:2.46*p};
    if(i===1){
      const reach=smooth01(p*1.56);
      return {x:1.69-1.11*reach,z:47.18+.43*reach,yaw:-1.21-.29*reach,d:1.19*reach};
    }
    if(i===2)return {x:3.38-.94*p,z:45.64+2.01*p,yaw:-.438-.34*p,d:2.22*p};
    return {x:4.63-1.24*p,z:49.24+3.15*p,yaw:-.375,d:p*3.39};
  }
  if(i===3)return {x:.46-.78*p,z:132+7.55*p,yaw:-.104,d:7.59*p};
  return {x:[-2.6,-.54,2.18][i]+(.28-i*.21)*p,z:121+i*3.28+2.94*p,yaw:.09-i*.071,d:2.95*p};
}
function filmStride(e,i,shot,t,meters){
  const touch=shot===1&&i===1?Math.min(1,Math.max(0,(t-4.47)/.48)):0;
  e.pound=touch*(.91+.078*Math.sin(8*t));
  e.walk=(1-touch)*(i===3?.96:.81);
  e.stride=meters*2*PI/(gaitLength(e,e.type===1)*e.model.scale.x);
}
function filmLunge(e,t,calm){
  e.windTime=.61;
  e.windup=!calm&&t>9.07&&t<9.68?9.68-t:0;
  e.swing=!calm&&t>=9.68?Math.max(0,10.07-t):0;
}
function filmBeacon(on,t,calm){
  burstLight.color.setHex(on?0xff4526:0xff6925);
  if(on)burstLight.position.set(.82,2.66,49.78);
  burstLight.intensity=on?(calm?7:4+19*Math.pow(.5+.5*Math.sin(7*t),3)):0;
}
function monasLens(p){
  return [5.8-10.6*p,12.3-5.18*p,65-5*p,0,29.5-1.65*p,0,72];
}
function filmFrame(dt) {
  if (document.hidden) return;
  const r = reel;
  r.time += dt;
  const end = r.outro,
    t = r.time;
  const shot = t < 3 ? 0 : t < 6.35 ? 1 : 2;
  // Respect the recording, but never hold the reel for a suspended or stalled device.
  if (r.shot >= 0 && (shot !== r.shot || t >= 9.8) && talking) {
    const pending = !talking.source || audioCtx.currentTime < talking.until + 0.1;
    if (pending && audioCtx.state === "running" && r.waitTime < 4 && performance.now() < talking.expires) {
      r.time -= dt;
      r.waitTime += dt;
      return;
    }
    stopDialogue();
  }
  if (t >= 9.8) return finishFilm();
  const p = opt.calm ? 0.54 : smooth01((t - [0, 3, 6.35][shot]) / [3, 3.35, 3.45][shot]);
  let cue;
  if (r.shot !== shot) {
    r.shot = shot;
    r.waitTime = 0;
    const intro = [
      ["02.17 WIB   /   MONAS", "Seven minutes since Jakarta's phone network went dark."],
      ["EMERGENCY CHANNEL   /   93 FM", "SARI   “Raka, if you can hear me, don't answer out loud.”"],
      ["SUDIRMAN   /   CHANNEL 01", "RAKA   “Two knocks. My sister's alive.”"],
    ];
    const finale = [
      [
        "MONAS   /   PICKUP ZONE",
        g.convoy
          ? "PILOT   “Ambulance coming in. Count the passengers.”"
          : "PILOT   “Doors closed. The serum's secure.”",
      ],
      [
        "EMERGENCY CHANNEL   /   93 FM",
        g.field.dual
          ? "MIRA   “Seven steady pulses. The sample's still cold.”"
          : g.convoy
            ? "SARI   “Dimas, listen. Someone's knocking on the outside.”"
            : "Dimas is still waiting for an answer.",
      ],
      [
        "JAKARTA   /   BEFORE DAWN",
        g.field.dual
          ? "RAKA   “We can still hear you.”"
          : g.convoy
            ? "Two more knocks. This time from under the helicopter floor."
            : "On the radio, just rain.",
      ],
    ];
    if (end && fourthSignal()) {
      finale[1] = ["EMERGENCY CHANNEL   /   93 FM", "DINI   “Play it backwards. That's a train door closing.”"];
      finale[2] = ["JAKARTA   /   BEFORE DAWN", "SARI   “Dimas, don't get on. We're coming down.”"];
    }
    const line = (end ? finale : intro)[shot];
    setText("slate", line[0]);
    setText("sub", line[1]);
    cue = line[1];
    play(shot === 0 ? "stalker" : "radiofx", shot === 0 ? 0.36 : 0.58, shot === 0 ? 0.81 : 0.93);
  }
  if (t > 5.09 + r.loop * 0.42 && r.loop < 2) {
    play("knock", 0.86, 0.94);
    r.loop++;
  }
  const view = (x, y, z, u, v, w, fov) => {
    camera.position.set(x, y, z);
    camera.lookAt(u, v, w);
    camera.fov = fov + (camera.aspect < 0.86 ? 15 : 0);
    camera.updateProjectionMatrix();
  };
  ambulance.visible = !end ? shot === 1 : g.convoy;
  chopper.visible = end;
  rotor.rotation.y = t * 24;
  filmBeacon(!end&&shot===1,t,opt.calm);
  if (!end) {
    ambulance.position.set(-1, 0, 48);
    ambulanceGlow.material.opacity = opt.calm ? 0.62 : 0.6 + 0.35 * Math.sin(t * 7);
    if (shot === 0) view(...monasLens(p));
    if (shot === 1) {
      const narrow = camera.aspect < 0.75;
      view(
        4.8 - p,
        1.1 + 0.4 * p,
        (narrow ? 59 : 56) - 1.8 * p,
        narrow ? -0.34 : 0.1,
        1.42,
        48,
        narrow ? 62 : 53,
      );
    }
    if (shot === 2) view(-1.12+.67*p,1.13+.29*p,141,-.11,1.49,136,57-6*p);
    r.actors.forEach((e, i) => {
      if (shot === 0) {
        e.model.visible = false;
        return;
      }
      const mark=streetBlocking(i,shot,(t-(shot===1?3:6.35))/(shot===1?3.35:3.45));
      e.x=mark.x;
      e.z=mark.z;
      e.yaw=mark.yaw;
      filmStride(e,i,shot,t,mark.d);
      if(i===3)filmLunge(e,t,opt.calm);
      pose(e, t, camera.position);
      e.model.visible = true;
    });
  } else {
    const rise = Math.max(0, t - 2);
    chopper.position.set(0.17 * rise, 4.9 + 0.102 * rise * rise, -40 - 0.16 * rise * rise);
    chopper.rotation.y = 0.53 + 0.08 * rise;
    if (shot === 0) view(-6 + p * 3, 1.5, -31 - p, 0, 2.64, -42, 53);
    if (shot === 1) view(5.2, 5.4 + 2 * p, -33 - 2 * p, 0, 5.7 + p, -42, 46);
    if (shot === 2) view(-6, 3.4, -24 + 3 * p, 0, 8 + 3 * p, -48, 58);
  }
  const v = camera.position;
  weather(t, { x: v.x, z: v.z, blackout: 0 });
  scene.fog.density = shot === 0 ? 0.017 : 0.024;
  torch.intensity = shot === 2 && !end ? 38 : 0;
  ambient.intensity = end ? 1.44 : shot === 0 ? 1.68 : 1.14;
  if (!end && shot === 0) scene.fog.density = 0.009;
  if (end) scene.fog.color.setRGB(0.12, 0.113, 0.15);
  drawWorld();
  // A cold shader compile can take longer than the dialogue decoder watchdog.
  if (cue) sayLine(cue);
}
$("skip").onclick = finishFilm;

// A separate close-up pass reuses the infected meshes. The city isn't drawn behind it.
let apparition;
function initApparition() {
  const stage = new T.Scene(),
    lens = new T.PerspectiveCamera(50, 1, 0.018, 6);
  const blue = new T.DirectionalLight(0xb9e8ff, 2.55),
    rim = new T.DirectionalLight(0xff3518, 4.2);
  stage.add(blue, rim, new T.HemisphereLight(0x667d82, 0x61302c, 0.43));
  const cast = [0, 1, 3].map((look, i) => {
    const model = newActor(look);
    model.scale.setScalar(1);
    model.children[1].visible = false;
    model.visible = false;
    stage.add(model);
    return {
      look,
      type: look,
      model,
      x: 0,
      z: 0,
      floor: 0,
      phase: [0.48, 3.2, 6.13][i],
      hand: i === 1 ? -1 : 1,
      yaw: 0,
      dead: 0,
      fallDir: 1,
      stride: 0,
      walk: 0,
      hitSide: 1,
      limp: 0,
      flinch: 0,
      windTime: 0.24,
      warning: 0,
      charge: 0,
    };
  });
  apparition = { stage, lens, cast, blue, rim, anchor: new V(), viewer: { x: 0, z: 1.4 } };
}
function faceFrame() {
  const { stage, lens, cast, blue, rim, anchor, viewer } = apparition;
  const index = g.visitor || 0,
    e = cast[index],
    s = e.hand;
  const t = opt.calm ? 0.21 : 0.52 - g.shock;
  const lunge = smooth01(t / 0.19),
    retreat = smooth01((t - 0.355) / 0.165);
  for (const actor of cast) actor.model.visible = actor === e;
  e.windup = Math.max(0, 0.24 - t);
  e.swing = t < 0.24 ? 0 : 0.63 - t;
  pose(e, 1.3 + t, viewer);
  const bones = e.model.children[0].skeleton.bones,
    head = bones[2];
  head.rotation.z += s * (0.42 * (1 - lunge) - 0.19 * lunge + 0.23 * retreat);
  head.rotation.y *= 0.46;
  head.rotation.x -= 0.09;
  bones[zombies[e.look][0].jaw].rotation.x += 0.145 * lunge;
  head.updateWorldMatrix(true, false);
  anchor.set(0, 0.18, 0.13).applyMatrix4(head.matrixWorld);
  const aspect = camera.aspect;
  lens.aspect = aspect;
  lens.fov = 49;
  lens.updateProjectionMatrix();
  const range = Math.max(1, 0.69 / aspect) * (0.302 + 0.68 * (1 - lunge) + 0.38 * retreat);
  lens.position.set(
    anchor.x + s * (0.33 * (1 - lunge) - 0.027 * lunge),
    anchor.y + 0.04 - 0.095 * retreat,
    anchor.z + range,
  );
  lens.lookAt(anchor);
  lens.rotateZ(s * 0.075 * (1 - lunge));
  blue.position.set(-s * 0.85, -0.57, 0.58);
  rim.position.set(s, 0.48, -0.37);
  blue.intensity = (1.84 + 0.86 * lunge) * (1 - 0.84 * retreat);
  renderer.clear();
  renderer.render(stage, lens);
}
