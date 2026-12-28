"use strict";
const lastSignal =
  "I switch off my mic. All three people in the tent go quiet. The fourth knock keeps coming. Dini plays the recording backwards. It's not a knock. It's a train door closing. Sari grabs the radio. “Dimas, don't get on. We're coming down.” At dawn, we lead thirty-one people off the platform. In Dimas's last photo, I count thirty-two shadows.";
const recovered = [
  [
    "00:43 WIB · ER security camera",
    "At the ambulance door, Sari counts six patients. Her shadow doesn't move until two seconds after she's gone.",
  ],
  [
    "01:09 WIB · Dimas's phone",
    "I'm under the ticket counter. There are two Saris. One calls me by my full name. The real one always calls me Little One.",
  ],
  [
    "01:51 WIB · Platform camera",
    "In the window of an empty carriage, someone knocks. Sari writes in the mist on the other side of the glass. DON'T ANSWER.",
  ],
];
function fourthSignal() {
  const f = g.field;
  return f.secret && f.dual && f.saved.every(Boolean) && kit().records[2] === "diam";
}
function memoryButtons(button) {
  if (arcadeMode()) return "";
  const total = Object.keys(g.field.checked).length;
  const tins = tinCount();
  let html = tins ? button("The Fourth Tin", kit().tin ? "Read the last page" : tins + "/3 · Lunch tins", readTins) : "";
  for (let i = 0; i < 3; i++) {
    if (total < 1 + i * 2) {
      html += button("Recording " + (i + 1), i===0?"Search 1 building":"Search "+(1+i*2)+" buildings", null, true);
      break;
    }
    if (i && !kit().records[i - 1]) break;
    html += button(kit().records[i] ? "Replay" : "Recover data", recovered[i][0], () => playMemory(i));
  }
  return html;
}

// The same three shops as the escorts. Search order and rescue order are independent.
// Old checkpoints keep credit for blocks already searched. Only the handoff needs saving.
const tinNotes = [
  "Dini’s tin has a new handle. Grease pencil on the lid. “Udin welded all four for free. He clears the drains under Sudirman. We feed him for a week.”",
  "On Iwan’s order pad, four parcels of coconut rice. He’s drawn a green loop beside the last one. “No chili for Udin. His throat still hurts.”",
  "A pharmacy label in Mrs. Yati’s hand. “Udin’s on voice rest. Put the green parcel in his orange helmet at Camp 04. He’ll leave the tin under the tap.”",
];
function tinCount() {
  return neighbors.reduce((n, p) => n + Number(!!g.field.checked[p.b.id]), 0);
}
function tinTarget() {
  return neighbors.find((p) => !g.field.checked[p.b.id])?.b || shelter;
}
function atTinTable() {
  return !arcadeMode() && !escort && !g.hiding && !g.climbing && g.y < 0.35 &&
    !kit().tin && delta(shelter.x, shelter.z) < 2.5 && tinCount() === 3;
}
function tinFind(b) {
  if (arcadeMode() || kit().tin) return "";
  const i = neighbors.findIndex((p) => p.b.id === b.id);
  if (i < 0) return "";
  return "<p><b>The Fourth Tin · " + tinCount() + "/3</b><br>" + tinNotes[i] +
    "</p><p>Open the Field Bag to read the lids and track the next stop.</p>";
}
function tinLead() {
  const next = tinTarget(), done = !!kit().tin;
  const hint = next === shelter
    ? "Take the three tins to Safe Camp 04 and inspect the fourth."
    : "Search the center of " + neighbors.find((p) => p.b === next).place + " for a lunch tin.";
  return '<button data-go="tins" ' + (done || escort ? "disabled" : "") +
    (g.field.track === "tins" ? ' class="active"' : "") + "><span>FAMILY KITCHEN · " +
    (done ? "Closed" : tinCount() + "/3 · " + Math.round(delta(next.x, next.z)) + " m") +
    "</span>The Fourth Tin<small>" + (done ? "Read the last page in your Field Bag." : hint) +
    "</small></button>";
}
function tinFamily() {
  const [dini, iwan, yati] = g.field.saved, lost = kit().lost;
  if (lost[0]) return "I turn Dini’s tin over. A greasy thumbprint on the rim. I put my thumb over hers.";
  if (lost[1]) return "Iwan’s order pad is still open. I run the pencil down to the last line he wrote.";
  if (lost[2]) return "I keep Mrs. Yati’s label. It’s the only thing I have in her handwriting.";
  if (dini && iwan && yati) return "Iwan divides the rice. His mother steals a fried shallot. Dini swats her hand. For half a minute I’m in somebody’s kitchen.";
  if (dini && iwan) return "Iwan and Dini both reach for the crispy rice at the bottom. He lets her have it.";
  if (yati) return "Mrs. Yati folds a banana leaf around each parcel. She can still do it with one hand.";
  if (iwan) return "Iwan scrapes his pan clean. He leaves the last piece of crispy rice in Dini’s tin.";
  if (dini) return "Dini sets the lids upside down under the leaks. The rain plays a different note on each one.";
  return "I set three tins on the table at Camp 04. Rain hits the canvas so hard I can barely hear the lids rattle.";
}
function tinLog() {
  const choice = kit().tin;
  if (!choice) return "";
  return "<section><small>SAFE CAMP 04　/　THE FOURTH TIN</small><p>" +
    (choice === "helmet"
      ? "I slipped the green parcel into the helmet. A hand reached up through the drain grate. Under the tap, Udin left an empty tin and a dry battery wrapped in a bus ticket."
      : "I pressed the talk switch. My words came back from the drain beneath the tent. Word for word, right down to the bit where I swallowed. The green parcel is still here.") +
    "</p></section>";
}
function tinDrawing() {
  // Each enamel tray appears on the carrier as it is recovered.
  return '<svg aria-hidden="true" viewBox="0 0 100 108" style="float:right;width:76px;height:84px;margin:4px 0 6px 10px;stroke-width:1.8;stroke:#d3c8a8">' +
    '<path d="M11 89V21Q12 15 25 15H37V7H63V15H75Q89 15 89 21V89M22 16H78"/>' +
    neighbors.map((p, i) => '<g transform="translate(0 ' + (19 + 21 * i) + ')"' +
      (g.field.checked[p.b.id] ? ' fill="#356c61"' : ' opacity=".35" stroke-dasharray="4 4"') +
      '><path d="M14 2H86L82 17Q81 20 74 20H26Q19 20 18 17Z"/><path d="M15 5H84M41 9H59V14H41Z"/></g>').join("") +
    '<path fill="#444139" d="M14 84H86L82 101H18Z"/><path stroke="#92dd92" d="M15 89H85M15 91H85"/></svg>';
}
function readTins() {
  state = "paused";
  suspend();
  const count = tinCount(), atCamp = atTinTable();
  const actions = [];
  let page = tinLog();
  if (atCamp) {
    page = "<p>" + tinFamily() + "</p><p>A fourth tin under the radio. Inside, a warm parcel tied with green elastic. An orange helmet hangs by the flap. The display lights up.</p>" +
      "<p><b>UDIN　/　VOICE CHECK</b><br>It wants me to say my name.</p>";
    actions.push(["Leave the parcel in the helmet", () => handoff("helmet")],
      ["Answer on the radio", () => handoff("mic")]);
  } else if (!kit().tin) {
    page = "<p>" + (count === 3 ? "There’s space in the carrier for one more tin. Look under the radio at Safe Camp 04." :
      "The family split up before dinner. Search the center of each shop for their blue enamel tins.") + "</p>";
    if (escort || g.hunt) page += "<p>Finish your current escort or hunt before tracking this lead.</p>";
    else actions.push(["Track " + (count === 3 ? shelter.name : tinTarget().room), () => selectRoute("tins")]);
  }
  actions.push(["Continue", resumeGame]);
  const lids = neighbors.map((p, i) => g.field.checked[p.b.id]
    ? "<p>" + tinNotes[i] + "</p>" : "<p>Missing · " + p.place + "</p>").join("");
  dialog("memory", "The Fourth Tin", "Safe Camp 04　/　" + count + " of 3 recovered",
    tinDrawing() + page + '<details class="archive"' + (atCamp || kit().tin ? "" : " open") +
    "><summary>Read the lids</summary>" + lids + "</details>", actions);

  function handoff(choice) {
    if (!atTinTable()) return;
    kit().tin = choice;
    if (g.field.track === "tins") g.field.track = null;
    if (choice === "helmet") {
      kit().battery = 100;
      g.noise = 0;
      g.quiet = Math.max(g.quiet, 22);
    } else {
      g.quiet = 0;
      g.noise = 100;
    }
    saveProgress(shelter);
    plotRoute();
    play(choice === "helmet" ? "reload" : "radiofx", 0.45, 0.8);
    dialog("memory", "The Fourth Tin", "Safe Camp 04", tinLog() +
      (choice === "helmet" ? "<p>Battery full · 22 seconds of quiet</p>" : "<p>The transmission drew a horde. Get clear of the tent.</p>"),
      [["Continue", resumeGame]]);
  }
}
function playMemory(i) {
  const choices = kit().records[i]
    ? [["Back", () => openBag()]]
    : [
        ["Stay silent and listen", () => reply("diam")],
        ["Reply by radio", () => reply("balas")],
      ];
  function reply(ans) {
    kit().records[i] = ans;
    if (ans === "diam") {
      g.quiet = 22;
      addSupply(1);
    } else {
      g.noise = 100;
      g.med = Math.min(5, g.med + 1);
      spawn(true, 1);
    }
    if (checkpoint) saveProgress();
    resumeGame();
    radio(
      ans === "diam"
        ? [
            "RAKA · I heard an automatic door behind them. I've kept a copy.",
            "RAKA · Little one. Mom used to call me that too.",
            "SARI · Find Mom's tape. Bring all three witnesses to the tent and broadcast on both channels.",
          ][i]
        : "CAMP · We hear you. We left some medicine for you. Cut the connection. Something's tracking your frequency!",
      6,
    );
  }
  dialog(
    "memory",
    "Recording " + (i + 1),
    recovered[i][0],
    '<canvas width="480" height="190" id="memoryFilm"></canvas><p>' + recovered[i][1] + "</p>",
    choices,
  );
  if (soundBank["record" + i]) speak("record" + i);
  const canvas = $("memoryFilm"),
    ctx = canvas.getContext("2d"),
    begin = performance.now();
  play("radiofx", 0.52, 0.7);
  const cameraScene = archiveView(i, ctx);
  let last = -1;
  function film(t) {
    if (!canvas.isConnected || modal !== "memory") return;
    const time = clamp((t - begin) * 0.001, 0, 7);
    if (time - last > 0.095 || time === 7) {
      last = time;
      cameraScene(time);
      ctx.fillStyle = "#0718143a";
      for (let y = 0; y < 190; y += 3) ctx.fillRect(0, y, 480, 1);
      ctx.fillStyle = "#031714b5";
      ctx.fillRect(8, 7, 184, 20);
      ctx.fillStyle = "#d9ffff";
      ctx.font = "12px monospace";
      ctx.fillText(
        "CAM 0" + (i + 1) + "   " + recovered[i][0].slice(0, 5) + ":" + chapterNumber(Math.floor(time)),
        14,
        21,
      );
      ctx.fillStyle = "#e97766";
      ctx.fillRect(177, 14, 6, 6);
      if (i === 2 && time > 4.5) {
        ctx.font = "italic 22px monospace";
        ctx.fillStyle = "#e0f3e5bf";
        ctx.fillText("DON'T ANSWER".slice(0, Math.floor((time - 4.5) * 7)), 293, 144);
      }
    }
    if (time < 7) requestAnimationFrame(film);
  }
  requestAnimationFrame(film);
}
// A small 10 Hz camera feed. Reuse scenery buffers and survivor rigs, never move gameplay objects.
let tapeKit;
function archiveView(i, ctx) {
  const width = 480,
    height = 190;
  if (!tapeKit) {
    const stage = new T.Scene(),
      cam = new T.PerspectiveCamera(39, width / height, 0.07, 32);
    const light = new T.PointLight(0xb2eaff, 4.7, 9);
    stage.add(light, new T.HemisphereLight(0xcbdbde, 0x31454a, 1.39));
    stage.background = new T.Color(0x0b2022);
    stage.fog = new T.FogExp2(0x17272a, 0.093);
    const cast = [survivor(1), survivor(1)];
    for (const r of cast) {
      stage.add(r.root);
    }
    const van = ambulance.clone();
    stage.add(van);
    van.position.set(-3.6, 0.2, -2.2);
    van.rotation.set(0, 0.73, 0);
    const sets = ["rs", "loket", "mrt"].map((key) => {
      const site = districtSites.find((s) => s.key === key);
      const p = group(stage, -site.x, 0, -site.z);
      const copy = site.inner.clone();
      copy.visible = true;
      p.add(copy);
      return p;
    });
    tapeKit = {
      stage,
      cam,
      cast,
      sets,
      van,
      light,
      target: new T.WebGLRenderTarget(width, height),
      raw: new Uint8Array(width * height * 4),
      frame: ctx.createImageData(width, height),
    };
  }
  const { stage, cam, cast, sets, van, light, target, raw, frame } = tapeKit;
  sets.forEach((s, j) => (s.visible = i === j));
  van.visible = i === 0;
  light.position.set(-1, 3.3, 2);
  cam.position.set(i === 1 ? -0.7 : 1.06, i === 1 ? 1.7 : 2.95, i === 2 ? 3.83 : 5.32);
  cam.lookAt(0, 1.14, 0);
  return (t) => {
    light.intensity = opt.calm ? 4 : 4 + 0.86 * Math.sin(3 * t);
    for (let j = 0; j < 2; j++) {
      const r = cast[j],
        phase = Math.max(0, t - j * 1.94);
      const moving = i === 2 ? 0 : Math.min(1, phase * 2) * clamp((5.7 - phase) * 3, 0, 1);
      const stridePhase=phase*1.14*2*PI/(1.26*r.root.scale.y);
      const stride = .39*moving*Math.cos(stridePhase-.18);
      r.root.position.set(
        i === 2 ? -0.54 + j * 1.7 : -3.48 + Math.min(5.7, phase) * 1.14,
        0.176 - moving*(.043+.026*Math.cos(2*stridePhase)),
        j ? -0.92 : 0.4,
      );
      r.root.rotation.y = (i === 2 ? -0.16 : 1.5) - smooth01(clamp((phase - 4.4) / 1.25, 0, 1)) * 1.13;
      r.head.rotation.y = -0.29 + 0.29 * Math.cos(phase * 1.7);
      r.head.rotation.z = j ? 0.37 * smooth01(clamp(phase / 3, 0, 1)) : 0;
      r.arm.rotation.x = i === 2 ? -1.12 + 0.35 * Math.sin(phase * 6) : stride * .94;
      r.head.rotation.x = 0;
      r.replay=true;
      actSurvivor(r, t, 4, stride);
      r.hip.rotation.y=.19*stride;
      r.spine.rotation.y=-.39*stride;
      r.arms[1].rotation.x-=1.51*stride;
      for (let q = 0; q < 2; q++) {
        const leg=r.legs[q], f=(stridePhase/(2*PI)+q*.5)%1;
        const sw=clamp((f-.54)/.46,0,1), lift=Math.sin(PI*sw)*moving;
        plantLeg(leg,leg.knee,leg.end,(q?1:-1)*.098,
          .115+moving*(.043+.026*Math.cos(2*stridePhase))+.109*lift,
          1.26*moving*footArc(f,.54,sw),lift*.31,0);
      }
    }
    const prior = renderer.getRenderTarget();
    try {
      renderer.setRenderTarget(target);
      renderer.clear();
      renderer.render(stage, cam);
      renderer.readRenderTargetPixels(target, 0, 0, width, height, raw);
    } finally {
      renderer.setRenderTarget(prior);
    }
    const data = frame.data;
    for (let y = 0; y < height; y++)
      for (let x = 0; x < width; x++) {
        const n = (y * width + x) * 4,
          k = ((height - y - 1) * width + x) * 4;
        const l =
          Math.sqrt(0.23 * raw[k] + 0.68 * raw[k + 1] + 0.09 * raw[k + 2]) * (i === 2 ? 21 : 18) -
          16 +
          ((x * 41 + y * 73 + Math.floor(t * 10)) % 17);
        data[n] = l * 0.72;
        data[n + 1] = l;
        data[n + 2] = l * 0.93;
        data[n + 3] = 255;
      }
    ctx.putImageData(frame, 0, 0);
  };
}
function neighborDanger(n, dt, fear) {
  n.peril = Math.max(0, (n.peril || 0) + (fear ? dt : -dt * 1.5));
  if (n.peril < 8 || state !== "play") return false;
  n.peril = 0;
  state = "paused";
  suspend();
  const choices = [];
  if (g.med)
    choices.push([
      "Use 1 medkit",
      () => {
        g.med--;
        g.cover = 10;
        resumeGame();
      },
    ]);
  choices.push(
    [
      "Shield them · 25 HP",
      () => {
        resumeGame();
        g.cover = 10;
        g.hp = Math.max(0, g.hp - 25);
        if (!g.hp) endGame(false);
      },
    ],
    [
      "Leave " + n.name + " · permanent",
      () => {
        kit().lost[n.id] = true;
        escort = null;
        g.field.track = null;
        saveProgress();
        plotRoute();
        resumeGame();
        radio("CAMP · " + n.name + " didn't make it. We've closed that route.", 5);
      },
    ],
  );
  dialog(
    "rescue",
    "Wounded",
    n.name + "  /  Rescue",
    "<p>“Please. I can't run anymore.”</p><p>Bandage the wound or shield them for ten seconds. Leave them behind and they will be gone for good.</p>",
    choices,
    false,
  );
  if (soundBank["wound" + n.id]) speak("wound" + n.id);
  return true;
}
