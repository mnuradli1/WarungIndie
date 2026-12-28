"use strict";
// Division 17. Everything printed here also works from a single offline HTML.
const desk17 = (() => {
  const glyphs = {
    gate: "M3 20V6L12 3l9 3v14M2 8h20M6 20V9m4 11V9m4 11V9m4 11V9M4 17L20 10",
    atlas: "M2 5l7-2 6 2 7-2v16l-7 2-6-2-7 2zM9 3v16m6 2V5",
    journal: "M6 3h13v18H6zM4 7h4m-4 5h4m-4 5h4M11 7h5m-5 3h4m-4 7h5",
    photo: "M2 7h5l2-3h6l2 3h5v13H2zM16 13a4 4 0 1 1-8 0 4 4 0 1 1 8 0m2-3h1",
    bag: "M5 21l-1-9 2-7h12l2 7-1 9zM9 5V3h6v2M4 11h16M7 14v4h10v-4m-7-3v2h4v-2",
    pause: "M7 4h3v16H7zM14 4h3v16h-3z",
    trophy:
      "M7 3h10v6q0 6-5 7-5-1-5-7zM7 5H3q0 6 5 7m9-7h4q0 6-5 7m-4 4v4m-5 1h10",
    settings:
      "M3 6h10m4 0h4M3 12h4m4 0h10M3 18h8m4 0h6M13 4h4v4h-4zM7 10h4v4H7zM11 16h4v4h-4z",
    other:
      "M4 5h16v14H4zM2 9h4m12 0h4M2 15h4m12 0h4M8 9h2m4 0h2m-8 6h2m4 0h2m-5-3h2",
    saves: "M4 3h13l3 3v15H4zM8 3v6h8V3M7 21v-7h10v7m-7-4h4",
    expedition:
      "M22 12a10 10 0 1 1-20 0 10 10 0 1 1 20 0M17 6l-3 8-7 4 3-8zM10 10l4 4",
    ear: "M4 11a8 8 0 0 1 16 0c0 4-5 6-6 9-2 3-7 1-7-2M8 11a4 4 0 1 1 7 2l-3 3M8 11l3 1-1 3",
    use: "M6 13V7a1.5 1.5 0 0 1 3 0v4-7a1.5 1.5 0 0 1 3 0v7-8a1.5 1.5 0 0 1 3 0v8-5a1.5 1.5 0 0 1 3 0v6l2-3q3-1 2 2l-4 8-2 2H9l-6-8q-1-3 1-2z",
    run: "M17 5a2 2 0 1 1-4 0 2 2 0 0 1 4 0M4 10l4-3 5 1-3 6 5 2-1 6m-1-14 3 4h5m-11 2-3 4H2",
    uv: "M9 7v10m6-10v10m-3-6v2M4 6a10 10 0 0 0 0 12m16-12a10 10 0 0 1 0 12M8 2h8M8 22h8",
    down: "M3 6l9 6 9-6m-18 6 9 6 9-6M3 21h18",
    hp: "M9 3h6v6h6v6h-6v6H9v-6H3V9h6z",
    eye: "M1 12q11-16 22 0-11 16-22 0M16 12a4 4 0 1 1-8 0 4 4 0 1 1 8 0",
    cell: "M2 6h18v12H2zM22 9v6M6 10v4m4-4v4m4-4v4",
    speaker: "M3 9h4l6-5v16l-6-5H3zM16 8q4 4 0 8m3-11q7 7 0 14",
    muted: "M3 9h4l6-5v16l-6-5H3zM16 9l6 6m0-6-6 6",
    audio: "M3 11v2m4-6v10m5-14v18m5-15v12m4-8v4",
  };
  function icon(which) {
    return (
      '<svg aria-hidden="true" class="ink17" viewBox="0 0 24 24"><path d="' +
      glyphs[which] +
      '"/></svg>'
    );
  }
  // Single seeded print plate, shared by every paper surface.
  const tile = document.createElement("canvas");
  tile.width = tile.height = 160;
  const c = tile.getContext("2d",{willReadFrequently:true});
  let seed = 137;
  const r = () =>
    (seed = (Math.imul(1664525, seed) + 1013904223) >>> 0) / 4294967296;
  for (let i = 0; i < 8600; i++) {
    c.fillStyle = r() > 0.4 ? "#37150912" : "#fff8d722";
    c.fillRect(r() * 160, r() * 160, r() > 0.975 ? 7 : 1.2, 1);
  }
  document.documentElement.style.setProperty(
    "--stock17",
    "url(" + tile.toDataURL() + ")",
  );

  // Hand-cut zoological park lettering. The first branch crosses the cap line.
  function title() {
    return `<div class="mast17">
      <div class="park17">WILDLIFE PARK <span></span> EST. 1973</div>
      <h1 aria-label="Kalang"><svg viewBox="0 0 565 140" role="img" aria-label="KALANG">
        <defs>
          <pattern id="scratch17" width="120" height="120" patternUnits="userSpaceOnUse">
            <rect width="120" height="120" fill="white"/>
            <path d="${Array.from({ length: 200 }, (_, i) => "M" + ((r() * 120) | 0) + " " + ((r() * 120) | 0) + "l" + (i % 9 ? 0.9 : 5) + " -.65").join("")}" stroke="#393939" stroke-width="1.12"/>
          </pattern>
          <mask id="letter17"><rect width="100%" height="100%" fill="url(#scratch17)"/></mask>
          <path id="a17" fill-rule="evenodd" d="M0 132L22 20H70L91 132H57L54 109H35L32 132ZM38 88H52L46 41Z"/>
        </defs>
        <g fill="currentColor" mask="url(#letter17)">
          <path d="M3 132V20H36V65L55 20H73L80 10L87 2L84 14L76 23L94 15L99 6L98 20L81 31L61 71L87 132H52L36 86V132Z"/>
          <use href="#a17" x="88"/><path d="M183 20H217V106H248L243 132H183Z"/>
          <use href="#a17" x="247"/>
          <path d="M342 132V20H374L398 79V20H428V132H396L372 72V132Z"/>
          <path d="M527 55H493V47Q493 39 482 39Q471 39 471 48V103Q471 113 482 113Q494 113 494 103V88H480V66H527V122Q507 135 480 135Q437 135 437 107V47Q437 17 483 17Q527 17 527 44Z"/>
          <path d="M539 20H561V132H539Z" fill="#df4127"/>
          <g fill="#1e1711">
            <text transform="translate(544 31) rotate(90)" font-size="15" font-family="monospace" font-weight="bold" letter-spacing="2">NO. 017</text>
            <circle cx="550" cy="117" r="5"/>
          </g>
        </g></svg></h1>
      <div class="subtitle">THE ZOO REMEMBERS</div></div>`;
  }
  function page(name) {
    const card = $("card");
    $("screen").dataset.page = name;
    if (name !== "title") return;
    const actions = [...card.querySelectorAll(":scope > button")];
    const wrap = document.createElement("div");
    wrap.className = "menu17";
    card.append(wrap);
    const order = [
      "gate",
      "expedition",
      "other",
      "saves",
      "photo",
      "journal",
      "trophy",
      "settings",
    ];
    if (checkpoint) order.unshift("saves");
    actions.forEach((b, i) => {
      const label = b.textContent.replace(/\s+→$/, "").trim();
      b.innerHTML = icon(order[i]) + "<span>" + label + "</span>";
      if (i === 0) {
        b.innerHTML +=
          '<i aria-hidden="true">ADMIT TWO</i><em aria-hidden="true"></em>';
      }
      wrap.append(b);
    });
  }
  function audio(off) {
    $("sound").innerHTML =
      icon(off ? "muted" : "speaker") + (off ? "SOUND OFF" : "SOUND ON");
  }
  // Existing controls retain their keyboard bindings, focus targets and touch handlers.
  function control(id, symbol, label, key) {
    const b = $(id);
    b.setAttribute("aria-label", label);
    b.title = label + (key ? " (" + key + ")" : "");
    b.innerHTML =
      icon(symbol) +
      "<span>" +
      label +
      "</span>" +
      (key ? "<kbd>" + key + "</kbd>" : "");
  }
  const hud = $("hud");
  const group = (id, ids) => {
    const g = document.createElement("div");
    g.id = id;
    hud.append(g);
    for (const child of ids) g.append($(child));
    return g;
  };
  const ticket = group("ticket17", ["task", "track"]);
  ticket.insertAdjacentHTML(
    "afterbegin",
    '<div class="stub17" aria-hidden="true"><i>17</i><span id="punches17"></span></div>',
  );
  group("rack17", ["atlas", "journal", "photo", "bag", "pause"]);
  const wind = group("wind17", ["zone","check17"]);
  wind.insertAdjacentHTML("afterbegin", '<i></i><div id="tape17"></div>');
  control("atlas", "atlas", "Map", "M");
  control("journal", "journal", "Log", "J");
  control("photo", "photo", "Photo", "F");
  control("bag", "bag", "Bag", "B");
  control("pause", "pause", "Pause", "Esc");
  control("use", "use", "Use");
  control("burst", "uv", "UV");
  control("run", "run", "Run");
  control("stance17", "down", "Crouch");
  const vitals = group("instrument17", ["vitals", "fieldMeters", "status"]);
  vitals.insertAdjacentHTML(
    "beforeend",
    `
    <svg id="dial17" aria-hidden="true" viewBox="0 0 70 68">
      <path d="M7 57A34 34 0 1 1 63 57L53 49A21 21 0 1 0 17 49Z" fill="#060d0dd9"/>
      <path d="M10 54A30 30 0 1 1 60 54" stroke="#cfbea1" fill="none" opacity=".72" stroke-width="5" stroke-dasharray="1 4" />
      <path id="breath17" d="M12 52A27 27 0 1 1 58 52" pathLength="100" stroke="#edd8aa" fill="none" stroke-width="3"/>
      <path d="M32 23H39V29H45V36H39V42H32V36H26V29H32Z" fill="currentColor"/>
      <text id="health17" x="35" y="57" text-anchor="middle" fill="#fff4d7"></text>
    </svg>
    <div class="readings17">
      <div>${icon("cell")}<b id="cell17"></b>${icon("eye")}<b id="mind17"></b></div>
      <div>${icon("audio")}<i id="noise17"></i><b id="stanceLabel17"></b></div>
    </div>`,
  );
  const sight = group("reticle17", []);
  sight.innerHTML =
    '<svg viewBox="0 0 44 44"><circle pathLength="100" r="17" cx="22" cy="22" id="cycle17"/><path id="fang17" d="M12 16l5 6-5 6m20-12-5 6 5 6"/><path d="M5 19v6m34-6v6M19 5h6m-6 34h6"/></svg><b id="wait17"></b>';
  wind.onclick = (event) => {
    if (event.target === wind) $("zone").click();
  };
  const tick = $("tape17");
  const punches = $("punches17");
  let prior = "",
    lastSound = -1;
  const set = (id, value) => {
    const e = $(id);
    if (e.textContent !== value) e.textContent = value;
  };
  function update() {
    if (mode !== "play" || death) return;
    const header = $("task").querySelector("b")?.textContent || "";
    if (header !== prior) {
      prior = header;
      const prog = header.match(/(\d+)\s*\/\s*(\d+)/);
      const max = Math.min(6, Number(prog?.[2]) || 3);
      punches.innerHTML = Array.from(
        { length: max },
        (_, i) =>
          '<i class="' + (prog && i < Number(prog[1]) ? "cut" : "") + '"></i>',
      ).join("");
    }
    ticket.classList.toggle(
      "hazard",
      !!(
        rollCall17.threat(enclosure) ||
        (!enclosure && active && stun <= 0 && !hidden && distance(p, hunter) < 14)
      ),
    );
    tick.style.transform =
      "translateX(" + Math.round(((yaw * 80) / pi) % 10) + "px)";
    const b = run.bag;
    const low = b.hp <= 40;
    vitals.classList.toggle("low", low);
    $("bag").classList.toggle("triage17",low&&b.bandages>0);
    set("health17", String(Math.ceil(b.hp)));
    set(
      "cell17",
      (b.nv ? "NV " : !b.lit ? "OFF " : "") + Math.ceil(b.cell) + "%",
    );
    set("mind17", String(Math.round(run.field.mind)));
    set(
      "stanceLabel17",
      field17.heat ? "IR" : ["", "LOW", "CRAWL"][field17.stance],
    );
    const noise = Math.ceil(field17.noise * 10);
    if (lastSound !== noise) {
      lastSound = noise;
      $("noise17").style.setProperty("--loud", noise * 10 + "%");
    }
    $("breath17").style.strokeDasharray = Math.ceil(stamina) + " 100";
    $("cycle17").style.strokeDasharray =
      Math.max(0, 100 - Math.ceil((cool / (quickCycle17 ? duty17.charge : duty17.uv)) * 100)) + " 100";
    set("wait17", cool>0 && time<chargeReadUntil ? Math.ceil(cool)+"s" : "");
    sight.classList.toggle("spent", cool > 0);
    sight.classList.toggle("locked", $("dot").classList.contains("locked"));
    hideElement17(sight,hidden || scare>0 || field17.cam>=0);
    $("flash").classList.toggle("spent", cool > 0);
  }
  // Repeat the brass stamp at each gate on the folding park plan.
  function parkPlan(ctx) {
    ctx.save();
    ctx.fillStyle = "#34423b";
    ctx.fillRect(-108, -108, 216, 176);
    ctx.lineWidth = 0.28;
    ctx.strokeStyle = "#ac9c73a3";
    ctx.setLineDash([1.65, 1.3]);
    ctx.beginPath();
    for (const x of roads) {
      ctx.moveTo(x, -108);
      ctx.lineTo(x, 68);
    }
    for (const z of lanes) {
      ctx.moveTo(-108, z);
      ctx.lineTo(108, z);
    }
    ctx.stroke();
    ctx.setLineDash([]);
    blocks.forEach(({ x, z }, id) => {
      ctx.save();
      ctx.translate(x, z);
      const pen = pens.get(id),
        symbol = gateworks17.mark(id);
      ctx.beginPath();
      ctx.moveTo(-13, -16);
      ctx.lineTo(13, -16);
      ctx.lineTo(16, -13);
      ctx.lineTo(16, 13);
      ctx.lineTo(13, 16);
      ctx.lineTo(-13, 16);
      ctx.lineTo(-16, 13);
      ctx.lineTo(-16, -13);
      ctx.closePath();
      ctx.fillStyle = pen?.done ? "#233e32" : symbol ? "#132522" : "#292722";
      ctx.fill();
      ctx.strokeStyle = pen?.done ? "#98d79b" : "#afa17a";
      ctx.lineWidth = 0.46;
      ctx.stroke();
      ctx.clip();
      if (symbol) {
        ctx.save();
        ctx.translate(-6, -13);
        ctx.scale(0.12, 0.12);
        ctx.fillStyle = pen.done ? "#9ee2a8" : "#cea876";
        ctx.fill(new Path2D(symbol), "evenodd");
        ctx.restore();
        ctx.fillStyle = "#dfbc8c";
        ctx.font = "bold 3.3px monospace";
        ctx.fillText(String(id + 1).padStart(2, "0"), 10.9, -10.8);
      } else {
        ctx.strokeStyle = "#ccb58729";
        ctx.lineWidth = 0.6;
        for (let x = -50; x < 16; x += 3) {
          ctx.beginPath();
          ctx.moveTo(x, -16);
          ctx.lineTo(x + 32, 16);
          ctx.stroke();
        }
      }
      ctx.fillStyle = pen?.done ? "#bef2bd" : "#e6dabb";
      ctx.font = "bold 5.6px Georgia";
      ctx.fillText(names[id], 0, id === 11 ? -5 : symbol ? 4 : 1, 29);
      if (id === 11) {
        ctx.fillStyle = "#34423b";
        ctx.fillRect(-16, -3, 32, 6);
        if (!evidence) {
          ctx.fillStyle = "#eee";
          ctx.fillRect(-2, -2, 4, 4);
        }
      }
      if (pen) {
        const keeper=pen.done && rollCall17.name(id);
        if(keeper){
          ctx.fillStyle="#85ffce";
          ctx.font="bold 4.7px monospace";
          ctx.fillText(keeper,0,11,25);
        }else{
          ctx.fillStyle = pen.done ? "#85ff95" : "#ffba50";
          ctx.fillRect(-1.75, 7, 3.5, 3.5);
        }
        ctx.fillStyle = "#95cfc2";
        for (const sign of [-1, 1]) ctx.fillRect(-7, sign * 14 - 2, 4, 4);
      }
      ctx.restore();
    });
    ctx.restore();
  }
  function fold(ctx, floor) {
    ctx.save();
    ctx.resetTransform();
    ctx.fillStyle = ctx.createPattern(tile, "repeat");
    ctx.globalAlpha = 0.5;
    ctx.fillRect(0, 0, 740, 740);
    ctx.globalAlpha = 1;
    for (const x of [247, 493]) {
      const crease = ctx.createLinearGradient(x - 10, 0, x + 5, 0);
      crease.addColorStop(0, "#0000");
      crease.addColorStop(0.6, "#08080024");
      crease.addColorStop(0.68, "#ffe7bb24");
      crease.addColorStop(1, "#ffe7bb00");
      ctx.fillStyle = crease;
      ctx.fillRect(x - 10, 0, 15, 740);
    }
    ctx.strokeStyle = "#b9ab80";
    ctx.lineWidth = 1;
    ctx.strokeRect(5, 5, 730, 730);
    if (!floor) {
      ctx.fillStyle = "#d3be92";
      ctx.font = "bold 12px monospace";
      ctx.textAlign = "left";
      ctx.fillText("KALANG  /  VISITOR PLAN", 21, 722);
      ctx.textAlign = "right";
      ctx.fillText("20 m", 721, 722);
      ctx.fillRect(606, 716, 66, 2);
      ctx.fillRect(606, 712, 2, 8);
      ctx.fillRect(670, 712, 2, 8);
      ctx.textAlign = "center";
      ctx.font = "bold 16px Georgia";
      ctx.fillText("N", 687, 34);
      ctx.fill(new Path2D("M687 39L698 74 687 67 676 74Z"));
    }
    ctx.restore();
  }
  function mapPins(ctx) {
    const transform=ctx.getTransform(),paper=$("paperPlan17");
    const help=document.createElement("span");
    help.textContent="Select an animal for keeper notes and a route.";
    $("keyPlan17").append(help);
    for(const pen of pens.values()){
      const centre=transform.transformPoint({x:pen.x,y:pen.z});
      const mark=document.createElement("button");
      mark.type="button";
      mark.title=names[pen.id]+" · "+(rollCall17.name(pen.id)||pen.title);
      mark.setAttribute("aria-label",mark.title);
      mark.dataset.pin=pen.id;
      mark.style.left=(100*centre.x/ctx.canvas.width)+"%";
      mark.style.top=(100*centre.y/ctx.canvas.height)+"%";
      if(rollCall17.tracked(pen))mark.setAttribute("aria-current","true");
      mark.onclick=()=>rollCall17.book(pen.id,true);
      paper.append(mark);
    }
    if(pad17.using)$("card").querySelector(":scope > .primary").focus({preventScroll:true});
  }
  return { title, page, audio, update, icon, parkPlan, fold, mapPins };
})();
