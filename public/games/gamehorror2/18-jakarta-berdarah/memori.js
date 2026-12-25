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
  let html = "";
  for (let i = 0; i < 3; i++) {
    if (total < 1 + i * 2) {
      html += button("Recording " + (i + 1), "Search " + (1 + i * 2) + " buildings", null, true);
      break;
    }
    if (i && !kit().records[i - 1]) break;
    html += button(kit().records[i] ? "Replay" : "Recover data", recovered[i][0], () =>
      playMemory(i),
    );
  }
  return html;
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
    const cast = [survivor(1, true), survivor(1, true)];
    for (const r of cast) {
      stage.add(r.root);
      flat(r.root, shadow, 0, 0.03, 0.04, 1.32, 0.85);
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
      const stride = 0.47 * moving * Math.sin(phase * 7);
      r.root.position.set(
        i === 2 ? -0.54 + j * 1.7 : -3.48 + Math.min(5.7, phase) * 1.14,
        0.176 + 0.04 * Math.abs(stride),
        j ? -0.92 : 0.4,
      );
      r.root.rotation.y = (i === 2 ? -0.16 : 1.5) - smooth01(clamp((phase - 4.4) / 1.25, 0, 1)) * 1.13;
      r.head.rotation.y = -0.29 + 0.29 * Math.cos(phase * 1.7);
      r.head.rotation.z = j ? 0.37 * smooth01(clamp(phase / 3, 0, 1)) : 0;
      r.arm.rotation.x = i === 2 ? -1.12 + 0.35 * Math.sin(phase * 6) : -stride * 0.91;
      for (let q = 0; q < 2; q++) {
        const sign = q ? 1 : -1;
        r.legs[q].rotation.x = sign * stride;
        r.legs[q].knee.rotation.x = moving * Math.max(0, sign * Math.cos(phase * 7)) * 0.64;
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
