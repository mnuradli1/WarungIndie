// Isolated fixtures, real game interactions. No campaign input or aim automation.
module.exports = async function checkShops(p) {
  return p.evaluate(() => {
    const checks = {};
    const test = (name, result) => (checks[name] = !!result);
    state = "play";
    resetWorld();
    resetField(null);
    Object.assign(g, {
      air: false,
      y: 0,
      climbing: null,
      hiding: null,
      shock: 0,
      stage: 0,
      med: 2,
      stamina: 100,
      hp: 100,
      slot: 2,
      fire: 0,
      slash: 0,
      reload: 0,
      noise: 0,
      quiet: 0,
      ammo: weapons.map((w) => w.size),
    });
    function place(x, z, yaw = 0) {
      Object.assign(g, { x, z, yaw, pitch: 0 });
      field();
      roomHUD();
      escapeHUD();
    }
    const door = gates.find((a) => a.x === -8 && a.z === 140),
      glass = gates.find((a) => a.x === -20 && a.z === 168);
    test("allGates", gates.length === 280 && buildings.every((b) => flow[cell(b.x, b.z)] < 1e6));
    place(-6, 140, PI / 2);
    test("prompt", $("inspect").textContent.includes("Buka pintu") && !$("inspect").hidden);
    const bounds = $("inspect").getBoundingClientRect();
    test(
      "ui",
      ["jump", "dash", "fire", "melee", "heal", "swap", "reload", "ammo"].every((id) => {
        const c = $(id).getBoundingClientRect();
        return (
          Math.min(bounds.right, c.right) - Math.max(bounds.left, c.left) <= 2 ||
          Math.min(bounds.bottom, c.bottom) - Math.max(bounds.top, c.top) <= 2
        );
      }),
    );
    test("closed", collides(-8, 140, 0.36) && wallDist(-6, 140, -1, 0, 4) < 2 && blocked[cell(-8, 140)]);
    $("inspect").click();
    tickGates(0.25);
    test("lifting", door.lift === 0.5 && collides(-8, 140, 0.36));
    tickGates(0.28);
    field();
    test(
      "open",
      door.open &&
        !collides(-8, 140, 0.36) &&
        wallDist(-6, 140, -1, 0, 4) === 4 &&
        !blocked[cell(-8, 140)],
    );
    place(-8, 140);
    contextAction();
    test("noCrush", door.open && !movingGates.size);
    place(-10, 140);
    const guard = enemy(-8, 140, 0);
    contextAction();
    test("enemyBlocks", door.open && !movingGates.size);
    guard.dead = 1;
    contextAction();
    tickGates(0.55);
    test("closeInside", !door.open && collides(-8, 140, 0.36));
    contextAction();
    tickGates(0.55);
    place(-20, 164, PI);
    const e = enemy(-20, 166, 0);
    const old = e.hp;
    shoot();
    test("firstHit", !glass.open && e.hp < old);
    e.dead = 1;
    g.fire = 0;
    shoot();
    test(
      "bullet",
      glass.open &&
        !blocked[cell(-20, 168)] &&
        !collides(-20, 168, 0.36) &&
        g.noise >= 33 &&
        chips.length > 0,
    );
    updateChips(2);
    test("cleanup", chips.length === 0);
    place(-20, 126.4, PI);
    g.edge = 0;
    impact();
    test("blade", g.field.broken[lot(-20, 140)]);
    blast(60, 126, 0);
    test("blast", g.field.broken[lot(60, 140)]);
    place(20, 166, PI);
    contextAction();
    test("touchGlass", g.field.broken[lot(20, 180)]);
    place(-16.65, 186.2);
    const food = localAction()?.item;
    contextAction();
    contextAction();
    test("meal", food && !food.med && g.field.taken[food.key] && g.field.meals === 1);
    g.hp = 73;
    g.stamina = 14;
    eatMeal();
    test("eat", g.field.meals === 0 && g.hp === 88 && g.stamina === 64);
    place(63.21, 145.5);
    const meds = localAction()?.item;
    g.med = 5;
    contextAction();
    test("capacity", meds?.med && !g.field.taken[meds.key]);
    g.med = 2;
    contextAction();
    contextAction();
    test("meds", g.med === 3 && g.field.taken[meds.key]);
    const cp = JSON.parse(JSON.stringify(checkpoint));
    resetField(null);
    field();
    test(
      "newRun",
      !door.open && !glass.open && !Object.keys(g.field.taken).length && collides(-8, 140, 0.36),
    );
    resetField(cp);
    field();
    test(
      "checkpoint",
      door.open && glass.open && g.field.taken[meds.key] && g.field.taken[food.key] && cp.med === 3,
    );
    place(-17, 136.82);
    contextAction();
    const n = neighbors[0];
    test("invited", escort === n && travelTarget() === shelter);
    const threat = enemy(n.x, n.z + 1, 0);
    guideNeighbor(0.05);
    test("threat", n.fear && travelTarget() === n);
    threat.dead = 1;
    place(0, 142);
    guideNeighbor(0.05);
    test("wait", n.wait && travelTarget() === n);
    // Only the NPC moves. Fixed player locations on both sides of the doorway.
    function follow(seconds) {
      for (let i = 0; i < seconds * 30; i++) guideNeighbor(1 / 30);
    }
    place(-11, 140);
    follow(2.5);
    place(-4, 140);
    follow(2);
    test("walkOut", n.x > -8 && !collides(n.x, n.z, 0.28));
    place(1, 142);
    follow(2.5);
    place(4, 150);
    follow(3.4);
    test("guardTime", escort === n && n.arrive > 0);
    follow(3.15);
    showNeighbors(elapsed);
    test(
      "safe",
      !escort && g.field.saved[0] && g.field.parts === 1 && n.rig.root.visible && !n.pin.visible,
    );
    const saved = JSON.parse(JSON.stringify(checkpoint));
    resetField(saved);
    test(
      "saved",
      g.field.saved[0] && delta(shelter.x, shelter.z, n) < 2 && neighborLog().includes(n.reply),
    );
    for (let i = 1; i < 3; i++) {
      const q = neighbors[i];
      place(q.x - 1, q.z + 1);
      contextAction();
      test("accept" + i, escort === q);
      place(shelter.x, shelter.z);
      q.x = shelter.x - 0.65;
      q.z = shelter.z;
      follow(3.25);
    }
    test("family", g.field.saved.every(Boolean) && g.field.parts === 3 && g.stage === 0);
    resetField({ field: {} });
    field();
    test("legacy", !g.field.saved.some(Boolean) && !escort && g.field.meals === 0 && !glass.open);
    state = "bench";
    return { stock: stock.length, gates: gates.length, checks };
  });
};
