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
function challenge(id) {
  const say = (ind, en) => (config.lang === "en" ? en : ind);
  const restart = () =>
    say("Jalan buntu. Tekan ULANG.", "No path left. Press RESET.");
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
        "Jejak belang",
        "Ikuti jejak 1 hingga 6. Setiap jejak yang benar akan menghilang.",
        3,
        () => steps.map((x) => (x < next ? "·" : String(x))),
        (i) => {
          if (steps[i] === next) won = ++next === 7;
          else {
            next = 1;
            tip = say("Mulai lagi dari 1.", "Start again at 1.");
          }
        },
        () => say("Cari jejak ", "Find print ") + next,
        (i) => steps[i] < next,
        () => steps.indexOf(next),
      );
    }
    case 1: {
      let tune = shuffled([0, 1, 2, 3]),
        birds = ["▲", "◈", "●", "✦"],
        n = -1;
      return make(
        "Gema aviari",
        "Hafalkan empat lambang. Tekan MULAI, lalu ulangi urutannya.",
        4,
        () => (n < 0 ? ["MULAI"] : birds),
        (i) => {
          if (n < 0) n = 0;
          else if (i === tune[n]) won = ++n === 4;
          else {
            tip = say("Hafalkan lagi.", "Memorize again.");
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
        "Timbangan gading",
        "Pilih beban hingga tepat 22 kg. Ketuk lagi untuk melepas.",
        3,
        () => weights.map((v) => v + " kg"),
        (i) => {
          if (chosen.delete(i)) total -= weights[i];
          else {
            chosen.add(i);
            total += weights[i];
          }
          won = total === 22;
          if (total > 22)
            tip = say("Lepas beban hijau.", "Remove a green weight.");
        },
        () => total + " / 22 kg",
        (i) => chosen.has(i),
        () => [1, 2, 3].find((i) => chosen.has(i)) ?? (chosen.has(0) ? 4 : 0),
      );
    }
    case 3: {
      let a = 0,
        b = 0;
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
        "Pintu air",
        "Tangki A muat 5 L dan B muat 3 L. Sisakan tepat 4 L di A.",
        2,
        () => ["Isi A", "Isi B", "A → B", "B → A", "Buang A", "Buang B"],
        (i) => {
          const [x, y] = pour([a, b])[i];
          if (x === a && y === b) tip = say("Volume tetap.", "No change.");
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
      return make(
        "Menara primata",
        "Susun 321 di C. Pilih asal lalu tujuan. Angka kanan pindah ke tiang kosong atau ke atas angka lebih besar.",
        3,
        () => stacks.map((s, i) => "ABC"[i] + " · " + (s.join("") || "–")),
        (i) => {
          if (selected < 0) {
            if (stacks[i].length) selected = i;
            else tip = say("Tiang kosong.", "Empty pole.");
            return;
          }
          let from = stacks[selected],
            to = stacks[i];
          if (!to.length || from.at(-1) < to.at(-1)) to.push(from.pop());
          else if (selected !== i)
            tip = say("Terlalu besar.", "Ring too large.");
          selected = -1;
          won = stacks[2].length === 3;
        },
        () =>
          selected < 0
            ? say("Pilih tiang asal", "Pick a source")
            : say("Tujuan untuk ", "Move ring ") +
              stacks[selected].at(-1) +
              say(" dari ", " from ") +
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
        "Pantulan tanduk",
        "Susun bayangan dari kiri ke kanan. Cermin membalik urutan jejak asli.",
        4,
        () => ["○", "△", "✚", "◆"],
        (i) => {
          let v = ["○", "△", "✚", "◆"][i];
          if (v === left[3 - right.length]) right.push(v);
          else {
            tip = say("Ulang dari kanan.", "Restart from the right.");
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
        "Lintasan sisik",
        "Dari kepala ●, isi semua petak sekali saja. Bergerak satu langkah mendatar atau tegak. Akhiri di ◆.",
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
              : say("Pilih tetangga kosong.", "Pick a free neighbor.");
        },
        () => used.length + " / 9",
        (i) => used.includes(i),
        () => penMove(used, advances, (s) => s.length === 9 && s.at(-1) === 8),
      );
    }
    case 8: {
      let a = [5, 2, 4, 1, 3];
      return make(
        "Garis leher",
        "Susun 1 2 3 4 5. Tombol 1 ↔ 2 menukar posisi pertama dan kedua.",
        4,
        () => ["1 ↔ 2", "2 ↔ 3", "3 ↔ 4", "4 ↔ 5"],
        (i) => {
          swap(a, i, i + 1);
          won = a.every((x, k) => x === k + 1);
        },
        () => a.join("   "),
        undefined,
        () => a.findIndex((x, i) => x > a[i + 1]),
      );
    }
    case 10: {
      let n = 13;
      return make(
        "Rumpun terakhir",
        "Ambil 1–3 bambu bergantian dengan panda. Ambil batang terakhir untuk menang.",
        3,
        () => ["−1", "−2", "−3"],
        (i) => {
          if (i + 1 > n) {
            tip = say("Bambu kurang.", "Not enough bamboo.");
            return;
          }
          n -= i + 1;
          if (!n) {
            won = true;
            return;
          }
          let take = n % 4 || 1;
          n -= take;
          tip = say("Panda ambil ", "Panda took ") + take + ".";
          if (!n) {
            n = 13;
            tip = say("Panda menang.", "Panda wins.");
          }
        },
        () => say("Sisa ", "Left ") + n,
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
        "Lompatan rawa",
        "Tukar posisi kedua kelompok katak. Pilih katak untuk maju satu petak atau melompati satu katak ke ruang kosong.",
        5,
        () => a.map((x) => (x === 1 ? "▶" : x ? "◀" : "□")),
        (i) => {
          const step = Array.from(leaps(a)).find(([key]) => key === i);
          if (step) a = step[1];
          else tip = say("Ikuti arah panah.", "Follow the arrows.");
          won = finish(a);
          if (!won && leaps(a).next().done) tip = restart();
        },
        () => say("Tujuan", "Goal") + "  ◀ ◀ □ ▶ ▶",
        undefined,
        () => penMove(a, leaps, finish),
      );
    }
    case 13: {
      let a = [0, 1, 2, 3],
        target = [2, 3, 1, 0];
      return make(
        "Spektrum sayap",
        "Ketuk tiap lensa untuk beralih A → B → C → D → A. Cocokkan kode di bawah.",
        4,
        () => a.map((k) => ["A", "B", "C", "D"][k]),
        (i) => {
          a[i] = (a[i] + 1) % 4;
          won = a.every((v, k) => v === target[k]);
        },
        () => "C   D   B   A",
        (i) => a[i] === target[i],
        () => a.findIndex((x, i) => x !== target[i]),
      );
    }
    case 14: {
      let answer = [];
      return make(
        "Urutan kawanan",
        "B mengikuti D tepat di belakangnya. C terakhir. A lebih dulu dari D. Tentukan urutan kawanan.",
        4,
        () => ["A", "B", "C", "D"],
        (i) => {
          if (!answer.includes(i)) answer.push(i);
          else tip = say("Sudah dipilih.", "Already picked.");
          if (answer.length === 4) {
            won = answer.join() === "0,3,1,2";
            if (!won) {
              tip = say("Ulang dari awal.", "Start again.");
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
      let a = [1, 5, 2, 4, 0, 3];
      return make(
        "Arus kolam",
        "Geser ubin ke ruang kosong sampai angka berurutan. Petak kosong berakhir di kanan bawah.",
        3,
        () => a.map((x) => x || "·"),
        (i) => {
          let j = a.indexOf(0);
          if (adjacent(i, j, 3)) swap(a, i, j);
          else tip = say("Pilih di sisi petak kosong.", "Pick beside the gap.");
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
      [0, 4, 7].forEach(flip);
      return make(
        "Simpul jaring",
        "Padamkan semua simpul. Menekan simpul membalik dirinya dan tetangga mendatar serta tegak.",
        3,
        () => board.map((v) => (v ? "✦" : "·")),
        (i) => {
          flip(i);
          won = !board.some(Boolean);
        },
        () => board.filter(Boolean).length + say(" tersisa", " left"),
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
        "Ingatan tapir",
        "Buka sepasang kartu yang sama. Pasangan salah tertutup pada giliran berikutnya.",
        3,
        () =>
          tiles.map((v, k) =>
            found.includes(k) || pair.includes(k) ? v : "?",
          ),
        (i) => {
          if (found.includes(i)) {
            tip = say("Sudah cocok.", "Already matched.");
            return;
          }
          if (pair.length === 2) pair = [];
          if (!pair.includes(i)) pair.push(i);
          else tip = say("Pilih kartu lain.", "Pick another card.");
          if (pair.length === 2 && tiles[pair[0]] === tiles[pair[1]]) {
            found.push(...pair);
            pair = [];
          }
          won = found.length === 6;
        },
        () => found.length / 2 + say(" / 3 pasangan", " / 3 pairs"),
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
function consolePen(b) {
  const game = (b.puzzle ??= challenge(b.id));
  const en = config.lang === "en";
  const step =
    expedition && count() < 6
      ? (en ? "RELAY " : "RELAI ") + (count() + 1) + "/6"
      : en
        ? "CONTAINMENT"
        : "ISOLASI";
  function hint() {
    const next = game.suggest();
    draw(next);
    if (next >= 0) {
      const button = grid.children[next];
      button.style.outline = "3px solid #ffc285";
      button.style.outlineOffset = "-4px";
      button.focus({ preventScroll: true });
    }
  }
  page(
    "panel",
    '<section id="board"><small>' +
      names[b.id] +
      " / " +
      step +
      "</small><h2>" +
      game.title +
      "</h2><p>" +
      (config.lang === "en"
        ? puzzleText17[
            [0, 1, 2, 3, 5, 6, 7, 8, 10, 12, 13, 14, 15, 17, 18].indexOf(b.id)
          ] || game.description
        : game.description) +
      '</p><div id="switches"></div><output id="readout" aria-live="polite" aria-atomic="true"></output></section>',
    [
      ["KEMBALI", resume],
      [
        "ULANG",
        () => {
          b.puzzle = null;
          consolePen(b);
        },
      ],
      [en ? "HINT" : "PETUNJUK", hint],
    ],
  );
  $("screen").className = "panel";
  // Keep all three actions visible on narrow screens.
  for (const btn of $("card").querySelectorAll(":scope > button")) {
    btn.style.minWidth = "0";
    btn.style.paddingInline = "clamp(6px,2vw,16px)";
    btn.style.letterSpacing = "1px";
  }
  $("board").style.maxWidth = "100%";
  $("readout").style.fontSize = "clamp(12px,3.5vw,15px)";
  const grid = $("switches");
  grid.style.display = "grid";
  function draw(suggested) {
    const list = game.labels();
    grid.style.gridTemplateColumns =
      "repeat(" + Math.min(game.cols, list.length) + ",1fr)";
    grid.replaceChildren();
    list.forEach((label, i) => {
      const btn = document.createElement("button");
      btn.textContent = label;
      btn.setAttribute(
        "aria-label",
        (en ? "Key " : "Tombol ") + (i + 1) + ", " + label,
      );
      btn.style.minWidth = "0";
      btn.setAttribute("aria-pressed", String(game.lit(i)));
      btn.onclick = () => {
        if (mode !== "panel") return;
        if (game.press(i)) {
          resume();
          secure(b);
        } else {
          const focused = document.activeElement === btn;
          draw();
          if (focused) grid.children[i]?.focus({ preventScroll: true });
        }
      };
      grid.append(btn);
    });
    const feedback =
      suggested === undefined
        ? game.tip
        : suggested === -1
          ? en
            ? "No solution. Press RESET."
            : "Jalan buntu. Tekan ULANG."
          : (en ? "Press key " : "Tekan tombol ") +
            (suggested + 1) +
            " · " +
            list[suggested];
    $("readout").textContent =
      game.info() + (feedback ? "  /  " + feedback : "");
  }
  draw();
}
function secure(b) {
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
  b.bulb.material = materials["#ffcf90"];
  warning.visible = false;
  cool = 0;
  stamina = 100;
  if (expedition && count() < 6) powerOn(relays.find((r) => !r.done));
  else ambience.sound("saklar", 0.6, b);
  notify(
    completed === 15
      ? "Seluruh mutan terisolasi."
      : expedition && count() === 6
        ? "Masuk Karantina dan ambil kartu akses."
        : b.title + " terisolasi. UV dan stamina pulih.",
    4,
  );
}
