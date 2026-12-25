// Offline audio integration, fresh local storage for every profile.
const { chromium } = require("playwright-core");
const assert = require("node:assert/strict");
const { pathToFileURL } = require("node:url");
const path = require("node:path");
const bank = require("../voice/build.cjs")();
const { compile, bark } = require("../voice/script.cjs");
const script = compile();
const compactCount = Object.keys(script).filter((id) => bank[id] && !bark[id]).length;
assert.deepEqual(
  Object.keys(script)
    .filter((id) => !bank[id])
    .sort(),
  ["end-dimas", "record1"],
);
assert.equal(compactCount, 136);
assert.equal(Object.keys(bank).length, 178);
(async () => {
  const browser = await chromium.launch({
    channel: "chrome",
    args: ["--use-angle=swiftshader", "--enable-unsafe-swiftshader"],
  });
  try {
    for (const [file, mobile] of [
      ["portable/Jakarta-Berdarah.html", false],
      ["portable/Jakarta-Berdarah-Ringan.html", true],
      ["index.html", true],
    ]) {
      const page = await browser.newPage({
        viewport: mobile ? { width: 844, height: 390 } : { width: 1366, height: 768 },
        hasTouch: mobile,
        isMobile: mobile,
      });
      const errors = [];
      page.on("pageerror", (e) => errors.push(e.message));
      await page.context().setOffline(true);
      await page.goto(pathToFileURL(path.resolve(__dirname, "..", file)).href);
      await page.click("#start");
      await page.click("#briefStart");
      await page.waitForFunction(
        () => typeof talking !== "undefined" && talking?.id === "film-01" && talking.source,
      );
      await page.click("#skip");
      await page.waitForFunction(() => state === "play" && talking?.id === "radio-01" && talking.source);
      const result = await page.evaluate(async () => {
        const checks = [];
        function ok(label, v) {
          if (!v) throw new Error(label);
          checks.push(label);
        }
        const wait = (ms) => new Promise((done) => setTimeout(done, ms));
        const full = !!soundBank.storm;
        ok("English document", document.documentElement.lang === "en");
        ok("Text-only messages", !soundBank["end-dimas"] && !soundBank.record1);
        ok(
          "District instructions",
          districtSites.every((site) => soundBank[voiceId(site.name + " · " + site.hint)]),
        );
        ok(
          "Civilian outcomes",
          neighbors.every(
            (n) => soundBank[voiceId("CAMP · " + n.name + " didn't make it. We've closed that route.")],
          ),
        );
        ok(
          "All branching epilogues",
          [
            "end-dual",
            "end-mother",
            "end-secret-a",
            "end-secret-b",
            "end-convoy",
            "end-lab",
            "film-13",
            ...Array.from({ length: 7 }, (_, i) => "absent" + (i + 1)),
          ].every((id) => soundBank[id]),
        );
        ok("Web Audio", audioCtx.state === "running");
        journal();
        ok("paused", !talking && modal === "journal");
        let replay = document.querySelector("#logs .playLine");
        ok("replay button", replay);
        replay.click();
        await wait(100);
        ok("replay active", talking?.id === "radio-01" && talking.source);
        replay.click();
        ok("replay stopped", !talking);
        for (let i = 0; i < 3; i++) {
          question(i);
          const btns = $("panel").querySelectorAll(".testimony .playLine");
          ok("conversation controls " + i, btns.length === 2);
          {
            await clipFor("ask" + i);
            ok("ask " + i, talking?.id === "ask" + i && !!talking.source);
            // Let one exchange run in real time and interrupt the others.
            if (i === 0) {
              for (let n = 0; n < 65 && talking?.id === "ask0"; n++) await wait(80);
            } else btns[1].click();
            await clipFor("reply" + i);
            ok("answer " + i, talking?.id === "reply" + i && !!talking.source);
            btns[1].click();
            ok("answer cancelled", !talking);
          }
        }
        const ids = Object.keys(soundBank);
        let decoded = 0;
        for (const key of ids) {
          const b = await clipFor(key);
          if (
            !b ||
            !Number.isFinite(b.duration) ||
            b.duration <= 0.15 ||
            Math.abs(b.duration - soundBank[key][1]) > 0.17
          )
            throw Error(key + " decode");
          decoded++;
        }
        ok("cache bounded", soundCache.size <= (mobile ? 5 : 10));
        ok(
          "all story transmissions",
          calls.flat().every((s) => soundBank[voiceId(s)]),
        );
        {
          ok(
            "rescues",
            neighbors.every((n) => soundBank[voiceId(n.line)]),
          );
          ok(
            "side quests",
            people.every((n) => [n.clue, n.done, n.offer].every((s) => soundBank[voiceId(s)])),
          );
        }
        await sayLine(calls[0][0]);
        const original = talking.source;
        await sayLine(calls[7][1]);
        ok(
          "false transmission",
          talking.source.buffer === original.buffer && talking.source.playbackRate.value < 1,
        );
        const first = sayLine(calls[0][1]),
          next = sayLine(calls[2][0]);
        await Promise.all([first, next]);
        ok("newest wins", talking.id === "radio-05");
        opt.sound = false;
        mix();
        ok("master mute", !talking && master.gain.value === 0);
        opt.sound = true;
        opt.speech = 0;
        mix();
        await sayLine(calls[0][0]);
        ok("voice mute", !talking && master.gain.value > 0);
        opt.speech = 90;
        mix();
        resumeGame();
        g.safe = 20;
        g.radio = 0;
        g.voiceAt = 0;
        callout("low");
        ok("optional barks", full ? talking?.id === "low" : !talking);
        stopDialogue();
        radio(calls[0][0]);
        await clipFor("radio-01");
        radio(calls[0][1]);
        ok("queue", talking?.id === "radio-01" && g.broadcasts.length === 1);
        await wait(245);
        pauseGame();
        await wait(200);
        ok("pause offset", g.savedRadio?.offset > 0 && !talking);
        resumeGame();
        await clipFor("radio-01");
        ok("resume offset", talking?.id === "radio-01" && talking.offset > 0);
        talking.source.playbackRate.value = 12;
        for (let n = 0; n < 50 && talking?.id !== "radio-02"; n++) await wait(80);
        ok(
          "next broadcast " + JSON.stringify([state, talking?.id, g.broadcasts.length, g.time]),
          talking?.id === "radio-02" && !g.broadcasts.length,
        );
        stopDialogue();
        hushThreats();
        opt.scares = false;
        scare(1);
        ok("scare disabled", !liveThreats.size);
        opt.scares = true;
        g.scareTime = 0;
        scare(1);
        ok("scare layers", liveThreats.size === 3);
        for (let j = 0; j < 9; j++) threatClip(null, ["roar", 0.1, 0.7, 1], 0.2);
        ok("bounded effects", liveThreats.size <= (mobile ? 3 : 5));
        g.shock = 0;
        hushThreats();
        const testEnemy = enemy(g.x + 3, g.z, 0);
        enemyVoice(testEnemy);
        const v = Array.from(liveThreats)[0];
        ok("spatial filter", v?.actor === testEnemy && v.filter && v.pan);
        testEnemy.dead = 0.1;
        positionThreat(v, audioCtx.currentTime);
        ok("no voice after death", !liveThreats.size);
        if (full) {
          stopDialogue();
          fadePlace();
          const saved = districtNow;
          districtNow = { key: "mrt" };
          locationAudio();
          ok("platform", placeSound?.id === "tunnel");
          for (const site of districtSites.filter((s) => s.key !== "mrt")) {
            districtNow = site;
            locationAudio();
            ok(
              site.key,
              !!placeSound &&
                placeSound.id === districtSounds[site.key] &&
                Number.isFinite(placeVolumes[placeSound.id]),
            );
          }
          districtNow = saved;
          const player = { x: g.x, z: g.z, y: g.y, generator: g.generator, hiding: g.hiding };
          Object.assign(g, { x: 63, z: 100, y: 0, generator: 1 });
          locationAudio();
          await clipFor("diesel");
          ok("generator running", placeSound?.id === "diesel" && placeSound.source?.loop);
          locationAudio();
          g.x = 85;
          g.y = deckHeight;
          locationAudio();
          ok("wind on roof", placeSound?.id === "roofwind");
          g.hiding = {};
          locationAudio();
          ok("locker muffles location", !placeSound);
          Object.assign(g, player);
          opt.environ = false;
          ok("legacy fallback", !objectSound("bell", 0.3));
          opt.environ = true;
        }
        pauseGame();
        ok("pause stops", !talking && !placeSound);
        settings();
        const controls = $("panel").textContent;
        ok(
          "preferences",
          controls.includes("Dialogue volume") && controls.includes("Combat callouts") === full,
        );
        return { checks: checks.length, decoded, cache: soundCache.size };
      });
      assert.equal(result.decoded, file.includes("Ringan") ? compactCount : Object.keys(bank).length);
      assert.deepEqual(errors, []);
      console.log(file, result);
      await page.close();
    }
  } finally {
    await browser.close();
  }
})().catch((e) => {
  console.error(e);
  process.exitCode = 1;
});
