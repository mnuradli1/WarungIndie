"use strict";
// Keep one route for the worn compass, paper ticket and optional HUD marker.
const routeWatch17 = (() => {
  let owner,
    key,
    best,
    since,
    peek,
    aim,
    label = "",
    action = "",
    heading = "",
    metres = 0;
  let previousPin,
    reached,
    rescue = false,
    turn = false,
    goal;
  let cache = "",
    paper, paperGrain, crease,
    slip,
    hinge;
  function update(target, name, next, d, corner, atPanel = false) {
    const q = run.route;
    goal = target;
    label = name;
    turn = corner;
    aim = next === p ? target : next;
    metres = Math.ceil(d);
    const identity = [
      run.pin,
      q?.chapter,
      q?.step,
      count(),
      completed,
      enclosure?.id,
      run.trials?.length,
    ].join("/");
    // No timer reset for a moving target or a round trip back to familiar ground.
    if (
      owner !== run ||
      identity !== key ||
      time < since ||
      previousPin !== name
    ) {
      owner = run;
      key = identity;
      best = d;
      since = time;
      peek = time + 5.6;
      previousPin = name;
      rescue = false;
      reached = false;
    } else if (d < best - 2.2) {
      best = d;
      since = time;
      rescue = false;
    }
    if (d < 2.9 && !reached) {
      peek = time + 4;
      reached = true;
    }
    rescue = time - since >= 90;
    action = guideAction(goal, label);
    heading = $("task").querySelector("b")?.textContent || "KALANG ZOO";
    const checking = fieldHands.reading;
    const urgent = !!(
      bossActive() ||
      (enclosure && !enclosure.done) ||
      (active && stun <= 0 && distance(p, hunter) < 14)
    );
    const fallback =
      config.view === "minimal" || !instrument.visible || pitch < -1.1;
    const assisted = config.guided || rescue;
    const open = assisted || urgent || atPanel || time < peek || d < 2.9;
    $("hud").classList.toggle("pocket17", !(checking ? fallback : open));
    $("hud").classList.toggle("checking17", checking);
    const trigger = $("check17");
    hideElement17(trigger,(
      hidden ||
      death ||
      inRide() ||
      field17.cam >= 0 ||
      scare > 0
    ));
    const prompt = checking
      ? "Lower"
      : shortcut17("KeyK")+"Compass";
    if (trigger.lastChild.textContent !== prompt)
      trigger.lastChild.textContent = prompt;
    if (trigger.getAttribute("aria-pressed") !== String(checking))
      trigger.setAttribute("aria-pressed", String(checking));
    return assisted;
  }
  function create(housing) {
    hinge = groupIn(housing, 0.024, 0.006, 0.021);
    paper = texture(640, 268, c => {
      paperGrain=c.createPattern(grain.image,"repeat");
      crease=c.createLinearGradient(512,0,554,0);
      crease.addColorStop(0,"#6a482300");
      crease.addColorStop(.738,"#74442438");
      crease.addColorStop(.79,"#fff7da9a");
      crease.addColorStop(1,"#f7efdd00");
    });
    const m = new T.MeshBasicMaterial({
      map: paper,
      side: T.DoubleSide,
      alphaTest: 0.5,
    });
    // The perforation is at 85% of the width. A raised final strip
    // casts the short ink shadow printed just inside the tear.
    const sheet=new T.PlaneGeometry(1,1,20,2);
    const {position:p,uv}=sheet.attributes;
    for(let i=0;i<p.count;i++){
      const u=uv.getX(i),v=uv.getY(i)-.5;
      const paperEdge=Math.max(0,u-.85);
      const curl=.009*Math.sin(u*3*pi)*Math.min(1,u*4);
      p.setY(i,v-.024*u*u+.24*paperEdge);
      p.setZ(i,curl-.019*u*u+.31*paperEdge+.017*v*u*u);
    }
    slip = piece(hinge,m,sheet);
    slip.name = "Keeper route slip";
    slip.castShadow = false;
  }
  function print() {
    const stamp = [heading, action, label, metres, turn].join("|");
    if (cache === stamp) return;
    cache = stamp;
    const c = paper.image.getContext("2d");
    c.clearRect(0, 0, 640, 268);
    c.save();
    // The retaining eyelet is under the brass rim. The split end is torn by hand.
    c.beginPath();
    c.moveTo(0, 11);
    c.lineTo(627, 1);
    for (let j = 0; j < 22; j++) c.lineTo(j % 2 ? 639 : 628, 6 + j * 12);
    c.lineTo(3, 260);
    c.closePath();
    c.clip();
    const fill = c.createLinearGradient(0, 0, 640, 48);
    ["#84623c", "#e7c58c", "#f3e4bc", "#e4d09f", "#f9e5b4", "#cdac78"].forEach(
      (v, i) => fill.addColorStop([0, 0.12, 0.42, 0.62, 0.63, 1][i], v),
    );
    c.fillStyle = fill;
    c.fillRect(0, 0, 640, 268);
    // Paper fibres reuse the park's monochrome grain. No new image is
    // created while the distance is counting down.
    c.save();
    c.globalAlpha=.057;
    c.globalCompositeOperation="multiply";
    c.fillStyle=paperGrain;
    c.fillRect(0,0,640,268);
    c.restore();
    c.fillStyle=crease;c.fillRect(512,0,42,268);
    c.fillStyle = "#953522";
    c.fillRect(0, 0, 68, 268);
    c.fillStyle="#5624148a";
    c.fillRect(0,0,22,268);
    for(let y=24;y<262;y+=18){
      c.fillStyle="#5e2a1d";c.fillRect(13,y,4,8);
      c.fillStyle="#dfa665";c.fillRect(14,y+1,2,5);
    }
    c.fillStyle = "#48271366";
    c.fillRect(68, 0, 4, 268);
    c.setLineDash([8, 8]);
    c.strokeStyle = "#382518";
    c.lineWidth = 2;
    c.beginPath();
    c.moveTo(543, 0);
    c.lineTo(543, 268);
    c.stroke();
    c.fillStyle = "#321c16";
    c.fillRect(91, 72, 429, 3);
    c.fillRect(91, 170, 429, 2);
    c.fillStyle = "#743320";
    c.font = "bold 29px 'Courier New',monospace";
    c.fillText(heading.toUpperCase(), 92, 57, 422);
    c.fillStyle = "#251e17";
    c.font = "bold 48px Georgia,serif";
    c.fillText(action, 89, 138, 430);
    c.fillStyle = "#163932";
    c.font = "900 33px Arial,sans-serif";
    c.fillText(label.toUpperCase() + "  /  " + metres + " m", 91, 221, 430);
    c.fillStyle = "#973221";
    c.font = "bold 44px Georgia,serif";
    c.fillText("17", 557, 64);
    for (let j = 0; j < 26; j++)
      c.fillRect(
        562 + (j % 3),
        84 + 5.75 * j,
        j % 4 ? 47 : 37,
        j % 7 < 2 ? 4 : 2,
      );
    c.fillStyle = "#fee5b9";
    c.translate(52, 243);
    c.rotate(-Math.PI / 2);
    c.font = "bold 23px 'Courier New',monospace";
    c.fillText(turn ? "NEXT" : "FINAL", 0, 0, 70);
    c.fillText(turn ? "TURN" : "STOP", 155, 0, 60);
    c.restore();
    paper.needsUpdate = true;
  }
  function pose(housing, amount, w, raise) {
    if (!hinge && raise > 0.07) create(housing);
    if (!hinge) return;
    hinge.visible = raise > 0.07 && !!goal;
    if (!hinge.visible) return;
    print();
    const width =
      Math.min(mobile && cam.aspect > 1 ? 0.302 : 0.26, w * 0.995) /
      (0.82 * amount);
    // Flex the same sheet as it opens. The clamped edge stays on the
    // case. Keep a readable still pose with reduced motion.
    const flex=reduce?1:1+.83*(1-raise)+.061*Math.sin(time*4.92);
    slip.scale.set(width, (width * 268) / 640, width*flex);
    slip.position.x = width / 2;
    hinge.rotation.set(0.26, -1.36 * (1 - raise) - 0.053, 0.052);
  }
  function reset() {
    owner = aim = goal = undefined;
    rescue = false;
    if (hinge) hinge.visible = false;
    $("hud").classList.remove("pocket17", "checking17");
  }
  return {
    update,
    pose,
    reset,
    hideSlip() {
      if (hinge) hinge.visible = false;
    },
    get aim() {
      return aim;
    },
    get rescue() {
      return rescue;
    },
  };
})();
