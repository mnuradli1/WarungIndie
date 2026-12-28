"use strict";
// C outside a locker is a deliberate, low-noise walk. The hunter searches
// the last point it could locate, never a reference to the moving player.
const senses17 = (() => {
  const contact = $("contact17"),
    key = $("hold");
  let gait = 0,
    bank = 0;
  let focus = 0,
    held = false,
    winded = false,
    search = null,
    seen = null,
    previous = null;
  let cooldown = 0,
    nextNoise = 0,
    nextContact = 0,
    checkAt = 0,
    sight = true,
    expires = 0,
    scan = false;
  const night = () => campaignNight() !== -2 && campaignNight() !== 0;
  const available = () =>
    mode === "play" &&
    !hidden &&
    !death &&
    !bossActive() &&
    !inRide() &&
    !frontierState.scope &&
    !frontierState.slide?.here &&
    field17.cam < 0 &&
    night();
  function reset() {
    gait =
      bank =
      focus =
      cooldown =
      nextContact =
      nextNoise =
      checkAt =
      expires =
        0;
    held = winded = scan = false;
    previous = seen = search = null;
    contact.hidden = true;
    key.hidden = true;
    keys.KeyC = false;
    thumbs17.listen=null;
    grid17.reset();
  }
  function begin(dt) {
    const pressed = listening17();
    if (!pressed) winded = false;
    if (pressed && stamina < 2) winded = true;
    const wasHeld = held;
    held = !!pressed && !winded && available();
    if (held !== wasHeld) checkAt = 0;
    focus += ((held ? 1 : 0) - focus) * (1 - Math.exp(-dt * 10));
    if (focus < 0.001) focus = 0;
  }
  function walk(dt, dx, dz) {
    const weight = 1 - Math.exp(-dt * 10);
    const speed = 1 / Math.max(0.001, dt);
    const stride = Math.min(1.18, Math.hypot(dx, dz) * speed * 0.215);
    const lateral = (dx * Math.cos(yaw) - dz * Math.sin(yaw)) * speed;
    const still = reduce || hidden || inRide() || field17.cam >= 0;
    gait = still ? 0 : gait + (stride - gait) * weight;
    bank = still ? 0 : bank + (-0.0025 * lateral - bank) * weight;
  }
  function forget() {
    if (search) think = 0;
    search = seen = null;
    checkAt = 0;
    scan = false;
  }
  function track() {
    if (previous !== hunter) {
      forget();
      previous = hunter;
      cooldown = 0;
    }
    if (
      !active ||
      !available() ||
      enclosure ||
      grace > 0 ||
      stun > 0 ||
      flareActive() ||
      survivalLure() || borrowed17.target ||
      species === 2
    ) {
      forget();
      return;
    }
    const range = distance(p, hunter);
    if (range > 29 && !search) {
      forget();
      return;
    }
    // Sight checks are staggered and only run during a nearby pursuit.
    if (time >= checkAt) {
      sight = clear(hunter, p);
      checkAt = time + 0.105;
    }
    // A wall also muffles footsteps. Standing still behind it should not
    // reveal a moving target just because the player released LISTEN.
    const ear = (species === 1 ? 1.22 : 1) * (2 + 15 * field17.noise);
    const silent = held || range > ear || (field17.stance > 0 && !run.bag.lit);
    if (
      sight ||
      !silent ||
      range < 2.45 ||
      time < uvLightUntil ||
      time < cooldown
    ) {
      if (search) forget();
      if (!seen) seen = {};
      seen.x = p.x;
      seen.z = p.z;
      return;
    }
    if (!search) {
      search = seen || { x: p.x, z: p.z };
      expires = time + 4.25;
      think = 0;
      if (time >= nextNoise) {
        ambience.sound("sniff", 0.72, hunter, species === 1 ? 1.13 : 0.88);
        nextNoise = time + 5;
      }
    }
    scan = distance(hunter, search) < 0.64;
    if (time >= expires) {
      if (!clear(hunter, p)) {
        grace = Math.max(grace, 4.5);
        cooldown = time + 14;
        earn("vanish");
        notify("It lost your trail. Move now.", 2.6);
      }
      forget();
    }
  }
  function nearest() {
    let who = null,
      limit = 29;
    function consider(a) {
      if (!a) return;
      const d = distance(p, a);
      if (d < limit) {
        limit = d;
        who = a;
      }
    }
    if (active && !enclosure && stun <= 0) consider(hunter);
    if (rollCall17.threat(enclosure))
      consider(enclosure.mob);
    if (blackDog17.threat) consider(dog.body.position);
    consider(dreadTarget());
    if (doorway?.seen) consider(lurker.position);
    consider(roadPredators.nearby());
    return who;
  }
  function hud() {
    hideElement17(key,!hidden&&!available());
    key.classList.toggle("listen", !hidden);
    key.classList.toggle("listening", held);
    const prefix=mobile&&!pad17.using?"":control17("KeyC")+"  ";
    const caption = hidden
      ? holdingBreath()
        ? "STAY STILL…"
        : "HOLD BREATH"
      : winded
        ? "RELEASE"
        : held
          ? "LISTENING"
          : prefix + "LISTEN";
    if (key.textContent !== caption || key.classList.contains("listen") !== !!key.firstElementChild) {
      if (hidden) key.textContent = caption;
      else key.innerHTML = desk17.icon("ear") + "<span>" + caption + "</span>";
    }
    hideElement17(contact,!(held||search)||!available());
    const reply=!contact.hidden && enclosure?.answer && !enclosure.done;
    const answering=!!(reply && enclosure.listening);
    if(!answering && contact.hasAttribute("data-reply")){
      contact.removeAttribute("data-reply");
      contact.style.removeProperty("--beat");
    }
    if(contact.hidden)return;
    const paired=classLine17.caption();
    contact.classList.toggle("paired17",!!paired);
    contact.classList.toggle("correction17",!!reply&&!answering);
    if(paired){
      contact.classList.remove("urgent");
      showText17(contact,paired);
      return;
    }
    if(reply){
      const b=enclosure;
      showText17(contact,b.answer);
      contact.classList.toggle("urgent",b.beats===2);
      if(answering){
        if(contact.dataset.reply!==String(b.beats))contact.dataset.reply=b.beats;
        const second=rollCall17.secondTap(b.id);
        // Fill to the second tap. Let it run out over the real response
        // interval. Steady mode uses two discrete lamp states instead.
        const f=reduce?b.beats*.5:b.beats<2?b.hearing/second:
          1-(b.hearing-second)/rollCall17.releaseWindow(run.difficulty);
        const value=String(Math.max(0,Math.min(1,Math.round(f*100)/100)));
        if(contact.style.getPropertyValue("--beat")!==value)
          contact.style.setProperty("--beat",value);
      }
      return;
    }
    const who = nearest(),
      d = who ? distance(who, p) : 100;
    let text = "NO MOVEMENT";
    if (who) {
      // Brief location cue for non-hoofed contacts during a deliberate listen.
      if (
        held &&
        !search &&
        time >= nextContact &&
        !ambience.speaking() &&
        (who !== hunter || species !== 0) &&
        !muted
      ) {
        const spectral = who === hunter && species === 2;
        ambience.sound(
          spectral ? "bisik" : "stalk",
          0.34,
          who,
          spectral ? 0.92 : 1.08,
        );
        nextContact = time + 4.8;
      }
      const label =
        who === hunter
          ? search
            ? "SEARCHING"
            : watching
              ? "STILL"
              : "HUNTER"
          : who === enclosure?.mob
            ? "IN THE PEN"
            : who === dog.body.position
              ? "BLACK DOG"
              : "MOVEMENT";
      text =
        bearing(who) +
        "  " +
        label +
        "  /  " +
        (d < 5 ? "CLOSE" : d < 13 ? "NEAR" : "DISTANT");
    }
    if (search) text += "  ·  " + Math.ceil(expires - time) + "s";
    if (contact.textContent !== text) contact.textContent = text;
    contact.classList.toggle("urgent", d < 5);
  }
  function pose() {
    if (!focus || mode !== "play" || hidden || death || field17.cam >= 0)
      return;
    if (time > uvLightUntil) torch.intensity *= 1 - 0.86 * focus;
    if (instrument.visible && !reduce) {
      instrument.rotation.x -= focus * 0.22;
      instrument.position.y -= 0.041 * focus * instrument.scale.x;
    }
  }
  return {
    begin,
    reset,
    track,
    hud,
    pose,
    walk,
    get gait() {
      return gait;
    },
    get bank() {
      return bank;
    },
    get goal() {
      return search;
    },
    get scan() {
      return scan;
    },
    get speed() {
      return scan ? 0 : search ? 0.73 : 1;
    },
    get held() {
      return held;
    },
    get focus() {
      return focus;
    },
  };
})();

// Four containment lines. One shared pair of emitters, one live charge at a
// time. The relay only discharges on the roaming hunter, never on a visitor.
const grid17 = (() => {
  const lines = [
    [-20, 32],
    [20, 32],
    [-20, -30],
    [20, -30],
  ].map(([x, z]) => ({ x, z, ready: 0 }));
  let armed, until, burst, impact, model;
  function build() {
    const body = new T.Group(),
      live = new T.Group();
    const iron = 0x313739,
      copper = 0xb45e2b,
      stripe = 0xe7a634;
    const add = (c, x, y, z, w, h, d, a = 0, parent = body) =>
      box(c, x, y, z, w, h, d, 0, 0, a, parent);
    for (const side of [-1, 1]) {
      const x = 3.54 * side;
      add(iron, x, 0.87, 0, 0.37, 1.74, 0.45);
      add(iron, x, 0.12, 0, 0.63, 0.24, 0.69);
      add(copper, x, 1.45, 0, 0.46, 0.6, 0.52);
      add(iron, x, 1.8, 0, 0.49, 0.12, 0.57);
      add(stripe, x, 0.48, 0, 0.42, 0.4, 0.49);
      for (let i = -1; i <= 1; i++) {
        add(iron, x + i * 0.132, 0.48, 0, 0.075, 0.45, 0.51, -0.34);
        add(iron, x, 1.45 + i * 0.115, 0, 0.31, 0.066, 0.55);
      }
      add("#af90ff", x - side * 0.215, 0.95, 0, 0.093, 0.49, 0.28);
      add("#cbafff", x, 1.99, 0, 0.21, 0.27, 0.21, 0, live);
      add(iron, x, 2.14, 0, 0.28, 0.04, 0.28);
    }
    add(iron, 0, 0.02, 0, 7, 0.035, 0.34);
    for (let i = -11; i <= 11; i++)
      add(stripe, i * 0.29, 0.042, 0, 0.15, 0.015, 0.274);
    add(iron, -3.12, 1.32, 0, 1.39, 0.31, 0.57);
    for (const side of [-1, 1]) {
      const x = 3.54 * side;
      for (const y of [0.27, 0.71, 1.14, 1.72])
        add(iron, x, y, 0, 0.51, 0.052, 0.57);
      for (let j = 0; j < 4; j++)
        add(copper, x - side * 0.245, 0.81 + j * 0.087, 0, 0.14, 0.025, 0.37);
      for (const k of [-1, 1])
        add(iron, x + k * 0.125, 1.97, 0, 0.035, 0.29, 0.26);
    }
    // Bake the supports into one textured instance batch per line.
    const frame = body.children.filter((o) => !o.material.isMeshBasicMaterial);
    const rig = new T.InstancedMesh(
      geometries.box,
      new T.MeshPhongMaterial({ map: dirt, specular: 0x434746, shininess: 18 }),
      frame.length,
    );
    frame.forEach((o, i) => {
      o.updateMatrix();
      rig.setMatrixAt(i, o.matrix);
      rig.setColorAt(i, o.material.color.clone().multiplyScalar(13.2));
      body.remove(o);
    });
    rig.receiveShadow = true;
    body.add(rig);
    compact(body);
    compact(live);
    const panel = texture(512, 92, (c, w, h) => {
      c.fillStyle = "#100f1a";
      c.fillRect(0, 0, w, h);
      c.strokeStyle = c.fillStyle = "#c6aeff";
      c.lineWidth = 5;
      c.strokeRect(5, 5, w - 10, h - 10);
      c.font = "bold 54px monospace";
      c.textAlign = "center";
      c.fillText("⚡ UV TRIPLINE", w / 2, 65);
    });
    const placard = new T.Mesh(
      new T.PlaneGeometry(1.35, 0.255),
      new T.MeshBasicMaterial({ map: panel }),
    );
    for (const side of [-1, 1]) {
      const sign = placard.clone();
      sign.rotation.y = side === 1 ? 0 : pi;
      sign.position.set(-3.12, 1.32, 0.295 * side);
      body.add(sign);
    }
    const beam = new T.Group();
    for (const h of [0.78, 0.97, 1.16])
      add("#bc89ff", 0, h, 0, 6.74, 0.018, 0.018, 0, beam);
    compact(beam);
    for (const g of lines) {
      g.obj = body.clone();
      g.obj.position.set(g.x, 0, g.z);
      g.lights = live.clone();
      g.obj.add(g.lights);
      g.obj.visible = false;
      scene.add(g.obj);
    }
    const flare = new T.Mesh(
      new T.PlaneGeometry(6.8, 1),
      new T.MeshBasicMaterial({
        color: 0x995cff,
        transparent: true,
        blending: T.AdditiveBlending,
        side: T.DoubleSide,
        depthWrite: false,
      }),
    );
    flare.visible = beam.visible = false;
    scene.add(beam, flare);
    return { beam, flare };
  }
  function nearLine() {
    return lines.find(
      (g) => Math.abs(p.x - g.x) < 3.9 && Math.abs(p.z - g.z) < 2.65,
    );
  }
  function enabled() {
    return (
      !hidden &&
      !inRide() &&
      mode === "play" &&
      !death &&
      !bossActive() &&
      field17.cam < 0 &&
      !enclosure &&
      ![-2, 0].includes(campaignNight())
    );
  }
  function reset() {
    armed = impact = null;
    until = burst = 0;
    for (const g of lines) g.ready = 0;
  }
  function act() {
    if (!enabled() || armed) return false;
    const g = nearLine();
    if (!g || time < g.ready) return false;
    armed = g;
    until = time + 15;
    animateHand();
    ambience.sound("saklar", 0.52, g, 1.1);
    notify("UV line armed for 15s. Lead the hunter across.", 3);
    return true;
  }
  function tick() {
    if (!armed) return;
    const g = armed;
    if (time >= until) {
      armed = null;
      g.ready = time + 5;
      return;
    }
    if (
      !active ||
      stun > 0 ||
      !enabled() ||
      Math.abs(hunter.x - g.x) > 4 ||
      Math.abs(hunter.z - g.z) > 0.58
    )
      return;
    impact = g;
    burst = time + 0.54;
    armed = null;
    g.ready = time + 56;
    stun = 6.5;
    think = 0;
    cool = 0;
    stamina = Math.min(100, stamina + 28);
    ambience.sound("snap", 0.73, g, 0.96);
    rumble17(190, 0.68, 0.75);
    earn("livewire");
    notify("Hunter stunned. Handheld UV recharged.", 3.1);
  }
  function hint() {
    if (!enabled() || readout17.hint) return;
    const g = nearLine();
    if (g && !armed)
      readout17.hint =
        g.ready > time
          ? "UV LINE  /  CHARGING"
          : (usePrompt17()) +
            "  ARM UV TRIPLINE";
    if (armed && distance(armed, p) < 15)
      readout17.hint = "UV LINE  /  " + Math.ceil(until - time) + "s";
  }
  function prepare(point) {
    const site=lines.find(g=>distance(g,point)<(config.lite?22:32));
    if(!site)return;
    model??=build();
    return site.obj;
  }
  function render() {
    const on = mode === "play" && ![-2, 0].includes(campaignNight());
    const radius = config.lite ? 22 : 32;
    if(!model&&on)prepare(cam.position);
    if(!model)return;
    for (const g of lines) {
      g.obj.visible = on && distance(g, cam.position) < radius;
      g.lights.visible = time >= g.ready;
    }
    const { beam, flare } = model;
    beam.visible = !!armed && armed.obj.visible;
    if (beam.visible)
      beam.position.set(
        armed.x,
        reduce ? 0 : 0.08 * Math.sin(clock * 4),
        armed.z,
      );
    flare.visible = !!impact && impact.obj.visible && time < burst;
    if (flare.visible) {
      const q = (burst - time) / 0.54;
      flare.position.set(impact.x, 0.92, impact.z);
      flare.scale.y = reduce ? 0.5 : 1.85 * (1 - q) + 0.15;
      flare.material.opacity = q * (reduce ? 0.24 : 0.93);
    }
  }
  function map(c) {
    if ([-2, 0].includes(campaignNight())) return;
    c.save();
    c.font = "bold 6px monospace";
    for (const g of lines) {
      c.fillStyle =
        g === armed ? "#ffffff" : g.ready > time ? "#847a94" : "#cbaaff";
      c.fillText("ϟ", g.x, g.z + 2);
    }
    c.restore();
  }
  function solid(x, z, r) {
    if (
      Math.abs(Math.abs(x) - 20) > 4.5 ||
      mode !== "play" ||
      campaignNight() === -2 ||
      campaignNight() === 0
    )
      return false;
    return lines.some(
      (g) =>
        Math.abs(z - g.z) < r + 0.29 &&
        (Math.abs(x - g.x - 3.54) < r + 0.24 ||
          Math.abs(x - g.x + 3.12) < r + 0.69),
    );
  }
  return { reset, act, tick, hint, render, map, solid, prepare };
})();

// The two school bands carry the same name. The second one can walk the
// visitor's last eight footsteps in reverse. These slots belong to one life.
const borrowed17=(()=>{
  const size=8;
  const steps=Array.from({length:size},()=>({x:0,z:0,angle:0,height:.08}));
  const prints=[];
  let witness=null;
  let n=0, head=0, index=-1, next=0, showing=0, trace=null, ready=false;
  function unlocked(){
    return run?.route?.mode==="campaign" ? run.route.chapter>=4 && run.route.chapter!==8
      : run?.plus && saved.has("chapter3");
  }
  function valid(){
    return !death && !hidden && !enclosure && !bossActive() && !inRide() &&
      field17.cam<0 && !frontierState.scope && !frontierState.slide?.here;
  }
  function reset(){
    n=head=showing=0;
    trace=null;index=-1;ready=false;witness=null;
    for(const o of prints)o.visible=false;
  }
  function plant(dx,dz){
    if(!unlocked()||!valid()||index>=0)return;
    const a=steps[head];
    a.x=p.x;a.z=p.z;a.angle=Math.atan2(dx,dz);
    head=(head+1)%size;n=Math.min(size,n+1);
  }
  function hud(){
    const hint=$("hint");
    const reading=fieldHands.reading && unlocked() && valid() &&
      !readout17.hint && !senses17.held && index<0;
    const free=reading&&classLine17.free(run.route);
    ready=reading && n===size && (free||stamina>=18) && !flareActive() && !survivalLure();
    if(reading)readout17.hint=n<size?"FOOTSTEPS  "+n+" / 8":
      !free&&stamina<18?"REST · 18 STAMINA":!ready?"LURE ACTIVE":usePrompt17()+" REPLAY STEPS"+(free?" · FREE":"");
    hint.classList.toggle("borrow17",!!reading);
    $("use").classList.toggle("echoReady",!!ready);
  }
  function cast(){
    if(!ready || !fieldHands.reading || !valid() || !unlocked() || n!==size ||
       (stamina<18&&!classLine17.free(run.route)) || flareActive() || survivalLure())return false;
    fieldHands.lower();ready=false;
    run.stats.rewinds=(run.stats.rewinds||0)+1;
    if(classLine17.free(run.route)){
      run.route.pairUsed17=true;
      saveShift(true);
    }else stamina-=18;
    index=size;next=time+.12;showing=0;
    witness=active && species!==2 && distance(p,hunter)<19
      ? {x:p.x,z:p.z,actor:hunter,range:distance(p,hunter)}:null;
    ambience.sound("saklar",.36,null,.91);
    rumble17(62,.18,.21);
    notify(species===2?"Mother Mist hunts by sight. Face her.":"Your steps turn back. Keep moving.",2.5);
    return true;
  }
  function tick(){
    if(index<0){
      if(n && (!valid() || !unlocked()))reset();
      return;
    }
    if(!valid() || !unlocked())return reset();
    if(witness && hunter===witness.actor && trace && !flareActive() && !survivalLure() &&
      species!==2 && active && stun<=0 && distance(hunter,witness)>witness.range+3 &&
      distance(hunter,trace)<6) {
      earn("retrace17");
      witness=null;
    }
    if(time<next)return;
    if(!index)return reset();
    const step=steps[(head+(--index))%size];
    trace=step;
    ambience.sound("sole"+(index*3%5),.58,step,.84+index*.023,false,false,
      {offset:.046,duration:.31});
    next=time+(index?.43:1.15);
    showing=time;
  }
  function render(menu){
    if(!trace)return;
    if(!prints.length){
      const map=texture(96,160,c=>{
        c.drawImage(printInk.image,0,0);c.globalCompositeOperation="source-in";
        c.fillStyle="#ffdc7d";c.fillRect(0,0,96,160);
      });
      for(let i=0;i<3;i++){
        const shoe=new T.Mesh(plane,new T.MeshBasicMaterial({map,transparent:true,depthWrite:false}));
        shoe.name="Borrowed step "+i;
        shoe.rotation.order="YXZ";shoe.rotation.x=-pi/2;
        scene.add(shoe);prints.push(shoe);
      }
    }
    for(let i=0;i<3;i++){
      const a=steps[(head+index+i)%size],shoe=prints[i];
      shoe.visible=!menu && index+i<size;
      if(!shoe.visible)continue;
      const offset=(index+i)%2?-.107:.107;
      shoe.position.set(a.x+offset*Math.cos(a.angle),.056+expansionY(a.x,a.z)+frontierY(a.x,a.z),a.z-offset*Math.sin(a.angle));
      shoe.rotation.y=a.angle;
      shoe.scale.set(.302,.48,1);
      shoe.material.opacity=reduce?.67:Math.max(0,.97-i*.28-(time-showing)*.68);
    }
  }
  return {reset,plant,tick,render,hud,cast,
    get lastPrint(){return trace},
    get target(){return species===2?null:trace},
    get count(){return n}};
})();
