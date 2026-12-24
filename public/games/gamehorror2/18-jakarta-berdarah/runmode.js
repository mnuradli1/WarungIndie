"use strict";
const trials = {
  horde: [
    "Horde",
    "Bertahan di sekitar posko. Tiap gelombang makin ramai. Tumbangkan pemburu setiap gelombang ketiga. Pasokan tiba saat jeda.",
  ],
  extraction: [
    "Ekstraksi",
    "Ambil tiga sampel wabah di minimarket, rumah sakit dan stasiun MRT. Kembali ke titik jemput dan jaga selama 10 detik. Helikopter pergi setelah 9 menit.",
  ],
  nightmare: [
    "Nightmare",
    "Cerita lengkap dalam satu nyawa. Infeksi lebih cepat, peluru dan bahan langka. Mati berarti ulang dari awal.",
  ],
  roam: [
    "Jelajah bebas",
    "Jelajahi kota, kawal warga, uji senjata dan tandai lokasi di peta. Tak ada batas waktu.",
  ],
};
function arcadeMode() {
  return !!g?.runMode && !["story", "nightmare"].includes(g.runMode);
}
function chooseTrial() {
  dialog(
    "modes",
    "Pilih tantangan",
    "Checkpoint cerita tetap aman",
    '<div class="dossier">' +
      Object.entries(trials)
        .map(([id, [title, desc]]) => {
          const locked = id === "roam" && !read("cleared");
          return (
            '<button data-trial="' +
            id +
            '" ' +
            (locked ? "disabled" : "") +
            "><span>" +
            (locked
              ? "TAMATKAN CERITA DAHULU"
              : id === "horde"
                ? "REKOR GELOMBANG  " + (read("wave") || 0)
                : id === "extraction"
                  ? "09:00  /  TIGA SAMPEL"
                  : id === "nightmare"
                    ? "PERMADEATH"
                    : "SELURUH SENJATA") +
            "</span>" +
            title +
            "<small>" +
            desc +
            "</small></button>"
          );
        })
        .join("") +
      "</div>",
    [["Kembali", back]],
  );
  for (const b of $("panel").querySelectorAll("[data-trial]"))
    b.onclick = () => startGame(null, b.dataset.trial === "nightmare", b.dataset.trial);
}
$("modes").onclick = chooseTrial;
function startArcade() {
  updateObjective();
  beacon.visible = objectiveProp.visible = false;
  const a = (g.trial = {
    wave: 0,
    left: 0,
    rest: 2,
    delay: 0,
    pack: 0,
    hold: 0,
    out: false,
    post: { x: g.x, z: g.z, name: g.runMode === "horde" ? "Posko" : "Titik jemput" },
    sites: ["mini", "rs", "mrt"].map((key) => districtSites.find((d) => d.key === key)),
  });
  if (g.runMode === "roam") {
    g.field.coil = true;
    g.field.quests[0] = 1;
    g.field.survival.stash.scrap = 9;
  }
  if (g.runMode === "extraction") {
    g.startCall = "evac";
    beacon.visible = true;
    g.yaw = Math.atan2(g.x - a.sites[0].x, g.z - a.sites[0].z);
  }
  plotRoute();
  homeToGame();
  arcadeInfo();
}
function arcadeTarget() {
  const a = g.trial;
  if (!a) return points[0];
  if (g.runMode === "extraction") return a.sites[a.pack] || a.post;
  if (g.runMode === "roam") return sideGoal() || shelter;
  return a.post;
}
function arcadeInfo() {
  state = "paused";
  suspend();
  const [name, text] = trials[g.runMode];
  dialog(
    "arcade",
    name,
    "Jakarta  /  " + clockTime(g.time),
    "<p>" + text + "</p><p>" + arcadeOrder() + "</p>",
    [
      ["Lanjutkan", resumeGame],
      ["Tas lapangan", openBag],
      ["Peta", () => pauseGame(true)],
    ],
  );
}
function arcadeOrder() {
  const a = g.trial;
  if (g.runMode === "extraction")
    return a.pack === 3
      ? "Pertahankan titik · " + Math.ceil(10 - a.hold) + " dtk"
      : "Masuk ke tengah · sampel " + (a.pack + 1) + "/3";
  if (g.runMode === "horde")
    return delta(a.post.x, a.post.z) > 28
      ? "Kembali ke posko · " + Math.ceil(9 - a.out) + " dtk"
      : a.rest > 0
        ? "Gelombang berikut · " + Math.ceil(a.rest) + " dtk"
        : "Musuh tersisa · " + (a.left + enemies.filter((e) => !e.dead).length);
  return sideGoal() ? sideTask(sideGoal()) : "Tandai lokasi di peta";
}
function arcadeHUD(dest, d) {
  const name =
    g.runMode === "horde"
      ? "Gelombang " + Math.max(1, g.trial.wave)
      : g.runMode === "roam"
        ? "Jelajah"
        : clockTime(Math.max(0, 540 - g.time));
  setText(
    "district",
    name + "  ·  " + (dest.name || dest.room || "Posko") + "  " + Math.round(d) + " m",
  );
  setText("task", arcadeOrder());
  $("mission").classList.add("secondary");
}
function arcadeTick(dt) {
  const a = g.trial;
  if (g.runMode === "roam") return;
  if (g.runMode === "extraction") {
    if (g.time >= 540) return finishArcade(false);
    const o = arcadeTarget();
    beacon.position.set(o.x, a.pack < 3 ? 0.19 : 0.06, o.z);
    const here = !g.hiding && g.y < 0.4 && delta(o.x, o.z) < (a.pack < 3 ? 4 : 6);
    if (a.pack === 3) {
      if (here && !a.hold) callout("final", 9);
      a.hold = here ? a.hold + dt : 0;
      if (a.hold >= 10) finishArcade(true);
    } else if (here) {
      a.pack++;
      addSupply(2);
      plotRoute();
      g.spawn = 0;
      play("radiofx", 0.6);
      note("Sampel " + a.pack + "/3 · ke " + arcadeTarget().name, 3);
      for (let i = 0; i < a.pack; i++) spawn(true, 1);
    }
    return;
  }
  a.out = delta(a.post.x, a.post.z) > 28 ? a.out + dt : 0;
  if (a.out >= 9) return finishArcade(false);
  if (a.rest > 0) {
    a.rest -= dt;
    if (a.rest > 0) return;
    a.wave++;
    a.left = 4 + 3 * a.wave;
    note("Gelombang " + a.wave, 2);
    a.delay = 0;
    a.hunter = a.wave % 3 === 0;
    callout(a.hunter ? "surge" : a.wave % 2 ? "wave" : "rear", 6);
  }
  if (a.left > 0 && (a.delay -= dt) <= 0 && enemies.length < (mobile ? 18 : 25)) {
    const count = enemies.length;
    spawn(false, a.left % 5 === 0 ? 2 : (a.left + a.wave) % 3 === 0 ? 1 : 0);
    if (enemies.length > count) {
      if (a.hunter) {
        a.hunter = false;
        terrorAlter(enemies.at(-1), "pemburu");
        note("Pemburu masuk!", 1.8);
      } else if (a.left % 4 === 0)
        terrorAlter(
          enemies.at(-1),
          ["buta", "pengintai", "peniru", "pemanjat"][(a.wave + a.left / 4) % 4],
        );
      a.left--;
      a.delay = Math.max(0.22, 1.05 - a.wave * 0.085);
    }
  }
  if (!a.left) for (const e of enemies) if (!e.dead && delta(e.x, e.z) > 21) e.sense = 3;
  if (!a.left && !enemies.some((e) => !e.dead)) {
    save("wave", Math.max(read("wave") || 0, a.wave));
    a.rest = 9;
    resupply(0.5);
    addSupply(3);
    g.med = Math.min(5, g.med + 1);
    callout("clear", 5);
    note("Area bersih · suplai tiba", 2);
  }
}
function finishArcade(won) {
  state = "end";
  suspend();
  if (opt.barks) speak(won ? "arrive" : "lost");
  const m = g.runMode;
  const detail =
    m === "horde"
      ? "Gelombang " + g.trial.wave + " · rekor tuntas " + (read("wave") || 0)
      : m === "extraction"
        ? g.trial.pack + "/3 sampel · " + (won ? "Sampel aman di udara." : "Evakuasi gagal.")
        : m === "nightmare"
          ? "Sinyal putus di misi " + (g.stage + 1) + ". Satu nyawa."
          : "Perjalanan berakhir.";
  dialog(
    "end",
    trials[m][0],
    won ? "Sampai di pangkalan" : "Radio hening",
    "<p>" + detail + "</p><p>" + clockTime(g.time) + " · " + g.kills + " eliminasi</p>",
    [
      ["Coba lagi", () => startGame(null, m === "nightmare", m)],
      ["Menu utama", home],
    ],
    false,
  );
}
