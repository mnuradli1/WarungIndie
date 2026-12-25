"use strict";
// Keys use the complete subtitle, including words left to text when a transmission drops out.
const voiceKeys = {
  "We can still hear you.": "film-09",
  "Mom's rice is still warm. I left a portion for her on the table at camp.": "npc2-reply",
  "Once you can hear each other, stop knocking. Mom needs to hear the other neighbors too.": "tape",
  "Come alone, Raka.": "studio",
  "31 children got on the bus. There are still 32 faces in the class photo. The last one's in the locker.":
    "teacher",
  "We hear you. We left some medicine for you. Cut the connection. Something's tracking your frequency!":
    "post",
  "Keep your distance. When she lowers her head, dodge the charge!": "alert3",
  "Shoot the Screamer as it inhales to stop it calling the others.": "alert4",
  "It's targeting you. Get out of the red circle!": "alert5",
  "Copying data. Stay by the server!": "alert-copy",
  "Signal locked. Hold the yellow circle!": "alert-hold",
  "Finish at Cikini Hospital first. I'll wait for your call.": "wait-mira",
  "Finish at Kota Tua first. I'll wait for your call.": "wait-ratih",
  "Dini didn't make it. We've closed that route.": "death0",
  "Iwan didn't make it. We've closed that route.": "death1",
  "Mrs. Yati didn't make it. We've closed that route.": "death2",
  "Seven minutes since Jakarta's phone network went dark.": "film-01",
  "Raka, if you can hear me, don't answer out loud.": "film-02",
  "Two knocks. My sister's alive.": "film-03",
  "Ambulance coming in. Count the passengers.": "film-04",
  "Doors closed. The serum's secure.": "film-05",
  "Seven steady pulses. The sample's still cold.": "film-06",
  "Dimas, listen. Someone's knocking on the outside.": "film-07",
  "Dimas is still waiting for an answer.": "film-08",
  "Two more knocks. This time from under the helicopter floor.": "film-10",
  "On the radio, just rain.": "film-11",
  "Play it backwards. That's a train door closing.": "film-12",
  "Dimas, don't get on. We're coming down.": "film-13",
  "Raka, I'm trapped in the ambulance with six patients. Get the transmitter at Bundaran HI online. I'm scared they'll hear my voice.":
    "radio-01",
  "If you can't speak, knock twice, Sari. Just like we did during the flood in Kampung Melayu.":
    "radio-02",
  "There's serum in the Cikini ER. Bring every vial. The bite on Dimas's hand is turning black.":
    "radio-03",
  "Seven vials? Sari, you only have six patients. Who else got bitten?": "radio-04",
  "Bring the serum to Gambir, Raka. Come alone. I'll wait on platform two.": "radio-05",
  "Platform two is empty. I can hear my sister taking a breath over the loudspeaker. Again. The exact same breath.":
    "radio-06",
  "I'm still in the ambulance! That voice in Pasar Baru is drawing them right to us. Make it stop!":
    "radio-07",
  "That's my voice. It's copying me. I need the outbreak records. The server fuse is at Depot 17.":
    "radio-08",
  "Yes, Raka. The seventh one's for me. Don't tell Mom yet.": "radio-09",
  "I've got the fuse. I'm heading to the City Archives in Kota Tua. I need to know what the first patient heard.":
    "radio-10",
  "The patient repeated the nurse's last sentence. Six hours later, he was still calling for her child.":
    "radio-11",
  "It started at Monas. Everything we say goes straight to their nest. Sari, can you hear me?":
    "radio-12",
  "We're behind a bus in Glodok. Something's pounding the pavement with its bare hands. Raka, the bus just moved.":
    "radio-13",
  "The road's clear. I'm heading to Harmoni. The second that third transmitter comes online, kill your mic.":
    "radio-14",
  "One flight left. The studio in Tanah Abang can send pickup coordinates or open a convoy route. Choose at the console.":
    "radio-15",
  "Two knocks on a steel door. When the floodwater rose, I'd knock back three times on the pipe. It meant wait for me.":
    "radio-16",
  "The Broodmother is blocking our approach to Monas. Take her down before we land.": "radio-17",
  "Don't tell Mom yet.": "radio-18",
  "The helicopter's north of the monument. Get aboard now. We'll take the serum to the lab.": "radio-19",
  "Raka, the seventh one's for me.": "radio-20",
  "Both channels are live. Bayu has the cold sample. Sari has the patients. Clear a path at Monas!":
    "radio-21",
  "Get all seven vials ready, Raka. I'll take the sample tube to the lab myself.": "radio-22",
  "Three knocks. I hear you, Raka! We're rolling. Clear the Broodmother out of Monas. We're right behind you.":
    "radio-23",
  "Dimas is still breathing. I'm turning at the end of the fence. Wait for me!": "radio-24",
  "Hold the pickup zone north of the monument for 15 seconds. Give the ambulance room to pull in.":
    "radio-25",
  "Hold the circle! The ambulance is almost there.": "radio-26",
  "See the red light up north? That's us, Raka!": "radio-27",
  "Raka, something knocked back three times. Disconnect the three-stripe panel. Leave mine connected.":
    "relay-01",
  "Raka? We lost power. Connect the two-stripe panel, quick!": "relay-02",
  "Raka? Raka? Raka? Raka?": "relay-03",
  "When the flood hit, Sari pulled me out from under a car. Now I'm the one with her ambulance keys. The fridge in the back is dead, Raka. Help me start the generator at the electrical shop.":
    "side1-offer",
  "Take my bow. It's quiet. Once the engine starts, guard the panel for nine seconds. The needle needs to get back to two.":
    "side1-clue",
  "The fridge is cold again. There's room for one small tube next to Sari's lunch. I'll save that spot for the doctor.":
    "side1-done",
  "I put Dimas in that ambulance. He was clutching his mother's sample tube the whole way. It wasn't until the doors closed that I saw his hands were empty.":
    "side2-offer",
  "The Conductor has the specimen bag strapped to his chest. Find him by the tracks after you get the serum. Look for one black line on the label. One, not seven.":
    "side2-clue",
  "That tube holds the original serum culture. Some cells are still alive. If Bayu can keep it cold, we can use all seven vials tonight.":
    "side2-done",
  "I was reading the names of the missing on air. At two, Mom called. She said she'd made it home. My mother died seven years ago. Seven. I still have the recording.":
    "side3-offer",
  "Once you've copied the archive, find the Broadcaster at the western crossroads. Throw a radio lure when it starts drawing in sound. I need that frequency to guide the lab team and the ambulance at the same time.":
    "side3-clue",
  "Both channels are clear. One for Sari, one for the lab. Choose Dual Broadcast at the studio. This time we decide who gets to speak.":
    "side3-done",
  "Raka, I'm Dini. Someone was calling me in Mom's voice. Can I come with you?": "npc1-line",
  "I'm at the tent now. If you find Iwan at the diner, tell him those two knocks were mine.":
    "npc1-reply",
  "I came to pick up Dini. Then something knocked from inside the fridge. Please, get me out of here.":
    "npc2-line",
  "I'm Dini's mother. My phone's back home, Raka. Why can I hear my own voice on the radio?":
    "npc3-line",
  "I'm at camp now, dear. The radio in the tent keeps calling my name.": "npc3-reply",
  "Raka, wait here…": "echo",
  "Three red lines on the road. Get between them!": "mira-alert",
  "Throw a lure when you see the purple wave. Or get at least twelve meters away.": "ratih-alert",
  "I'm drawing them onto the second channel. Now, Raka!": "ratih-dual",
  "All three of us are in the tent, Raka. Please turn off that radio. There's a fourth voice.": "family",
  "I heard an automatic door behind them. I've kept a copy.": "memory1",
  "Little one. Mom used to call me that too.": "memory2",
  "Find Mom's tape. Bring all three witnesses to the tent and broadcast on both channels.": "memory3",
  "“Raka, wait here…” [repeated]": "echo",
};
let talking = null,
  speakerRevision = 0,
  duckBus,
  voiceBus,
  placeSound = null;
const soundCache = new Map();
function voiceId(line) {
  if (line.includes(" · ") && typeof districtSites !== "undefined") {
    const site = districtSites.find((s) => line === s.name + " · " + s.hint);
    if (site) return "site-" + site.key;
  }
  if (Object.hasOwn(voiceKeys, line)) return voiceKeys[line];
  const words = line.includes(" · ")
    ? line.slice(line.indexOf(" · ") + 3)
    : line.includes("“")
      ? line.split("“")[1].split("”")[0]
      : line;
  return Object.hasOwn(voiceKeys, words) ? voiceKeys[words] : undefined;
}
function clipFor(id) {
  if (!audioCtx || !soundBank[id]) return Promise.resolve(null);
  if (soundCache.has(id)) {
    const cached = soundCache.get(id);
    soundCache.delete(id);
    soundCache.set(id, cached);
    return cached;
  }
  // No fetches. Decode only triggered sounds, coalesce concurrent requests.
  const p = audioCtx.decodeAudioData(decodeTrack(soundBank[id][0])).catch(() => null);
  soundCache.set(id, p);
  if (soundCache.size > (mobile ? 5 : 10)) soundCache.delete(soundCache.keys().next().value);
  return p;
}
function stopDialogue() {
  speakerRevision++;
  const old = talking;
  talking = null;
  if (old?.source) {
    const now = audioCtx.currentTime;
    old.level?.gain.setTargetAtTime(0, now, 0.009);
    old.source.stop(now + 0.04);
  }
  if (duckBus) duckBus.gain.setTargetAtTime(1, audioCtx.currentTime, 0.18);
  if (old?.btn?.isConnected) old.btn.textContent = "▶ Play voice";
}
function sayLine(line, btn) {
  const id = voiceId(line);
  return speak(id, line, btn);
}
function voiceCursor() {
  return talking?.source
    ? Math.max(
        0,
        (audioCtx.currentTime - talking.started) * talking.source.playbackRate.value +
          talking.offset -
          0.09,
      )
    : 0;
}
function saveRadio() {
  g.savedRadio = { s: talking.line, t: g.radio, offset: voiceCursor() };
}
function showRadio(s, t, offset = 0) {
  if (!offset) play("radiofx", 0.32, 0.93 + rnd() * 0.13);
  $("radio").textContent = s;
  const id = voiceId(s);
  g.radio = t;
  if (!soundBank[id] || !opt.speech || !opt.sound) return;
  g.radio = Math.max(t, (soundBank[id][1] - offset) * 1.08 + 0.2);
  speak(id, s, null, null, offset);
  if (talking) talking.transmission = true;
}
function radioTick() {
  if (talking?.actor) {
    const e = talking.actor,
      d = delta(e.x, e.z),
      now = audioCtx.currentTime;
    if (e.dead || !e.call || d > 22 || g.hiding) stopBorrowed(e);
    else if (talking.level) {
      if (talking.pan) talking.pan.pan.setTargetAtTime(terrorPan(e), now, 0.055);
      if (g.time >= (talking.nextUpdate || 0)) {
        talking.nextUpdate = g.time + 0.11;
        const clear = terrorClear(e, d);
        talking.filter.frequency.setTargetAtTime(clear ? 6100 : 1030, now, 0.065);
        talking.level.gain.setTargetAtTime(
          (clear ? 1.16 : 0.65) * clamp(1.25 - d / 21, 0.38, 1),
          now,
          0.06,
        );
        setText(
          "radio",
          (terrorPan(e) < 0 ? "◀  " : "▶  ") +
            (d > 9 ? "DISTANT" : "NEARBY") +
            "  ·  " +
            talking.line.split("  ·  ").at(-1),
        );
      }
    }
  }
  if (talking?.transmission) g.radio = Math.max(0.25, g.radio);
  if (!talking && g.broadcasts?.length) {
    const { s, t } = g.broadcasts.shift();
    showRadio(s, t);
  }
}
function playSequence(sequence) {
  const items = sequence.filter((id) => soundBank[id]);
  const next = () => {
    if (items.length) speak(items.shift(), "", null, next);
  };
  next();
}
async function speak(
  id,
  line = "",
  btn = null,
  onFinish = null,
  offset = 0,
  actor = null,
  panValue = 0,
) {
  stopDialogue();
  if (!audioCtx || !soundBank[id] || !opt.sound || !opt.speech || document.hidden) return;
  const ticket = speakerRevision,
    rec = (talking = { id, btn, line, actor, expires: performance.now() + 4000 });
  const buffer = await clipFor(id);
  if (ticket !== speakerRevision) return;
  if (!buffer || !opt.sound || !opt.speech || document.hidden) {
    stopDialogue();
    return;
  }
  const mimic = /^(93 FM|SCREAMER|BROODMOTHER) ·/.test(line);
  const radioVoice =
    mimic ||
    /^(SARI|PILOT|ARCHIVE 01|MIRA|DR. MIRA|RATIH|BAYU|CAMP|TEACHER) ·/.test(line) ||
    ["arrive", "evac", "wave", "surge", "rear", "final"].includes(id);
  const src = audioCtx.createBufferSource();
  src.buffer = buffer;
  rec.source = src;
  const hp = audioCtx.createBiquadFilter(),
    lp = audioCtx.createBiquadFilter(),
    level = (rec.level = audioCtx.createGain());
  hp.type = "highpass";
  hp.frequency.value = mimic ? 235 : radioVoice ? 155 : 75;
  lp.type = "lowpass";
  lp.frequency.value = mimic ? 2840 : radioVoice ? 6100 : 9800;
  src.connect(hp);
  hp.connect(lp);
  lp.connect(level);
  rec.filter = lp;
  if ((actor || panValue) && audioCtx.createStereoPanner) {
    rec.pan = audioCtx.createStereoPanner();
    rec.pan.pan.value = actor ? terrorPan(actor) : panValue;
    level.connect(rec.pan);
    rec.pan.connect(voiceBus);
  } else level.connect(voiceBus);
  if (mimic) {
    const delay = audioCtx.createDelay(0.24),
      ghost = audioCtx.createGain();
    delay.delayTime.value = 0.139;
    ghost.gain.value = 0.34;
    lp.connect(delay);
    delay.connect(ghost);
    if (audioCtx.createStereoPanner) {
      const pan = audioCtx.createStereoPanner();
      pan.pan.value = 0.68;
      ghost.connect(pan);
      pan.connect(level);
    } else ghost.connect(level);
    src.playbackRate.value = id === "radio-18" ? 0.8 : 0.938;
  }
  const now = audioCtx.currentTime;
  rec.offset = clamp(offset, 0, Math.max(0, buffer.duration - 0.05));
  rec.started = now;
  rec.until = now + (buffer.duration - rec.offset) / src.playbackRate.value;
  // Fall back to subtitles if the device stops advancing the audio clock or loses onended.
  rec.expires = performance.now() + (rec.until - now + 1.25) * 1000;
  level.gain.setValueAtTime(0, now);
  level.gain.linearRampToValueAtTime(radioVoice ? 1.17 : 1.08, now + 0.025);
  duckBus.gain.setTargetAtTime(state === "film" ? 0.32 : 0.52, now, 0.045);
  if (btn) btn.textContent = "■ Stop";
  src.onended = () => {
    if (ticket === speakerRevision) {
      rec.source = null;
      stopDialogue();
      onFinish?.();
    }
  };
  src.start(0, rec.offset);
}
function callout(id, rest = 15) {
  if (
    !g ||
    !opt.barks ||
    !opt.sound ||
    !opt.speech ||
    !soundBank[id] ||
    talking ||
    g.radio > 0 ||
    state !== "play" ||
    g.voiceAt > g.time
  )
    return;
  g.voiceAt = g.time + rest;
  speak(id);
}
// Both lines belong to this contact panel. A replaced or stopped source
// never invokes onFinish, even when its decode was still pending.
function playInterview(index, lines) {
  const ids = ["ask" + index, "reply" + index];
  if (!opt.sound || !opt.speech || !ids.every((id) => soundBank[id])) return;
  const paragraphs = $("panel").querySelectorAll(".testimony p");
  const playPart = (i) => {
    if (modal !== "contact" || !buttons[i].isConnected) return;
    if (talking?.btn === buttons[i]) return stopDialogue();
    initAudio();
    speak(ids[i], lines[i], buttons[i], i === 0 ? () => playPart(1) : null);
  };
  const buttons = Array.from(paragraphs, (p, i) => {
    const b = document.createElement("button");
    b.className = "playLine";
    b.textContent = "▶ Play voice";
    b.setAttribute("aria-label", i ? "Play or stop the answer" : "Play or stop the conversation");
    b.onclick = () => playPart(i);
    p.after(b);
    return b;
  });
  playPart(0);
}
function replayControls() {
  const logs = $("logs");
  if (!logs || !opt.speech || !opt.sound) return;
  for (const p of logs.querySelectorAll("p")) {
    const line = p.textContent;
    if (!soundBank[voiceId(line)]) continue;
    const btn = document.createElement("button");
    btn.className = "playLine";
    btn.textContent = "▶ Play voice";
    btn.onclick = () => {
      if (talking?.btn === btn) return stopDialogue();
      initAudio();
      sayLine(line, btn);
    };
    p.after(btn);
  }
}
function fadePlace() {
  const current = placeSound;
  placeSound = null;
  if (!current?.source) return;
  const now = audioCtx.currentTime;
  current.gain.gain.setTargetAtTime(0, now, 0.08);
  current.source.stop(now + 0.4);
}
// Only one location bed is active. A nearby generator takes precedence.
const districtSounds = {
  mrt: "tunnel",
  rs: "ward",
  mini: "freezer",
  mal: "atrium",
  apartemen: "flats",
  gang: "alley",
  loket: "station",
  sekolah: "classroom",
  masjid: "shelter",
  spbu: "pump",
};
const placeVolumes = {
  tunnel: 0.39,
  ward: 0.17,
  storm: 0.29,
  roofwind: 0.14,
  freezer: 0.21,
  classroom: 0.31,
  shelter: 0.23,
  alley: 0.24,
  flats: 0.34,
  station: 0.23,
  pump: 0.29,
  atrium: 0.26,
};
function locationAudio() {
  if (!opt.sound || !opt.environ || state !== "play" || !audioCtx || document.hidden) return;
  const key = districtNow?.key;
  const distance = g.generator > 0 ? delta(60, 100) : Infinity;
  const roof = g.y >= deckHeight && !g.climbing && key !== "apartemen" && key !== "mal";
  const id = g.hiding
    ? null
    : distance < 16
      ? "diesel"
      : roof
        ? "roofwind"
        : districtSounds[key] || (!g.room ? "storm" : null);
  if (placeSound && placeSound.id !== id) fadePlace();
  if (!id || !soundBank[id]) return;
  if (placeSound) {
    if (id === "diesel" && placeSound.source) {
      const now = audioCtx.currentTime;
      placeSound.gain.gain.setTargetAtTime(0.39 * (1 - distance / 16), now, 0.09);
      const angle = g.yaw - Math.atan2(g.x - 60, g.z - 100);
      placeSound.pan?.pan.setTargetAtTime(0.76 * Math.sin(angle) * Math.min(1, distance / 2), now, 0.08);
    }
    return;
  }
  if (g.ambienceAt?.[id] > g.time) return;
  const entry = (placeSound = { id });
  clipFor(id).then((buffer) => {
    if (placeSound !== entry) return;
    if (!buffer || state !== "play" || !opt.sound || !opt.environ || document.hidden) {
      fadePlace();
      return;
    }
    const src = (entry.source = audioCtx.createBufferSource()),
      gain = (entry.gain = audioCtx.createGain());
    src.buffer = buffer;
    src.connect(gain);
    const engine = id === "diesel";
    if (engine && audioCtx.createStereoPanner) {
      entry.pan = audioCtx.createStereoPanner();
      gain.connect(entry.pan);
      entry.pan.connect(duckBus);
    } else gain.connect(duckBus);
    gain.gain.value = 0;
    gain.gain.setTargetAtTime(
      engine ? 0.39 * (1 - distance / 16) : placeVolumes[id],
      audioCtx.currentTime,
      0.05,
    );
    if (engine) {
      src.loop = true;
      src.loopStart = 0.63;
      src.loopEnd = buffer.duration - 0.68;
    } else {
      const wait =
        id === "storm"
          ? 34 + Math.random() * 48
          : id === "tunnel" || id === "ward"
            ? 4 + Math.random() * 11
            : 16 + Math.random() * 21;
      (g.ambienceAt ??= {})[id] = g.time + buffer.duration + wait;
    }
    src.onended = () => {
      if (placeSound === entry) placeSound = null;
    };
    src.start();
  });
}
function objectSound(id, amount, pan, rate) {
  if (!opt.environ || !soundBank[id]) return false;
  detailSound(id, amount, pan, rate);
  return true;
}
async function detailSound(id, amount = 1, pan = 0, rate = 1) {
  if (!opt.sound || !opt.environ || !soundBank[id] || !audioCtx || document.hidden) return;
  const game = g;
  const b = await clipFor(id);
  if (!b || g !== game || document.hidden || !opt.sound || !opt.environ || state === "menu") return;
  const src = audioCtx.createBufferSource(),
    vol = audioCtx.createGain();
  src.buffer = b;
  src.playbackRate.value = rate;
  src.connect(vol);
  vol.gain.value = amount;
  if (pan && audioCtx.createStereoPanner) {
    const stereo = audioCtx.createStereoPanner();
    stereo.pan.value = clamp(pan, -1, 1);
    vol.connect(stereo);
    stereo.connect(duckBus);
  } else vol.connect(duckBus);
  if (window.playInRoom && state === "play") vol.connect(roomSend);
  src.start();
}
