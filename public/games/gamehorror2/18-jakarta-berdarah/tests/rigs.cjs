// Inspect every baked LOD and run the escort rig through steps and crouches.
const { chromium } = require("playwright-core"),
  path = require("node:path"),
  assert = require("node:assert/strict"),
  fs = require("node:fs");
(async () => {
  const b = await chromium.launch({
    channel: "chrome",
    args: ["--use-angle=swiftshader", "--enable-unsafe-swiftshader"],
  });
  try {
    for (const mobile of [true, false]) {
      const p = await b.newPage({
        viewport: { width: 324, height: 392 },
        isMobile: mobile,
        hasTouch: mobile,
      });
      const errors = [];
      p.on("pageerror", (e) => errors.push(e.message));
      p.on("console", (m) => {
        if (m.type() === "error") errors.push(m.text().slice(0, 220));
      });
      await p.context().setOffline(true);
      await p.goto(
        require("node:url").pathToFileURL(
          path.resolve("portable/Jakarta-Berdarah" + (mobile ? "-Ringan" : "") + ".html"),
        ).href,
      );
      await p.click("#start");
      await p.click("#briefStart");
      await p.click("#skip");
      const { jpg, stats } = await p.evaluate(() => {
        state = "bench";
        opt.calm = true;
        const warnings = [];
        function verify(geo, bones, tag) {
          const a = geo.attributes,
            count = a.position.count;
          for (let attr of Object.values(a))
            if (attr.count !== count || !attr.array.every(Number.isFinite))
              throw Error(tag + " invalid attribute");
          if (geo.index.array.some((i) => i >= count)) throw Error(tag + " invalid vertex");
          const w = a.skinWeight.array,
            ix = a.skinIndex.array;
          for (let i = 0; i < w.length; i += 4) {
            if (
              Math.abs(1 - w[i] - w[i + 1] - w[i + 2] - w[i + 3]) > 0.0001 ||
              ix[i] >= bones ||
              ix[i + 1] >= bones
            )
              throw Error(tag + " joint");
          }
        }
        let checks = 0;
        for (let i = 0; i < zombies.length; i++)
          for (const z of zombies[i]) {
            verify(z.geo, zombies[i][0].joints.length, "infected " + i);
            checks++;
          }
        for (const n of [...neighbors, ...people]) {
          for (const low of [false, true]) {
            const surface = castShape(n.rig.id, low);
            verify(surface.geo, n.rig.model.skeleton.bones.length, n.name);
            checks++;
          }
        }
        for (const a of enemies.splice(0)) retire(a);
        Object.assign(g, { x: 0, z: 133, yaw: 0, pitch: 0, shock: 0, lamp: true });
        elapsed = 2.7;
        render();
        const cv = document.createElement("canvas");
        cv.width = 972;
        cv.height = 784;
        const ctx = cv.getContext("2d");
        camera.position.set(0, 1.56, 133);
        camera.lookAt(0, 1.34, 130.54);
        camera.fov = 26;
        camera.updateProjectionMatrix();
        for (const [i, n] of [...people, ...neighbors].entries()) {
          const r = n.rig;
          r.root.visible = true;
          r.root.position.set(0, 0, 130.54);
          r.root.rotation.y = 0.23;
          r.head.rotation.x = 0.1;
          r.arm.rotation.x = -0.143;
          actSurvivor(r, 1.72, 2.46);
          drawWorld();
          ctx.drawImage(renderer.domElement, (i % 3) * 324, Math.floor(i / 3) * 392, 324, 392);
          r.root.visible = false;
        }
        const n = neighbors[0];
        escort = n;
        Object.assign(n, { x: 0, z: 131, walk: 0.02, dir: 0, phase: 0, crouch: 0, fear: false });
        let slip = 0;
        for (let i = 0; i < 140; i++) {
          n.fear = i >= 63 && i <= 100;
          n.walk = n.fear ? 0 : 0.024;
          n.pace=n.walk*60;
          n.phase += n.walk * 2*PI / rescueCycle(n,n.pace);
          showNeighbors(i / 60 + 4);
          n.rig.root.updateMatrixWorld(true);
          for (const leg of n.rig.legs) {
            const h = leg.end.getWorldPosition(new V()).y;
            if (!Number.isFinite(h)) throw Error("non-finite ankle");
            slip = Math.max(slip, 0.092 * n.rig.root.scale.y - h);
          }
        }
        if (slip > 0.018) throw Error("floor penetration " + slip);
        return { jpg: cv.toDataURL("image/jpeg", 0.94).split(",")[1], stats: { meshes: checks, slip } };
      });
      console.log(mobile ? "Lite" : "Full", stats);
      assert.deepEqual(errors, []);
      if (process.argv[2]) {
        fs.mkdirSync(process.argv[2], { recursive: true });
        fs.writeFileSync(
          path.join(process.argv[2], mobile ? "castlite.jpg" : "cast.jpg"),
          Buffer.from(jpg, "base64"),
        );
      }
      await p.close();
    }
  } finally {
    await b.close();
  }
})().catch((e) => {
  console.error(e);
  process.exitCode = 1;
});
