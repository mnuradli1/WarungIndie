// Fixed objective snapshots only. No campaign driver, movement input or auto aim.
module.exports = async function checkStory(page) {
  return page.evaluate(() => {
    const checks = {};
    const test = (key, result) => (checks[key] = !!result);
    const valid = (text) => typeof text === "string" && !!text.trim() && !/undefined|NaN/.test(text);
    const at = ({ x, z }, dx = 0) => {
      g.x = x + dx;
      g.z = z;
      field();
      plotRoute();
    };
    const pointsTo = (p) => pathCells.length > 0 && cell(...pathCells[0]) === cell(p.x, p.z);
    const track = (id) => {
      g.field.track = id;
      plotRoute();
    };
    function stage(i) {
      Object.assign(g, { stage: i, convoy: false, leaveStudio: false });
      g.field.track = null;
      updateObjective();
      // Skip the random ambush and one-off radio triggers in timer fixtures.
      g.ambush = g.whispered = true;
      at(points[i - 1] || safeStreet);
    }
    state = "bench";
    resetWorld();
    resetField(null);
    Object.assign(g, { y: 0, air: false, hiding: null, climbing: null, shock: 0 });

    test("chapters", storyStages.length === 11 && storyStages.length === points.length);
    test(
      "briefings",
      storyStages.every(
        (s) =>
          Number.isInteger(s.act) &&
          s.act > 0 &&
          [s.chapter, s.title, s.why, s.action, s.destination].every(valid),
      ),
    );
    test(
      "routes",
      points.every((p, i) => {
        stage(i);
        return (
          !collides(g.x, g.z, 0.36) &&
          !collides(p.x, p.z, 0.36) &&
          travelTarget() === p &&
          pointsTo(p) &&
          valid(storyOrder())
        );
      }),
    );

    stage(0);
    const hi = points[0];
    test("firstOrder", /lingkaran/i.test(storyOrder()));
    drawRouteCues();
    test(
      "groundRoute",
      routeCues.visible &&
        routeCues.count > 0 &&
        routeCues.count <= 4 &&
        routeCues.instanceMatrix.array.every(Number.isFinite),
    );
    track(0);
    test("witness", travelTarget() === people[0] && pointsTo(people[0]));
    // Several hiding spots touch a counter. The nearest route tile has to
    // be reachable and in interaction range, not necessarily under the NPC.
    test(
      "civilian",
      neighbors.every((n, i) => {
        track("r" + i);
        const first = pathCells[0];
        return travelTarget() === n && first && !blocked[cell(...first)] && delta(...first, n) < 2.52;
      }),
    );
    const shop = shopRooms.get(lot(-20, 180));
    track("b" + shop.id);
    test("pinnedShop", travelTarget() === shop && pointsTo(shop));
    track(null);
    test("returnMain", travelTarget() === hi && pointsTo(hi));

    at(hi);
    g.zone = true;
    g.progress = 3;
    drawRouteCues();
    test("holdNoArrows", !routeCues.visible);
    test("defenseTimer", /9\s*dtk/i.test(storyOrder()));
    track(0);
    test("capturePriority", travelTarget() === hi && pointsTo(hi));
    track(null);
    at(hi, 9);
    objective(0.25);
    test("outsideZone", g.progress === 3 && /kembali/i.test(storyOrder()));
    at(hi);
    g.progress = hi.hold * 0.46;
    objective(0.1);
    test("firstRelay", g.relay && !g.relay.split && /2 garis/i.test(storyOrder()));
    const locked = g.progress;
    objective(0.2);
    test("relayPausesTimer", g.progress === locked && pointsTo(relays[0].position));
    at(relays[0].position);
    fixRelay(relayClose());
    objective(0.2);
    test("relayRestoresTimer", !g.relay && g.restored && g.progress > locked);

    for (const i of [1, 4]) {
      stage(i);
      const outside = storyOrder();
      at(points[i], 4);
      test("pickupHint" + i, valid(storyOrder()) && outside !== storyOrder() && objectiveProp.visible);
    }

    stage(5);
    g.zone = true;
    g.progress = 4;
    at(points[5], 5.1);
    objective(0.3);
    test("serverPaused", g.progress === 4 && /kembali.*server/i.test(storyOrder()));
    stage(7);
    at(points[7]);
    tripRelay(points[7]);
    track("r0");
    const correct = relays[1].position;
    test(
      "splitRelay",
      /3 garis/i.test(storyOrder()) && delta(correct.x, correct.z, g.relay) < 0.1 && pointsTo(correct),
    );
    at(correct);
    test("rightPanel", relayClose() === 1);

    stage(8);
    at(points[8]);
    g.leaveStudio = true;
    const delayed = storyOrder();
    at(points[8], 4);
    objective(0.1);
    test("studioReturn", valid(delayed) && !g.leaveStudio && storyOrder() !== delayed);
    g.field.saved.fill(true);
    test("civiliansSeparate", !readyDual());
    g.field.quests.fill(2);
    test("dualUnlocked", readyDual());
    g.field.saved.fill(false);

    for (const i of [3, 6, 9]) {
      stage(i);
      const p = points[i];
      g.boss = { x: p.x, z: p.z, type: p.boss, hp: 200, max: 200, warning: 0 };
      const ordinary = storyOrder();
      g.boss.warning = 1;
      track("r0");
      drawRouteCues();
      test(
        "bossWarning" + i,
        travelTarget() === p && valid(storyOrder()) && storyOrder() !== ordinary && !routeCues.visible,
      );
    }

    stage(10);
    const solo = storyOrder();
    const soloBriefing = storyStages[10].action;
    g.convoy = true;
    updateObjective();
    test(
      "finalChoice",
      /heli/i.test(solo) && storyOrder() !== solo && storyStages[10].action !== soloBriefing,
    );
    at(points[10]);
    g.zone = true;
    g.progress = 5;
    test("convoyTimer", /10\s*dtk/i.test(storyOrder()));
    at(points[10], 9);
    objective(0.25);
    test("convoyPaused", g.progress === 5 && !/10\s*dtk/i.test(storyOrder()));
    for (const stageNumber of [2, 6]) {
      stage(stageNumber);
      state = "play";
      advance();
      test(
        "act" + g.stage,
        state === "paused" &&
          modal === "briefing" &&
          $("briefStart").textContent.includes("babak") &&
          checkpoint.stage === g.stage,
      );
      state = "bench";
      $("overlay").hidden = true;
    }
    stage(2);
    track("b" + shop.id);
    advance();
    test("newMain", g.stage === 3 && g.field.track === null && travelTarget() === points[3]);
    stage(3);
    g.field.quests[1] = 1;
    at(people[1].site);
    patrol(0.05);
    test("optionalHunt", !g.hunt);
    track(1);
    patrol(0.05);
    test("chooseHunt", g.hunt && g.hunt.local === 1);
    abandonHunt();
    return { stages: points.length, checks };
  });
};
