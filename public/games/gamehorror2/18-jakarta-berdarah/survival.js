"use strict";
const kitRecipes = {
  serum: ["Antiviral", 3],
  cell: ["Battery", 1],
  molotov: ["Molotov", 2],
  trip: ["Mine", 2],
  lure: ["Lure", 1],
};
const handTools = [
  { ...blades[0] },
  {
    name: "Machete",
    delay: 0.48,
    wind: 0.145,
    damage: 134,
    range: 2.56,
    arc: 1.12,
    cost: 7,
    push: 0.46,
    targets: 3,
  },
  {
    name: "Sickle",
    delay: 0.39,
    wind: 0.129,
    damage: 119,
    range: 2.28,
    arc: 1.41,
    cost: 6,
    push: 0.32,
    targets: 4,
  },
  {
    name: "Crowbar",
    delay: 0.64,
    wind: 0.22,
    damage: 189,
    range: 2.55,
    arc: 0.7,
    cost: 13,
    push: 0.91,
    targets: 1,
  },
  {
    name: "Bamboo Spear",
    delay: 0.52,
    wind: 0.16,
    damage: 132,
    range: 3.96,
    arc: 0.34,
    cost: 8,
    push: 0.78,
    targets: 2,
  },
];
let kitWood, kitFire, kitMetal, kitAmmo;
const kit = () => g.field.survival;
const packLoad = (s) =>
  Object.keys(s).reduce((n, k) => n + Math.ceil(s[k] / (k === "scrap" ? 3 : 2)), 0);
function setupKit() {
  setupMechanism();
  kitWood = fuelPool(boxG, mat(0x87522f), 96);
  kitFire = fuelPool(planeG, fireClouds.material, 96);
  kitMetal = fuelPool(boxG, mat(0x373e41), 64);
  kitAmmo = weapons.map((w) => w.size || 0);
  for (let i = 3; i <= 6; i++) makeBlade(i);
  for (const m of ["silencer", "scope", "mag"]) {
    const p = group(gun);
    p.userData.attachment = m;
    if (m === "mag") {
      box(p, 0x414538, 0, -0.235, -0.31, 0.1, 0.32, 0.145).rotation.x = 0.13;
      for (let i = 0; i < 4; i++) box(p, 0x171e1a, 0, -0.31 - i * 0.021, -0.317, 0.106, 0.009, 0.151);
    } else {
      const scope = m === "scope",
        y = scope ? 0.176 : 0.04;
      for (let j = 0; j < 7; j++)
        cyl(
          p,
          j === 6 && scope ? "!#479ba1" : j % 2 ? 0x313535 : 0x12191b,
          0,
          y,
          j * 0.036,
          0.088 + (scope && j > 4 ? 0.021 : 0),
          0.036,
          0.093,
        ).rotation.x = PI / 2;
      if (scope) box(p, 0x151617, 0, 0.101, 0.097, 0.064, 0.1, 0.14);
    }
    batch(p);
  }
}
function resetSurvival(cp) {
  const hard = g.runMode === "nightmare",
    old = cp?.field?.survival;
  g.field.survival = {
    infection: 0,
    battery: 100,
    base: null,
    rank: 0,
    boards: {},
    mods: {},
    tool: 0,
    lost: {},
    records: {},
    stash: {
      scrap: hard ? 1 : 3,
      serum: hard ? 0 : 1,
      cell: hard ? 1 : 2,
      molotov: 0,
      trip: 0,
      lure: 1,
    },
    ...(old ? JSON.parse(JSON.stringify(old)) : {}),
  };
  g.devices = [];
  g.casings = [];
  g.cover = 0;
  g.recovery = 0;
  g.examine = 0;
  g.slide = false;
  g.crouch = 0;
  changeTool(kit().tool);
  for (let i = 0; i < 6; i++) {
    weapons[i].size = kitAmmo[i] + (kit().mods[i]?.mag ? Math.ceil(kitAmmo[i] * 0.5) : 0);
    g.ammo[i] = weapons[i].size;
    if (hard) g.reserve[i] = Math.floor(g.reserve[i] * 0.37);
  }
  if (hard) g.med = 1;
}
function changeTool(i) {
  kit().tool = i;
  Object.assign(blades[0], handTools[i]);
  weaponRoles[6] = i
    ? handTools[i].range + " m · " + handTools[i].cost + " stamina"
    : "Quick stab · no stamina cost";
}
function addSupply(count = 1) {
  const s = kit().stash;
  let n = 0;
  while (n < count) {
    s.scrap++;
    if (packLoad(s) > 8) {
      s.scrap--;
      break;
    }
    n++;
  }
  return n;
}
function equippedMod(k) {
  return !!kit().mods[g.slot]?.[k];
}
function insideBase() {
  const b = shopRooms.get(kit().base);
  return !!b && g.y < 0.5 && Math.abs(g.x - b.x) < 10 && Math.abs(g.z - b.z) < 10;
}
function damageBarricade(a, amount) {
  const b = kit().boards,
    id = a.b.id;
  if (!b[id]) return false;
  if ((b[id] -= amount) <= 0) {
    delete b[id];
    detailSound("splinter", 0.74);
    note("Barricade breached");
    play("clang", 0.67, 0.81);
  }
  return true;
}
function eyeLevel() {
  return 1.56 + g.y - (g.crouch || 0);
}
function quickStance() {
  if (state === "play" && !g.hiding && !g.shock && !g.air && !g.dash && !g.climbing) sneakSwitch();
}
function sneakSwitch() {
  g.sneak = !g.sneak;
  note(g.sneak ? "Sneaking · dodge to slide" : "Standing", 1.3);
}
function toggleLight() {
  g.lamp = !g.lamp && kit().battery > 0;
  note(g.lamp ? "Flashlight on" : kit().battery > 0 ? "Flashlight off" : "Battery dead · open Bag");
}
function exposure() {
  if (enemies.some((e) => !e.dead && delta(e.x, e.z) < 2.8 && Math.abs(e.floor - g.y) < 1.6)) {
    const k = kit();
    k.infection = Math.min(100, k.infection + (g.runMode === "nightmare" ? 18 : 9));
    if (k.infection >= 70) note("Infection " + k.infection + "% · use antiviral in Bag", 2);
  }
}
function meleePrompt() {
  if (g.fire > 0 || g.slash || g.guard || g.hiding || g.climbing || g.air || g.reload) return;
  for (const e of enemies) {
    if (
      e.dead ||
      e.type >= 3 ||
      e.terror === "sarang" ||
      delta(e.x, e.z) > 2.16 ||
      Math.abs(e.floor - g.y) > 1.2
    )
      continue;
    const a = Math.atan2(g.x - e.x, g.z - e.z);
    if (Math.abs(angleDiff(g.yaw, a)) > 0.64 || !visibleFromHere(e)) continue;
    const quiet = g.sneak && (e.sleep || Math.cos(e.yaw - a) < -0.28);
    if (!quiet && e.hp > e.max * 0.36 && !e.crippled) continue;
    return {
      label: quiet ? "Silent takedown" : "Takedown",
      run() {
        g.edge = 0;
        g.fire = 0.58;
        g.slash = blades[0].delay;
        g.contact = 0;
        if(g.pace)reachHand('finish',.51);
        g.safe = 0.32;
        g.punch = 1;
        strike(e, e.hp + 20, false, true, 6, 1.55);
        play("blade", 0.51, 0.8);
        note(quiet ? "Silent kill" : "Enemy down", 0.85);
      },
    };
  }
}
function bootKick(slide = false) {
  if (g.hiding || g.climbing || g.air || g.recovery || (!slide && g.stamina < 14)) return;
  if (!slide) g.stamina -= 14;
  g.recovery = 0.62;
  g.punch = 1;
  play("steps", 0.58, 0.7, false, 1.03, 0, 0.41);
  let struck = false;
  for (const e of enemies) {
    const d = delta(e.x, e.z);
    if (
      e.dead ||
      d > 2.68 ||
      Math.abs(e.floor - g.y) > 1.3 ||
      Math.abs(angleDiff(g.yaw, Math.atan2(g.x - e.x, g.z - e.z))) > 0.97 ||
      !visibleFromHere(e)
    )
      continue;
    if (!struck) detailSound(slide ? "thud" : "kick", 0.82);
    struck = true;
    strike(e, slide ? 39 : 27, false, false, 6, slide ? 0.4 : 1.1);
    if (e.type < 3) {
      e.windup = 0;
      e.stagger = 0.76;
      e.pushX = -Math.sin(g.yaw) * 19;
      e.pushZ = -Math.cos(g.yaw) * 19;
    }
  }
}
function survivalTick(dt) {
  const k = kit(),
    home = insideBase();
  g.cover = Math.max(0, g.cover - dt);
  g.crouch += ((g.slide ? 0.88 : g.sneak ? 0.43 : 0) - g.crouch) * Math.min(1, dt * 12);
  if (g.slide && g.dash < 0.22) {
    g.slide = false;
    bootKick(true);
  }
  g.recovery = Math.max(0, g.recovery - dt);
  g.examine = Math.max(0, g.examine - dt);
  if (home) {
    k.battery = Math.min(100, k.battery + dt * 4 * k.rank);
    g.hp = Math.min(100, g.hp + dt * k.rank * 1.7);
    if (k.rank > 1) k.infection = Math.max(0, k.infection - dt * 2);
  } else if (g.lamp && !g.hiding) {
    k.battery = Math.max(0, k.battery - dt * (g.runMode === "nightmare" ? 0.62 : 0.27));
    if (!k.battery) {
      toggleLight();
      callout("lamp");
    }
  }
  if (k.infection >= 100) {
    g.lastHarm = "infection";
    g.hp = Math.max(0, g.hp - 2 * dt);
    if (!g.hp) return endGame(false);
  }
  for (let i = g.devices.length - 1; i >= 0; i--) {
    const a = g.devices[i];
    a.t -= dt;
    if (a.trip) {
      if (!enemies.some((e) => !e.dead && Math.abs(e.floor - a.y) < 1.7 && delta(e.x, e.z, a) < 1.94))
        continue;
      blast(a.x, a.z, 292, a.y);
      g.devices.splice(i, 1);
      continue;
    }
    if (a.t <= 0) {
      g.devices.splice(i, 1);
      continue;
    }
    if ((a.next -= dt) <= 0) {
      a.next = 0.46;
      for (const e of enemies) {
        const d = Math.max(0.01, delta(a.x, a.z, e));
        if (
          !e.dead &&
          Math.abs(e.floor - a.y) < 1.5 &&
          d < 3.4 &&
          wallDist(a.x, a.z, (e.x - a.x) / d, (e.z - a.z) / d, d, 0, a.y + 0.6) >= d - 0.05
        )
          strike(e, 39, false, false, 5, 0.9, 0, a.x, a.z);
      }
    }
  }
}
function kitVisual() {
  if (!g.lamp || !kit().battery) torch.intensity = 0;
  else if (kit().battery < 12) torch.intensity *= 0.6;
  kitWood.count = kitFire.count = kitMetal.count = 0;
  for (const id in kit().boards) {
    const b = shopRooms.get(+id);
    if (!b || delta(b.x, b.z) > 38 || kitWood.count >= 92) continue;
    for (const side of [-1, 1]) {
      const x = b.x - Math.sign(b.x) * 12 + side * 0.18;
      for (const h of [-1, 1]) fuelInstance(kitWood, x, 1.45, b.z, 0.12, 0.32, 5.1, 0, h * 0.38);
    }
  }
  for (const a of g.devices) {
    if (a.trip) {
      fuelInstance(kitMetal, a.x, a.y + 0.21, a.z, 0.51, 0.12, 0.32);
      fuelInstance(kitFire, a.x, a.y + 0.28, a.z, 0.17, 0.17, 1, g.yaw);
    } else
      for (let j = 0; j < 14; j++) {
        const h = (0.3 + 0.33 * (1 + Math.sin(j * 7 + elapsed * 14))) * Math.min(a.t, 1);
        fuelInstance(
          kitFire,
          a.x + Math.sin(j * 2.4) * j * 0.179,
          a.y + 0.13 + h * 0.5,
          a.z + Math.cos(j * 2.4) * j * 0.179,
          1.24,
          h * 2.36,
          1,
          g.yaw,
          0,
          0.15 * Math.sin(j + elapsed * 2),
        );
      }
  }
  for (const p of [kitMetal, kitFire, kitWood]) {
    p.visible = !!p.count;
    if (p.count) p.instanceMatrix.needsUpdate = true;
  }
}
function kitHUD() {
  const k = kit();
  setText(
    "bag",
    (g.sneak ? "↓ " : "") +
      (mobile ? "Bag" : "I · Bag") +
      " " +
      (k.infection > 0 ? Math.ceil(k.infection) + "%" : !g.lamp ? "○" : Math.ceil(k.battery) + "⚡"),
  );
  if (mobile) {
    const btn = $("stance");
    if (btn.getAttribute("aria-pressed") !== String(g.sneak)) {
      btn.setAttribute("aria-pressed", String(g.sneak));
      btn.setAttribute("aria-label", g.sneak ? "Stand up" : "Sneak");
    }
  }
  $("bag").classList.toggle("infected", k.infection >= 70);
}
$("bag").onclick = () => openBag();

function openBag(msg = "", page = 0) {
  if(typeof msg!=="string")msg="";
  if ((state !== "play" && state !== "paused") || g.climbing || g.hiding || g.shock) return;
  state = "paused";
  suspend();
  const k = kit(),
    s = k.stash,
    items = [],
    room = roomAt(g.x, g.z),
    a = localAction()?.gate;
  function button(label, desc, fn, disabled = false) {
    const id = items.push(fn) - 1;
    return (
      '<button data-kit="' +
      id +
      '" ' +
      (disabled ? "disabled" : "") +
      ">" +
      label +
      "<small>" +
      desc +
      "</small></button>"
    );
  }
  function playNow(fn) {
    return () => {
      resumeGame();
      fn();
    };
  }
  function keep(t) {
    if (checkpoint) saveProgress();
    openBag(t,g.pocket);
  }
  function build(type, cost) {
    if (s.scrap < cost) return;
    const test = { ...s, scrap: s.scrap - cost, [type]: s[type] + 1 };
    if (packLoad(test) > 8) return openBag("Bag full · use an item first");
    Object.assign(s, test);
    keep(kitRecipes[type][0] + " ready");
  }
  let h = '<div class="kitGrid">';
  h += button(g.sneak ? "Stand" : "Sneak", "Z · dodge to slide", playNow(sneakSwitch));
  h += button("Kick", "K · push enemies back", playNow(bootKick));
  h += button(
    g.lamp ? "Turn light off" : "Turn light on",
    "U · " + Math.ceil(k.battery) + "%",
    playNow(toggleLight),
  );
  h += button(
    "Inspect in 3D", weapons[g.slot].name,()=>exhibit(false));
  h+=button("Raka","Rotate character",()=>exhibit(true));
  h+=button("Manage slots",atTent()?"Open camp locker":"Inspect or discard",()=>cargoMenu());
  h += memoryButtons(button);
  if (a && !a.glass && !a.open && !k.boards[a.b.id])
    h += button(
      "Barricade door",
      "Move table · 1 scrap",
      () => {
        s.scrap--;
        k.boards[a.b.id] = 6;
        detailSound("board", 0.54);
        keep("Door barricaded");
      },
      !s.scrap,
    );
  if (
    room &&
    !room.district &&
    g.y < 0.4 &&
    (room.id !== k.base || k.rank < 2) &&
    g.runMode !== "horde"
  ) {
    const upgrade = k.base === room.id;
    h += button(
      upgrade ? "Upgrade Safe Camp" : k.base == null ? "Build Safe Camp" : "Move Safe Camp",
      upgrade ? "Auto-cure · 4 scrap" : "Recharge & heal · 3 scrap",
      () => {
        s.scrap -= upgrade ? 4 : 3;
        k.base = room.id;
        k.rank = upgrade ? 2 : 1;
        keep("Safe Camp set up at " + room.room);
      },
      s.scrap < (upgrade ? 4 : 3),
    );
  }
  const fieldActions=h+"</div>";
  h='<div class="kitGrid workshop">';
  for (const [id, [title, cost]] of Object.entries(kitRecipes)) {
    h += button(
      itemStamp(id)+title + " ×" + s[id],
      {
        serum: "Cure infection",
        cell: "Fully recharge",
        molotov: "Throw ahead",
        trip: "Place at your feet",
        lure: "Deploy a spare lure",
      }[id],
      () => useKit(id),
      !s[id] || id==="serum" && !k.infection || id==="cell" && k.battery>=100,
    );
    const reason=recipeBlock(s,id,cost);
    h+=button("Craft +1",reason||cost+" scrap",()=>build(id,cost),!!reason);
  }
  const recipes=h+'</div><div class="mixKit">'+button("Combine medkit","1 antiviral + 2 scrap",()=>{
    if(s.serum&&s.scrap>=2&&g.med<5){s.serum--;s.scrap-=2;g.med++;keep("Medkit assembled")}
  },!s.serum||s.scrap<2||g.med>=5)+'</div>';
  h=fieldActions+'<h4>Melee · slot 7</h4><div class="kitGrid bladesTray">';
  handTools.forEach(
    (w, i) =>
      (h += button(
        weaponPrint(6,i)+(k.tool === i ? "✓ " : "") + w.name,
        w.damage + " dmg · " + w.range + " m",
        playNow(() => {
          changeTool(i);
          swap(6);
          g.slash = g.contact = 0;
          g.examine = 1.5;
          if (checkpoint) saveProgress();
        }),
      )),
  );
  h += "</div><h4>Attachments · " + weapons[g.slot].name + '</h4><div class="kitGrid">';
  if (g.slot < 5) {
    for (const [id, label] of [
      ["silencer", "Suppressor"],
      ["scope", "Scope"],
      ["mag", "Magazine +50%"],
    ]) {
      if (id === "scope" && g.slot === 4) continue;
      const i = g.slot;
      h += button(
        label,
        equippedMod(id) ? "Equipped" : "3 scrap",
        () => {
          s.scrap -= 3;
          (k.mods[i] ??= {})[id] = true;
          if (id === "mag") weapons[i].size += Math.ceil(kitAmmo[i] * 0.5);
          keep(label + " equipped");
        },
        s.scrap < 3 || equippedMod(id),
      );
    }
  } else h += "Select a gun in slots 1–5.";
  h +=
    "</div><p>Search buildings for scrap. Set up a Safe Camp in a regular shop. Stand near a closed door to barricade it. At 100% infection you lose HP.</p>";
  const found=nearbyAid();
  const care='<div class="packAid">'+medicalPouch()+'<div><small>Trauma pouch</small><strong>Medkits &nbsp; '+g.med+' / 5</strong>'+
      kitAction(button,playNow,found)+'</div></div><div class="kitGrid remedy">'+
      button(itemStamp("serum")+"Antiviral ×"+s.serum,k.infection ? "Cure infection" : "No infection",()=>useKit("serum"),!s.serum||!k.infection)+
      button(itemStamp("meal")+"Rations ×"+g.field.meals,"Auto-eat at 15 stamina",null,true)+
      '</div>'+aidRouteButton(button,playNow,found)+'<p class="careInfo">Medkits restore health. Antivirals clear infection.</p>';
  const pages=[care,ammoLedger(button,playNow)+'<p>Select a weapon to equip it. Select the one in hand to reload.</p>',recipes,h];
  dialog("bag","Field Bag","Emergency service &nbsp; / &nbsp; Jakarta",
    '<div class="packFrame"><div class="packFile">'+playerFile()+
    '<div class="cargo">'+cargoStrip(s)+'<div><b>'+packLoad(s)+'/8 slots</b><span>'+s.scrap+' scrap</span></div></div></div>'+
    '<div class="pockets">'+pocketTabs(page)+
    '<div role="status" class="kitMsg">'+(msg||(insideBase()?"Safe Camp · recovering":""))+'</div>'+
    pages.map((html,i)=>'<div data-pocket-view="'+i+'" hidden>'+html+'</div>').join("")+'</div></div>',[["Resume",resumeGame]]);
  selectPocket(page);
  const file=$("panel").querySelector(".patient");
  file.role="button";file.tabIndex=0;file.title="Inspect Raka in 3D";file.onclick=()=>exhibit(true);
  file.onkeydown=e=>{if(e.key==="Enter"||e.key===" ")file.click()};
  const cargo=$("panel").querySelector(".cargo");
  cargo.role="button";cargo.tabIndex=0;cargo.onclick=()=>cargoMenu();cargo.title="Manage slots";
  cargo.onkeydown=e=>{if(e.key==="Enter"||e.key===" ")cargo.click()};
  for(const b of $("panel").querySelectorAll("[data-pocket]"))b.onclick=()=>selectPocket(+b.dataset.pocket);
  for (const b of $("panel").querySelectorAll("[data-kit]")) b.onclick = items[b.dataset.kit];
}
function useKit(id) {
  const k = kit(),
    s = k.stash;
  if (!s[id]) return;
  if (id === "cell") {
    if (k.battery >= 100) return openBag("Battery full");
    k.battery = 100;
    g.lamp = true;
  }
  if (id === "serum") {
    if (!k.infection) return openBag("No infection");
    k.infection = 0;
  }
  if (id === "trip" || id === "molotov") {
    if (g.air || g.devices.length >= 6) return openBag("Stay grounded · 6 devices max");
    const trip = id === "trip",
      dx = -Math.sin(g.yaw),
      dz = -Math.cos(g.yaw),
      d = trip ? 0 : wallDist(g.x, g.z, dx, dz, 13, 0, g.y + 1.1) - 0.38;
    if (!trip && d < 2) return openBag("Too close to a wall");
    const x = g.x + d * dx,
      z = g.z + d * dz;
    const y = surface(x, z, g.y + 0.2) || 0;
    g.devices.push({ x, z, y, t: 6, trip, next: 0.45 });
    if (!trip) blast(x, z, 90, y);
  }
  if (id === "lure") {
    if (g.decoy || g.knocks) return openBag("Wait for the lure to expire");
    const cd = g.decoyCD;
    g.decoyCD = 0;
    resumeGame();
    decoy();
    if (!g.decoy) {
      g.decoyCD = cd;
      return;
    }
  }
  s[id]--;
  if (checkpoint) saveProgress();
  if (state === "paused") resumeGame();
  const fx = { cell: "cell", trip: "mine", molotov: "bottle" }[id];
  if (fx && soundBank[fx] && opt.environ) detailSound(fx, 0.57);
  else play("reload", 0.44, 1.14);
  note(kitRecipes[id][0] + " used");
}
