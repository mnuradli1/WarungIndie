"use strict";
// Keeper trail. All operating positions are on public paths. The station's
// local +Z is the visitor side, including the west window on level B1.
const fieldTrials = (() => {
  const sites = [
    [
      9,
      56.3,
      "Reptile House",
      "Scan both terrariums and close the shutter over the warm coil. Track it twice.",
      reptile,
    ],
    [
      49,
      16.3,
      "Primate Research Lab",
      "Demonstrate the hook on the practice latch. Lift the pin before sliding the bolt. Then give the hook to the ape.",
      primate,
    ],
    [
      49,
      -23.7,
      "Elephant Sanctuary",
      "Follow the muddy prints to the occupied feeder. Take fruit from the basket and fill the opposite trough.",
      elephant,
    ],
    [
      9,
      -23.7,
      "Aviary",
      "Check all three evacuation calls. Two repeat the same route. Cut the wire to the mimic.",
      aviary,
    ],
    [
      -82.9,
      -216,
      "Aquarium B1",
      "Descend the ramp north of the west train stop. Vent the highest pressure first. Finish before the glass gives way.",
      aquarium,
    ],
  ].map(([x, z, name, tip, build], id) => ({
    x,
    z,
    name,
    tip,
    id,
    build,
    goal: id === 4 ? { x: x + 3.75, z } : { x, z: z + 3.95 },
    controls: [-1.9, 0, 1.9].map((u) =>
      id === 4 ? { x: x + 0.85, z: z - u } : { x: x + u, z: z + 0.85 },
    ),
  }));
  const steel = 0x233335,
    trim = 0x9b865f,
    red = 0x9c3924,
    gold = "#ffce75",
    green = "#70ffd6",
    danger = "#ff7849",
    pick = (n) => Math.floor(Math.random() * n),
    clamp = (v) => Math.max(0, Math.min(1, v)),
    blk = (g, c, x, y, z, w, h, d, rot = 0) =>
      box(c, x, y, z, w, h, d, 0, 0, rot, g),
    done = (s) => run?.trials?.includes(s.id);
  badges.fieldTrials = [
    "Night keeper",
    "Complete all five keeper trials in one shift",
  ];

  // Repaint a plate only on a change of reading. The same texture survives resets.
  function plate(g, x, y, z, width, height, heading = false) {
    const map = texture(heading ? 768 : 320, 80, () => {});
    const mat = new T.MeshBasicMaterial({ map });
    const panel = piece(g, mat, new T.PlaneGeometry(width, height));
    panel.position.set(x, y, z);
    let old;
    return (label, ink = gold) => {
      if (old === label + ink) return;
      old = label + ink;
      const c = map.image.getContext("2d"),
        w = map.image.width;
      c.fillStyle = "#0c2123";
      c.fillRect(0, 0, w, 80);
      c.strokeStyle = ink;
      c.lineWidth = 2;
      c.strokeRect(5, 5, w - 10, 70);
      c.fillStyle = ink;
      c.font = "bold 46px monospace";
      c.textAlign = "center";
      c.fillText(label, w / 2, 56, w - 28);
      map.needsUpdate = true;
    };
  }
  function build(s) {
    const g = (s.root = groupIn(scene, s.x, expansionY(s.x, s.z), s.z));
    if (s.id === 4) g.rotation.y = pi / 2;
    const fixed = groupIn(g);
    const height = s.id === 4 ? 3.47 : 3.18;
    for (const x of [-2.89, 2.89]) {
      blk(fixed, steel, x, height / 2, 0.42, 0.15, height, 0.48);
      for (let k = 0; k < 5; k++)
        blk(
          fixed,
          k % 2 ? steel : trim,
          x,
          0.49 + 0.16 * k,
          0.67,
          0.15,
          0.16,
          0.04,
        );
      blk(fixed, gold, x, height - 0.24, 0.68, 0.085, 0.29, 0.045);
    }
    blk(fixed, steel, 0, height, 0.45, 6.12, 0.2, 1.05);
    blk(fixed, trim, 0, height + 0.115, 0.49, 6.17, 0.045, 1.15);
    blk(fixed, steel, 0, 0.54, 0.37, 5.72, 1, 0.8);
    blk(fixed, trim, 0, 1.02, 0.48, 5.79, 0.075, 1);
    blk(fixed, steel, 0, 0.65, 0.85, 5.77, 0.095, 0.09);
    if (s.id !== 4) blk(fixed, 0x172524, 0, 1.88, 0.076, 5.76, 1.81, 0.13);
    plate(
      g,
      0,
      height - 0.27,
      0.79,
      5.42,
      0.47,
      true,
    )("0" + (s.id + 1) + "  /  " + s.name.toUpperCase());
    s.labels = [];
    s.rims = [];
    for (const x of [-1.9, 0, 1.9]) {
      blk(fixed, steel, x, 1.24, 0.69, 1.71, 0.43, 0.3);
      const stripe = blk(g, gold, x, 1.48, 0.84, 1.61, 0.044, 0.052);
      stripe.material = stripe.material.clone();
      s.rims.push(stripe.material);
      s.labels.push(plate(g, x, 1.24, 0.86, 1.62, 0.38));
      for (const sign of [-1, 1])
        for (let j = 0; j < 3; j++)
          blk(
            fixed,
            trim,
            x + sign * 0.56,
            0.78 + j * 0.069,
            0.783,
            0.41,
            0.025,
            0.02,
          );
    }
    s.light = glow(0, height - 0.52, 0.92, 0xffb650, 1.7, 0.29, g);
    s.draw = s.build(g, fixed, s);
    compact(fixed);
    g.traverse((o) => {
      o.castShadow = false;
    });
  }
  function fresh(s) {
    s.state = {
      phase: 0,
      side: pick(2) * 2,
      call: pick(3),
      checks: 0,
      order: shuffled([1, 2, 3]),
      end: -99,
    };
  }
  function reset() {
    run.trials = sites
      .filter((s) => Array.isArray(run.trials) && done(s))
      .map((s) => s.id);
    for (const s of sites) fresh(s);
  }
  function goal() {
    if (run?.pin !== "trials") return null;
    let s = sites[run.trialPin];
    if (!s || done(s)) s = sites.find((q) => !done(q));
    return s ? [s.goal, s.name] : null;
  }
  function ticket(target) {
    const s = sites.find(site => site.goal === target);
    if (!s || done(s)) return;
    const q = s.state;
    switch (s.id) {
      case 0:
        if (q.until > time) return "Seal the warm tank";
        return q.phase ? "Scan again" : "Scan the two tanks";
      case 1:
        return q.copy != null ? "Watch its hand" :
          ["Take the hook", "Lift the pin", "Slide the bolt", "Pass the hook"][q.phase];
      case 2:
        return q.phase ? "Fill the empty trough" : "Take the fruit";
      case 3:
        if (q.checks === 7) return "Cut the odd call";
        return "Check calls " + [0, 1, 1, 2, 1, 2, 2][q.checks] + "/3";
      case 4:
        return q.impact > time ? "Wait for the seal" : "Vent highest first";
    }
  }
  // The compass leads to the standing mark first. Once there, face
  // an actual control, including the west-facing station downstairs.
  const panels = ["Tanks", "Primate lock", "Feeders", "Aviary", "Aquarium B1"];
  function guide(target) {
    const s = sites.find(site => site.goal === target);
    if (!s || done(s)) return;
    const choice = focus();
    const panel = panels[s.id];
    if (choice?.s === s) {
      const i = choice.i, at = s.controls[i];
      return { at, panel, text: held(s,i) ? panel : "[" + control17("KeyE") + "] " + panel };
    }
    const at = s.controls[1];
    return { at, panel, text: bearing(at) + (facing(at) < .81 ? " Face controls" : " Move closer") };
  }
  function journalPage(back) {
    const count = sites.filter(done).length;
    sheet(
      "KEEPER TRAIL  /  " + count + " OF 5",
      "Field trials",
      "<p>" +
        (count === 5
          ? "Every station is safe. The last entry in the keeper’s ledger is in your handwriting."
          : "Select a station to track it. Stand outside the south fence, face a control and press " +
            control17("KeyE") +
            ". The last station is below the west platform.") +
        "</p>" +
        sites
          .map(
            (s) =>
              '<button class="line" data-trial="' +
              s.id +
              '" ' +
              (done(s) ? "disabled" : "") +
              "><strong>" +
              (done(s)
                ? "✓ "
                : goal()?.[0] === s.goal
                  ? "◎ "
                  : "0" + (s.id + 1) + "  ") +
              s.name +
              "</strong>" +
              (done(s) ? records[s.id] : s.tip) +
              "</button>",
          )
          .join(""),
      [
        ["BACK", back],
        ["RESUME", resume],
      ],
      back,
    );
    for (const b of $("card").querySelectorAll("[data-trial]"))
      b.onclick = () => {
        const s = sites[+b.dataset.trial];
        run.trialPin = s.id;
        run.pin = "trials";
        saveShift(true);
        resume();
        notify(s.tip, 6);
      };
  }
  const records = [
    "The heat trail ends inside an empty keeper’s boot.",
    "The ape opened the door and waited for the keeper to step inside.",
    "The herd turned away from the service path. One set of tracks walked on two feet.",
    "The false call was coming from a nest full of discarded radios.",
    "The pressure held. A hand on the other side wiped the glass clean.",
  ];
  function complete(s) {
    s.state.end = time;
    run.trials.push(s.id);
    const all = sites.every(done);
    if (all) earn("fieldTrials");
    if (run.pin === "trials" && run.trialPin === s.id) {
      const next =
        sites.find((q) => !done(q) && q.id > s.id) ||
        sites.find((q) => !done(q));
      run.trialPin = next?.id;
    }
    if (all && run.pin === "trials") run.pin = "main";
    sfx("lock", 0.35, 1.18);
    saveShift(true);
    notify(
      (all ? "Trail complete" : s.name + " secured") + " · " + records[s.id],
      5,
    );
  }
  function solid(x, z, r = 0.36) {
    return sites.some((s) => {
      const u = s.id === 4 ? s.z - z : x - s.x,
        d = s.id === 4 ? x - s.x : z - s.z;
      return Math.abs(u) < 3 + r && d > -0.14 - r && d < 1.08 + r;
    });
  }
  // Use the same angular selection for mouse, touch, controller and the live highlight.
  function focus() {
    if (
      mode !== "play" ||
      hidden ||
      death ||
      inRide() ||
      enclosure ||
      field17.cam >= 0 ||
      bossActive()
    )
      return;
    for (const s of sites) {
      if (
        done(s) ||
        distance(s, p) > 6 ||
        (s.id === 4 ? p.x - s.x : p.z - s.z) < 0.9
      )
        continue;
      let best = 0.81,
        i = -1;
      for (const [j, c] of s.controls.entries()) {
        const a = facing(c);
        if (distance(p, c) < 4.15 && a > best) {
          i = j;
          best = a;
        }
      }
      if (i >= 0) return { s, i };
    }
  }
  // An animation, an already seated valve or a safety interlock still
  // captures the input. It must not spend a second turn or trigger a prop.
  function held(s,i) {
    const q = s.state;
    if (s.id === 4) {
      if (q.impact > time) return "WAIT · SEALING";
      if (q.order[i] > 3 - q.phase) return "SEALED";
    }
    if (s.id === 1 && q.copy != null) return "WATCH ITS HAND";
    return "";
  }
  function act() {
    const v = focus();
    if (!v) return false;
    const { s, i } = v,
      q = s.state;
    if (held(s,i)) return true;
    animateHand();
    sfx("click", 0.25);
    const say = (msg) => notify(msg, 3.3);
    switch (s.id) {
      case 0:
        if (i === 1) {
          q.until = time + 9;
          say("Thermal scan · Seal the warm coil with the side shutter.");
        } else if (!(q.until > time))
          say("Use the central thermal scanner first.");
        else if (i !== q.side) {
          q.until = 0;
          say("Cold tank. Scan again.");
        } else if (++q.phase === 2) complete(s);
        else {
          q.side = pick(2) * 2;
          q.until = 0;
          say("First coil secured. Scan for a second snake.");
        }
        break;
      case 1:
        if (!q.phase && i === 0) {
          q.phase = 1;
          say("Hook in hand. Lift the pin before moving the bolt.");
        } else if (q.phase === 1 && i === 2) {
          q.phase = 2;
          say("The pin is up. Slide the bolt.");
        } else if (q.phase === 2 && i === 0) {
          q.phase = 3;
          say("Latch released. Pass the hook through the middle slot.");
        } else if (q.phase === 3 && i === 1) {
          q.copy = time;
          say("Watch its hand.");
        } else
          say(
            [
              "Take the hook from the left rack.",
              "The bolt is pinned. Lift the pin on the right.",
              "Slide the bolt on the left.",
              "Pass the hook through the middle slot.",
            ][q.phase],
          );
        break;
      case 2:
        if (i === 1) {
          q.phase = 1;
          say("Trace the footprints. Load the empty trough across from them.");
        } else if (!q.phase) say("Take fruit from the basket first.");
        else if (i === q.side) {
          sfx("giant", 0.28, 0.85);
          q.phase = 0;
          say("The herd stayed put. Get more fruit for the opposite trough.");
        } else complete(s);
        break;
      case 3:
        if (q.checks !== 7) {
          q.checks |= 1 << i;
          q.last = i;
          q.heard = time;
          ambience.sound("bisik", 0.36, s.controls[i], 1);
          say(
            "Channel " +
              "ABC"[i] +
              " · " +
              call(q, i) +
              (q.checks === 7 ? " · Cut the odd call." : ""),
          );
        } else if (i === q.call) complete(s);
        else {
          q.checks = 0;
          say("That was a keeper. Check the three calls again.");
        }
        break;
      case 4:
        if (!q.until) q.until = time + 18;
        if (q.order[i] === 3 - q.phase) {
          if (++q.phase === 3) complete(s);
          else say("Pressure falling. Vent the highest remaining gauge.");
        } else {
          q.until -= 4;
          sfx("glass", 0.32, 0.8);
          say("Pressure surge! Highest reading first.");
        }
        break;
    }
    return true;
  }
  function update(dt) {
    const ape = sites[1],
      tank = sites[4],
      q = tank.state;
    if (!done(ape) && ape.state.copy != null && time - ape.state.copy > 2.85)
      complete(ape);
    if (!done(tank) && q.until && time >= q.until) {
      q.until = 0;
      q.phase = 0;
      q.impact = time + 1.4;
      if (distance(tank, p) < 10) {
        sfx("glass", 0.49);
        sfx("giant", 0.5, 0.78);
        notify("Emergency seal engaged. Retry the valves, highest first.");
      }
    }
    const v = focus();
    $("hint").classList.toggle("trialPrompt", !!v);
    if (!v) return;
    const { s, i } = v;
    // The transient caption can be replaced by a danger callout. Keep
    // the direction from the overhead plate at the sight on a narrow FOV.
    const label = s.id === 3 && s.state.checks === 7
      ? "CUT " + "ABC"[i] + " · " + call(s.state, i).slice(5)
      : readings(s)[i];
    const timer =
      s.id === 4 && q.until ? " · " + Math.ceil(q.until - time) + " s" : "";
    readout17.hint = (held(s,i) || usePrompt17()+"  "+label) + timer;
  }
  function call(q, i) {
    return (q.side === 0) === (i === q.call) ? "EVAC EAST" : "EVAC WEST";
  }
  function readings(s) {
    const q = s.state;
    if (done(s)) return ["SAFE", "✓  0" + (s.id + 1), "SAFE"];
    switch (s.id) {
      case 0:
        return [0, 1, 2].map((i) =>
          i === 1
            ? "SCAN " + (q.phase + 1) + "/2"
            : q.until > time
              ? i === q.side
                ? "SEAL 38°C"
                : "SEAL 19°C"
              : "SHUTTER",
        );
      case 1:
        return q.copy != null
          ? ["LIFT", "COPYING", "SLIDE"]
          : [q.phase ? "SLIDE BOLT" : "TAKE HOOK", "PASS HOOK", "LIFT PIN"];
      case 2:
        return [
          "FEED LEFT",
          q.phase ? "FRUIT HELD" : "TAKE FRUIT",
          "FEED RIGHT",
        ];
      case 3:
        return [0, 1, 2].map((i) =>
          q.checks === 7
            ? "CUT " + "ABC"[i]
            : q.checks & (1 << i)
              ? call(q, i)
              : "CHECK " + "ABC"[i],
        );
      case 4:
        return q.order.map((n) =>
          n > 3 - q.phase ? "SEALED" : "VENT " + n + " BAR",
        );
    }
  }
  function render(t) {
    const v = run && focus();
    for (const s of sites) {
      if (
        !run ||
        !s.state ||
        mode === "title" ||
        distance(cam.position, s) > 30
      ) {
        if (s.root) s.root.visible = false;
        continue;
      }
      if (!s.root) build(s);
      s.root.visible = true;
      const finished = done(s),
        labels = readings(s);
      s.light.material.color.set(finished ? green : gold);
      for (let j = 0; j < 3; j++) {
        const lit = v?.s === s && v.i === j;
        s.rims[j].color.set(finished ? green : lit ? "#ffffff" : "#92542c");
        s.labels[j](labels[j], finished ? green : lit ? "#ffffff" : gold);
      }
      s.draw(s.state, finished, reduce ? 0 : t);
    }
  }
  function ring(g, c, x, y, z, r, d) {
    const path = new T.CatmullRomCurve3(
      Array.from({ length: 16 }, (_, i) => {
        const a = (i * pi) / 8;
        return new T.Vector3(r * Math.cos(a), r * Math.sin(a), 0);
      }),
      true,
    );
    const o = piece(
      g,
      new T.MeshLambertMaterial({ color: c }),
      new T.TubeGeometry(path, 24, d, 7, true),
    );
    o.position.set(x, y, z);
    return o;
  }
  function reptile(g, fixed) {
    const glowMat = new T.MeshBasicMaterial({ color: 0xff7231 }),
      snake = groupIn(g, 0, 1.59, 0.45),
      left = plate(g, -1.9, 2.49, 0.86, 1.31, 0.22),
      right = plate(g, 1.9, 2.49, 0.86, 1.31, 0.22);
    const points = [],
      radii = [];
    for (let i = 0; i <= 36; i++) {
      let a = (i * pi) / 9;
      points.push([
        Math.sin(a) * (0.55 - i * 0.006),
        0.12 + i * 0.006,
        Math.cos(a) * 0.19,
      ]);
      radii.push(Math.min(0.095, 0.016 + i * 0.012));
    }
    sinew(snake, glowMat, points, radii, 48);
    sinew(
      snake,
      glowMat,
      [
        [0, 0.32, 0.18],
        [0.17, 0.51, 0.08],
        [-0.03, 0.63, 0.16],
      ],
      [0.1, 0.076, 0.055],
    );
    mass(snake, glowMat, -0.06, 0.65, 0.18, 0.145, 0.085, 0.105);
    for (const x of [-0.129, 0.009])
      mass(snake, pitchMat, x, 0.665, 0.264, 0.018, 0.018, 0.016);
    compact(snake);
    const screens = [];
    for (const x of [-1.9, 1.9]) {
      for (const u of [-0.83, 0.83])
        blk(fixed, trim, x + u, 2, 0.46, 0.052, 1.12, 0.67);
      for (let i = -4; i <= 4; i++) {
        const a = x + i * 0.17;
        limb(
          0x457658,
          [a, 1.5, 0.28],
          [a + Math.sin(i) * 0.29, 1.88 + 0.47 * Math.cos(i * 4), 0.32],
          0.18,
          fixed,
          "tip",
        );
      }
      const pane = piece(
        g,
        new T.MeshBasicMaterial({
          color: 0x296659,
          transparent: true,
          opacity: 0.48,
          depthWrite: false,
        }),
        new T.PlaneGeometry(1.6, 0.86),
      );
      pane.position.set(x, 1.94, 0.81);
      screens.push(pane);
    }
    blk(fixed, steel, 0, 2, 0.56, 1.29, 1.05, 0.47);
    mass(g, mane, 0, 2, 0.8, 0.39, 0.39, 0.081);
    ring(g, 0xdcae67, 0, 2, 0.84, 0.432, 0.045);
    const sweep = groupIn(g, 0, 2, 0.91);
    blk(sweep, green, 0, 0.176, 0, 0.025, 0.35, 0.017);
    for (let i = -1; i <= 1; i++)
      blk(fixed, "#418b72", 0, 2 + 0.17 * i, 0.89, 0.59, 0.012, 0.012);
    return (q, end, t) => {
      const scan = !end && q.until > time;
      sweep.rotation.z = scan ? (reduce ? -0.6 : t * 3.2) : 0;
      snake.visible = scan;
      snake.position.x = (q.side - 1) * 1.9 + 0.05 * Math.sin(t * 3);
      screens.forEach((obj, j) => {
        const hot = q.side === j * 2;
        obj.material.color.set(scan ? (hot ? 0xba3513 : 0x387be9) : 0x296659);
        obj.material.opacity = scan ? 0.24 : 0.51;
        [left, right][j](
          end
            ? "CLEAR"
            : scan
              ? hot
                ? "38°C  COIL"
                : "19°C  COLD"
              : "IR  /  OFF",
          scan && hot ? danger : green,
        );
      });
    };
  }
  function primate(g, fixed) {
    // The keeper demonstrates on the two brass parts. The ape copies each
    // motion on the inner lock before the barred door slides off its tracks.
    const ape = groupIn(g, 0, 1.48, 0.26),
      face = groupIn(ape, 0, 0.67, 0.13);
    mass(ape, hideMat, 0, 0.25, 0, 0.42, 0.43, 0.19);
    mass(face, mane, 0, 0, 0, 0.317, 0.323, 0.21);
    mass(face, leather, 0, -0.049, 0.151, 0.23, 0.208, 0.109);
    mass(face, leather, 0, -0.12, 0.239, 0.18, 0.102, 0.079);
    for (const k of [-1, 1]) {
      mass(face, leather, k * 0.314, 0.011, 0.061, 0.084, 0.119, 0.057);
      mass(face, mane, k * 0.107, 0.024, 0.226, 0.084, 0.053, 0.036);
      mass(face, lampEye, k * 0.107, 0.027, 0.252, 0.03, 0.026, 0.018);
      mass(face, mane, k * 0.032, -0.088, 0.312, 0.017, 0.013, 0.014);
      mass(
        face,
        hideMat,
        k * 0.117,
        0.099,
        0.22,
        0.131,
        0.042,
        0.039,
        k * 0.22,
      );
    }
    sinew(
      ape,
      hideMat,
      [
        [-0.28, 0.48, 0],
        [-0.48, 0.37, 0.15],
        [-0.45, 0.1, 0.37],
      ],
      [0.146, 0.123, 0.079],
    );
    mass(ape, leather, -0.45, 0.1, 0.39, 0.097, 0.11, 0.064);
    const arm = groupIn(ape, 0.31, 0.42, 0.1);
    sinew(
      arm,
      hideMat,
      [
        [0, 0, 0],
        [0.14, -0.17, 0.04],
        [0.19, -0.34, 0.22],
      ],
      [0.14, 0.095, 0.071],
    );
    mass(arm, leather, 0.19, -0.34, 0.26, 0.08, 0.071, 0.077);
    compact(ape);
    compact(face);
    const door = groupIn(g, 0, 2, 0.72);
    for (let i = -3; i <= 3; i++)
      blk(door, steel, i * 0.259, 0, 0, 0.048, 1.18, 0.063);
    for (const y of [-0.54, 0.54]) blk(door, trim, 0, y, 0, 1.71, 0.061, 0.09);
    compact(door);
    const hook = groupIn(g);
    sinew(
      hook,
      brass,
      [
        [0, 0, 0],
        [0, 0.43, 0],
        [-0.08, 0.54, 0],
        [-0.16, 0.48, 0],
      ],
      [0.034, 0.034, 0.033, 0.027],
    );
    blk(hook, red, 0, 0.031, 0, 0.085, 0.21, 0.085);
    const pin = blk(g, gold, 1.9, 1.93, 0.66, 0.105, 0.43, 0.09);
    const bolt = blk(g, trim, -1.9, 1.95, 0.7, 0.84, 0.094, 0.1);
    for (const k of [-1, 1]) {
      blk(fixed, steel, k * 1.9, 1.95, 0.42, 1.39, 0.71, 0.38);
      for (const j of [-1, 1])
        blk(fixed, trim, k * 1.9 + j * 0.32, 1.96, 0.66, 0.073, 0.35, 0.054);
    }
    const eyelet = ring(g, 0xe1b24b, 1.9, 2.18, 0.66, 0.086, 0.027);
    return (q, end, t) => {
      const elapsed = q.copy == null ? (end ? 4 : 0) : time - q.copy;
      const lift = clamp((elapsed - 0.38) * 2),
        slide = clamp((elapsed - 1.04) * 2),
        open = clamp(elapsed - 1.63);
      door.position.x = -1.81 * open;
      arm.rotation.z = lift * 1.45 - slide * 0.93;
      face.rotation.y =
        q.copy == null && !end
          ? [-0.52, 0.52, -0.52, 0][q.phase]
          : 0.45 * lift - 0.69 * slide;
      face.rotation.x = 0.14 * Math.sin(t * 1.4) + 0.18 * open;
      pin.position.y =
        1.93 + (q.phase >= 2 && q.copy == null ? 0.19 : 0.19 * lift);
      eyelet.position.y = pin.position.y + 0.25;
      bolt.position.x =
        -1.9 - (q.phase >= 3 && q.copy == null ? 0.19 : 0.19 * slide);
      if (q.copy != null || end) {
        const a = arm.rotation.z;
        hook.position.set(
          0.31 + 0.19 * Math.cos(a) + 0.34 * Math.sin(a),
          1.9 + 0.19 * Math.sin(a) - 0.34 * Math.cos(a),
          0.83,
        );
        hook.rotation.z = 0.19 + slide;
      } else {
        hook.rotation.z = q.phase === 2 ? 1.2 : 0;
        hook.position.set(
          [-1.9, 1.98, -1.58, 0.46][q.phase],
          q.phase === 1 ? 1.69 : 1.58,
          0.84,
        );
      }
    };
  }
  function elephant(g, fixed) {
    const hide = surface(0x75685d, 0x191513, 0.015),
      herd = groupIn(g, 0, 2.08, 0.27);
    mass(herd, hide, 0, 0, 0, 0.54, 0.514, 0.29);
    for (const k of [-1, 1]) {
      mass(herd, hide, k * 0.59, 0.021, -0.019, 0.372, 0.481, 0.16, -k * 0.29);
      mass(herd, horn, k * 0.59, 0.012, 0.059, 0.273, 0.354, 0.11, -k * 0.29);
      mass(herd, pitchMat, k * 0.298, 0.018, 0.244, 0.064, 0.044, 0.046);
      mass(herd, lampEye, k * 0.298, 0.018, 0.28, 0.021, 0.017, 0.018);
      sinew(
        herd,
        ivory,
        [
          [k * 0.22, -0.17, 0.19],
          [k * 0.31, -0.46, 0.46],
          [k * 0.39, -0.29, 0.67],
        ],
        [0.067, 0.041, 0.004],
      );
    }
    compact(herd);
    const trunk = groupIn(herd, 0, 0.04, 0.19);
    sinew(
      trunk,
      hide,
      [
        [0, 0, 0],
        [0.02, -0.26, 0.29],
        [-0.06, -0.48, 0.42],
        [0.06, -0.48, 0.54],
      ],
      [0.18, 0.126, 0.08, 0.059],
    );
    const prints = groupIn(g);
    for (let j = 0; j < 5; j++) {
      const x = 0.41 + j * 0.37 + 0.144 * (j % 2 === 0 ? -1 : 1),
        z = 5.1 - j * 0.69;
      mass(prints, leather, x, 0.029, z, 0.243, 0.021, 0.291);
      for (let k = -1; k <= 1; k++)
        mass(
          prints,
          brass,
          x + 0.115 * k,
          0.032,
          z - 0.234 + k * k * 0.041,
          0.052,
          0.02,
          0.062,
        );
    }
    compact(prints);
    const basket = groupIn(g, 0, 1.5, 0.55);
    for (let j = 0; j < 8; j++)
      mass(
        basket,
        j % 2 ? brass : gums,
        0.22 * Math.sin(j * 2.1),
        0.11 + 0.07 * (j % 3),
        0.15 * Math.cos(j * 2),
        0.132,
        0.127,
        0.119,
      );
    compact(basket);
    for (const x of [-1.9, 0, 1.9]) {
      blk(fixed, 0x624131, x, 1.545, 0.81, 1.31, 0.132, 0.18);
      for (const k of [-1, 1])
        blk(fixed, trim, x + k * 0.64, 1.55, 0.53, 0.08, 0.24, 0.64);
    }
    return (q, end, t) => {
      const k = q.side - 1,
        u = end ? clamp((time - q.end) * 0.4) : 0;
      prints.scale.x = k;
      herd.position.x = k * 1.76 * Math.cos(pi * u);
      trunk.rotation.z = 0.18 * Math.sin(t * 1.3) + 0.51 * Math.sin(pi * u);
      basket.visible = !q.phase || end;
      basket.position.x = end ? -1.9 * k : 0;
      basket.position.y = end ? 1.5 - 0.49 * clamp((u - 0.73) * 4) : 1.5;
    };
  }
  function aviary(g, fixed) {
    const lines = [],
      birds = [],
      wires = [];
    for (const x of [-1.9, 0, 1.9]) {
      const horn = piece(
        fixed,
        brass,
        new T.CylinderGeometry(0.299, 0.115, 0.39, 18, 1, true),
      );
      horn.position.set(x, 1.93, 0.52);
      horn.rotation.x = pi / 2;
      mass(fixed, mane, x, 1.93, 0.39, 0.17, 0.17, 0.05);
      ring(g, 0xb8a173, x, 1.93, 0.716, 0.297, 0.027);
      const wire = groupIn(g, x, 1.5, 0.21);
      sinew(
        wire,
        gums,
        [
          [0.39, 0, 0.46],
          [0.58, 0.04, 0.35],
          [0.5, 0.28, 0.1],
          [0, 0.41, 0.1],
        ],
        [0.029, 0.029, 0.029, 0.029],
      );
      wires.push(wire);
      lines.push(plate(g, x, 2.49, 0.81, 1.56, 0.251));
      const bird = groupIn(g, x - 0.56, 1.82, 0.55);
      mass(bird, mane, 0, 0, 0, 0.132, 0.21, 0.125, -0.2);
      mass(bird, mane, 0.044, 0.185, 0.024, 0.131, 0.125, 0.122);
      mass(bird, lampEye, 0.094, 0.205, 0.124, 0.02, 0.02, 0.02);
      sinew(
        bird,
        brass,
        [
          [0.099, 0.177, 0.094],
          [0.175, 0.156, 0.174],
          [0.193, 0.091, 0.184],
        ],
        [0.049, 0.033, 0.002],
      );
      for (let k of [-1, 1])
        mass(bird, hideMat, k * 0.094, -0.015, 0, 0.06, 0.164, 0.112, k * 0.41);
      compact(bird);
      birds.push(bird);
    }
    return (q, end, t) => {
      for (let j = 0; j < 3; j++) {
        const exposed = end && j === q.call,
          speaking = q.last === j && time - q.heard < 1.15;
        lines[j](
          exposed
            ? "MIMIC"
            : q.checks & (1 << j)
              ? call(q, j)
              : "CH 0" + (j + 1),
          exposed ? danger : green,
        );
        birds[j].rotation.y = 0.36 * Math.sin(t * (speaking ? 9 : 1.2) + j);
        birds[j].position.y =
          1.82 + (speaking ? 0.08 * Math.abs(Math.sin(t * 6)) : 0);
        birds[j].visible = !exposed;
        wires[j].visible = !exposed;
      }
    };
  }
  function aquarium(g, fixed) {
    const creature = groupIn(g, 0, 2.11, -3.39),
      wheels = [],
      dials = [],
      needles = [];
    const scales = surface(0x344c50, 0x83e0de, 0.011);
    mass(creature, scales, 0, 0, -0.41, 1.18, 0.98, 0.97);
    mass(creature, gums, 0, -0.12, 0.435, 0.72, 0.668, 0.21);
    mass(creature, mane, 0, -0.12, 0.465, 0.64, 0.614, 0.215);
    for (const k of [-1, 1]) {
      mass(creature, scales, k * 0.757, 0.396, 0.116, 0.34, 0.35, 0.37);
      mass(creature, lampEye, k * 0.811, 0.442, 0.415, 0.13, 0.136, 0.094);
      mass(creature, pitchMat, k * 0.811, 0.442, 0.494, 0.025, 0.103, 0.025);
      for (let j = 0; j < 4; j++)
        sinew(
          creature,
          scales,
          [
            [k * 0.86, 0.17, -0.33],
            [k * 1.48, 0.11 + j * 0.17, -0.51],
            [k * (1.95 + j * 0.14), -0.47 + j * 0.35, -1.07],
          ],
          [0.16, 0.11, 0.002],
        );
    }
    for (let i = 0; i < 26; i++) {
      const a = (2 * pi * i) / 26,
        c = Math.cos(a),
        s = Math.sin(a);
      sinew(
        creature,
        ivory,
        [
          [0.624 * c, -0.12 + 0.586 * s, 0.57],
          [0.554 * c, -0.12 + 0.508 * s, 0.725],
          [0.44 * c, -0.12 + (0.195 + 0.12 * (i % 2)) * s, 0.758],
        ],
        [0.067, 0.043, 0.003],
        5,
        5,
      );
    }
    compact(creature);
    for (let i = 0; i < 3; i++) {
      const x = (i - 1) * 1.9;
      const wheel = groupIn(g, x, 1.91, 0.67);
      ring(wheel, red, 0, 0, 0, 0.324, 0.056);
      for (let j = 0; j < 3; j++)
        blk(wheel, red, 0, 0, 0, 0.593, 0.063, 0.056, (j * pi) / 3);
      mass(wheel, brass, 0, 0, 0.041, 0.094, 0.095, 0.081);
      compact(wheel);
      wheels.push(wheel);
      blk(fixed, steel, x, 1.61, 0.27, 0.173, 1.81, 0.26);
      mass(fixed, chalk, x, 2.586, 0.39, 0.284, 0.284, 0.052);
      ring(g, trim, x, 2.586, 0.43, 0.282, 0.031);
      for (let j = -2; j <= 2; j++)
        blk(
          fixed,
          steel,
          x + 0.223 * Math.sin(j * 0.61),
          2.586 + 0.223 * Math.cos(j * 0.61),
          0.448,
          0.023,
          0.052,
          0.022,
          -j * 0.61,
        );
      const needle = groupIn(g, x, 2.58, 0.461);
      blk(needle, red, 0, 0.083, 0, 0.029, 0.212, 0.031);
      needles.push(needle);
      dials.push(plate(g, x, 2.389, 0.481, 0.43, 0.142));
    }
    const timer = plate(g, 0, 2.966, 0.56, 2.63, 0.213, true);
    return (q, end, t) => {
      const impact = q.impact > time;
      const u = end
        ? 1 - clamp((time - q.end) * 0.78)
        : impact
          ? clamp((q.impact - time) * 1.6)
          : q.until
            ? clamp(1 - (q.until - time) / 18)
            : 0;
      creature.position.z = -3.18 + u * 2.25;
      creature.position.x = 0.78 * u + (1 - u) * 0.85 * Math.sin(t * 0.71);
      creature.position.y = 2.18 + 0.061 * Math.sin(t * 1.63);
      creature.rotation.z = 0.086 * Math.sin(t * 1.4);
      creature.visible = !end || u > 0;
      for (let j = 0; j < 3; j++) {
        const n = end || q.order[j] > 3 - q.phase ? 0 : q.order[j];
        dials[j](n + " bar", n ? gold : green);
        needles[j].rotation.z = 1.14 - n * 0.76;
        wheels[j].rotation.z = n ? 0 : pi * 0.49;
      }
      timer(
        end
          ? "GLASS SECURE"
          : impact
            ? "IMPACT"
            : q.until
              ? "CONTACT IN " + Math.ceil(q.until - time) + " s"
              : "HIGH TO LOW",
        q.until || impact ? danger : green,
      );
    };
  }
  return { act, update, render, reset, journalPage, goal, ticket, guide, solid };
})();
function trialAct() {
  return fieldTrials.act();
}
function trialFrame(dt) {
  fieldTrials.update(dt);
}
function trialRender(t) {
  fieldTrials.render(t);
}
function trialReset() {
  fieldTrials.reset();
}
function trialJournal(back) {
  fieldTrials.journalPage(back);
}
function trialGoal() {
  return fieldTrials.goal();
}
function trialSolid(x, z, r) {
  return fieldTrials.solid(x, z, r);
}
