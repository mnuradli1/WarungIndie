"use strict";
// Each puzzle owns its state. Closing the instrument or retrying a life preserves it.
// Optional, read-only next move. Only runs on demand. These tiny boards
// have at most 512 reachable states, so no precomputed solution assets.
function penMove(initial, moves, done) {
  const queue = [[initial, -1]],
    seen = new Set([String(initial)]);
  for (let q = 0; q < queue.length; q++) {
    const [state, first] = queue[q];
    for (const [key, next] of moves(state)) {
      const move = first < 0 ? key : first;
      if (done(next)) return move;
      if (!seen.has(String(next))) {
        seen.add(String(next));
        queue.push([next, move]);
      }
    }
  }
  return -1;
}
function crossings17(a){
  let n=0;
  for(let i=1;i<a.length;i++)for(let j=0;j<i;j++)if(a[j]>a[i])n++;
  return n;
}
function challenge(id,seed=17,originalNecks=false) {
  // Each cabinet has its own shuffle. The same daily shift always has the
  // same terminals, independent of the order in which people reach them.
  let state=(seed ^ Math.imul(id+1,2654435761))>>>0;
  const shuffled=values=>{
    for(let i=values.length-1;i>0;i--){
      state=(Math.imul(1664525,state)+1013904223)>>>0;
      const j=Math.floor((i+1)*state/4294967296);
      [values[i],values[j]]=[values[j],values[i]];
    }
    return values;
  };
  const restart = () => "Dead end. Try UNDO.";
  let gauge=null;
  let tip = "",
    won = false,
    selected = -1;
  function make(
    title,
    description,
    cols,
    labels,
    press,
    info,
    lit = () => false,
    suggest,
  ) {
    return {
      title,
      description,
      cols,
      labels,
      info,
      lit,
      suggest,
      get gauge(){return gauge?.()},
      get tip() {
        return tip;
      },
      press(i) {
        tip = "";
        press(i);
        return won;
      },
    };
  }
  const swap = (a, i, j) => ([a[i], a[j]] = [a[j], a[i]]);
  switch (id) {
    case 0: {
      let steps = shuffled([1, 2, 3, 4, 5, 6]),
        next = 1;
      return make(
        "Striped Tracks",
        puzzleText17[0],
        3,
        () => steps.map((x) => (x < next ? "·" : String(x))),
        (i) => {
          if (steps[i] === next) won = ++next === 7;
          else {
            next = 1;
            tip = "Start again at 1.";
          }
        },
        () => "Find print " + next,
        (i) => steps[i] < next,
        () => steps.indexOf(next),
      );
    }
    case 1: {
      let tune = shuffled([0, 1, 2, 3]),
        birds = ["▲", "◈", "●", "✦"],
        n = -1;
      return make(
        "Aviary Echo",
        puzzleText17[1],
        4,
        () => (n < 0 ? ["START"] : birds),
        (i) => {
          if (n < 0) n = 0;
          else if (i === tune[n]) won = ++n === 4;
          else {
            tip = "Memorize again.";
            n = -1;
          }
        },
        () => (n < 0 ? tune.map((k) => birds[k]).join("   ") : n + " / 4"),
        undefined,
        () => (n < 0 ? 0 : tune[n]),
      );
    }
    case 2: {
      let weights = [3, 6, 7, 12, 19],
        total = 0,
        chosen = new Set();
      return make(
        "Ivory Scales",
        puzzleText17[2],
        3,
        () => weights.map((v) => v + " kg"),
        (i) => {
          if (chosen.delete(i)) total -= weights[i];
          else {
            chosen.add(i);
            total += weights[i];
          }
          won = total === 22;
          if (total > 22) tip = "Remove a green weight.";
        },
        () => total + " / 22 kg",
        (i) => chosen.has(i),
        () => [1, 2, 3].find((i) => chosen.has(i)) ?? (chosen.has(0) ? 4 : 0),
      );
    }
    case 3: {
      let a = 0,
        b = 0;
      gauge=()=>[a,b];
      const pour = ([x, y]) => {
        const ab = Math.min(x, 3 - y),
          ba = Math.min(y, 5 - x);
        return [
          [5, y],
          [x, 3],
          [x - ab, y + ab],
          [x + ba, y - ba],
          [0, y],
          [x, 0],
        ];
      };
      return make(
        "Floodgate",
        puzzleText17[3],
        2,
        () => ["Fill A", "Fill B", "A → B", "B → A", "Empty A", "Empty B"],
        (i) => {
          const [x, y] = pour([a, b])[i];
          if (x === a && y === b) tip = "No change.";
          a = x;
          b = y;
          won = a === 4;
        },
        () => "A " + a + "/5 L    •    B " + b + "/3 L",
        undefined,
        () =>
          penMove(
            [a, b],
            (s) => pour(s).entries(),
            (s) => s[0] === 4,
          ),
      );
    }
    case 5: {
      let stacks = [[3, 2, 1], [], []];
      gauge=()=>stacks;
      return make(
        "Primate Towers",
        puzzleText17[4],
        3,
        () => stacks.map((s, i) => "ABC"[i] + " · " + (s.join("") || "–")),
        (i) => {
          if (selected < 0) {
            if (stacks[i].length) selected = i;
            else tip = "Empty pole.";
            return;
          }
          let from = stacks[selected],
            to = stacks[i];
          if (!to.length || from.at(-1) < to.at(-1)) to.push(from.pop());
          else if (selected !== i) tip = "Ring too large.";
          selected = -1;
          won = stacks[2].length === 3;
        },
        () =>
          selected < 0
            ? "Pick a source"
            : "Move ring " +
              stacks[selected].at(-1) +
              " from " +
              "ABC"[selected] +
              "?",
        (i) => selected === i,
        () => {
          // Encode each pole as one string so empty poles remain distinct.
          const step = penMove(
            stacks.map((s) => s.join("")),
            function* (s) {
              for (let i = 0; i < 3; i++)
                if (s[i])
                  for (let j = 0; j < 3; j++) {
                    const ring = s[i].at(-1);
                    if (!s[j] || ring < s[j].at(-1)) {
                      const next = s.slice();
                      next[i] = s[i].slice(0, -1);
                      next[j] += ring;
                      yield [i * 3 + j, next];
                    }
                  }
            },
            (s) => s[2] === "321",
          );
          const from = Math.floor(step / 3);
          return selected < 0 ? from : selected === from ? step % 3 : selected;
        },
      );
    }
    case 6: {
      let left = shuffled(["◆", "○", "✚", "△"]),
        right = [];
      return make(
        "Reflected Antlers",
        puzzleText17[5],
        4,
        () => ["○", "△", "✚", "◆"],
        (i) => {
          let v = ["○", "△", "✚", "◆"][i];
          if (v === left[3 - right.length]) right.push(v);
          else {
            tip = "Restart from the right.";
            right = [];
          }
          won = right.length === 4;
        },
        () => left.join(" ") + " │ " + (right.join(" ") || "…"),
        undefined,
        () => ["○", "△", "✚", "◆"].indexOf(left[3 - right.length]),
      );
    }
    case 7: {
      let used = [0];
      function* advances(path) {
        if (path.includes(8)) return;
        for (let i = 0; i < 9; i++)
          if (!path.includes(i) && adjacent(path.at(-1), i, 3))
            yield [i, path.concat(i)];
      }
      return make(
        "Serpent Trail",
        puzzleText17[6],
        3,
        () =>
          Array.from({ length: 9 }, (_, k) =>
            used.at(-1) === k
              ? "●"
              : used.includes(k)
                ? "×"
                : k === 8
                  ? "◆"
                  : "·",
          ),
        (i) => {
          if (!used.includes(i) && adjacent(used.at(-1), i, 3)) {
            used.push(i);
            won = i === 8 && used.length === 9;
            if (!won && advances(used).next().done) tip = restart();
          } else
            tip = advances(used).next().done
              ? restart()
              : "Pick a free neighbor.";
        },
        () => used.length + " / 9",
        (i) => used.includes(i),
        () => penMove(used, advances, (s) => s.length === 9 && s.at(-1) === 8),
      );
    }
    case 8: {
      let a = shuffled([5, 2, 4, 1, 3]);
      if(originalNecks){
        if(a.every((v,k)=>v===k+1))a.reverse();
      }else{
        // Each inverted pair costs one adjacent swap. Rotate the same
        // five posts instead of drawing a new seed, even on Daily.
        for(let turn=0;turn<4;turn++){
          const pairs=crossings17(a);
          if(pairs>=3&&pairs<=7)break;
          a.push(a.shift());
        }
      }
      gauge=()=>a;
      return make(
        "Long Necks",
        puzzleText17[7],
        4,
        () => ["A ↔ B", "B ↔ C", "C ↔ D", "D ↔ E"],
        (i) => {
          swap(a, i, i + 1);
          won = a.every((x, k) => x === k + 1);
        },
        ()=>{
          const n=crossings17(a);
          return n+(n===1?" swap left":" swaps left");
        },
        undefined,
        () => a.findIndex((x, i) => x > a[i + 1]),
      );
    }
    case 10: {
      let n = 13;
      gauge=()=>n;
      return make(
        "The Last Bamboo Grove",
        puzzleText17[8],
        3,
        () => ["−1", "−2", "−3"],
        (i) => {
          if (i + 1 > n) {
            tip = "Not enough bamboo.";
            return;
          }
          n -= i + 1;
          if (!n) {
            won = true;
            return;
          }
          let take = n % 4 || 1;
          n -= take;
          tip = "Panda took " + take + ".";
          if (!n) {
            n = 13;
            tip = "Panda wins.";
          }
        },
        () => "Left " + n,
        undefined,
        () => (n % 4) - 1,
      );
    }
    case 12: {
      let a = [1, 1, 0, -1, -1];
      function* leaps(s) {
        const j = s.indexOf(0);
        for (let i = 0; i < s.length; i++)
          if (s[i] && (j - i === s[i] || j - i === 2 * s[i])) {
            const next = s.slice();
            swap(next, i, j);
            yield [i, next];
          }
      }
      const finish = (s) => s.join() === "-1,-1,0,1,1";
      return make(
        "Marsh Leap",
        puzzleText17[9],
        5,
        () => a.map((x) => (x === 1 ? "▶" : x ? "◀" : "□")),
        (i) => {
          const step = Array.from(leaps(a)).find(([key]) => key === i);
          if (step) a = step[1];
          else tip = "Follow the arrows.";
          won = finish(a);
          if (!won && leaps(a).next().done) tip = restart();
        },
        () => "Goal" + "  ◀ ◀ □ ▶ ▶",
        undefined,
        () => penMove(a, leaps, finish),
      );
    }
    case 13: {
      let a = [0, 1, 2, 3],
        target = shuffled([2, 3, 1, 0]);
      if(target.every((x,i)=>x===i))target.reverse();
      return make(
        "Wing Spectrum",
        puzzleText17[10],
        4,
        () => a.map((k) => ["A", "B", "C", "D"][k]),
        (i) => {
          a[i] = (a[i] + 1) % 4;
          won = a.every((v, k) => v === target[k]);
        },
        () => target.map(x=>"ABCD"[x]).join("   "),
        (i) => a[i] === target[i],
        () => a.findIndex((x, i) => x !== target[i]),
      );
    }
    case 14: {
      let answer = [];
      return make(
        "Pack Order",
        puzzleText17[11],
        4,
        () => ["A", "B", "C", "D"],
        (i) => {
          if (!answer.includes(i)) answer.push(i);
          else tip = "Already picked.";
          if (answer.length === 4) {
            won = answer.join() === "0,3,1,2";
            if (!won) {
              tip = "Start again.";
              answer = [];
            }
          }
        },
        () => answer.map((k) => "ABCD"[k]).join(" ") || "– – – –",
        (i) => answer.includes(i),
        () =>
          answer.every((x, i) => x === [0, 3, 1, 2][i])
            ? [0, 3, 1, 2][answer.length]
            : -1,
      );
    }
    case 15: {
      // Shuffle via legal slides from a solved frame. Five non-reversing
      // steps avoid both an unsolvable permutation and a trivial opening.
      let a = [1,2,3,4,5,0],hole=5,previous=-1;
      for(let i=0;i<5;i++){
        const next=shuffled([0,1,2,3,4,5].filter(k=>k!==previous&&adjacent(k,hole,3)))[0];
        swap(a,hole,next);previous=hole;hole=next;
      }
      return make(
        "Pond Current",
        puzzleText17[12],
        3,
        () => a.map((x) => x || "·"),
        (i) => {
          let j = a.indexOf(0);
          if (adjacent(i, j, 3)) swap(a, i, j);
          else tip = "Pick beside the gap.";
          won = a.join() === "1,2,3,4,5,0";
        },
        () => "1 2 3  /  4 5 □",
        undefined,
        () =>
          penMove(
            a,
            function* (s) {
              const hole = s.indexOf(0);
              for (let i = 0; i < s.length; i++)
                if (adjacent(i, hole, 3)) {
                  const next = s.slice();
                  swap(next, i, hole);
                  yield [i, next];
                }
            },
            (s) => s.join() === "1,2,3,4,5,0",
          ),
      );
    }
    case 17: {
      let board = Array(9).fill(false);
      const toggle = (s, i) =>
        s.map((v, k) => (i === k || adjacent(i, k, 3) ? !v : v));
      const flip = (i) => (board = toggle(board, i));
      shuffled([0,1,2,3,4,5,6,7,8]).slice(0,3).forEach(flip);
      return make(
        "Web Knots",
        puzzleText17[13],
        3,
        () => board.map((v) => (v ? "✦" : "·")),
        (i) => {
          flip(i);
          won = !board.some(Boolean);
        },
        () => board.filter(Boolean).length + " left",
        (i) => board[i],
        () =>
          penMove(
            board,
            function* (s) {
              for (let i = 0; i < 9; i++) yield [i, toggle(s, i)];
            },
            (s) => !s.some(Boolean),
          ),
      );
    }
    case 18: {
      let tiles = shuffled(["☾", "◆", "✚", "☾", "◆", "✚"]),
        found = [],
        pair = [];
      return make(
        "Tapir Memory",
        puzzleText17[14],
        3,
        () =>
          tiles.map((v, k) =>
            found.includes(k) || pair.includes(k) ? v : "?",
          ),
        (i) => {
          if (found.includes(i)) {
            tip = "Already matched.";
            return;
          }
          if (pair.length === 2) pair = [];
          if (!pair.includes(i)) pair.push(i);
          else tip = "Pick another card.";
          if (pair.length === 2 && tiles[pair[0]] === tiles[pair[1]]) {
            found.push(...pair);
            pair = [];
          }
          won = found.length === 6;
        },
        () => found.length / 2 + " / 3 pairs",
        (i) => found.includes(i),
        () =>
          tiles.findIndex(
            (x, i) =>
              !found.includes(i) &&
              (pair.length !== 1 || (pair[0] !== i && x === tiles[pair[0]])),
          ),
      );
    }
  }
}
function adjacent(i, j, w) {
  return (
    Math.abs((i % w) - (j % w)) +
      Math.abs(Math.floor(i / w) - Math.floor(j / w)) ===
    1
  );
}
// Readings sit on the physical terminal. Color is always paired with a
// letter, a shape, or a number. Generate only the current board's readout.
function stationMeter17(id,data,hint,move){
  if(id===3)return data.map((amount,i)=>{
    const cap=i?3:5;
    return '<span>'+"AB"[i]+'</span><div class="tube17">'+
      Array.from({length:cap},(_,j)=>'<i class="'+(j<amount?"full":"")+'"></i>').join("")+"</div>";
  }).join("");
  if(id===8)return data.map((v,i)=>{
    const flag=i===hint||i===hint+1&&hint>=0?" marked":"";
    const dir=move!=null&&!reduce?i===move?1:i===move+1?-1:0:0;
    return '<span class="post17'+flag+(dir?' moved':'')+'" data-place="'+"ABCDE"[i]+
      '" style="--rise:'+(12+v*6)+'px;--from:calc('+dir*100+'% + '+dir*5+'px)"><i>'+v+'</i></span>';
  }).join("");
  if(id===10)return Array.from({length:13},(_,j)=>'<i class="shoot17 '+(j>=data?"bare":"")+'"></i>').join("");
  return "";
}
function stationKey17(button,id,label,i,data){
  button.dataset.number=i+1;
  if(id===5){
    button.innerHTML='<span class="peg17" aria-hidden="true">'+
      data[i].map(size=>'<i data-size="'+size+'"></i>').join("")+
      '</span><strong>'+"ABC"[i]+'</strong>';
  }else{
    button.textContent=label;
    if(id===13)button.dataset.lens=label;
  }
}
function consolePen(b) {
  // One digit per press. The cabinet is reconstructed only on entry or
  // undo, never in the frame loop. Completed boards leave no saved trail.
  const route=run.route,seed=(route.seed||17)+997*(route.wave||0);
  const rolls=(run.boardMoves17??={});
  let trail=typeof rolls[b.id]==="string" && /^[0-8]{1,8192}$/.test(rolls[b.id])?rolls[b.id]:"";
  // An unfinished board from an older save must replay the exact shuffle
  // its moves were made on. Adopt the new rule from the next fresh board.
  if(b.id===8 && !trail)run.neckShuffle17=true;
  const originalNecks=b.id===8 && !run.neckShuffle17;
  let game;
  function replay(){
    game=b.puzzle=challenge(b.id,seed,originalNecks);
    for(const key of trail){
      if(+key>=game.labels().length || game.press(+key)){
        trail="";
        game=b.puzzle=challenge(b.id,seed,originalNecks);
        break;
      }
    }
  }
  replay();
  function remember(){
    if(trail)rolls[b.id]=trail;
    else delete rolls[b.id];
    signature="";
    undo.disabled=!trail;
  }
  function rewind(reset){
    if(!trail)return;
    trail=reset?"":trail.slice(0,-1);
    replay();remember();draw();
    ambience.paper(reset?"deny":"select");
    if(!trail||pad17.using)grid.firstChild.focus({preventScroll:true});
  }
  const saved=rollCall17.kept().includes(b.id);
  const ready=!saved&&rollCall17.calm(b);
  const targets=["daily","random","endless"].includes(route.mode)?route.targets:null;
  const step = saved?"ID RETURNED":ready?"NAME READY":rollCall17.tracked(b)?"NO NAME":
    route.mode==="campaign"&&route.chapter===1?"NIGHT 1 · RELAY 1/1":
    targets?.includes(b.id)?"TARGET "+(targets.filter(id=>pens.get(id).done).length+1)+"/"+targets.length:
    route.mode==="endless"?"OFF ROUTE":
    expedition && count() < 6 ? "RELAY " + (count() + 1) + "/6" : "CONTAINMENT";
  const seal=saved?"":ready
    ? '<div id="keeperSeal17" class="signed17"><b>ID READY</b> Solve the panel to return this keeper’s ID.</div>'
    : '<div id="keeperSeal17"><b>ID LOST IF SEALED</b> Go back and listen to save the keeper’s name.</div>';
  function hint() {
    const next = game.suggest();
    draw(next);
    if (next >= 0) {
      const button = grid.children[next];
      button.classList.add("suggest17");
      const mark=document.createElement("i");
      mark.className="notch17";
      mark.setAttribute("aria-hidden","true");
      button.append(mark);
      button.setAttribute("aria-label","Suggested. "+button.getAttribute("aria-label"));
      ambience.paper("select");
      button.focus({ preventScroll: true });
    }
  }
  page(
    "panel",
    '<section id="board" data-station="'+b.id+'"><small>DIV. 17 &nbsp; / &nbsp; ' +
      names[b.id] +
      " / " +
      step +
      "</small><h2>" +
      game.title +
      "</h2><p>" +
      game.description +
      '</p><div id="switches"></div><div id="meterFace17"><div id="mechanism17" aria-hidden="true"></div><output id="readout" aria-live="polite" aria-atomic="true"></output></div></section>'+seal,
    [
      ["BACK", resume],
      ["UNDO", () => rewind(false)],
      ["RESET", () => rewind(true)],
      ["HINT", hint],
    ],
  );
  $("screen").className = "panel";
  const actions=$("card").querySelectorAll(":scope > button");
  const undo=actions[1];
  actions[0].dataset.pad="B";
  undo.dataset.pad="X";
  actions[3].dataset.pad="Y";
  actions[3].id="suggestKey17";
  undo.id="undo17";undo.disabled=!trail;
  $("card").classList.add("terminal17");
  const grid = $("switches");
  grid.style.display = "grid";
  function draw(suggested,move) {
    const list = game.labels();
    const data=game.gauge;
    $("mechanism17").innerHTML=stationMeter17(b.id,data,suggested,move);
    grid.style.gridTemplateColumns =
      "repeat(" + Math.min(game.cols, list.length) + ",1fr)";
    grid.replaceChildren();
    list.forEach((label, i) => {
      const btn = document.createElement("button");
      stationKey17(btn,b.id,label,i,data);
      const spoken=b.id===8?"Swap "+"ABCDE"[i]+" (height "+data[i]+") with "+"ABCDE"[i+1]+" (height "+data[i+1]+")":label;
      btn.setAttribute("aria-label", "Key " + (i + 1) + ", " + spoken);
      btn.style.minWidth = "0";
      btn.setAttribute("aria-pressed", String(game.lit(i)));
      btn.onclick = () => {
        if (mode !== "panel") return;
        if (game.press(i)) {
          trail="";remember();resume();
          secure(b);
        } else {
          trail+=i;
          remember();
          const focused = document.activeElement === btn;
          ambience.paper(game.tip && !game.tip.startsWith("Panda took")?"deny":"contact");
          draw(undefined,i);
          if (focused) grid.children[i]?.focus({ preventScroll: true });
        }
      };
      grid.append(btn);
    });
    const feedback =
      suggested === undefined
        ? game.tip
        : suggested === -1
          ? "Dead end. Try UNDO."
          : pad17.using ? "Press A on the marked key."
          : mobile ? "Tap the key with the arrow."
          : "Press key " + (suggested + 1) + " · " + list[suggested];
    $("readout").textContent = game.info();
    if(feedback){const tip=document.createElement("em");tip.textContent=feedback;$("readout").append(tip)}
  }
  draw();
  if(pad17.using)grid.firstChild.focus({preventScroll:true});
}
function secure(b) {
  if(b.done)return;
  const named=rollCall17.collect(b);
  b.rest = { ...b.mob };
  b.done = true;
  completed++;
  if (
    completed === 2 ||
    completed === 5 ||
    completed === 10 ||
    completed === 14
  )
    doorway = { seen: false, age: 0 };
  b.beacon.material.color.setHex(0x39ff94);
  b.bulb.material = sealedLens17;
  warning.visible = false;
  cool = 0;
  stamina = 100;
  if (expedition && count() < 6) powerOn(relays.find((r) => !r.done),named);
  else ambience.sound("saklar", 0.6, b);
  if(named){
    memory17.afterScare(6);
    ambience.strike("knock",.48,.16,.84,b);
    ambience.strike("knock",.58,.61,1.07,b);
  }
  notify(
    named ? rollCall17.record(b) : completed === 15
      ? "All mutants contained."
      : expedition && count() === 6
        ? "Enter Quarantine and take the access card."
        : b.title + " contained. UV and stamina restored.",
    4,
  );
}
