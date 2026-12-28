"use strict";

// Attack tells and kit floors apply to the story. Nightmare has its own rules.
const difficulties = [
  { name: "Easy", tell: 1.32, hint: "Three medkits. Longer to dodge, more supplies." },
  { name: "Normal", tell: 1, hint: "Two medkits. Standard damage and supplies." },
  { name: "Hard", tell: 0.86, hint: "Shorter warnings. Hits hurt more, supplies are scarce." },
];
function difficultyOf(value) {
  return difficulties[value]?.name ? Number(value) : difficulties[opt.mode]?.name ? Number(opt.mode) : 1;
}
function storyDial(cp) {
  const mode = difficultyOf(cp?.mode);
  if (cp) return '<span class="savedRisk">Checkpoint · ' + difficulties[mode].name + '</span>';
  return '<div class="risk"><div role="group" aria-label="Story difficulty"><span>Difficulty</span>' +
    difficulties.map(({name}, i) => '<button type="button" data-risk="' + i +
      '" aria-pressed="' + (mode === i) + '" aria-describedby="riskDetail">' + name + '</button>').join("") +
    '</div><output id="riskDetail">' + difficulties[mode].hint + '</output></div>';
}
function wireStoryDial() {
  const buttons = $("panel").querySelectorAll("[data-risk]");
  for (const button of buttons) button.onclick = () => {
    opt.mode = Number(button.dataset.risk);
    save("opt", opt);
    for (const b of buttons) b.setAttribute("aria-pressed", String(b === button));
    $("riskDetail").textContent = difficulties[opt.mode].hint;
    play("reload", .14, 1.08 + opt.mode * .22, false, 0, 0, .105);
  };
}

// Small cut-paper profiles. The second pass punches out the stock, ports and action.
const weaponEtch = [
  ["M2 11h17l8 2h10v-3h8V6h-2V4h14v3h-4v3h13l3 2h25V8h3v6h13v-1h7v5h-7v-1H95v3H69l-4 2 3 10-9 1-4-11h-8l-4 8h-8l3-10h-8L3 26Z",
   "M6 15h16L6 21ZM39 13h17v2H39ZM49 18h6v2h-6Zm22-4h3v2h-3Zm6 0h3v2h-3Zm6 0h3v2h-3Zm6 0h3v2h-3Z"],
  ["M1 13l27 2 10-4h72v-1h3v1h6v4h-11v4H91v3H62v-3H49l-4 5H35l-2-4-7 1L3 30Z",
   "M37 20h9l-3 2h-5ZM43 13h13v2H43ZM66 17h1v4h-1Zm5 0h1v4h-1Zm5 0h1v4h-1Zm5 0h1v4h-1Zm5 0h1v4h-1Z"],
  ["M27 9l6-3V4h5v2h41V4h3v2h5v9H70v3H60l-1 5H47l-4 10H24l7-17-5-1Z",
   "M48 17h4v3h2v-3h4l-1 4h-9ZM44 8h16v3H44ZM32 9h2v4h-2Zm4 0h2v4h-2ZM31 27l12-4-1 2-12 4Z"],
  ["M10 12h24V9h5v2h20V9h6v2h15l2-5h2v7h17v-1h7v6h-7v-1H85v4h-9l2 7h-6l-2-7h-7l3 12h-8l-3-12h-8l-5 10h-9l4-11h-8L12 25Zm3 3v6l17-6Z",
   "M43 13h12v2H43Zm20 1h15v2H63Z"],
  ["M2 14h22l8 2 7-3h8V9h-8V5h4v1h14V3h5v3h10V4h7v7h-7V9h-4v4h19v2h23v-1h9v5h-9v-1H89l-4 3H63l-2 8h-9v-7h-9l-3 7h-6l1-9h-5L4 27Z",
   "M7 17h16L7 22ZM51 9h12v4H51ZM43 16h16v2H43ZM76 16h8v2h-8Z"],
  ["M9 13h22l4 2h9v-4h7V6h3v5h6V8h38v3h9v12H96v3H60v-4h-8l-5 9h-9l3-11h-8l-21 7Z",
   "M13 16h14l-14 6ZM62 12h32v2H62Zm0 6h32v2H62ZM46 14h9v3h-9Z"],
  ["M9 12h28V8h4v5h47l19-3q-9 12-29 13H41v4h-4v-5H9l-4-2v-6Z","M12 16h19v2H12ZM45 16h38l-8 2H45Z"],
  ["M2 15h29V9h4v6h48l35-5q-10 8-35 11H35v5h-4v-5H2Z","M6 17h20v1H6ZM38 18l54-2-10 2H38Z"],
  ["M6 23 88 11l1-6 16-3-1 10-5 2 8 14q-13 4-26 3l6-13-79 11Z","M9 26l69-11-20 4ZM85 28l18-3 1 2-20 2Z"],
  ["M3 5q18 9 34 6l23-1 23 1q17 3 34-6l-8 8-21 4H68l-10 4-10-4H30L9 13ZM4 6l54 24 58-24-57 26Z","M50 13h15v2H50Z"],
  ["M2 13h26l9 2 6-5h12l3-6h10l2 5h19l9 4h15v-2h5v12h-5v-2H96l-9 4H60v4H49v-7h-7l-5 9h-9l4-11H22L4 26Z",
   "M7 16h13L7 21ZM58 12h4v10h-4Zm8 0h4v10h-4Zm8 0h4v10h-4Zm8 0h4v10h-4Zm13 4h16v2H95Z"],
  ["M7 14h31l55-7 17 1-3 7-21 9-51-3H7Z","M12 16h17v2H12ZM47 19l48-5-10 6Z"],
  ["M8 12h58Q89-1 106 13q8 15-29 19 36-13 1-17l-13 5H8Z","M12 15h26v2H12Z"],
  ["M7 23 90 9q19-8 21 6l-6 9-4-2q9-11-7-7L12 29l-8-2Z","M21 23l66-11-11 3Z"],
  ["M1 17h84l7-4 26 6-26 5-7-3H1Z","M87 18h20l-15 2Z"],
];
function weaponPrint(slot,tool) {
  if(slot===6)tool??=kit().tool;
  const [body, cut] = weaponEtch[slot === 6 && tool ? 10 + tool : slot];
  return '<svg class="etch" viewBox="0 0 120 36" aria-hidden="true"><path fill-rule="evenodd" d="' + body + cut + '"/></svg>';
}

function updateBearing() {
  const deg = (Math.round(-g.yaw * 180 / Math.PI) % 360 + 360) % 360;
  const compass = ["N","NE","E","SE","S","SW","W","NW"];
  setText("bearing", compass[Math.round(deg / 45) % 8] + "  " + String(deg).padStart(3,"0") + "°");
}

// A slow, bounded ECG sweep on a phosphor grid. No CSS animation loop when paused.
function drawPulse() {
  const cv = $("pulse"), c = cv.getContext("2d");
  const dt = Math.max(0, Math.min(.14, elapsed - (g.lastTrace || elapsed)));
  g.lastTrace = elapsed;
  const rate = 1.02 + (100 - g.stamina) * .006 + (100 - g.hp) * .008;
  g.tracePhase = opt.calm ? .92 : ((g.tracePhase ?? .92) + dt * rate) % 2;
  c.clearRect(0, 0, 224, 62);
  c.lineWidth = 1;
  c.strokeStyle = "#b8dcc535";
  c.beginPath();
  for (let x=2;x<224;x+=11) { c.moveTo(x,2); c.lineTo(x,60); }
  for (let y=5;y<62;y+=11) { c.moveTo(0,y); c.lineTo(224,y); }
  c.stroke();
  const hot = g.hp < 30;
  c.strokeStyle = hot ? "#ff7557" : g.hp < 60 ? "#ffca71" : "#a1e6c5";
  c.lineWidth = 4; c.lineJoin = "round";
  const head = g.tracePhase * 112;
  for (let pass=0;pass<2;pass++) {
    c.save();
    c.globalAlpha = pass ? .44 : 1;
    c.beginPath();
    c.rect(pass ? head + 8 : 0, 0, pass ? 224 : head, 62);
    c.clip();
    c.beginPath();
    for (let i=0;i<=2;i++) {
      const x = 112*i;
      c.lineTo(x,35); c.lineTo(x+11,35);
      c.quadraticCurveTo(x+17,23,x+24,35); c.lineTo(x+34,35);
      c.lineTo(x+39,43); c.lineTo(x+47,4); c.lineTo(x+54,56);
      c.lineTo(x+59,35); c.lineTo(x+70,35);
      c.quadraticCurveTo(x+81,16,x+91,35); c.lineTo(x+112,35);
    }
    c.stroke();
    c.restore();
  }
}
function updateInstruments() {
  const slot = g.slot, blade = isBlade(slot), cap = blade ? 100 : weapons[slot].size;
  const mark = slot === 6 ? 20 + kit().tool : slot;
  if (g.print !== mark || g.magSize !== cap) {
    $("profile").innerHTML = weaponPrint(slot);
    $("rounds").style.setProperty("--pitch", 100 / (blade ? 10 : cap) + "%");
    g.magSize = cap;
    g.print = mark;
  }
  const n = blade ? Math.floor(g.stamina) : g.ammo[slot];
  if (g.onDial !== n || g.dialSlot !== slot) {
    $("rounds").firstChild.style.width = (100 * n / cap) + "%";
    g.onDial = n;
    g.dialSlot = slot;
  }
  $("status").classList.toggle("critical", g.hp < 30);
  if (!g.nextTrace || elapsed >= g.nextTrace || g.traceHP !== Math.ceil(g.hp)) {
    drawPulse();
    g.traceHP = Math.ceil(g.hp);
    g.nextTrace = elapsed + (mobile ? .10 : .066);
  }
}
