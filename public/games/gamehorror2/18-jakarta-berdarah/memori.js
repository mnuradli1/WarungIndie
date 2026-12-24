"use strict";
const lastSignal =
  "Aku tutup mikrofon. Tiga orang di tenda ikut diam. Ketukan keempat masih terdengar. Dini memutar rekaman dari belakang. Bukan ketukan. Bunyi pintu gerbong menutup. Sari meraih radio. “Dimas, jangan naik. Kami turun.” Saat fajar, kami mengeluarkan tiga puluh satu orang dari peron. Di foto terakhir Dimas, aku menghitung tiga puluh dua bayangan.";
const recovered = [
  [
    "00:43 WIB · CCTV IGD",
    "Di pintu ambulans, Sari menghitung enam pasien. Bayangannya baru bergerak dua detik setelah dia pergi.",
  ],
  [
    "01:09 WIB · Ponsel Dimas",
    "Kak, aku di bawah loket. Ada dua Kak Sari. Yang satu manggil nama lengkapku. Yang asli selalu bilang Bungsu.",
  ],
  [
    "01:51 WIB · CCTV peron",
    "Di kaca gerbong yang kosong, seseorang mengetuk. Sari menulis di embun kaca dari sisi seberang. JANGAN BALAS.",
  ],
];
function fourthSignal() {
  const f = g.field;
  return f.secret && f.dual && f.saved.every(Boolean) && kit().records[2] === "diam";
}
function memoryButtons(button) {
  if (arcadeMode()) return "";
  const total = Object.keys(g.field.checked).length;
  let html = "";
  for (let i = 0; i < 3; i++) {
    if (total < 1 + i * 2) {
      html += button("Arsip " + (i + 1), "Geledah " + (1 + i * 2) + " gedung", null, true);
      break;
    }
    if (i && !kit().records[i - 1]) break;
    html += button(kit().records[i] ? "Putar ulang" : "Pulihkan data", recovered[i][0], () =>
      playMemory(i),
    );
  }
  return html;
}
function playMemory(i) {
  const choices = kit().records[i]
    ? [["Kembali", () => openBag()]]
    : [
        ["Diam dan dengarkan", () => reply("diam")],
        ["Balas lewat radio", () => reply("balas")],
      ];
  function reply(ans) {
    kit().records[i] = ans;
    if (ans === "diam") {
      g.quiet = 22;
      addSupply(1);
    } else {
      g.noise = 100;
      g.med = Math.min(5, g.med + 1);
      spawn(true, 1);
    }
    if (checkpoint) saveProgress();
    resumeGame();
    radio(
      ans === "diam"
        ? [
            "RAKA · Ada suara pintu otomatis di belakangnya. Aku simpan salinannya.",
            "RAKA · Bungsu. Ibu dulu juga memanggilku begitu.",
            "SARI · Temukan kaset Ibu. Bawa ketiga saksi ke tenda dan siarkan di dua kanal.",
          ][i]
        : "POSKO · Kami dengar. Obat sudah dititipkan. Putuskan sambungan, ada yang mengikuti frekuensimu!",
      6,
    );
  }
  dialog(
    "memory",
    "Arsip " + (i + 1),
    recovered[i][0],
    '<canvas width="480" height="190" id="memoryFilm"></canvas><p>' + recovered[i][1] + "</p>",
    choices,
  );
  const canvas = $("memoryFilm"),
    ctx = canvas.getContext("2d"),
    begin = performance.now();
  play("radiofx", 0.52, 0.7);
  function film(t) {
    if (!canvas.isConnected || modal !== "memory") return;
    const time = Math.min(7, (t - begin) * 0.001);
    const bg = ctx.createRadialGradient(204, 90, 8, 235, 99, 248);
    bg.addColorStop(0, "#a3beba");
    bg.addColorStop(1, "#041514");
    ctx.fillStyle = bg;
    ctx.fillRect(0, 0, 480, 190);
    for (let j = 0; j < 6; j++) {
      ctx.fillStyle = "#0b2220ac";
      ctx.fillRect(j * 94 - 28, 22, 76, 72);
      ctx.fillStyle = "#77928e";
      ctx.fillRect(j * 94 - 22, 25, 63, 62);
      ctx.fillStyle = "#172e2c";
      ctx.fillRect(j * 94 - 33, 14, 4, 123);
    }
    for (let j = 0; j < 4; j++) {
      const x = 73 + time * 45 - j * 63 + i * 17,
        walk = opt.calm ? 0 : Math.sin(time * 8 + j) * 13;
      ctx.fillStyle = ctx.strokeStyle = j ? "#122324bb" : "#19251fee";
      ctx.beginPath();
      ctx.arc(x, 68, 9, 0, PI * 2);
      ctx.fill();
      ctx.fillRect(x - 11, 77, 22, 37);
      for (const s of [-1, 1]) {
        ctx.lineWidth = 7;
        ctx.beginPath();
        ctx.moveTo(x + s * 6, 109);
        ctx.lineTo(x + s * walk, 145);
        ctx.moveTo(x + s * 10, 81);
        ctx.lineTo(x - s * walk, 108);
        ctx.stroke();
      }
    }
    ctx.fillStyle = "#01131035";
    for (let y = 0; y < 190; y += 3) ctx.fillRect(0, y, 480, 1);
    ctx.fillStyle = "#d9ffff";
    ctx.font = "12px monospace";
    ctx.fillText(
      "CAM 0" + (i + 1) + "   " + recovered[i][0].slice(0, 5) + ":" + chapterNumber(Math.floor(time)),
      14,
      18,
    );
    if (time < 7) requestAnimationFrame(film);
  }
  requestAnimationFrame(film);
}
function neighborDanger(n, dt, fear) {
  n.peril = Math.max(0, (n.peril || 0) + (fear ? dt : -dt * 1.5));
  if (n.peril < 8 || state !== "play") return false;
  n.peril = 0;
  state = "paused";
  suspend();
  const choices = [];
  if (g.med)
    choices.push([
      "Pakai 1 medis",
      () => {
        g.med--;
        g.cover = 10;
        resumeGame();
      },
    ]);
  choices.push(
    [
      "Lindungi dengan tubuh · 25 HP",
      () => {
        resumeGame();
        g.cover = 10;
        g.hp = Math.max(0, g.hp - 25);
        if (!g.hp) endGame(false);
      },
    ],
    [
      "Tinggalkan " + n.name + " · permanen",
      () => {
        kit().lost[n.id] = true;
        escort = null;
        g.field.track = null;
        saveProgress();
        plotRoute();
        resumeGame();
        radio("POSKO · " + n.name + " gugur. Kami sudah tutup jalur itu.", 5);
      },
    ],
  );
  dialog(
    "rescue",
    "Terluka",
    n.name + "  /  Evakuasi",
    "<p>“Tolong. Aku nggak kuat lari lagi.”</p><p>Balut lukanya atau lindungi dia selama sepuluh detik. Jika ditinggalkan, dia tidak akan kembali.</p>",
    choices,
    false,
  );
  return true;
}
