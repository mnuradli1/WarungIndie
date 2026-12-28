"use strict";
// Gambir uses two physical receivers. The code, never the compass, identifies Sari.
const receivers = [
  { x: 114.6, z: 0, name: "A" },
  { x: 125.4, z: 0, name: "B" },
];
const campPerks = [
  "Dini flags copied voices and identifies a safe signal at Gambir.",
  "Iwan opens a shortcut and rigs a spare lure for when you’re cornered.",
  "Mrs. Yati packs a trauma kit that saves you from one fatal hit.",
];
function resetFrequency(cp) {
  const f = cp?.field;
  g.field.channel = f?.channel ?? (rnd() < 0.5 ? 0 : 1);
  g.field.rescueUsed = f?.rescueUsed || 0;
  g.field.heard = f?.heard || 0;
  g.field.deceived = !!f?.deceived;
  g.field.traced = !!f?.traced;
  g.field.answer = !!f?.answer;
  g.field.intercept = f?.intercept || 0;
  g.field.shutterHelp = !!f?.shutterHelp;
  g.echoSource=null;
  g.echoReady=0;
  g.field.reversals=f?.reversals||0;
  g.field.cuts=f?.cuts||0;
  g.echoTaught=!!g.field.reversals;
  g.mimicAt = 0;
  g.interference = null;
  g.supportClock = 0;
  g.remindControls = false;
  g.coldOpen = !cp && !arcadeMode();
  if (g.coldOpen) g.spawn = 11;
}
function stationActive() {
  return g.stage === 2 && !arcadeMode();
}
function receiverHere() {
  if (g.interference) return -1;
  if (!stationActive() || g.hiding || g.climbing || g.y > 1.4) return -1;
  return receivers.findIndex((p) => delta(p.x, p.z) < 2.85);
}
function receiverGuide() {
  if (!stationActive() || delta(120, 0) > 17) return null;
  const h = g.field.heard;
  if (h === 1 || h === 2) return receivers[h === 1 ? 1 : 0];
  return receivers[delta(114.6, 0) < delta(125.4, 0) ? 0 : 1];
}
function receiverOrder() {
  const f = g.field,
    i = receiverHere();
  if (g.interference)
    return "Kill the Mimic or retreat " + Math.max(1, Math.ceil(14 - delta(120, 0))) + " m";
  if (i >= 0) return (mobile ? "Tap" : "G ·") + " Listen " + receivers[i].name;
  if (delta(120, 0) > 17) return "Find the two receivers";
  return !f.heard
    ? "Listen at A and B"
    : f.heard === 3
      ? "Pick a voice · A or B"
      : "Find receiver " + (f.heard === 1 ? "B" : "A");
}
function knockLesson() {
  state = "paused";
  suspend();
  let count = 0;
  const knock = () => {
    if (count >= 3) return;
    play("knock", 0.85, 0.98 + count * 0.039);
    document.querySelectorAll("#outgoing i")[count++].classList.add("live");
    if (count === 3) {
      g.field.answer = true;
      resumeGame();
      g.safe = Math.max(g.safe, 1.6);
      note("Three back · Sari is still there", 2.3);
    }
  };
  dialog(
    "pipe",
    "Two knocks",
    "Bundaran HI   /   Live line",
    '<p>During the flood, Sari tapped the water pipe twice to say she was alive. I tapped three times to tell her to wait.</p><div class="receiver"><small>SARI　 /　 TWO KNOCKS</small><div class="pulses" id="incoming"><i></i><i></i></div><small>RAKA　 /　 THREE BACK</small><div class="pulses" id="outgoing"><i></i><i></i><i></i></div></div>',
    [["Knock on the pipe", knock]],
    false,
  );
  pulseLine(2, 0);
}
function pulseLine(n, pan) {
  const group = $("incoming");
  const serial = (group.dataset.seq = String(Number(group.dataset.seq || 0) + 1));
  for (const dot of group.children) dot.classList.remove("live");
  for (let j = 0; j < n; j++)
    setTimeout(
      () => {
        if (!group.isConnected || document.hidden || group.dataset.seq !== serial) return;
        group.children[j].classList.add("live");
        play("knock", 0.84, 0.93, false, 0, pan);
      },
      140 + 420 * j + (j === 2 ? 250 : 0),
    );
}
function listenAt(i) {
  const f = g.field;
  if (state === "play") {
    state = "paused";
    suspend();
  }
  f.heard |= 1 << i;
  const all = f.heard === 3,
    station = receivers[i];
  const n = i === f.channel ? 2 : 3;
  const line = "Raka, if you can hear me, don't answer out loud.";
  const replay = () => {
    pulseLine(n, i ? 0.52 : -0.52);
    speak("film-02", "SARI · " + line, null, null, 0, null, i ? 0.52 : -0.52);
  };
  const comparison = all
    ? '<p class="comparison">A　' +
      (f.channel === 0 ? "● ●" : "● ●　●") +
      "　　 B　" +
      (f.channel === 1 ? "● ●" : "● ●　●") +
      "</p>"
    : "";
  const tip = f.deceived
    ? "The third knock came from the platform. Follow the pair."
    : f.saved[0]
      ? "Dini checked the tape. The last knock on " +
        receivers[1 - f.channel].name +
        " is a copy of your reply."
      : "Sari tapped twice. Only Raka answered three times.";
  const choices = all
    ? [
        ["Trust A", () => tune(0)],
        ["Trust B", () => tune(1)],
        ["Replay " + station.name, replay],
        ["Monitor " + receivers[1 - i].name, () => listenAt(1 - i)],
      ]
    : [
        ["Go to receiver " + receivers[1 - i].name, resumeGame],
        ["Replay " + station.name, replay],
      ];
  dialog(
    "tune",
    "Receiver " + station.name,
    "Gambir   /   Platform 02",
    '<div class="receiver"><small>INCOMING　 /　 93 FM</small><p>“' +
      line +
      '”</p><div class="pulses" id="incoming"><i></i><i></i><i></i></div></div>' +
      comparison +
      (all
        ? '<details class="archive" ' +
          (f.deceived || f.saved[0] ? "open" : "") +
          "><summary>" +
          (f.saved[0] ? "Dini’s warning" : "Recall the flood code") +
          "</summary><p>" +
          tip +
          "</p></details>"
        : "<p>Same voice on both lines. Check the other receiver before answering.</p>"),
    choices,
  );
  if (all) {
    const buttons = $("panel").querySelectorAll("button");
    for (let k = 0; k < 2; k++) buttons[k].className = "trust";
  }
  replay();
}
function tune(i) {
  const f = g.field;
  resumeGame();
  if (i !== f.channel) {
    f.deceived = true;
    const p = receivers[i];
    if (terrorCapacity()) {
      const e = terrorSpawn("peniru", p.x, -4);
      e.trick = 0.05;
      g.interference = e;
      if (talking?.transmission) saveRadio();
      stopDialogue();
      g.radio = 0;
      g.mimicAt = 0;
      e.repeating = true;
    }
    if (terrorCapacity()) spawn(true, 1);
    g.safe = Math.max(g.safe, 1.9);
    g.spawn = 6;
    note("The impostor is jamming both lines", 2.2);
    play("stalker", 0.69, 0.78, false, 0, i ? 0.6 : -0.6);
    return;
  }
  f.traced = true;
  signal(3);
  advance();
  g.safe = 3.5;
  g.spawn = 10;
  director.quiet = 8;
  g.pendingProof = true;
}
// A reversed call uses the Mimic as a live transmitter. Keep the recorder,
// story broadcasts and the two station receivers on independent paths.
function echoTarget() {
  if(g.hiding || g.climbing || g.shock || g.knocks || g.relay || g.decoy || g.coldOpen ||
     g.interference || g.sheltered || (stationActive() && delta(120,0)<18)) return null;
  let nearest=null, range=16;
  for(const e of enemies){
    if(e.terror!=="peniru" || e.dead || e.sleep || e.stagger || e.windup || e.swing>.14 ||
       e.wound>0 || e.fuse || Math.abs(e.floor-g.y)>1.45)continue;
    const d=delta(e.x,e.z);
    if(d<=2 || d>16)continue;
    if(e.call) return e;
    if(d<=range && terrorClear(e,d)){nearest=e;range=d;}
  }
  return nearest;
}
function echoBusy(e){
  return !!(g.broadcasts.length || (talking && talking.actor!==e) || (g.radio && !e.call));
}
function throatCatch(e, previous) {
  if (previous > .85 && cutWindow(e)) foley("catch",.62,terrorPan(e)*.85,1);
}
function cutWindow(e) {
  return !!e && !g.echoSource && e.call > 0 && e.call <= .85 && g.voiceActor === e;
}
function reverseCall(){
  if(state!=="play") return;
  if(g.echoSource || g.echoReady>g.time) return note("Echo recharging",1);
  const e=echoTarget();
  if(!e) return note("No Mimic in range",1.2);
  if(echoBusy(e)) return note("Radio in use",1.2);
  const d=delta(e.x,e.z);
  play("radiofx",.46,.73);
  const cut = cutWindow(e);
  if(!e.call) borrowedCall(e,d,true);
  // Catch an existing call even just before its scream. Tail noise keeps
  // the diversion alive after the line ends without replaying the voice.
  e.call=Math.max(kit().reply==="bell" ? 6.5 : 4.5,e.call);
  e.echoEnd=g.time+e.call;
  g.echoSource=e;
  g.field.reversals++;
  g.echoReady=g.time+(slipCount()>=5 ? 18 : 22) * (cut ? .5 : 1);
  if (cut) {
    g.field.cuts = (g.field.cuts || 0) + 1;
    pulsePad(.24, .52, 110);
    foley("relay", .52, 0, 1.34);
  }
  g.mimicAt=g.time+14;
  e.trick=19;
  e.traceX=g.x; e.traceZ=g.z;
  e.trail=3;
  note(claimShortcut() ? "Signal copied · pickup now takes 7 s" : cut ? "Clean cut · half recharge" : "Echo reversed · move away quietly",2.1);
}
function echoHint(cut) {
  const action = controller.used ? "LT + →" : mobile ? (cut ? "Tap Cut!" : "Tap Echo") : "Y";
  return action + (cut ? " · half recharge" : " · lure them to the voice");
}
function echoHud(){
  const btn=$("echo"), e=g.echoSource || echoTarget();
  if(btn.hidden!==!e)btn.hidden=!e;
  if(!e)return;
  const active=g.echoSource===e, wait=Math.ceil(g.echoReady-g.time);
  const busy=!active && echoBusy(e);
  const windowOpen = !busy && wait <= 0 && cutWindow(e);
  if (!busy && !active && wait <= 0 && state === "play" &&
      ((!g.echoTaught && !g.message) || (windowOpen && g.message && $("notice").textContent === g.echoLesson))) {
    g.echoTaught = true;
    g.echoLesson = windowOpen ? null : echoHint(false);
    note(echoHint(windowOpen), windowOpen ? e.call : 2.35);
  }
  if (windowOpen) btn.style.setProperty("--cut", Math.ceil(e.call * 24) / 21);
  btn.classList.toggle("cut", windowOpen);
  const label=windowOpen ? (controller.used?"LT+→ ":mobile?"":"Y · ")+"Cut!" : active?"Live "+Math.ceil(e.call)+"s":wait>0?"Echo "+wait:busy?"Busy":
    (controller.used?"LT+→ ":mobile?"":"Y · ")+"Echo";
  setText("echo",label);
  btn.classList.toggle("live",active);
  const disabled=active||wait>0||busy;
  if(btn.disabled!==disabled)btn.disabled=disabled;
}
function echoTick(){
  const e=g.echoSource;
  if(!e)return;
  if(e.dead || !e.call || !enemies.includes(e) || g.hiding || g.decoy || g.interference ||
     g.sheltered || delta(e.x,e.z)>22 || (stationActive() && delta(120,0)<18)){
    stopBorrowed(e);
    return;
  }
  if(e.echoEnd<=g.time){stopBorrowed(e);return;}
  if(Math.floor(e.call*2)!==e.echoPulse){
    e.echoPulse=Math.floor(e.call*2);
    play("radiofx",.1,.88,false,0,terrorPan(e),.07);
  }
}
function echoPull(e,d){
  const source=g.echoSource;
  if(!source || source.dead || !source.call || e===source || e.type>=3 || e.terror==="sarang" ||
     e.terror==="peniru" || e.terror==="pengintai" || e.charge || e.gather || e.windup || e.swing>.14 ||
     e.fuse || e.ascent || e.leap || e.tell || e.stagger || e.wound>0 || d<1.9 ||
     Math.abs(e.floor-source.floor)>1.2)return false;
  return soundRoute(e,source,13);
}
function stopBorrowed(e) {
  if(g.echoSource===e) g.echoSource=null;
  // Muted subtitles have no associated Web Audio source.
  if(!talking && e.callWords && $("radio").textContent.endsWith(e.callWords))g.radio=0;
  e.callWords=null;
  if (talking?.actor === e) {
    stopDialogue();
    g.radio = 0;
  }
  e.call = 0;
}
function voiceCaption(e, d) {
  const angle = g.yaw - Math.atan2(g.x - e.x, g.z - e.z);
  const side = Math.sin(angle);
  const bearing = Math.abs(side) > .43 ? (side < 0 ? "◀" : "▶") :
    Math.cos(angle) > 0 ? "AHEAD" : "BEHIND";
  return bearing + (d > 9 ? "  DISTANT" : "  NEARBY") + "  ·  " + e.callWords;
}
// Keep captions attached to the actor, even when speech is turned off.
function followVoice() {
  const e = g.voiceActor;
  if (!e) return;
  if (!e.call || e.dead || !g.radio || !e.callWords) {
    g.voiceActor = null;
    return;
  }
  if (g.voiceCheck > g.time) return;
  g.voiceCheck = g.time + .11;
  if ($("radio").textContent.endsWith(e.callWords))
    setText("radio", voiceCaption(e, delta(e.x, e.z)));
}
function borrowedCall(e, d, forced=false) {
  const f = g.field;
  // Match the available voices to story progress and people the player saved.
  const pool = [
    ["echo", "Raka, wait here…"],
    ["film-02", "Raka, if you can hear me, don't answer out loud."],
  ];
  if (g.stage > 1)
    pool.push(["radio-04", "Seven vials? Sari, you only have six patients. Who else got bitten?"]);
  for (const n of neighbors)
    if (f.saved[n.id]) pool.push(["wound" + n.id, "Please. I can't run anymore."]);
  const learned=!forced && f.night && learnedVoice(f);
  const [id, words] = learned || (forced ? pool[1] : e.repeating && pool[2] ? pool[2] : pool[f.intercept % pool.length]);
  f.intercept++;
  e.repeating = false;
  e.call = Math.max(2.75, (soundBank[id]?.[1] || 2) + 0.55);
  e.trick = 18;
  g.mimicAt = g.time + 11;
  e.spitting = 0.7;
  e.callWords = words;
  g.voiceActor = e;
  g.voiceCheck = 0;
  const line = voiceCaption(e, d);
  setText("radio", line);
  g.radio = e.call;
  speak(id, line, null, null, 0, e);
  if (f.saved[0]) note("Dini’s voice check · copied signal", 2.5);
}
function frequencyTick() {
  echoTick();
  followVoice();
  if (g.interference && (g.interference.dead || g.hiding || delta(120, 0) >= 14)) {
    stopBorrowed(g.interference);
    g.interference = null;
    note("Signal clear · retune at either receiver", 2.1);
    if (g.savedRadio) {
      g.broadcasts.unshift(g.savedRadio);
      delete g.savedRadio;
    }
  }
  if (g.coldOpen && g.time > 2.4 && !g.glassKnock) {
    g.glassKnock = true;
    play("knock", 0.57, 0.69, false, 0, -0.7, 0.5, true);
  }
  if (g.time >= g.supportClock) {
    g.supportClock = g.time + 0.34;
    campAssist();
  }
  if (g.coldOpen && (g.time >= 8.5 || g.z < 111 || g.fire > 0 || g.noise > 8)) {
    g.coldOpen = false;
    g.remindControls = true;
    // The first figure stays up the street until Raka approaches or makes noise.
    if (g.z >= 111 && Math.abs(g.x) < 9 && terrorCapacity()) enemy(1.7, 103, survivalPace() ? 0 : 1);
  }
  if (
    g.remindControls &&
    !g.radio &&
    !talking &&
    !g.message &&
    !g.ambush &&
    !enemies.some((e) => !e.dead && delta(e.x, e.z) < 10)
  ) {
    g.remindControls = false;
    note(mobile ? "Tap the objective for details" : "L  /  Mission briefing", 2.4);
  }
  if (g.pendingProof && state === "play" && !g.message) {
    g.pendingProof = false;
    note("Sari’s line secured · patrol diverted", 2.5);
  }
  const f = g.field;
  if (
    f.saved[1] &&
    g.time >= (g.retryLure || 0) &&
    !(f.rescueUsed & 2) &&
    g.hp < 43 &&
    !g.decoy &&
    enemies.filter((e) => !e.dead && e.type < 3 && delta(e.x, e.z) < 8).length >= 2
  ) {
    if (g.hiding || g.climbing || g.knocks) return;
    const prev = g.decoyCD;
    g.decoyCD = 0;
    decoy();
    if (!g.decoy) {
      g.decoyCD = prev;
      g.retryLure = g.time + 1.5;
      return;
    }
    f.rescueUsed |= 2;
    note("Iwan triggered the spare lure", 2);
  }
}
function keepAlive() {
  const f = g.field;
  if (g.hp > 0 || !f.saved[2] || f.rescueUsed & 4) return;
  f.rescueUsed |= 4;
  g.hp = 35;
  g.safe = 3;
  g.pain = 0.12;
  note("Mrs. Yati’s trauma kit · back on your feet", 3);
  play("reload", 0.55, 0.9);
}
function signalLog() {
  const f = g.field;
  if (arcadeMode()) return "";
  let log = f.answer ? "Two from Sari. Three from me. Wait for me." : "";
  if (f.traced)
    log +=
      " At Gambir I " +
      (f.deceived
        ? "followed the false call first. It knew my voice."
        : "recognized her signal before it could draw the pack.");
  if (f.shutterHelp) log += " Iwan opened a shortcut for me.";
  if (f.reversals) log += " I keyed the radio. It answered in Sari’s voice. For once they went after her voice instead of mine.";
  if (f.intercept) log += " Copied voices heard in the city · " + f.intercept;
  return log ? "<section><small>RAKA　/　FIELD NOTES</small><p>" + log + "</p></section>" : "";
}
// One short amplitude sample per visible speaking jaw. No extra audio copies.
function borrowedJaw(e, t) {
  if (talking?.actor !== e || !talking.source) return 0.12 + 0.073 * Math.sin(t * 17);
  const b = talking.source.buffer,
    pcm = b.getChannelData(0);
  const cursor = Math.max(0, Math.floor((audioCtx.currentTime - talking.started) * b.sampleRate));
  let sum = 0;
  for (let n = 0; n < 256 && cursor + n < pcm.length; n += 8) sum += Math.abs(pcm[cursor + n]);
  return 0.092 + Math.min(0.39, sum * 0.13);
}
function campAssist() {
  const f = g.field;
  if (!f.saved[1] || f.shutterHelp || g.y > 1.5 || g.hiding || arcadeMode() || g.stage >= 9) return;
  const dest = travelTarget();
  if (!dest.room || roomAt(g.x, g.z) || delta(dest.x, dest.z) > 26) return;
  // The nearest steel shutter only. Never remove a barricade the player built.
  const a = gates.find(
    (a) =>
      !a.glass &&
      !a.open &&
      a.b.x === dest.x &&
      a.b.z === dest.z &&
      delta(a.x, a.z) < 10 &&
      !movingGates.has(a) &&
      !kit().boards[a.b.id],
  );
  if (!a) return;
  toggleGate(a);
  f.shutterHelp = true;
  note("Iwan opened the side shutter", 2.6);
}
