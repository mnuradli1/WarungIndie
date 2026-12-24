"use strict";
// The book stops the world renderer. Each live feed owns a single short-lived
// 2D canvas, rendered only while that panel is connected to the document.
const wingsMenu = (() => {
  const tr = (id, en) => (config.lang === "en" ? en : id);
  const sites = [
    [
      "Akuarium bawah tanah",
      "Sunken aquarium",
      "Tutup semua kebocoran merah sebelum O₂ habis. Memutar katup juga membalik kedua tetangganya.",
      "Seal all red leaks before O₂ runs out. Each valve also flips its immediate neighbours.",
      "Tangki pecah dari dalam. Di antara pecahan kaca ada kunci kamar 317.",
      "The tank shattered from inside. Room key 317 lay in the glass.",
    ],
    [
      "Rumah reptil",
      "Reptile house",
      "Nyalakan termal. Masuki lorong biru yang dingin, jauh dari ular. Lewati empat sekat.",
      "Switch on thermal vision. Take the cold blue passage away from the snake. Cross four gates.",
      "Panas tubuh ular itu sama dengan suhu kamar 317 saat pintunya terkunci.",
      "The serpent was as warm as room 317 when the door locked.",
    ],
    [
      "Safari malam",
      "Night safari",
      "Pilih lajur tanpa tanduk untuk lolos dari pemburu. Dua benturan menghentikan mobil.",
      "Choose a lane without antlers. Two collisions stop the truck.",
      "Di kursi belakang ada gelang pasien 017. Sabuk pengamannya terpotong.",
      "Patient 017’s wristband is on the back seat. Someone cut the seat belt.",
    ],
    [
      "Kamar mayat satwa",
      "Cold storage",
      "Buka laci satu per satu. Cocokkan nomor dan jejak hewan dengan arsip, lalu tandai dua spesimen.",
      "Open each drawer. Match the number and animal sign on file, then tag two specimens.",
      "Label terakhir bertuliskan nama petugas yang memeriksa laci ini besok pagi.",
      "The last tag names the keeper who checks these drawers tomorrow.",
    ],
    [
      "Hotel Kalang",
      "Kalang Hotel",
      "Kunci terlihat dalam cermin. Baca angka dari kanan ke kiri lalu pilih pintu yang cocok. Ulangi tiga kali.",
      "Read the reflected key digits from right to left. Choose the matching door three times.",
      "Di buku tamu, Ratri membayar kamar untuk dua orang. Setiap malam dia datang sendirian.",
      "Ratri paid for two guests. Every night she arrived alone.",
    ],
    [
      "Lab bawah tanah",
      "Underground lab",
      "Geser dua pita ingatan sampai simbol di tiap kolom sama dengan pola tengah.",
      "Shift the two memory strips until every symbol matches the middle pattern.",
      "Mesin itu menyimpan ingatan terakhir sebelum api. Ada seseorang di atas bianglala.",
      "The machine kept one memory from before the fire. Someone was on the wheel.",
    ],
    [
      "Bianglala",
      "Ferris wheel",
      "Gerakkan kabin putih ke angka emas. Potret ketiga menara. Rem mundur 3, motor maju 2.",
      "Move the white cabin to the gold number. Photograph three towers. Brake −3, motor +2.",
      "Di ketiga foto, kau berdiri di dekat Ratri. Di setiap foto, umurmu berbeda.",
      "You're next to Ratri in all three pictures. You're a different age each time.",
    ],
  ];
  const masks = [3, 7, 14, 12];
  const pick = (n) => Math.floor(Math.random() * n);
  const countDone = () => run.wings.filter((s) => s?.done).length;
  const record = (i) => sites[i][config.lang === "en" ? 5 : 4];
  const title = (i) => sites[i][config.lang === "en" ? 1 : 0];
  const reward = (i) =>
    i % 2 ? tr("1 perban", "1 bandage") : tr("1 suar", "1 flare");
  sites.forEach(
    (row, i) => (badges["wing" + i] = [row[0], "Pulihkan sinyal " + row[0]]),
  );
  badges.wingAll = [
    "Saksi kedelapan",
    "Pulihkan tujuh pos pantau dalam satu shift",
  ];
  function make(i) {
    const s = { step: 0, hits: 0 };
    if (i === 0) {
      s.leaks = 0;
      for (const j of shuffled([0, 1, 2, 3]).slice(0, 3)) s.leaks ^= masks[j];
    }
    if (i === 3) {
      s.tags = shuffled(["22 · A", "22 · B", "71 · A", "71 · B"]);
      s.wanted = shuffled([...s.tags]);
      s.open = -1;
    }
    if (i === 5) {
      s.a = 1 + pick(4);
      s.b = 1 + pick(4);
      s.chain = shuffled(["X", "I", "V", "O", "+"]);
    }
    if (i === 6) {
      s.pos = 0;
      s.towers = shuffled([1, 2, 3, 4, 5, 6, 7, 8, 9, 10, 11]).slice(0, 3);
    }
    roll(i, s);
    return s;
  }
  function roll(i, s) {
    if (i === 1) {
      s.cold = pick(3);
      s.scan = false;
    }
    if (i === 2) {
      s.safe = pick(3);
      s.second = pick(2) + 1;
    }
    if (i === 4) {
      const [a, b, c] = shuffled([1, 2, 3, 4, 5, 6, 7, 8, 9]);
      s.key = "" + a + b + c;
      s.rooms = shuffled([s.key, "" + c + b + a, "" + b + a + c]);
    }
  }
  function report(i, s) {
    if (s.done) return tr("SINYAL PULIH", "FEED RESTORED");
    if (s.fail) return tr("SINYAL HILANG", "FEED LOST");
    return [
      "O₂ " + (100 - 20 * s.step) + "%",
      tr("Sekat ", "Gate ") + s.step + "/4",
      tr("Jalur ", "Route ") +
        s.step +
        "/8 · " +
        tr("Bodi ", "Hull ") +
        (2 - s.hits) +
        "/2",
      i === 3
        ? tr("Cari ", "Find ") + s.wanted[s.step] + "   •   " + s.step + "/2"
        : "",
      tr("Lantai ", "Floor ") + (s.step + 1) + "/3",
      tr("Pita ", "Strip ") +
        ((s.a === 0 ? 1 : 0) + (s.b === 0 ? 1 : 0)) +
        "/2",
      i === 6
        ? tr("Kabin ", "Cabin ") +
          s.pos +
          " → " +
          s.towers[s.step] +
          " · " +
          s.step +
          "/3"
        : "",
    ][i];
  }
  function menu() {
    run.wings ??= [];
    const all = countDone() === 7;
    const heading = tr("Pos pantau", "Watch stations");
    sheet(
      tr("JARINGAN 017", "NETWORK 017") + " · " + countDone() + "/7",
      heading,
      "<p>" +
        (all
          ? tr(
              "Saksi kedelapan • Ratri terus memutar rekaman demi mengingat usiamu saat kebakaran. Tapi dari manakah kamera kedelapan yang sedang merekammu?",
              "The eighth witness • Ratri replayed the tapes to recall your age on the night of the fire. Who is behind the eighth camera watching you now?",
            )
          : tr(
              "Misi sampingan. Kendalikan tujuh lokasi lewat kamera. Pulihkan sinyal untuk membuka bukti dan mendapat perbekalan sekali per shift.",
              "Side missions. Control seven sites by camera. Restore feeds for evidence and supplies once per shift.",
            )) +
        "</p>" +
        sites
          .map(
            (v, i) =>
              '<button class="line" data-wing="' +
              i +
              '"><strong>' +
              (run.wings[i]?.done ? "✓ " : "0" + (i + 1) + "   ") +
              title(i) +
              "</strong>" +
              (run.wings[i]?.done
                ? record(i)
                : run.wings[i]
                  ? report(i, run.wings[i]) + " · " + reward(i)
                  : "+ " + reward(i)) +
              "</button>",
          )
          .join(""),
      [
        [tr("BUKU", "LOG"), () => journal()],
        [tr("LANJUT MAIN", "RESUME"), resume],
      ],
      () => journal(),
    );
    for (const b of $("card").querySelectorAll("[data-wing]"))
      b.onclick = () => open(+b.dataset.wing);
  }
  function controls(i, s) {
    if (s.fail) return [tr("ULANGI", "RETRY")];
    if (s.done)
      return [tr("POS BERIKUTNYA", "NEXT FEED"), tr("MAIN ULANG", "REPLAY")];
    const abc = ["A", "B", "C"];
    return [
      [...abc, "D"],
      [tr("TERMAL", "THERMAL"), ...abc],
      [tr("KIRI", "LEFT"), tr("TENGAH", "CENTER"), tr("KANAN", "RIGHT")],
      [...abc, "D", tr("TANDAI", "TAG")],
      s.rooms,
      [tr("ATAS →", "TOP →"), tr("BAWAH ←", "BOTTOM ←")],
      ["−3", "+2", tr("FOTO", "SHOOT")],
    ][i];
  }
  function move(i, s, j) {
    let bad = false;
    if (i === 0) {
      s.leaks ^= masks[j];
      s.step++;
      s.done = !s.leaks;
      s.fail = !s.done && s.step >= 5;
    }
    if (i === 1) {
      if (!j) s.scan = !s.scan;
      else if (j - 1 === s.cold) {
        s.done = ++s.step === 4;
        roll(i, s);
      } else {
        bad = true;
        s.scan = true;
        s.step = Math.max(0, s.step - 1);
      }
    }
    if (i === 2) {
      bad = j !== s.safe && (s.step > 2 || j !== (s.safe + s.second) % 3);
      if (bad) s.hits++;
      s.fail = s.hits >= 2;
      s.done = ++s.step >= 8 && !s.fail;
      roll(i, s);
    }
    if (i === 3) {
      if (j < 4) s.open = j;
      else if (s.tags[s.open] === s.wanted[s.step]) {
        s.done = ++s.step === 2;
        s.open = -1;
      } else bad = true;
    }
    if (i === 4) {
      if (s.rooms[j] === s.key) s.done = ++s.step === 3;
      else {
        s.step = 0;
        bad = true;
      }
      roll(i, s);
    }
    if (i === 5) {
      if (j === 0) s.a = (s.a + 4) % 5;
      else s.b = (s.b + 1) % 5;
      s.done = !s.a && !s.b;
    }
    if (i === 6) {
      if (j < 2) s.pos = (s.pos + (j ? 2 : 9)) % 12;
      else if (s.pos === s.towers[s.step]) s.done = ++s.step === 3;
      else bad = true;
    }
    return bad;
  }
  function open(i, replay = false) {
    const s = replay ? make(i) : (run.wings[i] ??= make(i));
    const leave = () => {
      saveShift(true);
      menu();
    };
    sheet(
      "CAM 0" + (i + 1) + "  /  017",
      title(i),
      '<canvas id="feed017" width="840" height="336" style="position:static;z-index:auto;width:100%;height:auto;display:block;border:1px solid #a6c6c533"></canvas><div id="feedStatus" aria-live="polite" style="margin-top:9px;color:#9ff1da;letter-spacing:.6px"></div><p id="feedHint" style="margin:7px 0;line-height:1.27;font-size:15px"></p><div id="feedButtons" style="display:flex;gap:4px"></div>',
      [
        [tr("← SEMUA POS", "← ALL FEEDS"), leave],
        [
          tr("LANJUT MAIN", "RESUME"),
          () => {
            saveShift(true);
            resume();
          },
        ],
      ],
      leave,
    );
    const c = $("feed017"),
      ctx = c.getContext("2d");
    let warning = false;
    const draw = () =>
      paint(ctx, i, s, reduce ? 0 : performance.now() / 1000, warning);
    function refresh() {
      const lang = config.lang === "en";
      $("feedStatus").textContent = report(i, s) + (warning ? "  !" : "");
      $("feedHint").textContent = s.done
        ? record(i) + (replay ? "" : "  ·  ✓ " + reward(i))
        : s.fail
          ? tr(
              "Koneksi terputus. Tekan Ulangi untuk memulai lagi.",
              "Connection lost. Retry to start again.",
            )
          : warning
            ? !lang
              ? [
                  "",
                  "Ular! Mundur satu sekat. Pilih lorong dingin.",
                  "Tabrakan! Sisa satu pelindung. Hindari tanduk.",
                  "Label salah. Cocokkan angka dan huruf jejak.",
                  "Salah kamar. Kembali ke lantai pertama.",
                  "",
                  "Kabin belum sejajar. Samakan kedua angka.",
                ][i]
              : [
                  "",
                  "Snake! Back one gate. Choose the cold passage.",
                  "Crash! One hit left. Avoid antlers.",
                  "Wrong label. Match both number and letter.",
                  "Wrong door. Back to the first floor.",
                  "",
                  "Align both numbers before taking a photo.",
                ][i]
            : sites[i][lang ? 3 : 2];
      const bar = $("feedButtons");
      bar.replaceChildren();
      controls(i, s).forEach((label, j) => {
        const b = document.createElement("button");
        b.textContent = label;
        b.style.cssText =
          "background:#27403e;flex:1 1 auto;min-width:0;padding:12px 3px;min-height:42px;font-size:clamp(10px,2.9vw,13px);letter-spacing:0;border-bottom:1px solid #61aa97";
        b.onclick = () => {
          if (s.fail) {
            if (!replay) run.wings[i] = make(i);
            return open(i, replay);
          }
          if (s.done) {
            if (j === 1) return open(i, true);
            const k = sites.findIndex((_, n) => !run.wings[n]?.done);
            return k < 0 ? leave() : open(k);
          }
          warning = move(i, s, j);
          if (s.done && !replay) {
            if (i % 2) run.bag.bandages++;
            else run.bag.flares++;
            earn("wing" + i);
            if (countDone() === 7) earn("wingAll");
            saveShift(true);
          }
          const keyboardFocus = document.activeElement === b;
          refresh();
          if (keyboardFocus) bar.children[j]?.focus({ preventScroll: true });
        };
        bar.append(b);
      });
      draw();
    }
    refresh();
    let last = performance.now();
    function feed(now) {
      if (!c.isConnected || mode !== "book") return;
      if (now - last > (config.lite ? 100 : 60)) {
        last = now;
        draw();
      }
      requestAnimationFrame(feed);
    }
    if (!reduce) requestAnimationFrame(feed);
  }
  function paint(c, id, s, t, bad) {
    const { cos, sin, PI } = Math,
      w = 840,
      h = 336,
      mint = "#99fff2",
      gold = "#ffd886",
      red = "#fb7157",
      ink = "#061011",
      bone = "#e5dfcf";
    const rect = (x, y, u, v, color) => {
      c.fillStyle = color;
      c.fillRect(x, y, u, v);
    };
    const line = (x, y, a, b, color, n = 2) => {
      c.strokeStyle = color;
      c.lineWidth = n;
      c.beginPath();
      c.moveTo(x, y);
      c.lineTo(a, b);
      c.stroke();
    };
    const oval = (x, y, a, b, color, angle = 0) => {
      c.fillStyle = color;
      c.beginPath();
      c.ellipse(x, y, a, b, angle, 0, PI * 2);
      c.fill();
    };
    const ring = (x, y, r, color, n = 2) => {
      c.strokeStyle = color;
      c.lineWidth = n;
      c.beginPath();
      c.arc(x, y, r, 0, PI * 2);
      c.stroke();
    };
    const poly = (color, ...v) => {
      c.fillStyle = color;
      c.beginPath();
      for (let j = 0; j < v.length; j += 2) c.lineTo(v[j], v[j + 1]);
      c.fill();
    };
    const text = (str, x, y, col = bone, size = 30) => {
      c.textAlign = "center";
      c.font = "bold " + size + "px monospace";
      c.fillStyle = col;
      c.fillText(str, x, y);
    };
    const grad = (a, b, mid = 120) => {
      const g = c.createLinearGradient(0, 0, 0, h);
      g.addColorStop(0, ink);
      g.addColorStop(mid / h, a);
      g.addColorStop(1, b);
      rect(0, 0, w, h, g);
    };
    const glow = (x, y, r, color) => {
      const g = c.createRadialGradient(x, y, 0, x, y, r);
      g.addColorStop(0, color);
      g.addColorStop(1, "transparent");
      rect(x - r, y - r, 2 * r, 2 * r, g);
    };
    const lamp = (x, y, color) => {
      glow(x, y, 42, color + "80");
      oval(x, y, 6, 6, color);
    };
    const abc = "ABCD";
    function shadow(x, y, k) {
      oval(x, y - 47 * k, 9 * k, 12 * k, ink);
      oval(x, y - 21 * k, 15 * k, 22 * k, ink);
      for (const side of [-1, 1]) {
        line(
          x + side * 6 * k,
          y - 4 * k,
          x + side * 11 * k,
          y + 33 * k,
          ink,
          6 * k,
        );
        line(
          x + side * 11 * k,
          y - 36 * k,
          x + side * 24 * k,
          y + 8 * k,
          ink,
          5 * k,
        );
        oval(x + side * 4 * k, y - 47 * k, 1.4 * k, 1.5 * k, gold);
      }
    }
    function corridor() {
      grad("#58635d", "#1b1511", 210);
      for (let j = 0; j < 10; j++) {
        line(0, 240 + j * j, 840, 240 + j * j, "#0007");
        line(420, 180, (j - 4) * 230 + 420, 336, "#05090a88");
      }
      for (let j = 0; j < 7; j++) {
        let x = 420 + (j - 3) * 119;
        line(x, 0, x, 232, "#0b141960", 4);
      }
      for (let j = 0; j < 4; j++)
        line(0, 18 + 5 * j, w, 18 + 5 * j, "#3c514d", 3);
      rect(294, 22, 252, 6, bone);
      glow(420, 28, 190, "#b9eed769");
    }
    if (id === 0) {
      grad("#1c6668", "#022e37");
      for (let k = 0; k < 10; k++)
        poly(
          "#aafff309",
          k * 94,
          0,
          k * 94 + 35,
          0,
          k * 94 + 180,
          336,
          k * 94 + 48,
          336,
        );
      for (let j = 0; j < 13; j++)
        line(0, 12 + j * 2, 840, 5 + j * 3 + 5 * sin(t * 2 + j), "#9ae9ec22");
      const x = 100 + (620 * (1 + sin(t * 0.58))) / 2;
      c.save();
      c.translate(x, 91 + sin(t * 1.55) * 12);
      c.scale(cos(t * 0.58) < 0 ? -1 : 1, 1);
      oval(0, 0, 139, 34, "#061c22");
      poly("#061c22", -88, 0, -176, -40, -169, 0, -175, 40);
      poly("#061c22", -8, -24, -54, -66, -51, -24);
      oval(96, 4, 5, 4, gold);
      line(119, 19, 54, 19, "#245053", 3);
      for (let j = 0; j < 11; j++)
        poly("#6c948c", 56 + j * 6, 19, 60 + j * 6, 19, 58 + j * 6, 25);
      c.restore();
      rect(0, 240, w, 96, "#051116");
      for (let j = 0; j < 4; j++) {
        let x = 120 + 200 * j,
          open = s.leaks & (1 << j),
          col = open ? red : mint;
        line(x, 202, x, 330, "#365058", 26);
        line(x - 9, 202, x - 9, 330, "#728785", 4);
        if (open)
          for (let k = 0; k < 14; k++)
            ring(
              x + 13 * sin(k * 21 + t),
              199 - ((k * 36 + t * 62) % 184),
              2 + (k % 6),
              "#c4ffff80",
            );
        oval(x, 206, 49, 49, "#0a2021");
        ring(x, 206, 44, col, 8);
        for (let l = 0; l < 6; l++)
          line(
            x,
            206,
            x + 42 * sin((l * PI) / 3),
            206 + 42 * cos((l * PI) / 3),
            col,
            6,
          );
        oval(x, 206, 22, 22, ink);
        text(abc[j], x, 216, col, 30);
        text(open ? "!" : "✓", x, 295, col, 36);
      }
    } else if (id === 1) {
      grad(s.scan ? "#140d50" : "#17413b", ink);
      for (let j = 0; j < 3; j++) {
        const x = 160 + j * 260,
          cold = s.cold === j;
        rect(x - 112, 42, 224, 240, "#0009");
        rect(
          x - 102,
          52,
          204,
          218,
          s.scan ? (cold ? "#103490" : "#632552") : "#0b171a",
        );
        for (let a = 0; a < 9; a++)
          line(x - 96, 64 + a * 23, x + 96, 64 + a * 23, "#c3dece16", 4);
        if (!cold) {
          for (let a = 0; a < 128; a++) {
            const px = x + sin(a * 0.078 + t * 0.8) * 60,
              py = 255 - a * 1.29;
            oval(
              px,
              py,
              17,
              16,
              s.scan
                ? a % 5
                  ? "#ed7633"
                  : gold
                : a % 6
                  ? "#192d28"
                  : "#21362d",
            );
          }
          let head = x + sin(127 * 0.078 + t * 0.8) * 60;
          oval(head, 87, 29, 31, s.scan ? "#ffbc3f" : "#203c34");
          for (let u of [-1, 1]) {
            oval(head + u * 12, 81, 5, 7, gold);
            oval(head + u * 12, 81, 2, 6, ink);
          }
          line(head, 104, head, 119 + 6 * sin(t * 8), "#bd553e", 3);
        }
        for (let k = -4; k <= 4; k++)
          line(x + k * 22, 46, x + k * 22, 270, "#02081299", 5);
        text(
          abc[j] + (s.scan ? (cold ? "  12°" : "  38°") : ""),
          x,
          308,
          s.scan ? (cold ? mint : gold) : bone,
          34,
        );
      }
    } else if (id === 2) {
      grad("#42626b", ink, 130);
      glow(650, 65, 120, "#e0f3c777");
      oval(650, 65, 25, 25, "#dddcbd");
      rect(0, 142, w, h, "#142520");
      poly("#343537", 360, 142, 480, 142, 816, 336, 24, 336);
      for (let i = 0; i < 28; i++) {
        let z = (i / 28 + t * 0.075) % 1,
          x = 78 + 405 * z,
          y = 140 + 180 * z;
        for (let dir of [-1, 1]) {
          let base = 420 + dir * x;
          line(base, y, base, y - 250 * z, ink, 20 * z + 2);
          for (let k = 0; k < 4; k++)
            oval(
              base + sin(k * 38) * 48 * z,
              y - 207 * z + 14 * k,
              70 * z,
              40 * z,
              ink,
            );
        }
      }
      for (let dir of [-1, 1]) {
        poly("#ffdc8933", 420 + dir * 312, 324, 340, 135, 500, 135);
        for (let j = 0; j < 8; j++) {
          let z = (j / 8 + t * 0.34) % 1;
          line(
            420 + dir * (22 + 106 * z),
            143 + 190 * z,
            420 + dir * (22 + 106 * z + 5),
            152 + 190 * z,
            bone,
            1 + 4 * z,
          );
        }
      }
      for (let j = 0; j < 3; j++) {
        const x = 420 + (j - 1) * 220,
          safe = j === s.safe || (s.step < 3 && j === (s.safe + s.second) % 3);
        if (safe) {
          text("↑", x, 219, mint, 51);
          continue;
        }
        oval(x, 212, 33, 42, ink);
        poly(
          ink,
          x - 24,
          189,
          x - 57,
          170,
          x - 34,
          207,
          x,
          217,
          x + 34,
          207,
          x + 57,
          170,
          x + 24,
          189,
        );
        for (let dir of [-1, 1]) {
          line(x + dir * 14, 186, x + dir * 55, 141, ink, 10);
          line(x + dir * 55, 141, x + dir * 56, 101, ink, 7);
          for (let a = 0; a < 3; a++)
            line(
              x + dir * (21 + 13 * a),
              180 - 13 * a,
              x + dir * (14 + 13 * a),
              146 - 13 * a,
              ink,
              6,
            );
          lamp(x + dir * 15, 205, red);
        }
      }
      poly(ink, 0, 306, 290, 285, 535, 285, w, 306, w, h, 0, h);
      rect(322, 5, 196, 72, "#797966");
      rect(327, 10, 186, 62, "#193033");
      for (let side of [-1, 1]) lamp(420 + side * (12 + s.step * 2), 40, red);
      line(0, 0, 92, h, ink, 41);
      line(w, 0, w - 92, h, ink, 41);
    } else if (id === 3) {
      corridor();
      for (let j = 0; j < 4; j++) {
        let x = 34 + j * 194;
        rect(x, 54, 184, 195, "#111b1e");
        rect(x + 6, 61, 172, 179, "#546464");
        rect(x + 9, 65, 169, 4, "#9faaa2");
        rect(x + 28, 90, 128, 24, "#172425");
        rect(x + 38, 95, 108, 7, "#a3aaa0");
        for (let k = 0; k < 5; k++) rect(x + 50, 194 + 6 * k, 84, 4, "#253236");
        text(abc[j], x + 92, 166, bone, 44);
        if (s.open === j) {
          rect(x + 5, 59, 174, 166, "#071515");
          poly("#75807c", x + 6, 211, x + 178, 211, x + 194, 292, x - 5, 292);
          oval(x + 91, 196, 68, 47, "#253431");
          for (let k = 0; k < 4; k++)
            line(x + 65 + k * 14, 213, x + 39 + k * 27, 236, "#b0a38d", 7);
          rect(x - 4, 250, 197, 62, "#a9ac95");
          text(s.tags[j], x + 94, 292, ink, 36);
        }
      }
    } else if (id === 4) {
      corridor();
      for (let j = 0; j < 3; j++) {
        const x = 156 + j * 264;
        rect(x - 93, 47, 186, 194, "#2a1717");
        rect(x - 82, 57, 164, 184, "#562f26");
        for (let a = 0; a < 2; a++)
          rect(x - 70 + a * 76, 132, 61, 91, "#2f201c");
        rect(x - 69, 74, 138, 46, "#251918");
        text(s.rooms[j], x, 109, gold, 39);
        oval(x + 64, 164, 7, 7, gold);
        lamp(x, 48, j === 1 && sin(t * 3) > 0.8 ? red : gold);
      }
      shadow(287 + sin(t * 0.5) * 5, 215, 1.45);
      rect(320, 258, 200, 61, "#826b43");
      rect(325, 263, 190, 51, "#142629");
      text([...s.key].reverse().join("  "), 420, 302, mint, 36);
    } else if (id === 5) {
      grad("#153a3a", ink);
      for (let n = 0; n < 2; n++)
        for (let i = 0; i < 98; i++) {
          const x = 23 + i * 8,
            y = 168 + sin(t * 0.8 + i * 0.11 + PI * n) * 117;
          oval(x, y, 3, 3, n ? "#54b1a4" : "#bb6046");
          if (i % 3 === 0) line(x, y, x, 168, "#7beada24");
        }
      for (let k = 0; k < 3; k++)
        for (let j = 0; j < 5; j++) {
          const shift = [s.a, 0, s.b][k],
            x = 188 + j * 116,
            y = 77 + k * 91,
            col = k === 1 ? gold : shift ? bone : mint;
          rect(x - 53, y - 40, 106, 78, "#07151be6");
          rect(x - 52, y + 33, 104, 3, col);
          text(s.chain[(j + shift) % 5], x, y + 14, col, 47);
        }
      text("→", 85, 90, mint, 45);
      text("←", 751, 274, mint, 45);
    } else {
      grad("#513c53", "#14212a", 230);
      glow(188, 145, 150, "#e8976644");
      oval(188, 145, 49, 49, "#c48668");
      for (let a = 0; a < 98; a++)
        oval((a * 101) % 840, (a * 169) % 235, 1, 1, "#dddddf80");
      for (let a = 0; a < 29; a++)
        rect(30 * a, 262 + 35 * sin(82 * a), 36, 120, ink);
      for (const x of [120, 665, 735]) {
        const y = 129 + (x % 109);
        for (let d of [-1, 1]) line(x + d * 32, 330, x, y, ink, 7);
        for (let j = 0; j < 5; j++)
          line(x - j * 5, y + j * 22, x + j * 5, y + 20 + j * 22, ink, 4);
        lamp(x, y, sin(t * 4 + x) > 0.1 ? red : "#51231d");
      }
      for (let d of [-1, 1]) line(420, 170, 420 + 102 * d, 336, ink, 21);
      ring(420, 170, 131, "#b7a492", 6);
      ring(420, 170, 122, "#ae7962", 3);
      for (let j = 0; j < 12; j++) {
        let a = (PI * j) / 6,
          x = 420 + 131 * sin(a),
          y = 170 - 131 * cos(a),
          goal = j === s.towers[s.step],
          active = j === s.pos;
        line(420, 170, x, y, "#a17f72", 3);
        oval(x, y, 25, 23, active ? bone : ink);
        ring(x, y, 25, goal ? gold : active ? bone : "#736767", goal ? 6 : 2);
        text(j, x, y + 10, active ? ink : goal ? gold : "#bda8a9", 27);
      }
      oval(420, 170, 40, 40, ink);
      text(s.step + "/3", 420, 180, mint);
    }
    for (let j = 0; j < 138; j++)
      rect(
        (j * 61) % w,
        (j * 91 + Math.floor(t * 11) * ((j % 3) + 1)) % h,
        1 + (j % 3),
        1,
        "#effff54d",
      );
    for (let y = 0; y < h; y += 5) rect(0, y, w, 1, "#00000030");
    const v = c.createRadialGradient(420, 168, 120, 420, 168, 460);
    v.addColorStop(0, "#0000");
    v.addColorStop(1, "#000a");
    rect(0, 0, w, h, v);
    if (s.fail || s.done) {
      rect(0, 0, w, h, "#0411108a");
      text(report(id, s), 420, 183, s.done ? mint : red, 38);
    } else if (bad) rect(0, 0, w, 6, red);
  }
  return menu;
})();
function wingsFrame() {}
function wingsTick() {}
