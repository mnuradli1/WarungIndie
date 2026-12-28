"use strict";
// Radio 03 is an optional case. A signal can never replace the real mission log.
let practiceShift = false;
Object.assign(badges, {
  twinPhoto: ["Double Negative", "Identify the voice behind a borrowed face."],
  secondBreath: ["A Gate for Two", "Bring two keepers home."],
  oldBoots: [
    "One Step Too Late",
    "Find your footprints from the night before.",
  ],
});
const signalClock = { x: -20, z: 60 },
  signalCamera = { x: -20, z: 46 },
  signalCabin = { x: -20, z: 20 };
function dispatchState() {
  return (run.dispatch ??= { stage: 0, real: Math.random() < 0.5 ? 0 : 1 });
}
function signalGoal() {
  const a = dispatchState();
  if (a.stage === 0) return [signalClock, "Ticket booth clock"];
  if (a.stage === 1) return [signalCamera, "Photo line"];
  if (a.stage === 2) return [signalCabin, "Deer post"];
  run.pin = "main";
  return objective();
}
function signalAction() {
  return [
    "Answer the radio",
    "Photograph the twins",
    "Choose a safe route",
    "Return to the Book",
  ][dispatchState().stage];
}
function signalTravel() {
  run.pin = "signal";
  resume();
  notify(signalAction() + " · " + signalGoal()[1]);
}
function dispatchBook() {
  const a = dispatchState();
  const desc = [
    "Frequency 03 is live. A ticket clerk is calling from the big clock at the south junction.",
    "Two people are wearing Sari’s uniform. Stand on the photo line and aim north. The double never blinks. The camera will catch its eyes glowing.",
    "Sari found Damar. They need someone at the deer post to open an escape route.",
    a.lost
      ? "Someone switched off the radio. You hear footsteps on the other side of the door."
      : a.both
        ? "Sari and Damar made it to the south gate."
        : "Only Sari reached the gate.",
  ];
  const options = [];
  if (a.steps?.length) options.push(["REPLAY LAST TRAIL", playWalk]);
  if (a.unlocked && !a.lost && a.stage >= 2)
    options.push([
      "TRACK MIRROR",
      () => {
        run.pin = "silver";
        resume();
      },
    ]);
  if (a.stage < 3) options.push(["TRACK SIGNAL", signalTravel]);
  if (a.cache)
    options.push([
      "TRACK OLD TRAIL",
      () => {
        run.pin = "trace9";
        resume();
      },
    ]);
  options.push(["BACK", () => journal()]);
  sheet(
    "CHANNEL 03  /  " + a.stage + " OF 3",
    "The Stopped Clock",
    "<p>" +
      desc[a.stage] +
      "</p>" +
      (a.picture && /^data:image\/jpeg;base64,[A-Za-z0-9+\/=]+$/.test(a.picture)
        ? '<img style="max-width:100%;max-height:24vh" src="' + a.picture + '">'
        : "") +
      (a.cache
        ? "<p>Your bag from the last shift is still there. Pick it up to recover supplies.</p>"
        : ""),
    options,
    () => journal(),
  );
  if (!a.stage) ambience.speak("sCall", true);
}
function signalSet(n) {
  const a = dispatchState();
  a.stage = n;
  run.pin = n < 3 ? "signal" : "main";
  grace = Math.max(grace, 8);
  saveShift(true);
  resume();
}
function dispatchAct() {
  const a = dispatchState();
  if (silverAction()) return true;
  if (a.cache && distance(p, a.cache) < 2.8) {
    delete a.cache;
    if (run.pin === "trace9") run.pin = "main";
    run.bag.cell = Math.min(100, run.bag.cell + 24);
    run.bag.flares++;
    earn("oldBoots");
    saveShift(true);
    notify("Old bag · +1 flare and flashlight charge");
    return true;
  }
  if (run.pin !== "signal") return false;
  if (a.stage === 0 && distance(p, signalClock) < 3) {
    sheet(
      "RADIO 03   /   SARI",
      "Two voices",
      "<p>“Is anyone there? Can you hear me?”</p><p>Two voices answer in unison. The clock above the ticket booth stops. Ratri always said, “When in doubt, look through the camera.”</p>",
      [
        [
          "ASK THEM TO HOLD STILL",
          () => {
            signalSet(1);
            notify("Go to the photo line. Face north, frame both figures and press PHOTO.", 6);
          },
        ],
        [
          "LEAVE THE BOOTH",
          () => {
            a.lost = true;
            signalSet(3);
          },
        ],
        ["LATER", resume],
      ],
    );
    ambience.speak("sCall", true);
    return true;
  }
  if (a.stage === 1 && distance(p, signalCamera) < 3) {
    yaw = 0;
    pitch = -0.055;
    notify("Shot lined up. Press PHOTO.");
    return true;
  }
  if (a.stage === 2 && distance(p, signalCabin) < 3) {
    const free = run.route?.choices?.[0] === "korban";
    const both = () => {
      if (!free && !run.bag.flares) return notify("Look for a flare in a crate.");
      if (!free) run.bag.flares--;
      a.both = true;
      earn("secondBreath");
      signalSet(3);
      notify("Two whistles from the gate. They made it.");
    };
    const options = [];
    if (free || run.bag.flares)
      options.push([free ? "CALL FOR HELP" : "USE ONE FLARE", both]);
    options.push(
      [
        "CLEAR SARI’S ROUTE",
        () => {
          signalSet(3);
          notify("Sari got out. Damar’s radio is still on.");
        },
      ],
      ["FIND SUPPLIES", resume],
    );
    sheet(
      "RADIO 03  /  EVACUATION",
      "The Second Whistle",
      "<p>Sari waits by the fence. Damar is stranded beyond the lights. " +
        (free
          ? "The keeper you helped has a spare light."
          : "One flare can guide them both. Flares left · " +
            run.bag.flares +
            ".") +
        "</p>",
      options,
    );
    return true;
  }
  return false;
}
function alignedSignal() {
  return (
    distance(p, signalCamera) < 2.75 &&
    Math.cos(yaw) > 0.993 &&
    Math.abs(pitch + 0.055) < 0.19
  );
}
function dispatchPhoto() {
  const a = dispatchState();
  if (
    run.pin !== "signal" ||
    a.stage !== 1 ||
    enclosure ||
    distance(p, signalCamera) > 12
  )
    return false;
  if (!alignedSignal()) {
    notify("Approach the photo line, face north and level the camera.");
    return true;
  }
  const img = document.createElement("canvas"),
    src = renderer.domElement;
  img.width = 420;
  img.height = Math.round((420 * src.height) / src.width);
  const ctx = img.getContext("2d");
  dispatchFrame(clock, false);
  cinema17.draw();
  ctx.filter = "saturate(.2) contrast(1.24) sepia(.35)";
  ctx.drawImage(src, 0, 0, img.width, img.height);
  ctx.filter = "none";
  for (let i = 0; i < 2; i++) {
    const point = new T.Vector3(-20 + (i ? 1 : -1) * 0.86, 1.58, 40).project(
      cam,
    );
    const x = ((point.x + 1) * img.width) / 2,
      y = ((1 - point.y) * img.height) / 2;
    ctx.strokeStyle = i === a.real ? "#ddd5bc" : "#ff653d";
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.arc(x, y, Math.max(10, img.height * 0.034), 0, Math.PI * 2);
    ctx.stroke();
    if (i !== a.real) {
      ctx.fillStyle = "#ffb781";
      ctx.fillRect(x - 4, y - 1, 8, 3);
    }
  }
  a.picture = img.toDataURL("image/jpeg", 0.72);
  sfx("click");
  const select = (i) => {
    if (i !== a.real) {
      a.lost = true;
      signalSet(3);
      fright(0, 0.65);
      notify("The one who stepped out of the photo never blinked.", 5);
      return;
    }
    a.unlocked = true;
    earn("twinPhoto");
    signalSet(2);
    notify(
      "The real Sari · Open the route at the deer post. Mirror unlocked in Log → Radio 03.",
      6,
    );
  };
  sheet(
    "LAST PHOTO  /  01.57",
    "Who do you trust?",
    '<img style="display:block;max-height:33vh;max-width:100%;margin:auto" src="' +
      a.picture +
      '"><p>In the flash, you remember Ratri closing her eyes as she laughed. Only the double’s eyes glow red.</p>',
    [
      ["SARI ON THE LEFT", () => select(0)],
      ["SARI ON THE RIGHT", () => select(1)],
      ["AIM AGAIN", resume],
    ],
  );
  ambience.speak("sWait", true);
  return true;
}
function recordLastWalk() {
  dispatchState().steps = lastRoute.slice();
  lastRoute = [];
  const a = dispatchState();
  if (!inRide() && run.route?.mode !== "permadeath")
    a.cache = { x: p.x, z: p.z, angle: yaw, t: Math.floor(time) };
}
function dispatchEpilogue() {
  const a = run.dispatch;
  if (!a || a.stage !== 3) return "";
  return (
    "<p><b>06.12 · Channel 03</b><br>" +
    (a.lost
      ? "Sari’s signature is still wet in the guest book. The clock above the ticket booth starts running backward."
      : a.both
        ? "Sari keeps the last two tickets. Damar finally fixes the clock. This time, the hands move past two."
        : "Sari sits on the bus steps. From the empty seat beside her comes the sound of Damar’s whistle.") +
    "</p>"
  );
}
function dispatchTick(dt) {
  recordSteps();
  radioHaunt();
  if (mode !== "play") return;
  if (silverNear())
    readout17.hint = usePrompt17() + " · MIRROR 017";
  const a = dispatchState();
  if (a.cache && distance(p, a.cache) < 2.8)
    readout17.hint = usePrompt17() + " · OLD BAG";
  if (run.pin === "signal" && a.stage < 3) {
    const d = distance(p, signalGoal()[0]);
    if (d < 2.8)
      readout17.hint =
        a.stage === 1
          ? alignedSignal()
            ? (mobile&&!pad17.using?"PHOTO":"["+control17("KeyF")+"] TAKE PHOTO")
            : control17("KeyE") + " · FACE NORTH"
          : usePrompt17() + " · " + signalAction();
    if (a.stage === 1 && d < 9 && !a.whispered) {
      a.whispered = true;
      ambience.speak("sHelp", true);
      notify("Sari • Please... don't leave me.");
    }
  } else if (
    !a.invited &&
    time > 42 &&
    campaignNight() !== -2 &&
    !enclosure &&
    !hidden &&
    !bossActive() &&
    !ambience.duck() &&
    scare <= 0 &&
    !a.stage
  ) {
    a.invited = true;
    notify("Sari • Is anyone there? Can you hear me?   Log → Radio 03", 6);
    ambience.speak("sCall", true);
  }
}

let signalSetPieces;
function buildSignal() {
  const material = new Map(),
    sphere = new T.SphereGeometry(1, 12, 9),
    cube = new T.BoxGeometry();
  function part(parent, col, x, y, z, w, h, d, round = true) {
    if (!material.has(col))
      material.set(col, new T.MeshPhongMaterial({ color: col, shininess: 9 }));
    const m = new T.Mesh(round ? sphere : cube, material.get(col));
    m.position.set(x, y, z);
    m.scale.set(w, h, d);
    parent.add(m);
    return m;
  }
  const figures = [];
  for (let i = 0; i < 2; i++) {
    const g = new T.Group();
    scene.add(g);
    g.position.set(-20 + (i ? 1 : -1) * 0.86, 0, 40);
    const head = new T.Group();
    g.add(head);
    head.position.y = 1.57;
    const skin = 0xb67a5e,
      hair = 0x211615,
      jacket = 0x924630;
    part(g, jacket, 0, 1.09, 0, 0.214, 0.346, 0.14);
    part(g, 0x273236, 0, 0.86, 0, 0.197, 0.16, 0.135);
    part(g, skin, 0, 1.38, 0, 0.071, 0.125, 0.075);
    part(g, 0xe2a651, 0, 1.11, 0, 0.421, 0.045, 0.282, false);
    part(g, 0xffead0, 0.105, 1.23, 0.137, 0.08, 0.052, 0.012, false);
    part(head, skin, 0, 0, 0, 0.127, 0.171, 0.128);
    part(head, hair, 0, 0.053, -0.035, 0.15, 0.17, 0.151);
    part(head, hair, 0, -0.13, -0.085, 0.152, 0.234, 0.107);
    part(head, skin, 0, -0.035, 0.124, 0.021, 0.04, 0.024);
    part(head, 0x6e342d, 0, -0.085, 0.109, 0.034, 0.006, 0.007);
    const eyes = [];
    for (const s of [-1, 1]) {
      part(head, hair, s * 0.116, 0.006, 0.055, 0.028, 0.145, 0.051);
      part(
        head,
        0x362120,
        s * 0.05,
        0.036,
        0.115,
        0.035,
        0.006,
        0.006,
      ).rotation.z = 0.17 * s;
      const eye = part(
        head,
        0x180f0e,
        s * 0.049,
        0.01,
        0.122,
        0.019,
        0.009,
        0.009,
      );
      eye.material = eye.material.clone();
      eyes.push(eye);
      part(
        g,
        0x503025,
        s * 0.082,
        1.299,
        0.101,
        0.02,
        0.195,
        0.016,
        false,
      ).rotation.z = s * 0.35;
      part(g, 0xd9be86, s * 0.225, 1.145, 0.015, 0.08, 0.026, 0.092);
      part(g, 0x54332d, s * 0.23, 0.87, 0.096, 0.073, 0.033, 0.076);
      part(g, 0x181c1b, s * 0.09, 0.22, 0, 0.084, 0.172, 0.099);
      part(g, 0x242833, s * 0.089, 0.45, 0, 0.08, 0.397, 0.099);
      part(g, 0x17191b, s * 0.087, 0.065, 0.034, 0.085, 0.067, 0.145);
      part(g, jacket, s * 0.218, 1.12, 0.012, 0.077, 0.23, 0.085).rotation.z =
        s * 0.12;
      part(g, jacket, s * 0.244, 0.89, 0.077, 0.065, 0.161, 0.073).rotation.x =
        -0.47;
      part(g, skin, s * 0.23, 0.742, 0.157, 0.046, 0.086, 0.041);
    }
    const shade = new T.Mesh(
      new T.CircleGeometry(0.49, 20),
      new T.MeshBasicMaterial({
        color: 0x040708,
        transparent: true,
        opacity: 0.77,
      }),
    );
    shade.rotation.x = -pi / 2;
    shade.position.y = 0.04;
    shade.scale.x = 0.72;
    g.add(shade);
    figures.push({ g, head, eyes, shade });
  }
  const bag = new T.Group();
  scene.add(bag);
  part(bag, 0x796548, 0, 0.19, 0, 0.48, 0.33, 0.32, false);
  part(bag, 0x33281c, 0, 0.32, 0, 0.51, 0.08, 0.36, false);
  for (const s of [-1, 1])
    part(bag, 0xd19559, s * 0.14, 0.2, 0, 0.042, 0.35, 0.367, false);
  part(
    bag,
    0xffefce,
    0,
    0.193,
    0.17,
    0.142,
    0.043,
    0.012,
    false,
  ).material.emissive.setHex(0x96461a);
  const dial = new T.Group();
  scene.add(dial);
  dial.position.set(-20, 2.5, 58.5);
  part(dial, 0x33312c, 0, -1.25, -0.07, 0.069, 2.5, 0.068, false);
  part(dial, 0x131916, 0, 0, 0, 0.49, 0.49, 0.08);
  part(
    dial,
    0xe1cea0,
    0,
    0,
    0.052,
    0.453,
    0.453,
    0.047,
  ).material.emissive.setHex(0x463719);
  for (let j = 0; j < 12; j++)
    part(
      dial,
      0x181820,
      0.369 * Math.sin((j * pi) / 6),
      0.369 * Math.cos((j * pi) / 6),
      0.105,
      0.015,
      j % 3 ? 0.05 : 0.079,
      0.022,
      false,
    ).rotation.z = (-j * pi) / 6;
  part(
    dial,
    0x181820,
    0.099,
    0.07,
    0.114,
    0.024,
    0.24,
    0.01,
    false,
  ).rotation.z = -0.97;
  part(
    dial,
    0x94180e,
    -0.058,
    0.162,
    0.116,
    0.017,
    0.34,
    0.014,
    false,
  ).rotation.z = 0.33;
  return { figures, bag, dial };
}
function dispatchFrame(t, menu) {
  silverFrame(t, menu);
  const state = run?.dispatch;
  const active = !menu && !!state && run.pin === "signal";
  if (!signalSetPieces && !active && !state?.cache) return;
  const { figures, bag, dial } = (signalSetPieces ??= buildSignal());
  dial.visible = active && state.stage === 0 && distance(p, signalClock) < 35;
  bag.visible = !menu && !!state?.cache && distance(p, state.cache) < 24;
  if (bag.visible) {
    let a = state.cache;
    bag.position.set(a.x, expansionY(a.x, a.z) + frontierY(a.x, a.z), a.z);
    bag.rotation.y = a.angle;
  }
  figures.forEach(({ g, head, eyes, shade }, i) => {
    g.visible = active && state.stage === 1 && distance(p, signalCamera) < 25;
    if (!g.visible) return;
    const fake = i !== state.real;
    g.rotation.y = Math.atan2(p.x - g.position.x, p.z - g.position.z);
    head.rotation.z = fake ? -0.32 : Math.sin(t * 1.4) * 0.08;
    head.position.y = 1.57 + (fake ? 0 : 0.006 * Math.sin(t * 2.2));
    shade.visible = !fake;
    for (const eye of eyes) {
      eye.scale.y = fake ? 0.01 : Math.sin(t * 2) > 0.97 ? 0.001 : 0.009;
      eye.material.emissive.setHex(fake ? 0xec4323 : 0);
    }
  });
}
function rememberChapter() {
  if (practiceShift || run.route?.mode !== "campaign" || !checkpoint) return;
  const data = JSON.parse(JSON.stringify(checkpoint));
  // Bound chapter thumbnails without discarding the collar numbers.
  if (data.notes.photos.length > 0) {
    const cv = document.createElement("canvas");
    cv.width = cv.height = 40;
    const c = cv.getContext("2d");
    c.fillStyle = "#142221";
    c.fillRect(0, 0, 40, 40);
    c.fillStyle = "#e1b58a";
    c.font = "17px monospace";
    c.fillText("017", 4, 26);
    const thumb = cv.toDataURL("image/jpeg", 0.5);
    data.notes.photos.forEach((row) => (row[1].img = thumb));
  }
  if (data.notes.dispatch) delete data.notes.dispatch.picture;
  delete data.notes.plates17;
  try {
    localStorage.setItem(
      "kalang.scene." + data.notes.route.chapter,
      JSON.stringify(data),
    );
  } catch {}
}
function chapterShelf() {
  const options = [];
  for (let i = 0; i < chapters.length; i++) {
    const data = readLocal("kalang.scene." + i);
    if (!data && i !== 0 && !saved.has("chapter" + i)) continue;
    options.push([
      chapterLabel(i) + " · " + chapters[i][1],
      () => {
        const actions = [];
        if (data)
          actions.push([
            "PLAY FROM THIS CHAPTER",
            () => {
              fieldMode = "campaign";
              expedition = true;
              technician = false;
              practiceShift = true;
              start(false, data);
              beginFilm("chapter" + i);
            },
          ]);
        actions.push(
          [
            "REPLAY SCENE",
            () => {
              replayClip = true;
              beginFilm("chapter" + i);
            },
          ],
          ["BACK", chapterShelf],
        );
        sheet(
          "CHAPTER ARCHIVE",
          chapters[i][1],
          "<p>" +
            chapters[i][2] +
            "</p><p>Practice leaves your save slot unchanged. Older photos retain only the collar code.</p>",
          actions,
          chapterShelf,
        );
      },
    ]);
  }
  sheet(
    "PROJECTOR 17",
    "Saved chapters",
    "<p>You can replay any chapter reached in this version from the beginning.</p>",
    [...options, ["BACK", galleryMenu]],
    galleryMenu,
  );
}
const bindActions = {
  KeyW: "Forward",
  KeyS: "Backward",
  KeyA: "Left",
  KeyD: "Right",
  KeyE: "Action",
  KeyF: "Photo",
  Space: "UV",
  KeyJ: "Log",
  KeyM: "Map",
  KeyB: "Bag",
  KeyR: "Radio",
  KeyL: "Flashlight",
  KeyH: "Bandage",
  KeyX: "Flare",
  KeyZ: "Crouch",
  KeyC: "Listen / hold breath",
  KeyK: "Compass and ticket",
};
let binding = null;
const labels17 = Object.create(null);
const padKeys17={KeyE:"A",KeyF:"X",Space:"RT",KeyJ:"RB",KeyM:"VIEW",KeyB:"Y",
  KeyL:"↑",KeyZ:"B",KeyC:"LT",KeyK:"RS",KeyI:"↓",KeyQ:"←",KeyV:"→"};
const tapKeys17={KeyE:"USE",KeyF:"PHOTO",Space:"UV",KeyB:"BAG",KeyJ:"LOG",KeyM:"MAP",
  KeyK:"COMPASS",KeyC:"LISTEN",KeyZ:"CROUCH"};
function control17(code){
  return pad17.using ? padKeys17[code]||"" : mobile ? tapKeys17[code]||"" :
    labels17[code] || code.replace(/^Key/,"").toUpperCase();
}
function shortcut17(code){
  const label=control17(code);
  return label && (pad17.using || !mobile) ? label+" · " : "";
}
function walkKeys17(){
  return [labels17.KeyW,labels17.KeyA,labels17.KeyS,labels17.KeyD].join("");
}
function refreshKeys17() {
  const keys=Object.keys(bindActions);
  const assigned=keys.map(c=>config.bindings?.[c]||c);
  if(!config.bindings || typeof config.bindings!=="object" || Array.isArray(config.bindings) ||
       Object.keys(config.bindings).some(k=>!keys.includes(k)) ||
       assigned.some(c=>!keys.includes(c)) || new Set(assigned).size!==keys.length)config.bindings={};
  for (const code of keys) {
    const target = config.bindings[code] || code;
    labels17[target] = code.replace(/^Key/,"").toUpperCase();
  }
  for (const [id,action] of Object.entries({atlas:"KeyM",journal:"KeyJ",photo:"KeyF",bag:"KeyB"})) {
    const button = $(id), key=pad17.using?padKeys17[action]:labels17[action];
    button.querySelector("kbd").textContent=key;
    button.title=button.getAttribute("aria-label")+" ("+key+")";
  }
}
function usePrompt17() {
  return mobile && !pad17.using ? "USE" : "[ " + control17("KeyE") + " ]";
}
function boundCode(code) {
  return ((["play","map","book"].includes(mode) || (mode==="film" && film?.atWindow17)) && config.bindings?.[code]) || code;
}
function bindingKey(e) {
  if (!binding) return false;
  if (mode !== "book" || !$("bindingPrompt")) {
    binding = null;
    return false;
  }
  e.preventDefault();
  const b = binding;
  if (e.code !== "Escape") {
    if (!(e.code in bindActions)) {
      $("bindingPrompt").textContent =
        "Choose a key from the list. Press Esc to cancel.";
      return true;
    }
    const map = config.bindings;
    map[b.key] = map[e.code] || e.code;
    map[e.code] = b.action;
    applySettings();
  }
  binding = null;
  controlDesk(b.inGame);
  return true;
}
function controlDesk(inGame) {
  binding = null;
  const back = () => preferences(inGame);
  const rows = Object.entries(bindActions).map(([action, name]) => {
    const key = Object.keys(bindActions).find(
      (k) => (config.bindings[k] || k) === action,
    );
    return [
      name + " · " + key.replace("Key", ""),
      () => {
        binding = { action, key, inGame };
        $("bindingPrompt").textContent =
          name + " · Press a replacement key. Esc to cancel.";
      },
    ];
  });
  sheet(
    "INPUT  /  KEYBOARD",
    "Controls",
    '<p id="bindingPrompt">Choose an action, then press a listed key to swap bindings. The field prompts follow your bindings.</p><p>Gamepad · Left stick to move, right stick to aim, A for action, RT for UV, LT to listen or hold your breath, X for photo, Y for bag, RB for book, press right stick for compass.</p>',
    [
      ...rows,
      [
        "RESET",
        () => {
          config.bindings = {};
          applySettings();
          controlDesk(inGame);
        },
      ],
      ["BACK", back],
    ],
    back,
  );
}
function photoStudio() {
  const c = document.createElement("canvas"),
    src = renderer.domElement;
  c.width = Math.min(1600, src.width);
  c.height = Math.round((c.width * src.height) / src.width);
  const ctx = c.getContext("2d"),
    fov = cam.fov;
  const tone = [
    "none",
    "grayscale(1) contrast(1.27)",
    "sepia(.62) contrast(1.14)",
    "hue-rotate(152deg) saturate(.62)",
  ];
  let i = 0,
    z = 1;
  function capture() {
    const was = keeperBody.visible,
      shown = instrument.visible;
    const leftShown = fieldHands.left.visible;
    fieldHands.left.visible = false;
    keeperBody.visible = instrument.visible = false;
    cam.fov = fov / z;
    cam.updateProjectionMatrix();
    cinema17.draw();
    ctx.filter = tone[i];
    ctx.drawImage(src, 0, 0, c.width, c.height);
    fieldHands.left.visible = leftShown;
    keeperBody.visible = was;
    instrument.visible = shown;
    cam.fov = fov;
    cam.updateProjectionMatrix();
  }
  sheet(
    "CAMERA 017",
    "Photo mode",
    "<div id='proof9'></div>",
    [
      [
        "FILTER",
        () => {
          i = (i + 1) % tone.length;
          capture();
        },
      ],
      [
        "ZOOM",
        () => {
          z = z === 1 ? 1.5 : z === 1.5 ? 2 : 1;
          capture();
        },
      ],
      [
        "SAVE JPG",
        () => {
          const a = document.createElement("a");
          a.download = "Kalang-" + Date.now() + ".jpg";
          a.href = c.toDataURL("image/jpeg", 0.92);
          a.click();
        },
      ],
      ["BACK", resume],
    ],
    resume,
  );
  c.style.cssText = "display:block;max-width:100%;max-height:48vh;margin:auto";
  $("proof9").append(c);
  capture();
}

let falseSignalAt = 0,
  signalRun = null;
function radioHaunt() {
  if (signalRun !== run) {
    signalRun = run;
    falseSignalAt = 0;
  }
  const a = dispatchState();
  if (
    !a.unlocked ||
    a.lost ||
    a.answer ||
    !a.both ||
    inRide() ||
    bossActive() ||
    hidden ||
    enclosure ||
    scare > 0 ||
    death ||
    ambience.duck() ||
    time < messageUntil ||
    (active && distance(p, hunter) < 20)
  )
    return;
  if (!falseSignalAt) falseSignalAt = time + 12;
  if (time < falseSignalAt) return;
  a.answer = "wait";
  sheet(
    "RADIO 03  /  01.57",
    "Ratri?",
    "<p>“Hey... why haven't you gone home yet?”</p><p>Your sister’s voice tells you to switch off your flashlight and return to the ticket booth alone. On the radio display, the clock hands spin backward.</p>",
    [
      [
        "ASK FOR THE CODE",
        () => {
          a.answer = "code";
          run.bag.cell = 100;
          resume();
          earn("outOfTune");
          notify(
            "Two knocks. Then three. Ratri never knocked three times. Power restored.",
            6,
          );
        },
      ],
      [
        "FOLLOW THE VOICE",
        () => {
          a.answer = "follow";
          run.bag.lit = false;
          resume();
          fright(0, 0.55);
          notify("Sari • Don’t follow her! Turn on your flashlight in the Bag.", 6);
        },
      ],
      ["DISCONNECT", resume],
    ],
  );
  ambience.speak("face", true);
}
badges.outOfTune = ["The Third Knock", "Test who answers your call."];
