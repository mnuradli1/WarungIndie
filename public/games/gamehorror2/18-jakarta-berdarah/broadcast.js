"use strict";
// Hand-cut letterforms in two sizes. The same seed keeps the worn print stable across launches.
(() => {
  let seed = 9317;
  const rand = () => (seed = (Math.imul(1664525, seed) + 1013904223) >>> 0) / 4294967296;
  const face = {
    J: "M53 0H181V6L152 12V250Q152 350 65 350Q10 350 1 290L18 228H24Q22 337 60 337Q92 337 92 277V12L53 6Z",
    A: "M0 346V340L19 332L95 0H108L181 334L199 340V346H93V340L118 334L100 238H57L37 332L66 340V346ZM60 221H97L79 126Z",
    K: "M0 0H106V6L80 12V166L161 14L136 6V0H203V6L179 13L119 124L198 333L218 340V346H111V340L134 333L82 184L80 188V334L104 340V346H0V340L20 334V12L0 6Z",
    R: "M0 0H94Q179 0 179 80Q179 145 121 163Q164 170 170 235L182 323L205 340V346H143Q124 341 120 312L108 211Q104 172 78 172V334L104 340V346H0V340L20 334V12L0 6ZM78 12V159Q119 159 119 89Q119 9 78 12Z",
    T: "M0 0H196L199 97H192L168 14L128 11V334L159 340V346H38V340L68 334V11L28 14L5 97H-3Z",
    B: "M0 0H108Q181 0 181 81Q181 147 121 161Q196 170 196 249Q196 346 105 346H0V337L23 331V14L0 8ZM80 14V154Q129 154 129 80Q129 10 80 14ZM80 169V332Q140 337 140 249Q140 165 80 169Z",
    L: "M0 0H114V8L80 14V332L145 328L177 243H185L179 346H0V337L23 331V14L0 8Z",
    E: "M0 0H176L178 89H170L146 18L80 14V153L119 149L132 105H140V219H132L119 174L80 170V332L149 328L177 247H185L179 346H0V337L23 331V14L0 8Z",
    D: "M0 0H91Q208 -1 208 174Q208 346 91 346H0V337L23 331V14L0 8ZM80 14V332Q148 336 148 174Q148 7 80 14Z",
    S: "M165 5L171 109H161Q140 6 96 10Q50 12 50 66C50 135 183 154 183 252Q183 350 94 350Q60 351 23 328L10 346H3L0 226H10Q34 336 92 336Q138 336 138 280C138 199 8 189 8 84Q8 -4 95 -4Q126 -4 150 14Z",
  };
  const c = $("logo"),
    ctx = c.getContext("2d");
  const ivory = ctx.createLinearGradient(0, 0, 0, 365);
  ivory.addColorStop(0, "#f8f4dd");
  ivory.addColorStop(0.7, "#e7e1cc");
  ivory.addColorStop(1, "#b2a795");
  function row(text, x, y, spacing, sx, sy, fill) {
    ctx.fillStyle = fill;
    for (const letter of text) {
      ctx.save();
      ctx.translate(x, y);
      ctx.scale(letter === "K" ? sx * 0.92 : sx, sy);
      ctx.fill(new Path2D(face[letter]), "evenodd");
      ctx.restore();
      x += spacing;
    }
  }
  row("JAKARTA", 4, 4, 221, 1.02, 1, ivory);
  row("BLEEDS", 238, 405, 192, 0.52, 0.408, "#ee5e42");
  // A broken carrier wave on either side of the second line.
  for (const side of [1, -1]) {
    ctx.save();
    if (side < 0) {
      ctx.translate(c.width, 0);
      ctx.scale(-1, 1);
    }
    for (let x = 9; x < 197; x += 5) {
      let h = 1.8 + Math.pow(rand(), 2) * 42 * Math.exp(-Math.pow((x - 126) / 41, 2));
      ctx.fillRect(x, 474 - h, 3, 2 * h);
    }
    ctx.restore();
  }
  ctx.globalCompositeOperation = "destination-out";
  for (let i = 0; i < 15400; i++) {
    const x = rand() * 1540,
      y = rand() * 554,
      r = 0.4 + Math.pow(rand(), 7) * 3.35;
    ctx.globalAlpha = rand() * 0.88;
    ctx.fillRect(x, y, r, r * (0.43 + rand()));
    if (i % 61 === 0) ctx.fillRect(x, y, rand() * 1.5, rand() * 142);
    if (i % 80 === 0) ctx.fillRect(x, y, rand() * 50, 1.1);
  }
  for (let i = 0; i < 22; i++) {
    let x = rand() * 1540,
      y = rand() * 344;
    ctx.beginPath();
    ctx.moveTo(x, y);
    for (let j = 0; j < 32; j++) ctx.lineTo((x += rand() * 3 - 1.8), (y += rand() * 4));
    ctx.globalAlpha = 0.66;
    ctx.lineWidth = rand() * 2;
    ctx.stroke();
  }
  ctx.globalAlpha = 1;
  ctx.globalCompositeOperation = "source-over";
  const paper = document.createElement("canvas");
  paper.width = paper.height = 144;
  const grain = paper.getContext("2d");
  for (let i = 0; i < 6100; i++) {
    grain.fillStyle = rand() < 0.5 ? "#0002" : "#fff2";
    grain.fillRect(rand() * 144, rand() * 144, rand() * 2, 0.85);
  }
  document.documentElement.style.setProperty("--grit", "url(" + paper.toDataURL() + ")");

  const nav = $("home").querySelector("nav"),
    listen = $("listen"),
    caption = $("intercept");
  const wave = $("signalWave").getContext("2d");
  const air = $("ash"),
    rain = air.getContext("2d");
  const drops = Array.from({ length: 115 }, () => [rand(), rand(), rand(), rand()]);
  const bars = Array.from(
    { length: 78 },
    (_, i) => 2 + rand() ** 2 * (7 + 21 * Math.exp(-Math.pow(((i % 36) - 18) / 8, 2))),
  );
  // Three transmissions found on the same receiver. Only one is a warning.
  const presets = [
    ["93.0", "film-02", "Raka, if you can hear me, don't answer out loud."],
    ["98.0", "relay-03", "Raka? Raka? Raka? Raka?"],
    ["103.0", "studio", "Come alone, Raka."],
  ];
  let frequency = 0;
  function tune(direction) {
    silence();
    frequency = (frequency + direction + presets.length) % presets.length;
    const display = presets[frequency][0] + " FM";
    $("station").textContent = display;
    $("receiver").style.setProperty("--needle", (frequency + 1) * 25 + "%");
    listen.setAttribute("aria-label", "Listen to " + display);
    listen.click();
  }
  $("dialLeft").onclick = () => tune(-1);
  $("dialRight").onclick = () => tune(1);
  let on = false,
    started = 0,
    last = 0;
  function drawBand(progress = 0) {
    wave.clearRect(0, 0, 312, 68);
    for (let i = 0; i < bars.length; i++) {
      wave.fillStyle = i < progress * bars.length ? "#ff6847" : "#e8dfc9bc";
      const size = bars[i];
      wave.fillRect(i * 4, 34 - size, 2.5, 2 * size);
    }
  }
  drawBand();
  function silence() {
    if (!on) return;
    on = false;
    listen.setAttribute("aria-pressed", "false");
    $("tuneAction").textContent = "Listen";
    caption.hidden = true;
    if (talking?.id === presets[frequency][1] && state === "menu") stopDialogue();
    drawBand();
  }
  listen.onclick = () => {
    if (on) return silence();
    initAudio();
    const [, id, line] = presets[frequency];
    caption.textContent = "“" + line + "”";
    on = true;
    started = performance.now();
    caption.hidden = false;
    listen.setAttribute("aria-pressed", "true");
    $("tuneAction").textContent = "Stop";
    play("radiofx", 0.32, 0.92);
    speak(id, (frequency ? "93 FM · " : "SARI · ") + line, null, silence).then(() => {
      // Sample the decoded local recording once. No analyser or extra audio loop.
      if (!on || talking?.id !== id || !talking.source) return;
      const data=talking.source.buffer.getChannelData(0);
      const block=data.length/bars.length;
      for(let i=0;i<bars.length;i++){
        let sum=0;
        for(let j=Math.floor(i*block);j<Math.floor((i+1)*block);j+=4) sum+=data[j]*data[j];
        bars[i]=Math.min(32,2+Math.sqrt(sum*4/block)*150);
      }
      drawBand();
    });
  };
  document.addEventListener(
    "click",
    (e) => {
      if (!listen.contains(e.target)) silence();
    },
    true,
  );
  document.addEventListener("visibilitychange", () => {
    if (document.hidden) silence();
  });
  document.addEventListener("keydown", (e) => {
    if (state !== "menu" || modal) return;
    if (["ArrowLeft", "ArrowRight"].includes(e.code) && $("receiver").contains(document.activeElement)) {
      e.preventDefault();
      tune(e.code === "ArrowLeft" ? -1 : 1);
      return;
    }
    if (!["ArrowDown", "ArrowUp"].includes(e.code)) return;
    e.preventDefault();
    const items = [...nav.querySelectorAll("button:not([hidden])"), listen];
    const step = e.code === "ArrowDown" ? 1 : -1;
    let index = items.indexOf(document.activeElement);
    items[index < 0 ? 0 : (index + items.length + step) % items.length].focus();
  });
  function weatherLoop(t) {
    requestAnimationFrame(weatherLoop);
    if (t - last < 42 || document.hidden || state !== "menu" || modal) return;
    const dt = Math.min(75, t - last);
    last = t;
    if (on) {
      if (t - started > 5800) silence();
      else if (!opt.calm)
        drawBand(talking?.source ? voiceCursor() / talking.source.buffer.duration : (t - started) / 5800);
    }
    if (opt.calm) {
      if (air.width) air.width = 0;
      return;
    }
    const w = Math.min(1440, innerWidth),
      h = Math.ceil((w * innerHeight) / Math.max(1, innerWidth));
    if (air.width !== w || air.height !== h) {
      air.width = w;
      air.height = h;
    }
    rain.clearRect(0, 0, w, h);
    rain.strokeStyle = "#c5e8e9";
    rain.lineWidth = 1;
    for (const a of drops) {
      const v = (0.14 + a[2] * 0.6) * dt;
      a[1] = (a[1] + v / h) % 1;
      a[0] = (1 + a[0] - (v * 0.17) / w) % 1;
      const x = w * a[0],
        y = h * a[1],
        length = 4 + 21 * a[2];
      rain.globalAlpha = 0.04 + 0.19 * a[3] * a[0];
      rain.beginPath();
      rain.moveTo(x, y);
      rain.lineTo(x + length * 0.17, y - length);
      rain.stroke();
    }
    rain.globalAlpha = 1;
  }
  requestAnimationFrame(weatherLoop);
})();
