// Run in an isolated page after the non-campaign scenarios in escape.cjs.
// Fixed fixtures exercise the game's actual bullet trace. No targeting assistance.
module.exports = async function checkFuel(page) {
  return page.evaluate(() => {
    const cases = {};
    function verify(name, condition) {
      cases[name] = !!condition;
    }
    const drums = fuelSites.filter((f) => f.drum),
      cars = fuelSites.filter((f) => !f.drum);
    const car = cars.find((f) => f.key === "V3.35,118"),
      drum = drums.find((f) => f.key === "D1.7,121.7");
    const first = drums.find((f) => f.key === "D-1.46,130.4");
    function prepare() {
      state = "play";
      resetWorld();
      resetField(null);
      Object.assign(g, {
        x: 3.35,
        z: 128,
        y: 0,
        yaw: 0,
        pitch: -0.074,
        slot: 2,
        hp: 100,
        kills: 0,
        fire: 0,
        shock: 0,
        dash: 0,
        guard: 0,
        safe: 0,
        slash: 0,
        reload: 0,
        decoyCD: 14,
        mode: 1,
        stage: 0,
        air: false,
        hiding: null,
        noise: 0,
        quiet: 0,
        hit: 0,
      });
      g.ammo[2] = 14;
    }
    function wait(t) {
      for (let n = 0; n < Math.round(t * 50); n++) {
        elapsed += 0.02;
        tickFuel(0.02);
      }
    }
    prepare();
    verify(
      "targets",
      car &&
        drum &&
        first &&
        cars.every(
          (f) =>
            f.panels.length === 2 &&
            [-1, 1].every((s) => {
              const shift = s * (f.bus ? 1.4 : 0.965);
              return (
                fuelTarget(f.wall, f.x + (f.turn ? 0 : shift), 0.86, f.z + (f.turn ? shift : 0)) === f
              );
            }),
        ),
    );
    g.pitch = 0;
    shoot();
    verify("glass", !liveFuel.length);
    g.fire = 0;
    g.pitch = -0.074;
    g.x = 4.7;
    shoot();
    verify("door", !liveFuel.length);
    g.x = 3.35;
    g.fire = 0;
    const front = enemy(3.35, 124);
    verify("occludedLabel", !aimedFuel());
    shoot();
    verify("occludedShot", front.hp < front.max && !liveFuel.length);
    prepare();
    const a = enemy(2.24, 119.85),
      b = enemy(4.22, 120.1),
      c = enemy(5.21, 120.28);
    verify("panel", aimedFuel() === car);
    shoot();
    verify("alarm", drawToAlarm(a, 9) && !a.dead && car.fuse > 1.6);
    g.fire = 0;
    shoot();
    wait(1);
    verify("oneFuse", liveFuel.length === 1 && car.fuse > 0 && car.fuse < 1);
    wait(0.96);
    verify(
      "firstBlast",
      car.spent && drum.fuse > 0 && !drum.spent && g.hp === 100 && a.dead && b.dead && c.dead,
    );
    verify("reward", g.field.fuelKills === 3 && g.decoyCD === 0);
    wait(0.36);
    render();
    verify(
      "chain",
      drum.spent && liveFuel.length === 2 && g.field.spent.length === 2 && g.noise === 100,
    );
    verify("noGhost", !collides(drum.x, drum.z, 0.2) && collides(car.x, car.z, 0.2));
    verify(
      "fx",
      fireClouds.count > 0 &&
        spills.count === 2 &&
        [
          barrelLids,
          drumBodies,
          drumBands,
          scars,
          waveRings,
          fireGlints,
          fireSmoke,
          fireClouds,
          fuelPlates,
        ].every((m) => m.count <= m.instanceMatrix.count),
    );
    g.x = 1.7;
    g.z = 122.41;
    const walker = enemy(1.02, 122.05);
    wait(0.52);
    verify("fire", g.hp < 100 && walker.hp < walker.max);
    wait(6);
    const health = g.hp;
    g.safe = 0;
    wait(0.6);
    verify("burnout", !liveFuel.length && g.hp === health);
    saveProgress();
    const cp = JSON.parse(JSON.stringify(checkpoint));
    prepare();
    verify("newSession", !car.spent && !drum.spent && collides(drum.x, drum.z, 0.2));
    resetField(cp);
    verify(
      "restore",
      car.spent &&
        drum.spent &&
        g.field.fuelKills >= 3 &&
        !liveFuel.length &&
        !collides(drum.x, drum.z, 0.2),
    );
    prepare();
    g.x = -1.46;
    g.z = 137;
    g.pitch = -0.139;
    verify("drumTarget", aimedFuel() === first);
    shoot();
    const roof = enemy(-0.51, 129);
    roof.floor = deckHeight;
    g.z = 132.05;
    wait(0.2);
    verify("drumHit", g.hp < 100 && first.spent && roof.hp === roof.max);
    verify("cover", !fuelClear(-1.46, 130.4, 1.04, -3.9, 134.46, 1.04, first.wall));
    prepare();
    blast(1.7, 122.8, 100);
    verify("splash", drum.fuse > 0);
    prepare();
    const carrier = enemy(-0.69, 130.42, 1, 7);
    strike(carrier, 980, false);
    verify("exploder", first.fuse > 0);
    prepare();
    const old = opt.calm;
    opt.calm = true;
    primeFuel(car);
    wait(1.9);
    render();
    verify("calm", !waveRings.count && burstLight.intensity === 0);
    opt.calm = old;
    state = "bench";
    return { drums: drums.length, vehicles: cars.length, checks: cases };
  });
};
