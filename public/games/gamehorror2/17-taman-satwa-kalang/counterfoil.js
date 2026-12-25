"use strict";
// A railway case for Story. Each find is still there if the player leaves
// the page before committing a choice. Only the active find needs a model.
const counterfoil17 = (() => {
  const stops = [
    {
      x: -28,
      z: 21.5,
      label: "Torn tickets",
      where: "Just west of the fire alarm, on the deer side of the road.",
      task: "Check the ticket stubs",
    },
    {
      x: -58,
      z: -10,
      label: "Keeper’s post",
      where:
        "On the west side of the crocodile fence, south of the empty trough.",
      task: "Find the time card",
    },
    {
      x: -22,
      z: -125,
      label: "Time clock",
      where:
        "On the road between the radio tower and the Depot, west of the platform.",
      task: "Clock the keeper out",
    },
  ];
  const inStory = () => run?.route?.mode === "campaign";
  const step = () => run?.counterfoil?.step ?? 0;
  const next = () => inStory() && run.route.chapter > 0 && stops[step()];
  const goal = () => {
    const site = next();
    return site ? [site, site.label] : null;
  };
  const action = () => next()?.task || "Check the Log";
  const title = "Half Fare";
  const stub = (number, label, stamp) =>
    '<div style="display:flex;align-items:center;gap:8px;justify-content:space-between;margin:7px 0;padding:6px 10px;color:#31221f;background:#e9cf9f;border-left:5px dotted #182425;font:bold clamp(11px,2.9vw,14px) monospace">' +
    '<span style="letter-spacing:1px">' +
    number +
    "</span><span>" +
    label +
    '</span><span style="border:1px solid;padding:3px 5px;color:#8e3029;transform:rotate(-3deg)">' +
    stamp +
    "</span></div>";
  const note = (heading, body) =>
    '<div class="line"><strong>' + heading + "</strong>" + body + "</div>";
  const ticket =
    "The till sold two fares. Three people rode the last train. The back of the child’s stub says OUT in blue ink.";
  const confession =
    "“Smoke on the platform. The turnstile wouldn’t let my little girl through. I cut the OUT box off my time card, wrote 410 on it and fed it into the slot. I told Sinta I’d be ten minutes.”";
  const keepsakes = {
    drawing:
      "Sinta’s drawing. Two pairs of yellow boots, a big pair and a little pair. She’s put a smile on each toe.",
    invitation:
      "Sinta’s wedding invitation. The ceremony is at dawn. On the back, in pencil, a map from the zoo to the house.",
  };
  function reunion() {
    const { date, gift } = run.counterfoil;
    if (date === "fire")
      return gift === "drawing"
        ? "The little girl presses the paper to his knees. “You forgot something.” He squats in the rain and draws a smile on each of her boots. The train leaves with both of them on it."
        : "The little girl traces the route on the invitation. “Who lives there?” Bayu reads the bride’s name twice. “You will.” He folds the map into her pocket and takes her hand.";
    return gift === "drawing"
      ? "Bayu holds out the drawing. The woman lifts her wedding dress just enough to show him the yellow boots. The smiles are fresh. He has to sit down."
      : "Bayu unfolds the map. “It’ll take me ten minutes.” His daughter takes the pencil and draws two small figures at the station. “We’ll walk from here.”";
  }
  function epilogue() {
    if (!inStory() || step() !== 3) return "";
    return (
      "<p>" +
      (run.counterfoil.date === "fire"
        ? "In a photograph from Sinta’s wedding, her father is beside her. His hair has gone white."
        : "In Sinta’s wedding photograph, the man giving her away looks younger than the bride.") +
      "</p>"
    );
  }
  function track() {
    if (!next()) return;
    run.pin = "counterfoil";
    saveShift(true);
    resume();
    notify(action() + " · " + next().where, 5);
  }
  function journal(back = resume) {
    const n = step(),
      site = next(),
      buttons = [];
    let body = "";
    if (!inStory() || run.route.chapter === 0)
      body =
        "<p>The railway returns box opens after the fire alarm in the Story prologue.</p>";
    else if (site) {
      body = note(site.task, site.where + " Look for the coral ticket lamp.");
      buttons.push(["TRACK " + site.label.toUpperCase(), track]);
    }
    if (n >= 1) body += note("01  /  Ticket 410", ticket);
    if (n >= 2)
      body +=
        note("02  /  Bayu · Keeper", confession) +
        note("Enclosed with the card", keepsakes[run.counterfoil.gift]);
    if (n === 3)
      body += note(
        "03  /  " +
          (run.counterfoil.date === "fire" ? "Night of the fire" : "Today"),
        reunion(),
      );
    buttons.push(["BACK", back]);
    sheet("TORN TICKETS  /  " + n + " OF 3", title, body, buttons, back);
  }
  function commit(from, choice, text) {
    // Replacing the record also keeps a checkpoint in memory independent.
    if (step() !== from) return;
    run.counterfoil = { ...run.counterfoil, ...choice, step: from + 1 };
    const site = next();
    if (!site) {
      if (run.pin === "counterfoil") run.pin = "main";
      earn("counterfoil");
    }
    grace = Math.max(grace, 5);
    saveShift(true);
    sfx("click", 0.32);
    const buttons = [["CONTINUE", resume]];
    if (site && run.pin !== "counterfoil")
      buttons.push(["TRACK NEXT FIND", track]);
    sheet(
      "TORN TICKETS  /  " + (from + 1) + " OF 3",
      site ? title : "Ten minutes",
      "<p>" +
        (text || reunion()) +
        "</p>" +
        (site
          ? note(site.task, site.where)
          : note(
              "SHIFT CLOSED",
              "Bayu’s name slips off the duty board. A wet uniform drops to the floor at your feet.",
            )),
      buttons,
      resume,
    );
  }
  function inspect(wrong) {
    const flip = (n) => () => {
      if (n !== 410) return inspect(n);
      commit(
        0,
        {},
        ticket +
          " A crescent of the keeper’s seal survives at the torn edge. Beneath it, a crocodile.",
      );
    };
    sheet(
      "TORN TICKETS  /  01",
      "The last train",
      "<p>Three torn stubs in the returns box. The roll in the till still has its next ticket attached. Number 410.</p>" +
        stub("408", "ADULT", "BOARDED") +
        stub("410", "CHILD", "BOARDED") +
        stub("409", "ADULT", "BOARDED") +
        (wrong
          ? note(
              "No. " + wrong,
              "A clean tear along the perforations. The till sold this one. Which number is still on the roll?",
            )
          : "<p>Which stub did somebody make by hand?</p>"),
      [
        ["408", flip(408)],
        ["410", flip(410)],
        ["409", flip(409)],
        ["LEAVE", resume],
      ],
      resume,
    );
  }
  function post() {
    const send = (gift) => () =>
      commit(
        1,
        { gift },
        "The envelope seals itself around " +
          (gift === "drawing" ? "the drawing" : "the invitation") +
          ". Without the OUT box Bayu could never clock off. He’s scratched “ten minutes” into this post thousands of times. The writing goes all the way down into the earth.",
      );
    sheet(
      "TORN TICKETS  /  02",
      "Still on duty",
      stub("BAYU", "IN  17.00", "OUT  ▢") +
        "<p>Stub 410 fits the hole in a keeper’s time card. On the back, a confession.</p>" +
        note("Crocodile keeper", confession) +
        "<p>His daughter has been leaving letters here for years. There’s room for one in the pay envelope.</p>" +
        note("01", keepsakes.drawing) +
        note("02", keepsakes.invitation),
      [
        ["SEND DRAWING", send("drawing")],
        ["SEND INVITATION", send("invitation")],
        ["LEAVE", resume],
      ],
      resume,
    );
  }
  function punch() {
    sheet(
      "TORN TICKETS  /  03",
      "The date wheel",
      stub("410", "BAYU", "OUT") +
        "<p>You fit the stub back into the card. Behind the glass a young man lifts his head. A line of identical men stretches down the platform. One for every shift he couldn’t end.</p>" +
        note(
          "NIGHT OF THE FIRE",
          "Send him back to the little girl waiting on the train. The years she spent waiting for him will be erased.",
        ) +
        note(
          "TODAY",
          "Let him step out beside the bride. She’ll remember every day he was gone. He hasn’t aged a minute.",
        ) +
        "<p>He’ll take " +
        (run.counterfoil.gift === "drawing"
          ? "her drawing"
          : "her wedding invitation") +
        " with him. The clock will punch once.</p>",
      [
        ["NIGHT OF THE FIRE", () => commit(2, { date: "fire" })],
        ["TODAY", () => commit(2, { date: "today" })],
        ["LEAVE", resume],
      ],
      resume,
    );
  }
  function nearby() {
    const site = next();
    return (
      site &&
      mode === "play" &&
      !death &&
      !hidden &&
      !enclosure &&
      field17.cam < 0 &&
      !inRide() &&
      !bossActive() &&
      distance(p, site) < 2.9
    );
  }
  function tick() {
    if (nearby() && !$("hint").textContent)
      $("hint").textContent =
        (mobile ? "USE" : "[ E ]") + "  " + next().label.toUpperCase();
  }
  function act() {
    if (!nearby()) return false;
    animateHand();
    sfx("click", 0.3);
    [inspect, post, punch][step()]();
    return true;
  }

  // One shared, double-sided ticket punch. The enameled face and its paper
  // insert change at each stop. No new textures are allocated on retries.
  let rig, lamp, face, painted;
  function build() {
    rig = groupIn(scene);
    // One shared draw for the cast iron post, crank and lacquered casing.
    // Entries face both ways so either approach to the footpath reads clearly.
    const cast = new T.InstancedMesh(geometries.box, staticLit, 96);
    const pivot = new T.Object3D();
    cast.count = 0;
    rig.add(cast);
    const black = 0x201e20,
      metal = 0x555d59,
      oxide = 0x9a3324,
      brass = 0xce9c54;
    function part(color, y, z, w, h, d, x = 0, rx = 0, rz = 0) {
      pivot.position.set(x, y, z);
      pivot.rotation.set(rx, 0, rz);
      pivot.scale.set(w, h, d);
      pivot.updateMatrix();
      cast.setMatrixAt(cast.count, pivot.matrix);
      cast.setColorAt(cast.count++, new T.Color(color));
    }
    part(black, 0.04, 0, 0.52, 0.08, 0.46);
    part(metal, 0.118, 0, 0.384, 0.12, 0.32);
    part(black, 0.182, 0, 0.34, 0.035, 0.29);
    part(0x4b4e49, 0.54, 0, 0.203, 0.69, 0.182);
    part(oxide, 0.79, 0, 0.298, 0.108, 0.25);
    part(black, 0.847, 0, 0.64, 0.048, 0.366);
    part(oxide, 1.2, 0, 0.64, 0.68, 0.32);
    part(black, 1.514, 0, 0.68, 0.066, 0.37);
    part(0x58605a, 1.56, 0, 0.728, 0.036, 0.45);
    part(brass, 1.531, 0, 0.694, 0.012, 0.409);
    // Guard the pilot light with crossbars and a rain cap.
    part(black, 1.597, 0, 0.245, 0.044, 0.218);
    box("#ff8156", 0, 1.687, 0, 0.178, 0.14, 0.148, 0, 0, 0, rig);
    part(black, 1.772, 0, 0.266, 0.035, 0.224);
    part(metal, 1.797, 0, 0.146, 0.023, 0.143);
    part(brass, 1.694, 0, 0.204, 0.012, 0.182);
    for (const s of [-1, 1]) {
      const edge = s * 0.173;
      part(black, 1.242, 0, 0.035, 0.432, 0.272, s * 0.326);
      for (let i = 0; i < 5; i++)
        part(metal, 1.373 - i * 0.045, 0, 0.048, 0.022, 0.191, s * 0.333);
      part(brass, 1.471, edge, 0.612, 0.024, 0.035);
      part(black, 1.138, edge, 0.604, 0.027, 0.032);
      part(black, 1.025, edge, 0.516, 0.128, 0.058);
      part(metal, 1.082, s * 0.205, 0.532, 0.027, 0.073, 0, 0.22 * s);
      part(brass, 1.052, s * 0.206, 0.427, 0.009, 0.046);
      part(0xe6c78d, 0.953, s * 0.244, 0.238, 0.173, 0.01, 0, -0.32 * s);
      part(0x782a26, 0.909, s * 0.265, 0.235, 0.018, 0.011, 0, -0.32 * s);
      part(0x8e764c, 0.851, s * 0.246, 0.461, 0.021, 0.178);
      part(black, 0.874, s * 0.338, 0.465, 0.062, 0.025);
      part(black, 0.488, s * 0.094, 0.104, 0.426, 0.008);
      part(brass, 0.618, s * 0.1, 0.083, 0.08, 0.011, 0, 0, 0.785);
      for (const k of [-1, 1]) {
        part(metal, 1.686, s * 0.082, 0.015, 0.158, 0.017, k * 0.095);
        part(brass, 1.31, edge, 0.023, 0.321, 0.022, k * 0.294);
        part(metal, 0.484, s * 0.096, 0.021, 0.508, 0.02, k * 0.087);
        part(brass, 0.104, s * 0.185, 0.036, 0.048, 0.033, k * 0.207);
        for (const y of [0.905, 1.453])
          part(brass, y, s * 0.198, 0.031, 0.031, 0.041, k * 0.283, 0, 0.44);
      }
      // Side-mounted ratchet lever. Keep it well inside the walking lane.
      part(black, 1.107, 0, 0.096, 0.139, 0.164, s * 0.37);
      part(brass, 1.174, 0, 0.061, 0.262, 0.052, s * 0.469, 0, -s * 0.66);
      part(black, 1.288, 0, 0.077, 0.081, 0.31, s * 0.55);
      part(brass, 1.288, 0, 0.038, 0.088, 0.318, s * 0.55);
    }
    face = texture(320, 176, () => {});
    const mat = new T.MeshBasicMaterial({ map: face });
    const plane = new T.PlaneGeometry(0.58, 0.32);
    for (const s of [-1, 1]) {
      const panel = piece(rig, mat, plane);
      panel.position.set(0, 1.31, 0.164 * s);
      panel.rotation.y = s > 0 ? 0 : Math.PI;
    }
    lamp = glow(0, 1.694, 0, 0xff6548, 1.78, 0.55, rig);
  }
  function frame(t, menu) {
    const site = next();
    if (menu || !site || death || distance(p, site) > 36) {
      if (rig) rig.visible = false;
      return;
    }
    if (!rig) build();
    if (painted !== site) {
      painted = site;
      rig.position.set(site.x, 0, site.z);
      rig.rotation.y = step() === 1 ? 0 : Math.PI / 2;
      const c = face.image.getContext("2d");
      c.fillStyle = "#eccfa1";
      c.fillRect(0, 0, 320, 176);
      c.fillStyle = "#993a30";
      c.fillRect(0, 0, 320, 50);
      c.textAlign = "center";
      c.font = "bold 30px monospace";
      c.fillStyle = "#fff0c9";
      c.fillText("KALANG  /  RAIL", 160, 35);
      c.fillStyle = "#342b27";
      c.font = "bold 48px monospace";
      c.fillText(["RETURNS", "BAYU", "OUT"][step()], step() ? 207 : 160, 116);
      c.lineWidth = 6;
      c.strokeStyle = c.fillStyle;
      if (step() === 1) {
        c.strokeRect(26, 75, 78, 49);
        c.beginPath();
        c.moveTo(26, 75);
        c.lineTo(65, 104);
        c.lineTo(104, 75);
        c.stroke();
      } else if (step() === 2) {
        c.beginPath();
        c.arc(69, 99, 34, 0, 2 * Math.PI);
        c.moveTo(69, 73);
        c.lineTo(69, 99);
        c.lineTo(86, 89);
        c.stroke();
      }
      for (let x = 10; x < 320; x += 15) c.fillRect(x, 146, 8, 4);
      c.fillStyle = "#44382e";
      c.font = "bold 15px monospace";
      c.fillText(
        "K 17     /     0" + (step() + 1) + "     /     THIRD SHIFT",
        160,
        169,
      );
      // A folded paper insert behind rain-streaked glass. Local noise keeps
      // the game seed and random encounter sequence independent of the sign.
      const glass = c.createLinearGradient(0, 0, 320, 112);
      for (const [x, col] of [
        [0, "#190c088c"],
        [0.1, "#43261518"],
        [0.27, "#fffde511"],
        [0.28, "#fffde537"],
        [0.53, "#fffde500"],
        [0.91, "#613e2015"],
        [1, "#210f0986"],
      ])
        glass.addColorStop(x, col);
      c.fillStyle = glass;
      c.fillRect(0, 0, 320, 176);
      let seed = 17;
      const roll = () =>
        (seed = (Math.imul(1664525, seed) + 1013904223) >>> 0) / 4294967296;
      for (let i = 0; i < 1600; i++) {
        c.fillStyle = i % 3 ? "#39251918" : "#fff2c828";
        c.fillRect(
          roll() * 320,
          roll() * 176,
          1 + roll() * 3,
          i % 20 ? 1 : roll() * 71,
        );
      }
      for (const x of [12, 308])
        for (const y of [11, 165]) {
          c.fillStyle = "#432722";
          c.beginPath();
          c.arc(x, y, 5, 0, 2 * Math.PI);
          c.fill();
          c.fillStyle = "#b78c57";
          c.fillRect(x - 3, y - 1, 6, 2);
        }
      face.needsUpdate = true;
    }
    rig.visible = true;
    lamp.material.opacity = reduce ? 0.52 : 0.52 + Math.sin(t * 2.3) * 0.14;
  }
  return { frame, tick, act, goal, action, journal, epilogue };
})();
