"use strict";
// Thirty seconds of route memory, sampled locally. No microphone or video.
let lastRoute = [],
  lastKeeper = null,
  lastSample = -1;
function recordSteps() {
  if (lastKeeper !== run || time < lastSample) {
    lastKeeper = run;
    lastRoute = [];
    lastSample = -1;
  }
  if (time - lastSample < 0.5) return;
  lastSample = time;
  const other =
    enclosure && !enclosure.done ? enclosure.mob : active ? hunter : null;
  const pt = [p.x, p.z, yaw, other?.x ?? p.x, other?.z ?? p.z].map(
    (x) => Math.round(100 * x) / 100,
  );
  lastRoute.push(pt);
  if (lastRoute.length > 60) lastRoute.shift();
}
function playWalk() {
  const a = dispatchState(),
    path = a.steps;
  sheet(
    "BLACK BOX  /  017",
    "Final seconds",
    '<canvas width="540" height="320" style="width:100%;max-height:40vh" id="lastRoute"></canvas><p>▲ You · Red marks the last recorded position of the nearest hunter. Your route is sampled every half second.</p>',
    [
      ["REPLAY", playWalk],
      ["BACK", dispatchBook],
    ],
    dispatchBook,
  );
  const cv = $("lastRoute"),
    c = cv.getContext("2d");
  const end = path[path.length - 1],
    zoom = Math.min(
      20,
      120 /
        Math.max(
          1,
          ...path.map((v) => Math.hypot(v[0] - end[0], v[1] - end[1])),
        ),
    );
  let start = performance.now();
  function frame(now) {
    if (!cv.isConnected) return;
    const i = Math.min(
      path.length - 1,
      Math.max(0, Math.floor((now - start) / 220)),
    );
    const x = (v) => 270 + (v - end[0]) * zoom,
      y = (v) => 160 + (v - end[1]) * zoom;
    c.fillStyle = "#0a1b1d";
    c.fillRect(0, 0, 540, 320);
    c.lineWidth = 1;
    c.strokeStyle = "#183439";
    for (let n = 0; n < 550; n += 24) {
      c.beginPath();
      c.moveTo(n, 0);
      c.lineTo(n, 320);
      c.moveTo(0, n);
      c.lineTo(540, n);
      c.stroke();
    }
    c.strokeStyle = "#8ec9b4";
    c.lineWidth = 3;
    c.beginPath();
    for (let j = 0; j <= i; j++) c.lineTo(x(path[j][0]), y(path[j][1]));
    c.stroke();
    const [u, v, b, h, k] = path[i];
    if (u !== h || v !== k) {
      c.fillStyle = "#f55332";
      c.beginPath();
      c.arc(x(h), y(k), 6, 0, 2 * pi);
      c.fill();
    }
    c.save();
    c.translate(x(u), y(v));
    c.rotate(-b);
    c.fillStyle = "#fff3c5";
    c.beginPath();
    c.moveTo(0, -10);
    c.lineTo(7, 8);
    c.lineTo(-7, 8);
    c.fill();
    c.restore();
    c.fillStyle = "#e6c69e";
    c.font = "bold 16px monospace";
    c.fillText(
      "CAM 08   /   −" + ((path.length - 1 - i) / 2).toFixed(1) + " s",
      18,
      29,
    );
    if (i < path.length - 1) requestAnimationFrame(frame);
  }
  requestAnimationFrame(frame);
}
const silverSites = [
  { x: -16.68, z: 47.5 },
  { x: -16.68, z: -108 },
];
let silverDoor,
  silverLast = -1;
function silverNear() {
  return silverSites.find(
    (s) => distance(p, s) < 3.4 && p.x < s.x && facing(s) > 0.52,
  );
}
function silverAction() {
  const s = silverNear();
  if (!s || inRide() || hidden || bossActive() || enclosure) return false;
  const a = dispatchState(),
    dest = s === silverSites[0] ? silverSites[1] : silverSites[0];
  if (!a.unlocked || a.lost || a.stage < 2) {
    notify("The glass trembles. Check Log → Radio 03.");
    return true;
  }
  sheet(
    "NEGATIVE  /  SERVICE CORRIDOR",
    "Step through the mirror?",
    "<p>Beyond the glass you see " +
      (dest.z < 0 ? "the north road near the clinic" : "the road to the south ticket booth") +
      ". Your reflection is already waiting there.</p>",
    [
      [
        "ENTER",
        () => {
          p.x = -19;
          p.z = dest.z;
          pitch = 0;
          yaw = pi / 2;
          grace = 6;
          if (run.pin === "silver") run.pin = "main";
          trail = null;
          resume();
          ambience.sound("bisik", 0.39, dest, 0.92);
          earn("glassRoad");
          saveShift(true);
        },
      ],
      ["CANCEL", resume],
    ],
  );
  return true;
}
badges.glassRoad = [
  "Behind the Silver",
  "Find the road that only appears in photographs.",
];
function silverPane17() {
  if (!silverDoor) {
    const g = new T.Group();
    scene.add(g);
    const pane = texture(192, 320, () => {}),
      ctx = pane.image.getContext("2d");
    const mesh = new T.Mesh(
      new T.PlaneGeometry(1.31, 2.18),
      new T.MeshPhongMaterial({
        map: pane,
        emissiveMap: pane,
        emissive: 0x888888,
        shininess: 75,
      }),
    );
    g.add(mesh);
    mesh.position.y = 1.27;
    for (const side of [-1, 1]) {
      box(0x734d31, 0.71 * side, 1.24, -0.06, 0.13, 2.52, 0.15, 0, 0, 0, g);
      box(0xc1965d, 0.667 * side, 1.26, 0.008, 0.021, 2.24, 0.018, 0, 0, 0, g);
      box(0x39271e, 0, 1.27 + side * 1.15, -0.04, 1.51, 0.13, 0.14, 0, 0, 0, g);
    }
    g.rotation.y = -pi / 2;
    g.visible=false;
    silverDoor = { g, ctx, pane };
  }
  return silverDoor.g;
}
function silverFrame(t, menu) {
  const spot =
    !menu &&
    !enclosure &&
    silverSites.find((s) => distance(p, s) < 19 && p.x < s.x + 0.15);
  if (!spot) {
    if (silverDoor) silverDoor.g.visible = false;
    return;
  }
  silverPane17();
  const { g, ctx: c, pane } = silverDoor;
  g.visible = true;
  g.position.set(spot.x, 0, spot.z);
  const frame = Math.floor(t * (config.lite ? 6 : 14));
  if (frame === silverLast) return;
  silverLast = frame;
  const d = distance(p, spot),
    x = 96 + ((p.z - spot.z) * 62) / Math.max(1, d);
  const sky = c.createLinearGradient(0, 0, 0, 320);
  sky.addColorStop(0, "#36565c");
  sky.addColorStop(0.58, "#9aa191");
  sky.addColorStop(0.59, "#334444");
  sky.addColorStop(1, "#101a20");
  c.fillStyle = sky;
  c.fillRect(0, 0, 192, 320);
  c.textAlign = "start";
  c.fillStyle = "#152928";
  for (let j = -6; j < 12; j++) c.fillRect(x * 0.33 + j * 21, 70, 5, 123);
  c.fillRect(0, 86, 192, 7);
  c.fillRect(0, 170, 192, 5);
  c.save();
  c.translate(x, 129);
  c.scale(2.5 / (d + 1), 2.5 / (d + 1));
  const oval = (u, v, w, h, fill) => {
    c.fillStyle = fill;
    c.beginPath();
    c.ellipse(u, v, w, h, 0, 0, pi * 2);
    c.fill();
  };
  oval(0, 135, 35, 66, "#0f1719");
  oval(0, 78, 46, 54, "#233031");
  c.fillStyle = "#ce9753";
  c.fillRect(-35, 72, 70, 5);
  c.fillStyle = "#eee1c1";
  c.font = "bold 13px monospace";
  c.fillText("017", -13, 64);
  c.save();
  c.rotate(reduce ? 0 : Math.sin(t * 0.92) * 0.32);
  oval(0, 6, 22, 33, "#131d20");
  oval(0, -15, 27, 11, "#293536");
  if (!reduce && Math.sin(1.2 * t) > 0.35) {
    oval(-9, 7, 2, 2, "#ffdc87");
    oval(9, 7, 2, 2, "#ffdc87");
    c.strokeStyle = "#d5bf8c";
    c.beginPath();
    c.arc(0, 11, 13, 0.3, 2.9);
    c.stroke();
  }
  c.restore();
  c.restore();
  c.strokeStyle = "#d0ebe92b";
  c.lineWidth = 1;
  for (let i = 1; i <= 34; i++) {
    c.beginPath();
    c.moveTo((i * 37) % 192, 0);
    c.lineTo(((i * 37) % 192) - 8, (39 * i) % 320);
    c.stroke();
  }
  c.fillStyle = "#071515db";
  c.fillRect(0, 278, 192, 42);
  c.fillStyle = "#e2cca2";
  c.font = "bold 15px monospace";
  c.textAlign = "center";
  c.fillText(
    run.dispatch?.unlocked && !run.dispatch.lost
      ? "017  /  OPEN"
      : "03  /  TICKET BOOTH",
    96,
    305,
  );
  pane.needsUpdate = true;
}
