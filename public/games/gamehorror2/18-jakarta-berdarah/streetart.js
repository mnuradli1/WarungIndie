"use strict";
// One shared, cut-out texture for palms, vines, broken glass, posters and road litter.
// Cards use padded UV cells so batch() can merge an entire block in a single draw.
const cards = [];
let streetMat, roofConcrete;
function card(p, id, x, y, z, w, h, angle = 0) {
  const m = mesh(p, cards[id], streetMat, x, y, z, w, h);
  m.rotation.y = angle;
  return m;
}
function buildCards() {
  const tile = cityTiles[3].clone();
  tile.repeat.set(4, 4);
  tile.needsUpdate = true;
  roofConcrete = new T.MeshLambertMaterial({ map: tile, color: 0xbfc7c9 });
  const size = 1024;
  const map = texture(size, size, (c) => {
    function path(pts, color, width) {
      c.beginPath();
      c.moveTo(...pts[0]);
      for (const p of pts.slice(1)) c.lineTo(...p);
      if (width) {
        c.lineWidth = width;
        c.strokeStyle = color;
        c.stroke();
      } else {
        c.fillStyle = color;
        c.fill();
      }
    }
    function leaf(x, y, w, h, a, color) {
      c.save();
      c.translate(x, y);
      c.rotate(a);
      c.fillStyle = color;
      c.beginPath();
      c.moveTo(0, 0);
      c.quadraticCurveTo(w, -h * 0.55, 0, -h);
      c.quadraticCurveTo(-w, -h * 0.45, 0, 0);
      c.fill();
      c.restore();
    }
    function words(text, y, size, color) {
      c.fillStyle = color;
      c.textAlign = "center";
      c.font = "900 " + size + "px Arial";
      c.fillText(text, 128, y, 232);
    }
    const greens = ["#254c3e", "#1c382c", "#47674a", "#375e43", "#789455", "#57753d"];
    function splatter(x, y, rad) {
      for (let i = 0; i < 230; i++) {
        const a = grain() * 6.28,
          d = grain() ** 3 * rad;
        c.fillStyle = artPick(["#461415", "#320f0e", "#661711", "#781b16"]);
        c.beginPath();
        c.arc(
          x + Math.cos(a) * d,
          y + Math.sin(a) * d,
          1 + grain() * (1 - d / rad) ** 4 * rad * 0.42,
          0,
          6.29,
        );
        c.fill();
      }
    }
    for (let k = 0; k < 16; k++) {
      c.save();
      c.translate((k % 4) * 256, Math.floor(k / 4) * 256);
      c.beginPath();
      c.rect(3, 3, 250, 250);
      c.clip();
      if (k === 0) {
        for (let i = 0; i < 100; i++) {
          const t = i / 100,
            x = 128 + Math.sin(t * 5) * 9,
            y = 250 - t * 241;
          for (let s of [-1, 1]) {
            const reach = (22 + Math.sin(t * PI) * 85) * (0.6 + grain() * 0.4);
            const xx = x + s * reach,
              yy = y + reach * (0.4 - t * 0.94) + grain() * 23;
            path(
              [
                [x, y],
                [x + s * reach * 0.5, y - 18],
                [xx, yy],
                [x + s * reach * 0.5, y - 7],
              ],
              artPick(greens),
            );
          }
        }
        path(
          [
            [128, 254],
            [136, 180],
            [123, 90],
            [121, 10],
          ],
          "#63724a",
          4,
        );
      }
      if (k === 1) {
        for (let i = 0; i < 49; i++) {
          const x = grain() * 256,
            h = 25 + grain() ** 2 * 224;
          path(
            [
              [x, 2],
              [x + 4, h * 0.6],
              [x - 4, h],
            ],
            "#29412c",
            2,
          );
          for (let y = 12; y < h; y += 7)
            leaf(
              x + Math.sin(y) * 3,
              y,
              8 + grain() * 9,
              11 + grain() * 21,
              2 + grain() * 2,
              artPick(greens),
            );
        }
      }
      if (k === 2) {
        for (let j = 0; j < 12; j++) {
          const x = 20 + grain() * 216;
          for (let i = 0; i < 28; i++)
            leaf(x, 254, grain() * 24 + 4, grain() * 173 + 31, grain() * 2.48 - 1.24, artPick(greens));
        }
      }
      if (k === 3) {
        for (let j = 0; j < 49; j++) {
          const a = grain() * 6.28,
            r = grain() ** 0.5,
            x = 128 + Math.cos(a) * r * 99,
            y = 128 + Math.sin(a) * r * 98;
          path(
            [
              [124, 155],
              [x, y],
            ],
            "#262c23",
            4,
          );
          for (let i = 0; i < 76; i++)
            leaf(
              x + grain() * 42 - 21,
              y + grain() * 38 - 19,
              6 + grain() * 11,
              7 + grain() * 14,
              grain() * 6.28,
              artPick(greens),
            );
        }
      }
      if (k === 4 || k === 5) {
        c.fillStyle = "#d4c9ac";
        c.fillRect(0, 0, 256, 256);
        c.fillStyle = k === 4 ? "#8f2119" : "#124740";
        c.fillRect(6, 6, 244, 58);
        words(k === 4 ? "QUARANTINE" : "EVACUATION", 51, 47, "#fff4cf");
        if (k === 4) {
          for (let j = 0; j < 3; j++) {
            c.save();
            c.translate(128, 127);
            c.rotate((j * 2 * PI) / 3);
            c.fillStyle = "#201d19";
            c.beginPath();
            c.arc(0, -27, 30, 0, PI * 2);
            c.fill();
            c.fillStyle = "#d4c9ac";
            c.beginPath();
            c.arc(0, -35, 23, 0, PI * 2);
            c.fill();
            c.restore();
          }
          words("DO NOT ENTER", 214, 28, "#3d1c16");
          words("SECTOR  07  /  JAKARTA", 240, 18, "#492521");
        } else {
          words("112", 154, 108, "#143735");
          words("MEETING POINT", 199, 34, "#163f3a");
          words("MONAS SQUARE", 235, 26, "#973526");
        }
        for (let i = 0; i < 860; i++) {
          c.fillStyle = grain() > 0.5 ? "#00000039" : "#ffffff28";
          c.fillRect(grain() * 256, grain() * 256, grain() * 4, grain() * 8);
        }
        for (let i = 0; i < 34; i++)
          c.clearRect(grain() * 256, 253 - grain() ** 4 * 62, grain() * 25, 80);
        splatter(36, 179, 59);
      }
      if (k === 6) {
        for (let s = 0; s < 10; s++) {
          const x = 32 + grain() * 180,
            y = 49 + grain() * 112;
          splatter(x, y, 68);
          for (let i = 0; i < 6; i++) {
            c.fillStyle = "#531314";
            c.fillRect(x - 12 + grain() * 24, y, 1 + grain() * 4, grain() * 106);
          }
        }
      }
      if (k === 7) {
        for (let i = 0; i < 30; i++) {
          const a = grain() * PI * 2;
          let x = 98,
            y = 118;
          for (let j = 0; j < 9; j++) {
            const u = x + Math.sin(a) * (15 + grain() * 10) + grain() * 10 - 5,
              v = y + Math.cos(a) * (16 + grain() * 10) + grain() * 10 - 5;
            path(
              [
                [x, y],
                [u, v],
              ],
              artPick(["#749196", "#9ebac0", "#384b51"]),
              j < 4 ? 2 : 1,
            );
            if (j < 3 && grain() > 0.45)
              path(
                [
                  [x, y],
                  [x + grain() * 34 - 17, y + grain() * 44 - 22],
                ],
                "#b3bdbd",
                1,
              );
            x = u;
            y = v;
          }
        }
        for (let i = 0; i < 36; i++) {
          c.fillStyle = "#adbbbd";
          c.fillRect(72 + grain() * 50, 91 + grain() * 49, 3, 5);
        }
      }
      if (k === 8) {
        c.fillStyle = "#1b2527";
        c.fillRect(0, 0, 256, 256);
        words("B  2179  JK", 159, 101, "#eff1df");
        words("08 • 27", 227, 56, "#cecfc9");
      }
      if (k === 9) {
        c.fillStyle = "#5e1416";
        c.fillRect(0, 0, 256, 256);
        words("AMBULANCE", 178, 146, "#ffeacd");
      }
      if (k === 10) {
        for (let i = 0; i < 56; i++)
          leaf(
            20 + grain() * 202,
            20 + grain() * 220,
            grain() * 9 + 6,
            grain() * 16 + 5,
            grain() * 6,
            artPick(["#89663c", "#af905c", "#354831", "#644128"]),
          );
      }
      if (k === 11) {
        const g = c.createLinearGradient(0, 0, 0, 256);
        g.addColorStop(0, "#15212a");
        g.addColorStop(0.4, "#37505b");
        g.addColorStop(1, "#081411");
        c.fillStyle = g;
        c.fillRect(0, 0, 256, 256);
        for (let j = 0; j < 30; j++) {
          const y = grain() * 182;
          c.fillStyle = "#1a2d35";
          c.fillRect(j * 9, y + 45, 9, 256);
        }
        for (let j = 0; j < 720; j++) {
          c.fillStyle = "#b0dce041";
          c.fillRect(grain() * 256, grain() * 256, grain() * 1.6, grain() * 7);
        }
        path(
          [
            [16, 228],
            [102, 156],
            [120, 142],
          ],
          "#070e11",
          5,
        );
        path(
          [
            [125, 228],
            [194, 174],
            [223, 152],
          ],
          "#070e11",
          5,
        );
      }
      if (k === 12) {
        path(
          [
            [26, 125],
            [212, 86],
            [242, 163],
            [63, 190],
          ],
          "#aeaa96",
        );
        for (let i = 0; i < 5; i++)
          path(
            [
              [52 + i * 5, 133 + i * 10],
              [202 + i * 5, 102 + i * 10],
            ],
            "#424042",
            4,
          );
        c.fillStyle = "#82312a";
        c.fillRect(118, 39, 78, 44);
        splatter(92, 134, 60);
      }
      if (k === 13) {
        for (let j = 0; j < 13; j++) splatter(92 + grain() * 66, 58 + j * 13, 53 + grain() * 32);
      }
      if (k === 14) {
        c.fillStyle = "#292326";
        c.fillRect(0, 0, 256, 256);
        for (let j = -2; j < 9; j++)
          path(
            [
              [j * 47, 0],
              [j * 47 + 23, 0],
              [j * 47 - 35, 256],
              [j * 47 - 58, 256],
            ],
            "#d5a337",
          );
      }
      if (k === 15) {
        c.fillStyle = "#a6aca3";
        c.fillRect(0, 0, 256, 256);
        for (let i = 0; i < 19; i++) {
          c.fillStyle = "#293637";
          c.fillRect(10, i * 13 + 8, 224, 7);
        }
        c.strokeStyle = "#101f24";
        c.lineWidth = 4;
        for (let i = 1; i < 10; i++) {
          c.beginPath();
          c.arc(114, 128, i * 11, 0, 2 * PI);
          c.stroke();
        }
        path(
          [
            [114, 33],
            [114, 223],
          ],
          "#354043",
          8,
        );
        path(
          [
            [14, 128],
            [212, 128],
          ],
          "#354043",
          8,
        );
      }
      c.restore();
      const geo = new T.PlaneGeometry(1, 1, 1, k === 0 ? 5 : 1),
        uv = geo.attributes.uv;
      if (k === 0) {
        const pos = geo.attributes.position;
        for (let v = 0; v < pos.count; v++) {
          const f = uv.getY(v);
          pos.setZ(v, -0.17 * Math.sin(f * PI) + 0.12 * f * f);
        }
        geo.computeVertexNormals();
      }
      for (let i = 0; i < uv.count; i++)
        uv.setXY(
          i,
          ((k % 4) + 0.012 + 0.976 * uv.getX(i)) / 4,
          (3 - Math.floor(k / 4) + 0.012 + 0.976 * uv.getY(i)) / 4,
        );
      cards.push(geo);
    }
  });
  streetMat = new T.MeshLambertMaterial({ map, side: T.DoubleSide, alphaTest: 0.38 });
}
function groundArt(p, id, x, y, z, w, d, angle) {
  const m = card(p, id, x, y, z, w, d);
  m.rotation.set(-PI / 2, 0, angle);
  return m;
}
function roadsidePalm(p, x, z) {
  const height = 5.5 + grain() * 2;
  cyl(p, 0x544b3e, x, height * 0.5, z, 0.32, height, 0.34);
  for (let k = 0; k < 11; k++) {
    const q = group(p, x, height, z);
    q.rotation.y = k * 2.4;
    const m = card(q, 0, 0, k % 2 ? 0.47 : -0.149, 1.63, 1.46, 3.65, 0);
    m.rotation.x = k % 2 ? 1.29 : 1.67;
    m.rotation.y = 0.15 * Math.sin(k);
    // Preserve the previous layout's random consumption.
    if (k < 10) random();
  }
  for (let k = 0; k < 3; k++) card(p, 2, x, 0.61, z, 2.45, 1.19, (k * PI) / 3);
}
function curbDetails(root, x, z, id) {
  for (let i = 0; i < 4; i++) {
    const p = group(root, x, 0, z);
    p.rotation.y = (i * PI) / 2;
    const s = (id + i) % 2 ? 1 : -1;
    if ((id + i) % 3 !== 0) {
      card(p, (id + i) % 4 ? 4 : 5, s * 5.9, 1.98, 12.31, 1.37, 1.61).rotation.z = s * 0.09;
      if ((id + i) % 4 !== 1) card(p, 6, s * 5.05, 1.19, 12.34, 2.05, 1.58);
    }
    const q = group(p, -s * 8.6, 3.34, 12.57);
    box(q, 0x777d78, 0, 0, 0, 1.38, 0.86, 0.65);
    card(q, 15, -0.07, 0, 0.34, 1.14, 0.73);
    box(q, 0x343739, s * 0.76, -1.41, -0.19, 0.085, 3.4, 0.08);
    for (let a of [-1, 1]) {
      const length = 0.78 + grain() * 1.88;
      card(p, 1, 9.78 * a, 5 - length * 0.5, 12.41, 4.7, length);
      card(p, 2, a * 9.73, 0.54, 12.62, 4.2, 0.87, 0.08);
      card(p, 2, a * 9.14, 0.47, 12.89, 3, 0.65, -0.15);
    }
    groundArt(p, 10, s * 6.3, 0.031, 14.54, 4.8, 1.83, 0.03);
    if ((id + i) % 2 === 0) groundArt(p, 12, -s * 3.32, 0.035, 14.58, 1.24, 1.2, 0.6);
  }
  if (id % 3 !== 0) {
    const p = group(root, x - 12.73, 0, z + 9.13);
    cyl(p, 0x453d31, 0, 2.55, 0, 0.4, 5.1, 0.4);
    for (let a of [-1, 1]) {
      cyl(p, 0x3d392c, a * 0.66, 4.15, 0, 0.23, 3.48, 0.25).rotation.z = -a * 0.54;
      for (let i = 0; i < 3; i++) card(p, 3, a * 1.45, 5.7 + grain(), a * 0.79, 5.44, 3.7, (i * PI) / 3);
    }
    card(p, 3, 0, 7.4, 0, 5.72, 3.61, 1.1);
  }
}
