"use strict";
// Paint vascular, torn and stained regions once at load. Fixed local seed keeps city layout stable.
function pathology(ctx) {
  let seed = 3421;
  const unit = () => (seed = (Math.imul(seed, 1664525) + 1013904223) >>> 0) / 4294967296;
  const pick = (a, b) => a + unit() * (b - a);
  function dot(x, y, r, h, color, rot = 0) {
    ctx.fillStyle = color;
    ctx.beginPath();
    ctx.ellipse(x, y, r, h, rot, 0, 2 * Math.PI);
    ctx.fill();
  }
  function trail(x, y, ang, len, width, color) {
    for (let j = 0; j < len; j++) {
      x += Math.sin(ang) * 3;
      y += Math.cos(ang) * 3;
      ang += pick(-0.41, 0.41);
      dot(x, y, width * (1 - j / len), 2.4, color, -ang);
    }
  }
  function tear(x, y, r, angle) {
    ctx.save();
    ctx.translate(x, y);
    ctx.rotate(angle);
    for (let k = 0; k < 95; k++) {
      let a = pick(0, Math.PI * 2),
        d = unit() ** 1.6;
      dot(
        Math.sin(a) * r * d * 1.36,
        Math.cos(a) * r * d * 0.69,
        pick(1, 0.23 * r),
        pick(0.5, 0.11 * r),
        k % 2 ? "#37061055" : "#6e0f124d",
        pick(-0.5, 0.5),
      );
    }
    for (let j = 0; j < 34; j++) {
      let t = j / 34;
      dot(
        (t - 0.5) * r * 1.8,
        Math.sin(j) * 2 + Math.sin(t * 10) * 0.05 * r,
        r * 0.082,
        Math.sin(Math.PI * t) * r * pick(0.07, 0.26) + 1,
        "#1b090b",
      );
      if (j % 2 === 0)
        dot((t - 0.5) * r * 1.8, Math.sin(t * 8) * 3, r * 0.022, r * 0.1, "#8e241e", 0.41);
    }
    ctx.restore();
  }
  for (let tile = 0; tile < 8; tile++) {
    ctx.save();
    ctx.translate((tile % 4) * 512, Math.floor(tile / 4) * 512);
    ctx.beginPath();
    ctx.rect(0, 0, 512, 512);
    ctx.clip();
    if (tile % 4 < 2) {
      // Sockets, tiny bruised vessels, broken gums. Vertex weights keep the lip seam on the mandible.
      const eyeY = tile === 0 ? 176 : 156;
      for (let s of [-1, 1]) {
        const x = 256 + s * (tile < 2 ? 83 : 96);
        for (let j = 0; j < 17; j++)
          trail(x, eyeY, s * pick(0.4, 2.8), pick(18, 49), pick(1.2, 3.6), "#300b1569");
        for (let k = 8; k > 0; k--) dot(x, eyeY, 33 + 4 * k, 16 + k * 3, "#16061227", s * 0.23);
        if ((s === 1) === (tile === 1 || tile === 4)) {
          for (let j = 0; j < 9; j++)
            trail(x + pick(-22, 22), eyeY + 13, pick(-0.3, 0.25), pick(13, 54), pick(2, 5), "#44041170");
          tear(x + s * 38, eyeY + 91, 43, -s * 0.84);
        }
      }
      tear(tile % 2 ? 335 : 175, 68, 49, tile % 2 ? -0.55 : 0.52);
      for (let j = 0; j < 170; j++) {
        let x = pick(-106, 106),
          y = pick(310, 510);
        if (Math.abs(x) > 68 + unit() * 43 && y > 399) continue;
        dot(256 + x, y, pick(0.7, 7), pick(1, 12), "#53040958", pick(-0.32, 0.43));
      }
      for (let k = 0; k < 17; k++)
        trail(
          256 + pick(-68, 68),
          pick(352, 411),
          pick(-0.45, 0.45),
          pick(15, 42),
          pick(2, 8),
          "#5b0f0da6",
        );
      for (let i = 12; i >= 0; i--)
        dot(256, 367, 69 + i * 2, 42 + i * 2.6, i < 3 ? "#140609" : "#35040a40", -0.05);
    } else {
      let shirt = tile < 4;
      for (let j = 0; j < (shirt ? 4 : 2); j++) {
        let x = pick(107, 405),
          y = pick(72, 430);
        if (j === 0 && shirt) {
          x = 256;
          y = 68;
        }
        for (let i = 0; i < 32; i++)
          trail(x + pick(-36, 36), y, pick(-0.38, 0.38), pick(7, 62), pick(2, 7), "#52101253");
        tear(x, y, shirt ? pick(52, 91) : 47, pick(-0.95, 0.75));
      }
      for (let i = 0; i < 360; i++)
        dot(unit() * 512, unit() * 512, pick(0.28, 2.6), pick(0.35, 4.8), "#51070789", -0.36);
    }
    ctx.restore();
  }
}

// A shared 64px mask keeps small high-speed droplets round even at arm's length.
function impactMask() {
  return texture(64, 64, (c) => {
    const haze = c.createRadialGradient(32, 32, 2, 32, 32, 31);
    haze.addColorStop(0, "#fff");
    haze.addColorStop(0.32, "#ffffffee");
    haze.addColorStop(0.6, "#ffffff4a");
    haze.addColorStop(1, "#ffffff00");
    c.fillStyle = haze;
    c.fillRect(0, 0, 64, 64);
    c.fillStyle = "#ffffffe7";
    for (let i = 0; i < 29; i++) {
      const a = i * 2.399,
        r = 5 + i * 0.84;
      c.beginPath();
      c.arc(32 + Math.sin(a) * r, 32 + Math.cos(a) * r, 1 + (1 - i / 30) * 2.6, 0, 2 * PI);
      c.fill();
    }
  });
}
