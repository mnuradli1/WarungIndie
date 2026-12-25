// Compare animation beats in the real WebGL scene with a fixed lens.
// Run with an output folder. Optional second argument selects an archived build.
const { chromium } = require("playwright-core"),
  path = require("node:path"),
  fs = require("node:fs"),
  assert = require("node:assert/strict");
(async () => {
  const dir = path.resolve(process.argv[2] || "tests/frames");
  fs.mkdirSync(dir, { recursive: true });
  const b = await chromium.launch({
    channel: "chrome",
    args: ["--use-angle=swiftshader", "--enable-unsafe-swiftshader"],
  });
  try {
    const p = await b.newPage({ viewport: { width: 320, height: 324 }, isMobile: true, hasTouch: true });
    const errors = [];
    p.on("pageerror", (e) => errors.push(e.message));
    p.on("console", (m) => {
      if (m.type() === "error") errors.push(m.text().slice(0, 180));
    });
    await p.context().setOffline(true);
    await p.goto(require("node:url").pathToFileURL(path.resolve(process.argv[3] || "index.html")).href);
    await p.click("#start");
    await p.click("#briefStart");
    await p.click("#skip");
    const { jpg, peaks } = await p.evaluate(() => {
      state = "bench";
      opt.calm = true;
      for (const a of enemies.splice(0)) retire(a);
      const cv = document.createElement("canvas");
      cv.width = 1280;
      cv.height = 972;
      const ctx = cv.getContext("2d");
      Object.assign(g, { x: 0, z: 133, yaw: 0, pitch: 0, shock: 0, lamp: true });
      elapsed = 2.7;
      render();
      const peaks = [];
      for (let type = 0; type < 3; type++) {
        const e = enemy(0, 130.46, type);
        e.phase = 0.47;
        e.hand = -1;
        e.walk = 0.13;
        e.yaw = -0.65;
        e.stride = 1.04;
        e.windTime = [0.34, 0.255, 0.43][type];
        const scale = e.model.scale.x;
        camera.position.set(0, 1.43 * scale, 130.46 + 2.54 * scale);
        camera.fov = 40;
        camera.lookAt(0, 1.17 * scale, 130.46);
        camera.updateProjectionMatrix();
        const samples = [];
        let min = Infinity,
          max = 0,
          prev;
        for (let k = 0; k <= 72; k++) {
          e.windup = k < 36 ? e.windTime * (1 - k / 36) : 0;
          e.swing = k < 36 ? 0 : (0.39 * (72 - k)) / 36;
          pose(e, elapsed + (k < 36 ? (e.windTime * k) / 36 : e.windTime + ((k - 36) * 0.39) / 36));
          e.model.updateMatrixWorld(true);
          const mesh = e.model.children[0],
            bones = mesh.skeleton.bones;
          const hand = bones[zombies[type][0].arms[0][2]];
          const loc = hand
            .getWorldPosition(new V())
            .sub(e.model.position)
            .applyQuaternion(e.model.quaternion.clone().invert())
            .divideScalar(scale);
          if (!Number.isFinite(loc.length())) throw Error("Invalid skeleton");
          if (prev) max = Math.max(max, prev.distanceTo(loc));
          prev = loc;
          min = Math.min(min, loc.y);
          if ([0, 21, 36, 51].includes(k)) {
            samples.push([+loc.z.toFixed(2), +loc.y.toFixed(2)]);
            drawWorld();
            ctx.drawImage(renderer.domElement, (samples.length - 1) * 320, type * 324, 320, 324);
          }
        }
        peaks.push({ type, maxStep: +max.toFixed(3), samples });
        retire(e);
        enemies.pop();
      }
      return { jpg: cv.toDataURL("image/jpeg", 0.92).split(",")[1], peaks };
    });
    fs.writeFileSync(path.join(dir, "motion.jpg"), Buffer.from(jpg, "base64"));
    console.log(JSON.stringify(peaks));
    assert.deepEqual(errors, []);
    for (const row of peaks) assert(row.maxStep < 0.25, "Abrupt wrist transition " + row.type);
  } finally {
    await b.close();
  }
})().catch((e) => {
  console.error(e);
  process.exitCode = 1;
});
