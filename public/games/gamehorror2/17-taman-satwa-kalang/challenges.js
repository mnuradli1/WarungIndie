"use strict";
// Each puzzle owns its state. Closing the instrument or retrying a life preserves it.
function challenge(id) {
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
  ) {
    return {
      title,
      description,
      cols,
      labels,
      info,
      lit,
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
            tip = "Jejak terputus.";
          }
        },
        () => "Cari jejak " + next,
        (i) => steps[i] < next,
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
            tip = "Coba lagi.";
            n = -1;
          }
        },
        () => (n < 0 ? tune.map((k) => birds[k]).join("   ") : n + " / 4"),
      );
    }
    case 2: {
      let weights = [3, 6, 7, 12, 19],
        total = 0,
        chosen = new Set();
      return make(
        "Timbangan gading",
        "Pilih kombinasi beban hingga timbangan tepat 22 kg.",
        3,
        () => weights.map((v) => v + " kg"),
        (i) => {
          if (chosen.delete(i)) total -= weights[i];
          else {
            chosen.add(i);
            total += weights[i];
          }
          won = total === 22;
        },
        () => total + " / 22 kg",
        (i) => chosen.has(i),
      );
    }
    case 3: {
      let a = 0,
        b = 0;
      return make(
        "Pintu air",
        "Tangki A muat 5 L dan B muat 3 L. Sisakan tepat 4 L di A.",
        2,
        () => ["Isi A", "Isi B", "A → B", "B → A", "Buang A", "Buang B"],
        (i) => {
          let x = Math.min(a, 3 - b),
            y = Math.min(b, 5 - a);
          if (i === 0) a = 5;
          if (i === 1) b = 3;
          if (i === 2) {
            a -= x;
            b += x;
          }
          if (i === 3) {
            a += y;
            b -= y;
          }
          if (i === 4) a = 0;
          if (i === 5) b = 0;
          won = a === 4;
        },
        () => "A " + a + " L    •    B " + b + " L",
      );
    }
    case 5: {
      let stacks = [[3, 2, 1], [], []];
      return make(
        "Menara primata",
        "Pindahkan semua cincin ke C. Pilih asal lalu tujuan. Hanya cincin paling atas (kanan) yang bisa dipindah ke atas cincin lebih besar.",
        3,
        () => stacks.map((s, i) => "ABC"[i] + " · " + (s.join("") || "–")),
        (i) => {
          if (selected < 0) {
            if (stacks[i].length) selected = i;
            return;
          }
          let from = stacks[selected],
            to = stacks[i];
          if (!to.length || from.at(-1) < to.at(-1)) to.push(from.pop());
          else if (selected !== i) tip = "Cincin terlalu besar.";
          selected = -1;
          won = stacks[2].length === 3;
        },
        () => "3 besar  ·  1 kecil",
        (i) => selected === i,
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
            tip = "Pantulan pecah.";
            right = [];
          }
          won = right.length === 4;
        },
        () => left.join(" ") + " │ " + (right.join(" ") || "…"),
      );
    }
    case 7: {
      let used = [0];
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
            if (i === 8 && !won) tip = "Terlalu cepat. Tekan ulang.";
          }
        },
        () => used.length + " / 9",
        (i) => used.includes(i),
      );
    }
    case 8: {
      let a = [5, 2, 4, 1, 3];
      return make(
        "Garis leher",
        "Urutkan tinggi dari rendah ke tinggi. Tiap tombol menukar dua tiang bersebelahan.",
        4,
        () => ["1 ↔ 2", "2 ↔ 3", "3 ↔ 4", "4 ↔ 5"],
        (i) => {
          swap(a, i, i + 1);
          won = a.every((x, k) => x === k + 1);
        },
        () => a.join("   "),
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
          if (i + 1 > n) return;
          n -= i + 1;
          if (!n) {
            won = true;
            return;
          }
          let take = n % 4 || 1;
          n -= take;
          tip = "Panda mengambil " + take + ".";
          if (!n) {
            n = 13;
            tip = "Panda menang. Coba lagi.";
          }
        },
        () => "Sisa " + n + " bambu",
      );
    }
    case 12: {
      let a = [1, 1, 0, -1, -1];
      return make(
        "Lompatan rawa",
        "Tukar posisi kedua kelompok katak. Pilih katak untuk maju satu petak atau melompati satu katak ke ruang kosong.",
        5,
        () => a.map((x) => (x === 1 ? "▶" : x ? "◀" : "□")),
        (i) => {
          let j = a.indexOf(0);
          if (a[i] && (j - i === a[i] || j - i === 2 * a[i])) swap(a, i, j);
          won = a.join() === "-1,-1,0,1,1";
        },
        () => "Tujuan  ◀ ◀ □ ▶ ▶",
      );
    }
    case 13: {
      let a = [0, 1, 2, 3],
        target = [2, 3, 1, 0];
      return make(
        "Spektrum sayap",
        "Setiap lensa bergeser satu warna saat ditekan. Cocokkan kode di bawah.",
        4,
        () => a.map((k) => ["A", "B", "C", "D"][k]),
        (i) => {
          a[i] = (a[i] + 1) % 4;
          won = a.every((v, k) => v === target[k]);
        },
        () => "C   D   B   A",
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
          if (answer.length === 4) {
            won = answer.join() === "0,3,1,2";
            if (!won) {
              tip = "Urutan salah.";
              answer = [];
            }
          }
        },
        () => answer.map((k) => "ABCD"[k]).join(" ") || "– – – –",
        (i) => answer.includes(i),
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
          won = a.join() === "1,2,3,4,5,0";
        },
        () => "1 2 3  /  4 5 □",
      );
    }
    case 17: {
      let board = Array(9).fill(false);
      const flip = (i) =>
        (board = board.map((v, k) => (i === k || adjacent(i, k, 3) ? !v : v)));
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
        () => board.filter(Boolean).length + " tersisa",
        (i) => board[i],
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
          if (found.includes(i)) return;
          if (pair.length === 2) pair = [];
          if (!pair.includes(i)) pair.push(i);
          if (pair.length === 2 && tiles[pair[0]] === tiles[pair[1]]) {
            found.push(...pair);
            pair = [];
          }
          won = found.length === 6;
        },
        () => found.length / 2 + " / 3 pasangan",
        (i) => found.includes(i),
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
  page(
    "panel",
    '<section id="board"><small>' +
      names[b.id] +
      " / ISOLASI</small><h2>" +
      game.title +
      "</h2><p>" +
      (config.lang === "en"
        ? puzzleText17[
            [0, 1, 2, 3, 5, 6, 7, 8, 10, 12, 13, 14, 15, 17, 18].indexOf(b.id)
          ] || game.description
        : game.description) +
      '</p><div id="switches"></div><output id="readout"></output></section>',
    [
      ["KEMBALI", resume],
      [
        "ULANG",
        () => {
          b.puzzle = null;
          consolePen(b);
        },
      ],
    ],
  );
  $("screen").className = "panel";
  const grid = $("switches");
  grid.style.display = "grid";
  function draw() {
    const list = game.labels();
    grid.style.gridTemplateColumns =
      "repeat(" + Math.min(game.cols, list.length) + ",1fr)";
    grid.replaceChildren();
    list.forEach((label, i) => {
      const btn = document.createElement("button");
      btn.textContent = label;
      btn.setAttribute("aria-pressed", String(game.lit(i)));
      btn.onclick = () => {
        if (mode !== "panel") return;
        if (game.press(i)) {
          resume();
          secure(b);
        } else draw();
      };
      grid.append(btn);
    });
    $("readout").textContent = game.info() + "  " + game.tip;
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
