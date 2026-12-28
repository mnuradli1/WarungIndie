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
    // Leave the foliage UVs intact for the wind shader. Pack the two lower
    // rows more tightly to fit four new surfaces in the existing 1K texture.
    let weatherSeed = 2179;
    const wear = () => (weatherSeed = (Math.imul(weatherSeed, 1664525) + 1013904223) >>> 0) / 4294967296;
    for (let k = 0; k < 20; k++) {
      const row = Math.floor(k / 4),
        cellH = row < 2 ? 256 : 512 / 3,
        offset = row < 2 ? row * 256 : 512 + (row - 2) * cellH;
      c.save();
      c.translate((k % 4) * 256, offset);
      c.scale(1, cellH / 256);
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
      if (k === 16) {
        // Grit flung up behind wheels, primer showing through a shallow scrape.
        for (let i = 0; i < 1450; i++) {
          const x = wear() * 256;
          const y = 240 - Math.pow(wear(), 3) * (70 + x * 0.59);
          c.fillStyle = ["#221e1b", "#52463a", "#443934", "#6d5b49"][i % 4];
          c.fillRect(x, y, 0.9 + wear() * 3, 1 + wear() * 12);
        }
        for (let n = 0; n < 8; n++) {
          const v = 94 + wear() * 17;
          path([[44 + wear() * 32, v + 13], [108, v], [168 + wear() * 51, v - 28]],
            n % 2 ? "#332d29" : "#9c9383", wear() * 2);
        }
      }
      if (k === 17) {
        // Shirts, trousers and a batik cloth stay pinned to the sagging line.
        path([[0, 7], [64, 19], [128, 23], [192, 19], [256, 7]], "#2b2b29", 4);
        for (const [x, y, color, type] of [[36,14,"#adaca2",0],[92,19,"#8d4930",1],
          [147,21,"#20374a",2],[209,15,"#37776e",0]]) {
          c.save();
          c.translate(x, y);
          c.rotate((128 - x) * 0.001);
          if (!type) {
            path([[-26, 0], [-8, 3], [0, 13], [9, 3], [26, 0], [34, 60], [23, 74],
              [19, 53], [20, 153], [-19, 147], [-19, 59], [-24, 76], [-33, 68]], color);
          } else if (type === 1) {
            c.fillStyle = color;
            c.fillRect(-19, 0, 38, 174);
            for (let i = 0; i < 7; i++) for (let dx of [-10, 9])
              path([[dx, 3+24*i], [dx+8, 14+24*i], [dx, 24+24*i], [dx-8, 14+24*i]], "#c49353");
          } else path([[-19,0], [19,0], [23,212], [6,214], [0,71], [-6,216], [-22,212]], color);
          for (let dx of [-17, 15]) {
            c.fillStyle = "#bf9461";
            c.fillRect(dx, -6, 3, 19);
            path([[dx, 14], [dx-4, 94], [dx+1, 140]], "#11182051");
          }
          c.restore();
        }
      }
      if (k === 18) {
        for (let i = 0; i < 6; i++) {
          c.fillStyle = ["#171b1c", "#727577", "#242c2f", "#535b5e", "#121b1e", "#3b4448"][i];
          c.beginPath();
          c.arc(128, 128, [124, 117, 114, 103, 99, 96][i], 0, 2 * PI);
          c.fill();
        }
        c.save();
        c.clip();
        for (let j = 0; j < 15; j++) for (let i = 0; i < 12; i++) {
          const x = i * 19 + 12, y = j * 14 + 28;
          path([[x-6,y+4],[x,y-2],[x+6,y+4]], "#172324", 6);
          path([[x-6,y],[x,y-5],[x+6,y]], "#687270", 2);
        }
        c.fillStyle = "#253033";
        c.fillRect(31, 104, 194, 46);
        words("JKT   •   1987", 137, 29, "#99a09a");
        c.restore();
        for (let j = 0; j < 680; j++) {
          const a = wear() * PI * 2, radius = 120 * wear();
          c.fillStyle = j % 3 ? "#1d211e81" : "#8157427e";
          c.fillRect(128 + radius * Math.cos(a), 128 + radius * Math.sin(a), 3, 4);
        }
      }
      if (k === 19) {
        // A handbill from before the evacuation. No modern devices still work.
        c.fillStyle = "#d0c3a2";
        c.fillRect(0, 0, 256, 256);
        c.fillStyle = "#712925";
        c.fillRect(7, 8, 242, 44);
        words("MISSING", 44, 41, "#f5eacd");
        c.fillStyle = "#8b877b";
        c.fillRect(17, 61, 94, 101);
        const oval = (x,y,w,h,color) => {
          c.fillStyle = color;
          c.beginPath();
          c.ellipse(x,y,w,h,0,0,PI*2);
          c.fill();
        };
        oval(63, 111, 31, 43, "#252320");
        oval(61, 105, 21, 26, "#bab09a");
        path([[32,102],[56,71],[82,72],[90,104],[58,87]], "#252320");
        for (let x of [51,69]) oval(x, 104, 5, 2, "#322f2b");
        path([[54,117],[61,118],[68,116]], "#4f4238", 2);
        path([[26,162],[33,139],[60,130],[94,138],[101,162]], "#333c3b");
        c.fillStyle = "#272c28";
        c.font = "bold 30px Arial";
        c.fillText("AYU, 28", 179, 92, 117);
        c.font = "bold 19px Arial";
        c.fillText("LAST SEEN", 179, 120, 115);
        c.fillText("AT GAMBIR", 179, 144, 116);
        words("Ayu, I still wait for you", 192, 22, "#312a25");
        words("at the night train.", 218, 21, "#312a25");
        for (let i = 0; i < 32; i++) c.clearRect(wear() * 256, 249 - wear() * 20, 15, 32);
        for (let i = 0; i < 450; i++) {
          c.fillStyle = "#4531264f";
          c.fillRect(wear() * 256, wear() * 256, 3, 6);
        }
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
          1 - (offset + cellH * (0.988 - 0.976 * uv.getY(i))) / size,
        );
      cards.push(geo);
    }
  });
  // Crop out the wipers for side glass.
  const sideGlass = cards[11].clone(), uv = sideGlass.attributes.uv;
  for (let i = 0; i < uv.count; i++) uv.setY(i, 0.5 - (0.5 - uv.getY(i)) * 0.51);
  cards.push(sideGlass);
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
function curbDetails(root, x, z, id, type) {
  for (let i = 0; i < 4; i++) {
    const p = group(root, x, 0, z);
    p.rotation.y = (i * PI) / 2;
    const s = (id + i) % 2 ? 1 : -1;
    if (i === (x > 0 ? 3 : 1)) {
      const lane = (id * 7) % 13 - 6;
      groundArt(p, 18, lane, 0.017, 17.51, 1.04, 1.04, 0.29 * id);
      if (id % 6 === 3 || (x === 20 && z === 140)) {
        card(p, 19, -s * 3.12, 1.64, 12.316, 0.61, 0.83).rotation.z = 0.067;
      }
    }
    if ((id + i) % 3 !== 0) {
      card(p, (id + i) % 4 ? 4 : 5, s * 5.9, 1.98, 12.31, 1.37, 1.61).rotation.z = s * 0.09;
      if ((id + i) % 4 !== 1) card(p, 6, s * 5.05, 1.19, 12.34, 2.05, 1.58);
    }
    if(type===3||type===5||(type===1&&(id+i)%3===1)){
    const q = group(p, -s * 8.6, 3.34, 12.57);
    box(q, 0x777d78, 0, 0, 0, 1.38, 0.86, 0.65);
    card(q, 15, -0.07, 0, 0.34, 1.14, 0.73);
    box(q, 0x343739, s * 0.76, -1.41, -0.19, 0.085, 3.4, 0.08);
    }
    for (let a of [-1, 1]) {
      const length = 0.78 + grain() * 1.88;
      if(type===3||((type===0||type===4)&&a===s)||(id+i+3*a)%7===0)card(p, 1, 9.78 * a, 5 - length * 0.5, 12.41, 4.7, length);
      card(p, 2, a * 9.73, 0.54, 12.62, 4.2, 0.87, 0.08);
      if(type===3||type===4||a===s)card(p, 2, a * 9.14, 0.47, 12.89, 3, 0.65, -0.15);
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

// Distinct lived-in upper floors along the street. Everything is merged into
// the existing block. No balconies above open roofs or across ladder paths.
function boardingHouse(root, x, z, h) {
  const id = lot(x, z);
  if (h > 30 && Math.abs(x) > 20) return;
  const corner = group(root, x, 0, z);
  corner.rotation.y = x > 0 ? -PI / 2 : PI / 2;
  const side = x > 0 ? -1 : 1;
  const q = group(corner, side * (4.6 + (id % 4)), 6.78, 12.59);
  const shade = [0x764942, 0x335959, 0x665645, 0x315067][id % 4];
  box(q, 0x5d635f, 0, 0, 0, 6.54, 0.18, 1.28);
  box(q, 0x252e2e, 0, 0.45, 0.61, 6.46, 0.71, 0.065);
  box(q, 0x777d77, 0, 0.96, 0.625, 6.52, 0.058, 0.079);
  for (let k = -2; k <= 2; k++) {
    box(q, 0x343939, k * 1.6, 0.49, 0.64, 0.054, 0.986, 0.081);
  }
  for (const s of [-1, 1]) {
    box(q, 0x413d39, s * 3.18, 1.23, 0.24, 0.055, 2.52, 0.053);
    box(q, 0x303637, s * 3.17, 0.54, 0, 0.06, 0.91, 1.21);
  }
  box(q, shade, 0, 2.52, 0.19, 6.74, 0.066, 1.91).rotation.x = 0.193;
  box(q, shade, 0, 2.22, 1.131, 6.76, 0.24, 0.065);
  if (id % 3 !== 1 || Math.abs(x) === 20) {
    card(q, 17, 0, 1.47, 0.252, 6.36, 1.42);
  } else {
    box(q, 0x606666, -1.48, 0.98, 0.028, 1.4, 0.99, 0.82);
    card(q, 15, -1.48, 0.98, 0.445, 1.29, 0.88);
  }
}
