// Staged WebGL checks. All storage is isolated in offline browser contexts.
const { chromium } = require("playwright-core");
const path = require("node:path"),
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
        viewport: mobile ? { width: 360, height: 740 } : { width: 1100, height: 660 },
        isMobile: mobile,
        hasTouch: mobile,
      });
      p.setDefaultTimeout(60000);
      const file = mobile ? "Jakarta-Berdarah-Ringan.html" : "Jakarta-Berdarah.html";
      const errors = [];
      p.on("pageerror", (e) => {
        console.error(e.message);
        errors.push(e.message);
      });
      await p.context().setOffline(true);
      await p.goto(require("node:url").pathToFileURL(path.resolve(__dirname, "../portable", file)).href);
      for (const id of ["start", "briefStart", "skip"]) await p.click("#" + id);
      await p.evaluate(() => {
        stopDialogue();
        g.radio = 0;
        g.shock = 0;
        ledger();
      });
      const pin = p.locator('[data-go="slips"]');
      if (mobile) await pin.tap();
      else await pin.click();
      const shops = await p.evaluate(() => {
        function check(ok, msg) {
          if (!ok) throw Error(msg);
        }
        const list = [];
        for (let i = 0; i < 8; i++) {
          state = "play";
          const target = sideGoal();
          check(target && target === g.busStop, "no stop " + i);
          check(!list.includes(target.trade), "duplicate");
          list.push(target.trade);
          Object.assign(g, { x: target.x, z: target.z, y: 0, shock: 0 });
          check(localAction()?.dispatch?.id === target.id, "printer " + target.id);
          contextAction();
          check(slipCount() === i + 1, "slip count");
          if (i < 7) check(checkpoint.field.survival.busPin === sideGoal().id, "saved pin");
        }
        check(!sideGoal(), "pin not cleared");
        return list;
      });
      console.log(file, "printer order", shops.join());
      async function ticket(name) {
        assert(
          await p.evaluate(() => {
            const paper = document.querySelector(".busTicket").getBoundingClientRect();
            const title = document.querySelector(".fareHead").getBoundingClientRect();
            const action = $("panel").querySelector("button").getBoundingClientRect();
            return (
              action.bottom <= innerHeight &&
              title.y >= paper.y &&
              title.bottom <= paper.bottom &&
              paper.width <= innerWidth &&
              $("panel").scrollWidth <= $("panel").clientWidth + 1
            );
          }),
          "ticket layout",
        );
        if (process.argv[2]) {
          fs.mkdirSync(process.argv[2], { recursive: true });
          await p.screenshot({ path: path.join(process.argv[2], name + ".jpg"), quality: 91 });
        }
      }
      await ticket(mobile ? "portrait" : "desktop");
      if (mobile) {
        await p.setViewportSize({ width: 812, height: 375 });
        await ticket("landscape");
      }
      const act = async (name) => {
        const el = p.getByRole("button", { name, exact: false }).first();
        if (mobile) await el.tap();
        else await el.click();
      };
      await act("Answer the driver");
      await act(mobile ? "Ring twice" : "Stay silent");
      await act("Fold the ticket");
      await p.evaluate(async (mobile) => {
        function check(ok, msg) {
          if (!ok) throw Error(msg);
        }
        await startGame(read("checkpoint"));
        check(kit().reply === (mobile ? "bell" : "quiet"), "restore reply");
        check(slipCount() === 8, "restore slips");
        stopDialogue();
        Object.assign(g, { x: 0, z: 133, radio: 0, broadcasts: [], time: 1, noise: 10 });
        for (const e of enemies.splice(0)) retire(e);
        terrorSpawn("peniru", 1.4, 124);
        reverseCall();
        check(g.echoSource && g.echoReady === 19, "echo perk");
        if (mobile) check(g.echoSource.call >= 6.5, "long Echo");
        combatStep(0.1);
        check(Math.abs(g.noise - (mobile ? 9.52 : 9.4)) < 0.001, "quiet perk");
        pauseGame();
        chooseTrial();
      }, mobile);
      await p.click('[data-trial="shift"]');
      await p.waitForFunction(() => modal === "arcade");
      const stats = await p.evaluate(async () => {
        function check(ok, msg) {
          if (!ok) throw Error(msg);
        }
        const route = g.trial.route;
        check(route === nightRoute(), "daily");
        const ring = beacon.children.find((o) => o.geometry?.type === "RingGeometry");
        const paths = [];
        for (let i = 0; i < 6; i++) {
          await startGame(null, false, "extraction", i);
          for (const site of g.trial.sites) {
            check(flow[cell(site.x, site.z)] < 1e6, "unreachable " + site.name);
            paths.push(site.key);
          }
        }
        resumeGame();
        check(ring.scale.x === 0.5, "sample ring");
        for (let j = 0; j < 3; j++) {
          const a = arcadeTarget();
          g.x = a.x;
          g.z = a.z;
          field();
          arcadeTick(0.016);
          check(g.trial.pack === j + 1, "sample " + j);
          if (j === 0) {
            const mimic = enemies.find((e) => e.terror === "peniru");
            check(mimic, "no Mimic");
            stopDialogue();
            Object.assign(g, { x: 0, z: 133, radio: 0, broadcasts: [], time: 20 });
            mimic.x = 1.4;
            mimic.z = 124;
            reverseCall();
            check(g.trial.shortcut, "no shortcut");
          }
        }
        check(ring.scale.x === 0.75, "pickup ring");
        Object.assign(g, { x: g.trial.post.x, z: g.trial.post.z, time: 111.2 });
        arcadeTick(4);
        hud();
        check($("mission").classList.contains("defending"), "no meter");
        g.x += 7;
        arcadeTick(0.9);
        check(g.trial.hold === 4, "grace");
        g.x -= 7;
        arcadeTick(3.01);
        check(state === "end" && $("panel").textContent.includes("Route best"), "win");
        $("panel").querySelector("button").click();
        await Promise.resolve();
        await Promise.resolve();
        check(g.trial.route === 5 && !g.trial.pack, "retry");
        await startGame(read("checkpoint"));
        check(ring.scale.x === 1 && kit().reply, "story after challenge");
        return paths.length;
      });
      assert.deepEqual(errors, []);
      console.log(file, "OK objectives", stats);
      await p.close();
    }
  } finally {
    await b.close();
  }
})().catch((e) => {
  console.error(e);
  process.exitCode = 1;
});
