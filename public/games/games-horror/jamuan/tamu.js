/* JAMUAN - tubuh para tamu: kepala dipahat lewat kode, lengan memakai IK, semua digambar sebagai instans */
'use strict';
const KEPALA = (() => {
  const HW = .0745, HH = .118, HD = .094, YM = -.0585; /* YM = tinggi garis mulut */
  /* titik permukaan kepala untuk bujur (0 = depan) dan tinggi ternormal */
  function titik(lon, yn, o) {
    const r = Math.pow(Math.max(0, 1 - Math.pow(Math.abs(yn), 2.35)), 1 / 2.15), s = Math.sin(lon), c = Math.cos(lon);
    let x = s * r * HW, y = yn * HH, z = c * r * HD;
    const bawah = halus(.05, 1, -yn), dep = halus(-.012, .045, z);
    x *= 1 - .27 * bawah; if (z < 0) z *= 1 - .30 * bawah + .06 * halus(0, .8, yn); else z *= .93 - .02 * bawah;
    const ax = Math.abs(x); let d = 0, k = 0;
    d += .0105 * gaus(y - .036, .0105) * gaus(ax - .026, .024);              /* tulang alis */
    k = gaus(ax - .0315, .0165) * gaus(y - .0095, .0115); d -= .0165 * k;    /* rongga mata */
    d -= .0062 * gaus(x, .0075) * gaus(y - .0365, .011);
    d -= .004 * gaus(ax - .014, .007) * gaus(y - .012, .012);                /* sudut dalam mata */
    const hy = jepit((.026 - y) / .054); if (y < .03 && y > -.045) d += (.006 + .0205 * hy) * gaus(x, .0062 + .0038 * hy) * (1 - halus(-.027, -.0375, y)); /* batang hidung */
    d += .0095 * gaus(ax - .0115, .0055) * gaus(y + .0275, .0062);           /* cuping */
    d += .0062 * gaus(ax - .047, .016) * gaus(y + .012, .015);               /* tulang pipi */
    d -= .0075 * gaus(ax - .041, .014) * gaus(y + .05, .018);                /* pipi cekung */
    d -= .0026 * gaus(x, .0042) * gaus(y + .0435, .006);                     /* alur bibir atas */
    d += .0050 * gaus(x, .0165) * gaus(y - YM - .0056, .0042);                /* bibir atas */
    d += .0058 * gaus(x, .0142) * gaus(y - YM + .0062, .0046);               /* bibir bawah */
    d -= .0052 * gaus(x, .024) * gaus(y - YM, .0024);                        /* garis mulut */
    d -= .0045 * gaus(x, .017) * gaus(y + .078, .006);                       /* lekuk dagu */
    d += .0125 * gaus(x, .018) * gaus(y + .094, .012);                       /* dagu */
    d += .004 * gaus(ax - .046, .012) * gaus(y + .078, .014);                /* sudut rahang */
    z += d * dep; x += Math.sign(x) * (-.0045 * gaus(ax - .066, .012) * gaus(y - .035, .02)) * dep;
    o.x = x; o.y = y; o.z = z; o.rongga = k * dep; o.dep = dep; return o;
  }
  const T = {};
  const pMata = titik(Math.asin(.0315 / HW) * 1.02, .0095 / HH, T); const MATA = { x: .0315, y: .0095, z: pMata.z - .0068, r: .0136 };
  /* baris dan kolom dipadatkan di wajah */
  function baris(n) { const w = y => 1 + 2.6 * gaus(y + .5, .16) + 1.7 * gaus(y - .1, .16) + .8 * gaus(y + .2, .2); const N = 2000, cum = [0]; for (let i = 1; i <= N; i++) cum.push(cum[i - 1] + w(1 - 2 * (i - .5) / N)); const out = []; let j = 0; for (let i = 0; i <= n; i++) { const s = cum[N] * i / n; while (j < N && cum[j] < s) j++; out.push(1 - 2 * j / N); } return out; }
  function kolom(n) { const out = []; for (let i = 0; i < n; i++) { const u = -1 + 2 * i / n; out.push(PI * Math.sign(u) * Math.pow(Math.abs(u), 1.62)); } return out; }

  function kepala(nb, nk) {
    const yb = baris(nb), lk = kolom(nk), ym = YM / HH, pos = [], rah = [], sen = [], dal = [], war = [], rows = [];
    let im = 0; for (let i = 0; i < yb.length; i++) if (Math.abs(yb[i] - ym) < Math.abs(yb[im] - ym)) im = i; yb[im] = ym;
    const p = {};
    const tambah = (y, jenis) => { rows.push(pos.length / 3); for (const l of lk) {
      titik(l, y, p); const ax = Math.abs(p.x), mm = p.dep * (1 - halus(.0205, .0265, ax)); const sisi = halus(-.026, -.075, p.y) * halus(-.03, .03, p.z);
      let w = p.y < YM - .0001 ? campur(sisi, 1, mm * halus(0, .001, YM - p.y)) : sisi * halus(.03, .05, ax) * (1 - mm); let dl = -1, z = p.z, yy = p.y;
      if (jenis) { const tw = [0, .3, .7, 1][jenis - 1]; w = campur(sisi, tw, mm); dl = mm > .02 ? tw : -1; z -= [0, .011, .02, 0][jenis - 1] * mm; }
      w *= p.dep * (1 - .25 * halus(-.085, -.118, p.y));
      pos.push(p.x, yy, z); rah.push(w); dal.push(dl);
      /* senyum: sudut mulut naik dan melebar, pipi terdorong */
      const g1 = gaus(ax - .024, .0125) * gaus(p.y - YM, .012) * p.dep, g2 = gaus(ax - .04, .014) * gaus(p.y + .03, .014) * p.dep, lb = gaus(p.y - YM, .009) * p.dep * jepit(ax / .024);
      sen.push(Math.sign(p.x) * (.0135 * g1 + .006 * lb + .002 * g2), .0125 * g1 + .0045 * g2, .0035 * g2 - .004 * g1);
      /* warna: pengali kulit */
      const bib = gaus(p.x, .0175) * (gaus(p.y - YM - .0052, .0042) + gaus(p.y - YM + .006, .0052)) * p.dep; const rg = p.rongga; const cek = gaus(ax - .043, .016) * gaus(p.y + .05, .02) * p.dep; const bawahDagu = halus(-.085, -.112, p.y) * .5; const gelap = 1 - .46 * rg - .16 * cek - bawahDagu - .22 * gaus(ax - .0115, .004) * gaus(p.y + .0345, .003) * p.dep;
      const b = jepit(bib); war.push(gelap * (1 - .20 * b), gelap * (1 - .43 * b - .07 * rg), gelap * (1 - .42 * b - .06 * rg));
    } };
    for (let i = 0; i < yb.length; i++) { if (i === im) for (let j = 1; j <= 4; j++) tambah(ym, j); else tambah(yb[i], 0); }
    const idx = [], n = lk.length;
    for (let i = 0; i < rows.length - 1; i++) for (let j = 0; j < n; j++) { const a = rows[i] + j, b = rows[i] + (j + 1) % n, c = rows[i + 1] + j, d = rows[i + 1] + (j + 1) % n; idx.push(a, c, b, b, c, d); }
    /* leher dan telinga */
    const tempel = (g, bw) => { const o = pos.length / 3, P = g.attributes.position; for (let i = 0; i < P.count; i++) { pos.push(P.getX(i), P.getY(i), P.getZ(i)); rah.push(0); sen.push(0, 0, 0); dal.push(-1); const k = bw(P.getX(i), P.getY(i), P.getZ(i)); war.push(k, k * .97, k * .95); } for (let i = 0; i < g.index.count; i++) idx.push(g.index.array[i] + o); };
    const sg = nk > 40 ? 16 : 9;
    tempel(cincinGeo([{ y: -.235, w: .066, d: .06, z: -.03 }, { y: -.20, w: .054, d: .053, z: -.026 }, { y: -.15, w: .047, d: .049, z: -.022 }, { y: -.09, w: .048, d: .052, z: -.018 }, { y: -.03, w: .05, d: .055, z: -.015 }], sg, false), (x, y) => 1 - .5 * halus(-.13, -.07, y));
    for (const s of [-1, 1]) { const e = new THREE.SphereGeometry(1, nk > 40 ? 10 : 6, nk > 40 ? 8 : 5); e.scale(.0065, .031, .019); e.rotateY(s * .5); e.rotateX(-.12); e.translate(s * .0765, -.004, -.006); tempel(e, (x, y, z) => .72 + .28 * halus(.0, .02, Math.abs(y + .004))); }
    const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3)); g.setAttribute('color', new THREE.Float32BufferAttribute(war, 3)); g.setAttribute('aRahang', new THREE.Float32BufferAttribute(rah, 1)); g.setAttribute('aSenyum', new THREE.Float32BufferAttribute(sen, 3)); g.setAttribute('aDalam', new THREE.Float32BufferAttribute(dal, 1)); g.setIndex(idx); g.computeVertexNormals();
    return g;
  }

  /* rambut: kulit kedua di atas kepala, bagian tanpa rambut ditarik ke dalam */
  function rambut(jenis, nb = 30, nk = 40) {
    const pos = [], war = [], idx = [], p = {}, r = pengacak(jenis.length * 77 + 5);
    const garis = { pendek: [.074, .010, -.058], sanggul: [.077, .016, -.07], panjang: [.075, .006, -.09], jarang: [.092, .024, -.05] }[jenis], tebal = { pendek: .0115, sanggul: .0085, panjang: .0125, jarang: .0045 }[jenis];
    for (let i = 0; i <= nb; i++) for (let j = 0; j < nk; j++) {
      const yn = 1 - 2 * i / nb, lon = -PI + TAU * j / nk; titik(lon, yn, p); const a = Math.abs(lon) / PI; /* 0 depan, 1 belakang */
      let batas = a < .42 ? campur(garis[0], garis[1], halus(.16, .42, a)) : campur(garis[1], garis[2], halus(.42, .68, a)); batas += Math.sin(lon * 13) * .0018 - (a < .2 ? .006 * halus(.07, .2, a) : 0);
      const m = halus(-.006, .007, p.y - batas), n = Math.hypot(p.x, p.y, p.z) || 1, t = campur(-.012, tebal * (1 + .18 * Math.sin(lon * 21 + yn * 6)), m); pos.push(p.x + p.x / n * t, p.y + p.y / n * t, p.z + p.z / n * t); const k = .75 + .25 * Math.sin(lon * 23 + yn * 3) * (.6 + .4 * r()); war.push(k, k, k);
    }
    for (let i = 0; i < nb; i++) for (let j = 0; j < nk; j++) { const a = i * nk + j, b = i * nk + (j + 1) % nk, c = a + nk, d = b + nk; idx.push(a, c, b, b, c, d); }
    const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3)); g.setAttribute('color', new THREE.Float32BufferAttribute(war, 3)); g.setIndex(idx); g.computeVertexNormals();
    const bagian = [g];
    if (jenis === 'sanggul') { const s = new THREE.SphereGeometry(.043, 14, 10); s.scale(1.12, .92, .78); s.translate(0, .012, -.116); warnaiGeo(s, .8, .8, .8); s.deleteAttribute('uv'); bagian.push(s); const t = new THREE.CylinderGeometry(.0025, .0025, .12, 5); t.rotateZ(1.2); t.translate(0, .02, -.135); warnaiGeo(t, 4.2, 3.1, 1.2); t.deleteAttribute('uv'); bagian.push(t); }
    if (jenis === 'panjang') { const P = [], C = [], I = [], nb2 = 12, nk2 = 26; for (let i = 0; i <= nb2; i++) for (let j = 0; j <= nk2; j++) { const v = i / nb2, u = -1 + 2 * j / nk2, a = PI + u * 1.92, y = campur(.045, -.285, v), rx = .086 + .012 * Math.sin(v * 3) + .006 * Math.sin(u * 31), rz = .106 - .03 * v + .004 * Math.sin(u * 27); P.push(Math.sin(a) * rx, y - (1 - Math.abs(u)) * .0 + Math.sin(u * 40) * .008 * v, Math.cos(a) * rz - .012 * v); const k = .7 + .3 * Math.sin(u * 37); C.push(k, k, k); } for (let i = 0; i < nb2; i++) for (let j = 0; j < nk2; j++) { const a = i * (nk2 + 1) + j, b = a + 1, c = a + nk2 + 1, d = c + 1; I.push(a, c, b, b, c, d, a, b, c, b, d, c); } const s = new THREE.BufferGeometry(); s.setAttribute('position', new THREE.Float32BufferAttribute(P, 3)); s.setAttribute('color', new THREE.Float32BufferAttribute(C, 3)); s.setIndex(I); s.computeVertexNormals(); const N = s.attributes.normal, Q = s.attributes.position; for (let i = 0; i < N.count; i++) { const l = Math.hypot(Q.getX(i), Q.getZ(i)) || 1; N.setXYZ(i, Q.getX(i) / l, .15, Q.getZ(i) / l); } bagian.push(s); }
    return gabungGeo(bagian);
  }
  return { kepala, rambut, MATA, YM };
})();

/* ---------- Geometri tubuh ---------- */
const TUBUH = (() => {
  const badan = () => cincinGeo([{ y: -.125, w: .170, d: .131 }, { y: -.05, w: .176, d: .137 }, { y: 0, w: .170, d: .131 }, { y: .1, w: .15, d: .116 }, { y: .2, w: .152, d: .114, z: .004 }, { y: .3, w: .17, d: .118, z: .006 }, { y: .37, w: .188, d: .114, z: .002, e: .9 }, { y: .42, w: .186, d: .1, z: -.006, e: .88 }, { y: .452, w: .15, d: .086, z: -.012, e: .95 }, { y: .487, w: .082, d: .069, z: -.016 }, { y: .5, w: .067, d: .062, z: -.018 }], 20, true);
  /* ruas lengan: sendi di titik nol, memanjang ke -Y sepanjang 1 satuan panjang L */
  const ruas = (L, r0, r1, seg = 10) => { const c = []; for (let i = 0; i <= 3; i++) { const a = i / 3 * PI / 2; c.push({ y: r0 * Math.cos(a), w: r0 * Math.sin(a) + .0005, d: r0 * Math.sin(a) + .0005 }); } c.push({ y: -L * .5, w: campur(r0, r1, .4), d: campur(r0, r1, .4) }); c.push({ y: -L, w: r1, d: r1 }); for (let i = 1; i <= 2; i++) { const a = i / 2 * PI / 2; c.push({ y: -L - r1 * Math.sin(a) * .8, w: r1 * Math.cos(a) + .0005, d: r1 * Math.cos(a) + .0005 }); } return cincinGeo(c.reverse(), seg, false); };
  /* tangan: jari ke arah -Y, telapak menghadap +Z, s = sisi ibu jari */
  function tangan(s, panjang = 1, seg = 6) {
    const b = []; const p = new THREE.SphereGeometry(1, 10, 8); p.scale(.0245, .036, .0125); p.translate(0, -.034, 0); b.push(p);
    const pg = cincinGeo([{ y: -.025, w: .021, d: .012 }, { y: .012, w: .0205, d: .0165 }], 10, false); b.push(pg);
    const jari = (x, y, l, r, mir, tekuk) => { let a = new THREE.Vector3(x, y, 0), d = new THREE.Vector3(mir, -1, 0).normalize(); for (let k = 0; k < 3; k++) { const L = l * [.44, .32, .28][k], g = cincinGeo([{ y: 0, w: r, d: r }, { y: L, w: r * .9, d: r * .9 }].map(c => ({ ...c })), seg, true); const q = new Q4().setFromUnitVectors(new V3(0, 1, 0), d); g.applyQuaternion(q); g.translate(a.x, a.y, a.z); b.push(g); const s2 = new THREE.SphereGeometry(r * 1.02, seg, 4); s2.translate(a.x, a.y, a.z); b.push(s2); a = a.clone().addScaledVector(d, L); d = d.clone().applyAxisAngle(new V3(1, 0, 0), -tekuk).normalize(); r *= .92; } const u = new THREE.SphereGeometry(r, seg, 4); u.translate(a.x, a.y, a.z); b.push(u); };
    jari(-.0175, -.062, .05 * panjang, .0058, -.1, .22); jari(-.006, -.067, .058 * panjang, .0062, -.03, .2); jari(.006, -.066, .055 * panjang, .006, .03, .22); jari(.0172, -.06, .044 * panjang, .0053, .12, .26); 
    const o = b.length; jari(-s * .021, -.022, .046 * panjang, .0068, -s * .75, .12);
    const g = gabungGeo(b.map(q => { q.deleteAttribute('uv'); return q; })); g.computeVertexNormals(); return g;
  }
  /* sarung sebatas betis dan dua kaki telanjang. Kaki yang masih hidup menapak, yang mati menggantung. */
  const KULIT = [2.7, 2.35, 2.05];
  function telapak(s, x, y, z, miring) { const b = []; const k = new THREE.SphereGeometry(1, 10, 7); k.scale(.036, .026, .088); k.translate(0, -.012, .045); b.push(k); const t = new THREE.SphereGeometry(1, 8, 6); t.scale(.029, .034, .034); t.translate(0, .002, -.022); b.push(t); for (let i = 0; i < 5; i++) { const j = new THREE.SphereGeometry(1, 6, 5), r = i ? .0088 - i * .0006 : .0125; j.scale(r, r * .9, r * 1.7); j.translate(-s * (.026 - i * .0125), -.018, .132 - i * .006 - (i > 2 ? .008 : 0)); b.push(j); } const g = gabungGeo(b); g.rotateX(miring); g.translate(x, y, z); return warnaiGeo(g, ...KULIT); }
  function kakiDuduk(hidup) {
    const pt = o => warnaiGeo(o, 1, 1, 1), g = [], L = hidup ? .455 : .315;
    const p = cincinGeo([{ y: -.06, w: .158, d: .092 }, { y: .1, w: .166, d: .096 }, { y: .3, w: .152, d: .074 }, { y: .42, w: .145, d: .068 }, { y: .468, w: .128, d: .05 }], 18, true); p.rotateX(PI / 2); g.push(pt(p));
    const r = cincinGeo([{ y: -.235, w: .127, d: .062, z: .006 }, { y: -.225, w: .133, d: .068, z: .006 }, { y: -.1, w: .136, d: .070 }, { y: .0, w: .143, d: .070 }, { y: .052, w: .125, d: .05 }], 18, true); r.translate(0, 0, .405); g.push(pt(r));
    for (const s of [-1, 1]) { const b = cincinGeo([{ y: -L, w: .025, d: .028 }, { y: -L * .72, w: .030, d: .036, z: -.006 }, { y: -.17, w: .046, d: .05, z: -.008 }], 10, false); b.translate(s * .07, 0, .41); g.push(warnaiGeo(b, ...KULIT)); g.push(telapak(s, s * .072, -L - .006, .412, hidup ? 0 : .85)); }
    return gabungGeo(g); }
  function kakiDiri() { const p = cincinGeo([{ y: -.80, w: .118, d: .085 }, { y: -.6, w: .124, d: .095 }, { y: -.25, w: .148, d: .113 }, { y: -.10, w: .154, d: .117 }, { y: 0, w: .146, d: .108 }, { y: .05, w: .13, d: .10 }], 16, true); warnaiGeo(p, 1, 1, 1); const g = [p]; for (const s of [-1, 1]) g.push(telapak(s, s * .062, -.888, .0, 0)); return gabungGeo(g); }
  const kelopak = () => { const g = new THREE.SphereGeometry(KEPALA.MATA.r * 1.085, 14, 7, 0, TAU, 0, PI / 2); return g; };
  const bola = () => { const g = new THREE.SphereGeometry(KEPALA.MATA.r, 16, 14); g.rotateX(PI / 2); return g; };
  return { badan, ruas, tangan, kakiDuduk, kakiDiri, kelopak, bola, LA: .275, LB: .25 };
})();

/* ---------- Bahan ---------- */
const uWajah = { uMati: { value: 1 }, uWaktu: { value: 0 } };
function bahanWajah() {
  const m = new THREE.MeshPhongMaterial({ vertexColors: true, shininess: 22, specular: 0x3a3026 });
  m.onBeforeCompile = s => {
    s.vertexShader = s.vertexShader.replace('#include <common>', `#include <common>
      attribute float aRahang; attribute vec3 aSenyum; attribute float aDalam; attribute vec4 iMuka; varying vec3 vLok; varying vec4 vMuka; varying float vDalam;`)
      .replace('#include <begin_vertex>', `#include <begin_vertex>
      vLok = position; vMuka = iMuka; vDalam = aDalam;
      float b1 = fract(iMuka.z*7.13)-.5, b2 = fract(iMuka.z*3.71)-.5, b3 = fract(iMuka.z*11.9)-.5, b4 = fract(iMuka.z*5.37)-.5;
      transformed.y -= aRahang*iMuka.x*.030; transformed.z -= aRahang*iMuka.x*.011;
      transformed += aSenyum*iMuka.y;
      float bw = smoothstep(.02,-.10,position.y), dp = smoothstep(.0,.06,position.z);
      transformed.x *= 1.0 + b1*.20*bw + b4*.05; 
      transformed.z += dp*(b2*.012*exp(-pow((position.y+.022)/.02,2.)-pow(position.x/.012,2.)) + b3*.010*exp(-pow((position.y+.094)/.016,2.)));
      transformed.y += b3*.012*bw*step(-.125,position.y);`);
    s.fragmentShader = s.fragmentShader.replace('#include <common>', `#include <common>
      varying vec3 vLok; varying vec4 vMuka; varying float vDalam;
      float h31(vec3 p){ p=fract(p*vec3(127.1,311.7,74.7)); p+=dot(p,p.yzx+33.3); return fract((p.x+p.y)*p.z); }
      float n3(vec3 p){ vec3 i=floor(p), f=fract(p); f=f*f*(3.-2.*f); return mix(mix(mix(h31(i),h31(i+vec3(1,0,0)),f.x),mix(h31(i+vec3(0,1,0)),h31(i+vec3(1,1,0)),f.x),f.y),mix(mix(h31(i+vec3(0,0,1)),h31(i+vec3(1,0,1)),f.x),mix(h31(i+vec3(0,1,1)),h31(i+vec3(1,1,1)),f.x),f.y),f.z); }`)
      .replace('#include <color_fragment>', `#include <color_fragment>
      vec3 q = vLok; float ax = abs(q.x); float dpn = step(.02,q.z);
      float sd = vMuka.z*40.;
      float bn = n3(q*55.+sd), hl = n3(q*260.+sd);
      diffuseColor.rgb *= .84 + .24*bn + .10*hl;
      /* alis */
      float ya = .0335 + .0042*sin(ax*85.-1.0) + (fract(vMuka.z*9.7)-.5)*.006; float al = smoothstep(.0052,.0018,abs(q.y-ya))*smoothstep(.0085,.013,ax)*smoothstep(.052,.040,ax)*dpn; al *= .55+.45*n3(vec3(q.x*620.,q.y*150.,sd));
      diffuseColor.rgb = mix(diffuseColor.rgb, vec3(.030,.022,.018), al*.86);
      /* lingkar mata */
      vec2 em = vec2((ax-.0315)/.0215,(q.y-.0068)/.0155); float lm = exp(-dot(em,em)*1.6)*dpn; diffuseColor.rgb *= mix(vec3(1.), vec3(.50,.38,.36), lm*(.55+.35*vMuka.w));
      /* kerut usia dan garis senyum */
      float kr = smoothstep(.35,.9,fract(vMuka.z*2.3)); float gr = (.5+.5*sin(q.y*900.+n3(q*70.)*7.))*smoothstep(.045,.07,q.y)*dpn*kr; diffuseColor.rgb *= 1.-.20*gr;
      float gs = exp(-pow((ax-.0245-(q.y+.045)*-.55)/.0028,2.))*smoothstep(-.068,-.05,q.y)*smoothstep(-.018,-.034,q.y)*dpn; diffuseColor.rgb *= 1.-(.16+.34*clamp(vMuka.y,0.,1.4))*gs;
      /* kulit yang sudah lama tidak dialiri darah: pucat, berbercak */
      float bc = smoothstep(.52,.80,n3(q*38.+sd*2.)); float lum = dot(diffuseColor.rgb,vec3(.3,.55,.15));
      vec3 pc = mix(vec3(lum)*vec3(1.04,1.03,.98), vec3(lum)*vec3(.70,.66,.72), bc*.75); diffuseColor.rgb = mix(diffuseColor.rgb, pc, vMuka.w*.62);
      /* rongga mulut dan gigi */
      if (vDalam > -.02) { float t = clamp(vDalam,0.,1.); float dl = t*vMuka.x*.030; float ad = smoothstep(.0,.10,vMuka.x); float gg = step(dl,.0098)*smoothstep(.0215,.019,ax)*(.72+.28*smoothstep(.0,.0009,abs(fract(q.x/.0072+.5)-.5)*.0072)); vec3 mg = mix(vec3(.022,.006,.006), vec3(.70,.62,.47), gg*(1.-.4*vMuka.w)); diffuseColor.rgb = mix(diffuseColor.rgb*.35, mg, ad*smoothstep(-.02,.03,vDalam)*smoothstep(1.02,.93,t)); }`);
  };
  m.customProgramCacheKey = () => 'wajah1';
  return m;
}

function bahanRambut() {
  const m = new THREE.MeshPhongMaterial({ vertexColors: true, shininess: 26, specular: 0x40382f, side: THREE.DoubleSide });
  m.onBeforeCompile = s => { s.vertexShader = s.vertexShader.replace('#include <common>', '#include <common>\nvarying vec3 vR;').replace('#include <begin_vertex>', '#include <begin_vertex>\nvR=position;');
    s.fragmentShader = s.fragmentShader.replace('#include <common>', `#include <common>\nvarying vec3 vR; float hr(vec2 p){ p=fract(p*vec2(123.34,456.21)); p+=dot(p,p+45.32); return fract(p.x*p.y); } float nr(vec2 p){ vec2 i=floor(p),f=fract(p); f=f*f*(3.-2.*f); return mix(mix(hr(i),hr(i+vec2(1,0)),f.x),mix(hr(i+vec2(0,1)),hr(i+vec2(1,1)),f.x),f.y); }`)
      .replace('#include <color_fragment>', `#include <color_fragment>\nfloat an=atan(vR.x,vR.z+.01); float hh=nr(vec2(an*46.,vR.y*22.+an*3.))*.6+nr(vec2(an*120.,vR.y*30.))*.5; diffuseColor.rgb*=.45+1.0*hh;`)
      .replace('#include <specularmap_fragment>', `#include <specularmap_fragment>\nspecularStrength*=.35+1.3*nr(vec2(atan(vR.x,vR.z+.01)*90.,vR.y*14.));`); };
  m.customProgramCacheKey = () => 'rambut1'; return m;
}

/* ---------- Kerumunan ---------- */
const JML = 40;
class Kerumunan {
  constructor(adegan, mutu = 1) {
    this.g = new THREE.Group(); adegan.add(this.g); this.tamu = []; this.mesh = {}; this.akhir = false; this.waktu = 0; this.mutu = mutu;
    this.targetPemain = new V3(0, 1.16, 8.6);
    const M = this.mesh, batik = TEKSTUR.batik(), polos = TEKSTUR.kainPolos();
    const bKulit = new THREE.MeshPhongMaterial({ shininess: 14, specular: 0x2a221a }), bKain = new THREE.MeshLambertMaterial({ map: batik }), bPolos = new THREE.MeshLambertMaterial({ map: polos }), bRambut = bahanRambut();
    this.bahan = { bKulit, bKain, bPolos, bRambut, wajah: bahanWajah() };
    const buatM = (nama, geo, bahan, n, bayang = true) => { const m = new THREE.InstancedMesh(geo, bahan, n); m.instanceMatrix.setUsage(THREE.DynamicDrawUsage); m.instanceColor = new THREE.InstancedBufferAttribute(new Float32Array(n * 3).fill(1), 3); m.instanceColor.setUsage(THREE.DynamicDrawUsage); m.frustumCulled = false; m.castShadow = bayang; m.receiveShadow = false; m._n = 0; m._h = 0; m.count = 0; const diri = this; m.onBeforeShadow = function () { this._c = this.count; if (diri.akhir) this.count = this._h; }; m.onAfterShadow = function () { this.count = this._c; }; this.g.add(m); M[nama] = m; return m; };
    const muka = (g, n) => { const a = new THREE.InstancedBufferAttribute(new Float32Array(n * 4), 4); a.setUsage(THREE.DynamicDrawUsage); g.setAttribute('iMuka', a); return g; };
    const d = mutu >= 1 ? [58, 60] : [44, 44];
    buatM('dekat', muka(KEPALA.kepala(d[0], d[1]), JML), this.bahan.wajah, JML); buatM('jauh', muka(KEPALA.kepala(32, 30), JML), this.bahan.wajah, JML);
    for (const j of ['pendek', 'sanggul', 'panjang', 'jarang']) buatM('r_' + j, KEPALA.rambut(j), bRambut, JML);
    const bMata = (t, mati) => new THREE.MeshPhongMaterial({ map: t, shininess: mati ? 40 : 120, specular: mati ? 0x555555 : 0xbbbbbb, emissive: 0xffffff, emissiveMap: t, emissiveIntensity: mati ? .22 : .16 });
    buatM('mataHidup', TUBUH.bola(), bMata(TEKSTUR.mata(false), false), JML * 2, false); buatM('mataMati', TUBUH.bola(), bMata(TEKSTUR.mata(true), true), JML * 2, false);
    buatM('kelopak', TUBUH.kelopak(), new THREE.MeshLambertMaterial({ side: THREE.DoubleSide }), JML * 4, false);
    buatM('badan', TUBUH.badan(), bKain, JML); buatM('lengan', TUBUH.ruas(TUBUH.LA, .056, .043), bKain, JML * 2); buatM('hasta', TUBUH.ruas(TUBUH.LB, .042, .031), bKain, JML * 2);
    buatM('tanganKi', TUBUH.tangan(1, 1, mutu >= 1 ? 6 : 4), bKulit, JML); buatM('tanganKa', TUBUH.tangan(-1, 1, mutu >= 1 ? 6 : 4), bKulit, JML);
    const bKaki = new THREE.MeshLambertMaterial({ map: polos, vertexColors: true }); buatM('kakiDuduk', TUBUH.kakiDuduk(false), bKaki, JML); buatM('kakiHidup', TUBUH.kakiDuduk(true), bKaki, 6); buatM('kakiDiri', TUBUH.kakiDiri(), bKaki, JML);
    this._siapkanTamu();
    const g = new THREE.TorusGeometry(.0285, .0034, 6, 20); g.rotateX(PI / 2); this.gelang = new THREE.Mesh(g, new THREE.MeshPhongMaterial({ color: 0xc01414, emissive: 0x3a0202, shininess: 10 })); this.gelang.matrixAutoUpdate = false; this.g.add(this.gelang);
  }
  _siapkanTamu() {
    const r = pengacak(4141), kulit = [[.62, .39, .25], [.55, .33, .20], [.70, .46, .31], [.48, .28, .17], [.66, .43, .28], [.74, .51, .36]], kain = [[.23, .30, .42], [.46, .28, .16], [.44, .17, .16], [.34, .37, .22], [.22, .37, .36], [.62, .44, .18], [.74, .66, .5], [.38, .35, .33], [.52, .34, .36], [.30, .22, .30]], bawah = [[.20, .14, .10], [.26, .18, .12], [.13, .12, .14], [.30, .22, .15]];
    const kursi = []; for (let k = 0; k < 20; k++) for (const s of [1, -1]) kursi.push({ s, k });
    /* urutan instans: yang hidup selalu paling depan supaya bayangan akhir bisa dipilih */
    const khusus = { wirya: [1, 1], tari: [-1, 2], karsa: [1, 9], nara: [-1, 16] };
    const ambil = (s, k) => kursi.splice(kursi.findIndex(q => q.s === s && q.k === k), 1)[0];
    const urut = [['wirya', ambil(...khusus.wirya)], ['tari', ambil(...khusus.tari)], ['karsa', ambil(...khusus.karsa)], ['nara', ambil(...khusus.nara)]].concat(kursi.map(q => ['', q]));
    urut.forEach(([nama, q], i) => {
      const cewek = nama ? (nama === 'tari' || nama === 'nara') : r() < .5, tua = nama === 'karsa' ? 1 : nama === 'wirya' ? .5 : nama ? 0 : r();
      const t = { i, nama, s: q.s, k: q.k, s0: q.s, k0: q.k, hidup: !!nama, hidup0: !!nama, cewek, biji: r(), ada: true,
        kulit: kulit[r.bulat(0, 5)], kain: kain[r.bulat(0, 9)], bawah: bawah[r.bulat(0, 3)], rambut: cewek ? (r() < .55 ? 'sanggul' : 'panjang') : (tua > .75 ? 'jarang' : 'pendek'), wRambut: tua > .75 ? [.42, .41, .39] : tua > .55 ? [.12, .11, .10] : [.028, .022, .020],
        tinggi: (cewek ? .95 : 1.0) + r.antara(-.04, .045), lebar: r.antara(.93, 1.09), fase: r() * 10, irama: r.antara(3.2, 6.5), cepat: r.antara(6, 10), lambat: r.antara(-.05, .07) };
      if (nama === 'nara') Object.assign(t, { kulit: [.72, .48, .33], kain: [.80, .74, .62], rambut: 'panjang', wRambut: [.03, .024, .022], tinggi: .94, biji: .137 });
      if (nama === 'wirya') Object.assign(t, { kain: [.30, .33, .40], biji: .62, wRambut: [.20, .19, .18] });
      if (nama === 'tari') Object.assign(t, { kain: [.55, .22, .22], rambut: 'sanggul', biji: .29 });
      if (nama === 'karsa') Object.assign(t, { kain: [.45, .40, .33], biji: .95, wRambut: [.62, .61, .58] });
      Object.assign(t, { x: 0, z: 0, yaw: 0, putar: 0, tPutar: 0, mundur: 0, berdiri: 0, tBerdiri: 0, pt: .06, yt: 0, rt: 0, kx: 0, ky: .1, kr: 0, tKr: 0, rahang: 0, senyum: 0, tSenyum: 0, kedip: 0, tutup: 0, tKedip: r() * 4, R: new V3(-.15, .8, .36), L: new V3(.17, .8, .36), mx: 0, my: 0, tatap: 0, lihat: null, diam: false, beku: false, aksi: null, antre: [], gelas: 0, laju: 1, geser: new V3(), kunyah: 0, pegang: 0, pucat: 1, pecah: 0 });
      t.kepala = new V3(); this._letak(t); this.tamu.push(t);
    });
    for (const t of this.tamu) if (t.nama) this[t.nama] = t;
  }
  _letak(t) { t.x = t.s * .985; t.z = t.s ? 7.6 - t.k * .8 : 8.58; t.yaw = t.s ? -t.s * PI / 2 : PI; }
  pindahkan(t, s, k) { t.s = s; t.k = k; this._letak(t); }
  ulang() { for (const t of this.tamu) { t.s = t.s0; t.k = t.k0; this._letak(t); Object.assign(t, { ada: true, hidup: t.hidup0, tatap: 0, lihat: null, diam: false, beku: false, aksi: null, antre: [], putar: 0, tPutar: 0, mundur: 0, tBerdiri: 0, berdiri: 0, tSenyum: 0, senyum: 0, tKr: 0, kr: 0, gelas: 0, tutup: 0, pegang: 0, pecah: 0, laju: 1 }); t.geser.set(0, 0, 0); } this.akhir = false; }
  diKursi(s, k) { return this.tamu.find(t => t.ada && t.s === s && t.k === k); }
  /* minta satu tamu melakukan gerakan pada waktu tertentu */
  gerak(t, nama, t0 = this.waktu, o = {}) { t.antre.push({ nama, t0: t0 + (o.persis ? 0 : t.lambat), dur: o.dur || { suap: 1.5, minum: 1.7, tepuk: .9, tawa: 2.2, angguk: 1, tunjuk: 3 }[nama] || 9999, n: o.n || 1 }); }
  /* ---- pose ---- */
  _pose(t, dt) {
    const w = this.waktu; let a = t.aksi;
    if (t.antre.length) { for (let i = 0; i < t.antre.length; i++) if (w >= t.antre[i].t0) { const b = t.antre[i]; t.antre.splice(i--, 1); if (b.nama === 'bangun') { if (t.aksi && t.aksi.nama === 'tunduk') t.aksi = null; } else if (b.nama === 'berdiri') t.tBerdiri = 1; else if (b.nama === 'duduk') t.tBerdiri = 0; else t.aksi = b; } a = t.aksi; }
    if (a && w > a.t0 + a.dur) { t.aksi = a = null; }
    const u = a ? w - a.t0 : 0, S = Math.sin;
    t.rt = dekati(t.rt, t.rtSasar || 0, 3, dt); let pt = .06, yt = 0, rt = 0, kx = 0, ky = .16, kr = t.tKr, rh = 0, sn = t.tSenyum, laju = 7; let Rx = -.155, Ry = .795, Rz = .37, Lx = .165, Ly = .795, Lz = .37; t.pegang = 0; t.gelas = 0;
    const naik = t.berdiri; const pm = this.targetPemain;
    /* makan terus-menerus bila tidak menatap dan tidak diperintah */
    const makan = !a && !t.tatap && !t.diam && !t.beku && t.tBerdiri < .5 && this.makan;
    t.kunyah = 0;
    if (makan) { const f = ((w + t.fase) % t.irama) / t.irama; const s1 = halus(.02, .16, f) - halus(.62, .78, f), s2 = halus(.2, .38, f) - halus(.46, .6, f); Rx = campur(Rx, -.03, s1); Ry = campur(Ry, .80, s1); Rz = campur(Rz, .44, s1); Rx = campur(Rx, -.025, s2); Ry = campur(Ry, 1.045 * t.tinggi, s2); Rz = campur(Rz, .185, s2); ky = campur(.30, .12, s2); rh = .34 * halus(.27, .36, f) * (1 - halus(.42, .47, f)); if (f > .5) { rh = .12 * Math.max(0, S(w * 8.5 + t.fase)); t.kunyah = 1; } pt = .12; laju = 9; }
    if (a) switch (a.nama) {
      case 'tunduk': pt = .47; ky = .62; Rx = -.13; Ry = .70; Rz = .20; Lx = .13; Ly = .70; Lz = .20; laju = t.cepat; break;
      case 'suap': { const s = halus(.0, .35, u), m = halus(.38, .72, u) - halus(1.0, 1.3, u); Rx = campur(campur(Rx, -.02, s), -.02, m); Ry = campur(.79, 1.05 * t.tinggi, m); Rz = campur(campur(.37, .45, s), .175, m); ky = .1; rh = .6 * (halus(.5, .68, u) - halus(.86, 1.0, u)); laju = 14; break; }
      case 'minum': { const m = halus(.28, .66, u) - halus(1.15, 1.5, u), p = halus(0, .25, u) - halus(1.45, 1.68, u); Lx = campur(campur(Lx, .25, p), .045, m); Ly = campur(.80, 1.035 * t.tinggi, m); Lz = campur(campur(Lz, .42, p), .215, m); ky = campur(.1, -.22, m); t.gelas = u > .22 && u < 1.52 ? 1 : 0; laju = 14; break; }
      case 'tepuk': { const T = .9, uu = u % T, j = uu < .28 ? campur(.16, .012, halus(.10, .28, uu)) : campur(.012, .13, halus(.34, .7, uu)); const g = halus(0, .16, u) - halus(a.dur - .2, a.dur, u); Rx = campur(Rx, -j, g); Lx = campur(Lx, j, g); Ry = campur(Ry, 1.02, g); Ly = Ry; Rz = campur(Rz, .33, g); Lz = Rz; ky = .02; laju = 26; t.tangkup = g; break; }
      case 'tawa': { const g = halus(0, .2, u) * (1 - halus(a.dur - .22, a.dur, u)), o = S(u * 21); pt = .02 - .10 * g + .018 * o * g; ky = -.14 * g + .035 * o * g; rh = g * (.72 + .22 * o); sn = Math.max(sn, 1.05 * g); laju = 22; break; }
      case 'tunjuk': { const g = halus(0, .3, u) * (1 - halus(a.dur - .3, a.dur, u)); t._tunjuk = g; laju = 10; break; }
      case 'angguk': ky = .15 + .22 * Math.max(0, S(u * PI * 2)); laju = 12; break;
    }
    if (t.tBerdiri > .5) { pt = a && a.nama === 'tunduk' ? .55 : .0; const n = a && a.nama === 'tunduk'; Rx = -.215; Lx = .215; Ry = n ? .60 : .74; Ly = Ry; Rz = n ? .34 : .06; Lz = Rz; if (a && a.nama === 'tepuk') { const uu = u % .9, j = uu < .28 ? campur(.16, .012, halus(.10, .28, uu)) : campur(.012, .13, halus(.34, .7, uu)); Rx = -j; Lx = j; Ry = Ly = 1.42; Rz = Lz = .33; } laju = Math.min(laju, 12); }
    if (t.kolong) { const g = t.geser.y / t.tinggi, r = S(t.z * 7); pt = 1.12; ky = -1.05; Rx = -.20; Lx = .20; Ry = -g + .03 + Math.max(0, r) * .05; Ly = -g + .03 + Math.max(0, -r) * .05; Rz = .66 + r * .10; Lz = .66 - r * .10; laju = 14; }
    if (t.maju) { pt = t.maju; Rx = -.27; Lx = .27; Ry = Ly = .80 - t.geser.y; Rz = Lz = .50; laju = 30; }
    /* tatapan: mata dulu, baru kepala menyusul, kepala orang mati boleh berputar lebih jauh */
    const sasaran = t.tatap ? pm : t.lihat; let ex = 0, ey = .12;
    const by = t.yaw + t.putar;
    if (sasaran) { const dx = sasaran.x - t.kepala.x, dy = sasaran.y - t.kepala.y, dz = sasaran.z - t.kepala.z, dh = Math.hypot(dx, dz) || .001; let sy = sudutPendek(Math.atan2(dx, dz) - by); const mk = t.hidup ? 1.15 : 2.55; const hy = jepit(sy, -mk, mk); const sp = Math.atan2(dy, dh); if (!(a && a.nama === 'tunduk' && !t.tatapSaatTunduk)) { kx = hy * (t.hidup ? .85 : 1); ky = -sp * .9 - (a && a.nama === 'tunduk' ? .47 : pt); yt = jepit(sy, -.5, .5) * .32; } ex = jepit(sudutPendek(Math.atan2(dx, dz) - by - t.kx - t.yt), -.62, .62); ey = jepit(-(sp + (t.ky + t.pt)) , -.5, .5); if (t.tatap) { rh = Math.max(rh, t.pecah); kr = kr || (t.biji - .5) * .22; } }
    else { ex = S(w * .5 + t.fase * 3) * (t.hidup ? .16 : 0); ey = .18; }
    const hid = t.hidup && !t.beku ? S(w * (t.nama === 'wirya' ? 2.7 : 1.9) + t.fase) : 0; pt += hid * .012;
    if (t.nama === 'wirya' && t.hidup && !t.beku && t.gemetar) { kr += S(w * 31) * .012 * t.gemetar; Rx += S(w * 37) * .004 * t.gemetar; pt += Math.abs(S(w * 5.2)) * .02 * t.gemetar; }
    const L = laju * t.laju; if (t.beku) return;
    t.pt = dekati(t.pt, pt, L, dt); t.yt = dekati(t.yt, yt, L * .5, dt); t.kx = dekati(t.kx, kx, t.lajuKepala || L * .62, dt); t.ky = dekati(t.ky, ky, L * .8, dt); t.kr = dekati(t.kr, kr, L * .5, dt);
    t.rahang = dekati(t.rahang, rh, 20, dt); t.senyum = dekati(t.senyum, sn, t.lajuSenyum || 5, dt); t.berdiri = dekati(t.berdiri, t.tBerdiri, 5.5, dt); t.putar = dekati(t.putar, t.tPutar, 4, dt);
    t.mx = dekati(t.mx, ex, 22, dt); t.my = dekati(t.my, ey, 22, dt);
    t.R.x = dekati(t.R.x, Rx, L, dt); t.R.y = dekati(t.R.y, Ry, L, dt); t.R.z = dekati(t.R.z, Rz, L, dt); t.L.x = dekati(t.L.x, Lx, L, dt); t.L.y = dekati(t.L.y, Ly, L, dt); t.L.z = dekati(t.L.z, Lz, L, dt);
    if (t.hidup) { t.tKedip -= dt; if (t.tKedip < 0) { t.tKedip = 1.6 + Math.random() * 3.2; t._kd = .16; } } else t._kd = 0;
    if (t._kd > 0) t._kd -= dt; t.kedip = Math.max(t.tutup, t._kd > 0 ? S(jepit(t._kd / .16) * PI) : 0);
  }
  /* ---- tulis matriks ---- */
  _dorong(m, M, w) { const i = m._n++; M.toArray(m.instanceMatrix.array, i * 16); if (w) { const c = m.instanceColor.array; c[i * 3] = w[0]; c[i * 3 + 1] = w[1]; c[i * 3 + 2] = w[2]; } return i; }
  gambar(kamera) {
    const M = this.mesh, A = Kerumunan._A || (Kerumunan._A = { r: new M4(), b: new M4(), k: new M4(), l: new M4(), o: new M4(), q: new Q4(), e: new THREE.Euler(0, 0, 0, 'YXZ'), p: new V3(), s: new V3(1, 1, 1), s1: new V3(1, 1, 1), sh: new V3(), t: new V3(), el: new V3(), n: new V3(), kl: [0, 0, 0], ks: [0, 0, 0] });
    for (const k in M) { M[k]._n = 0; M[k]._h = 0; }
    const mt = KEPALA.MATA; let sudahH = false;
    for (const t of this.tamu) {
      if (!t.hidup0 && !sudahH) { sudahH = true; for (const k in M) M[k]._h = M[k]._n; }
      if (!t.ada) continue;
      const H = t.tinggi, b = t.berdiri, my = t.yaw + t.putar, mundur = t.mundur + b * .34; const fx = Math.sin(t.yaw), fz = Math.cos(t.yaw);
      A.e.set(0, my, 0); A.q.setFromEuler(A.e); A.r.compose(A.p.set(t.x - fx * mundur + t.geser.x, t.geser.y, t.z - fz * mundur + t.geser.z), A.q, A.s.set(H, H, H));
      const hy = campur(.50, .915, b), pucat = t.hidup ? 0 : t.pucat;
      const kl = A.kl; for (let c = 0; c < 3; c++) kl[c] = t.kulit[c]; const lum = kl[0] * .3 + kl[1] * .55 + kl[2] * .15; const ks = A.ks; ks[0] = campur(kl[0], lum * 1.0, pucat * .6); ks[1] = campur(kl[1], lum * .98, pucat * .6); ks[2] = campur(kl[2], lum * .95, pucat * .6);
      /* badan */
      A.e.set(t.pt, t.yt, t.rt); A.q.setFromEuler(A.e); A.b.compose(A.p.set(0, hy, -.02 * (1 - b)), A.q, A.s1.set(t.lebar * (t.cewek ? .93 : 1.03), 1, t.lebar)); A.b.premultiply(A.r); this._dorong(M.badan, A.b, t.kain);
      /* kaki */
      if (t.kolong) { A.e.set(1.28, 0, 0); A.q.setFromEuler(A.e); } else A.q.identity(); A.o.compose(A.p.set(0, hy, 0), A.q, A.s1.set(t.lebar, 1, t.lebar)); A.o.premultiply(A.r); this._dorong(t.kolong || b >= .45 ? M.kakiDiri : t.hidup0 ? M.kakiHidup : M.kakiDuduk, A.o, t.bawah);
      /* kepala */
      A.e.set(t.pt, t.yt, t.rt); A.q.setFromEuler(A.e); const nk = A.n.set(0, .485, -.012).applyQuaternion(A.q); A.p.set(nk.x, nk.y + hy, nk.z - .02 * (1 - b));
      const q2 = Kerumunan._q || (Kerumunan._q = new Q4()); A.e.set(t.ky, t.kx, t.kr); q2.setFromEuler(A.e); A.q.multiply(q2); const nx = A.sh.set(0, .152, .026).applyQuaternion(A.q); A.p.add(nx); A.k.compose(A.p, A.q, A.s1.set(t.cewek ? .95 : 1, t.cewek ? .97 : 1, .98)); A.k.premultiply(A.r);
      t.kepala.setFromMatrixPosition(A.k); const jr = kamera ? t.kepala.distanceTo(kamera.position) : 5; const mh = jr < (this.mutu >= 1 ? 5.2 : 3.2) ? M.dekat : M.jauh;
      const ih = this._dorong(mh, A.k, kl), im = mh.geometry.attributes.iMuka.array; im[ih * 4] = t.rahang; im[ih * 4 + 1] = t.senyum; im[ih * 4 + 2] = t.biji; im[ih * 4 + 3] = pucat;
      this._dorong(M['r_' + t.rambut], A.k, t.wRambut);
      if (jr < 14) for (const s of [-1, 1]) {
        A.e.set(t.my, t.mx, 0); A.q.setFromEuler(A.e); A.o.compose(A.p.set(s * mt.x, mt.y, mt.z), A.q, A.s1.set(1, 1, 1)); A.o.premultiply(A.k); this._dorong(t.hidup ? M.mataHidup : M.mataMati, A.o);
        const wk = A.ks; const w2 = [wk[0] * .56, wk[1] * .50, wk[2] * .48]; const lb = t.tatap && !t.hidup ? 1 : 0;
        A.e.set(campur(campur(-.50, -.86, lb), .36, t.kedip), 0, 0, 'YXZ'); A.q.setFromEuler(A.e); A.o.compose(A.p.set(s * mt.x, mt.y, mt.z), A.q, A.s1.set(1, 1, 1)); A.o.premultiply(A.k); this._dorong(M.kelopak, A.o, w2);
        A.e.set(PI + campur(.52, -.36, t.kedip * .9), 0, 0); A.q.setFromEuler(A.e); A.o.compose(A.p.set(s * mt.x, mt.y, mt.z), A.q, A.s1.set(1, 1, 1)); A.o.premultiply(A.k); this._dorong(M.kelopak, A.o, w2);
      }
      /* lengan */
      for (const sis of [-1, 1]) {
        const T = sis < 0 ? t.R : t.L; A.e.set(t.pt, t.yt, t.rt); A.q.setFromEuler(A.e); A.sh.set(sis * .152 * t.lebar, .402, -.006).applyQuaternion(A.q); A.sh.y += hy; A.sh.z -= .02 * (1 - b);
        A.t.copy(T); if (b > .1) A.t.y = campur(T.y, T.y, b);
        let jam = null; if (sis < 0 && t._tunjuk > .01) { const pm = this.targetPemain, wx = pm.x - t.x, wz = pm.z - t.z, c = Math.cos(-my), s2 = Math.sin(-my); const lx = wx * c + wz * s2, lz = -wx * s2 + wz * c, ll = Math.hypot(lx, lz) || 1; A.el.set(lx / ll * .52 + A.sh.x, A.sh.y - .02, lz / ll * .52); A.t.lerp(A.el, t._tunjuk); jam = 1; }
        if (t.maju) Kerumunan.ik(A.sh, A.t, TUBUH.LA, TUBUH.LB, sis, .35, -.2, A.el); else Kerumunan.ik(A.sh, A.t, TUBUH.LA, TUBUH.LB, sis * .55, -.9, -.25, A.el);
        Kerumunan.tulang(A.o, A.sh, A.el, 0, 0, 1); A.o.premultiply(A.r); this._dorong(M.lengan, A.o, t.kain);
        Kerumunan.tulang(A.o, A.el, A.t, 0, 0, 1); A.o.premultiply(A.r); this._dorong(M.hasta, A.o, t.kain);
        /* tangan mengikuti hasta, lalu dibengkokkan sesuai pose */
        A.n.copy(A.t).sub(A.el).normalize(); let nxn = 0, nyn = -1, nzn = 0;
        if (T.y > .92 && !(jam)) { A.n.set(-sis * .12, .75, -.45).normalize(); nxn = -sis; nyn = 0; nzn = -.2; if (t.aksi && t.aksi.nama === 'tepuk') { A.n.set(-sis * .05, .8, .6).normalize(); nzn = 0; } }
        else if (T.y > .76 && b < .4) { A.n.set(-sis * .18, -.12, 1).normalize(); }
        A.p.copy(A.t).add(A.n); Kerumunan.tulang(A.o, A.t, A.p, nxn, nyn, nzn); if (t.nama === 'nara' && sis > 0) { this.gelang.matrix.multiplyMatrices(A.r, A.o); this.gelang.matrix.multiply(A.l.makeTranslation(0, .012, 0)); }
        A.o.premultiply(A.r); this._dorong(sis < 0 ? M.tanganKa : M.tanganKi, A.o, ks); if (sis > 0) { t.mTangan = t.mTangan || new M4(); t.mTangan.copy(A.o); }
      }
      if (t._tunjuk && !(t.aksi && t.aksi.nama === 'tunjuk')) t._tunjuk = 0;
    }
    if (!sudahH) for (const k in M) M[k]._h = M[k]._n;
    this.gelang.visible = this.nara.ada;
    for (const k in M) { const m = M[k]; m.count = m._n; m.instanceMatrix.needsUpdate = true; m.instanceColor.needsUpdate = true; if (m.geometry.attributes.iMuka) m.geometry.attributes.iMuka.needsUpdate = true; }
  }
  langkah(dt) { this.waktu += dt; for (const t of this.tamu) if (t.ada) this._pose(t, dt); }
  /* dua ruas menuju sasaran */
  static ik(S, T, a, b, px, py, pz, E) { let dx = T.x - S.x, dy = T.y - S.y, dz = T.z - S.z, d = Math.hypot(dx, dy, dz) || .001; const mx = (a + b) * .995; if (d > mx) { const k = mx / d; T.set(S.x + dx * k, S.y + dy * k, S.z + dz * k); dx *= k; dy *= k; dz *= k; d = mx; } const x = (a * a - b * b + d * d) / (2 * d), h = Math.sqrt(Math.max(0, a * a - x * x)); const ux = dx / d, uy = dy / d, uz = dz / d, pd = px * ux + py * uy + pz * uz; let hx = px - pd * ux, hy = py - pd * uy, hz = pz - pd * uz; const hl = Math.hypot(hx, hy, hz) || 1; E.set(S.x + ux * x + hx / hl * h, S.y + uy * x + hy / hl * h, S.z + uz * x + hz / hl * h); return E; }
  /* matriks ruas: -Y menunjuk dari A ke B, +Z sedekat mungkin ke n */
  static tulang(M, A, B, nx, ny, nz) { let yx = A.x - B.x, yy = A.y - B.y, yz = A.z - B.z; const l = Math.hypot(yx, yy, yz) || 1; yx /= l; yy /= l; yz /= l; let d = nx * yx + ny * yy + nz * yz; if (Math.abs(d) > .985) { nx = 0; ny = 0; nz = 1; d = yz; if (Math.abs(d) > .985) { nx = 1; nz = 0; d = yx; } } let zx = nx - d * yx, zy = ny - d * yy, zz = nz - d * yz; const zl = Math.hypot(zx, zy, zz) || 1; zx /= zl; zy /= zl; zz /= zl; const xx = yy * zz - yz * zy, xy = yz * zx - yx * zz, xz = yx * zy - yy * zx; const e = M.elements; e[0] = xx; e[1] = xy; e[2] = xz; e[3] = 0; e[4] = yx; e[5] = yy; e[6] = yz; e[7] = 0; e[8] = zx; e[9] = zy; e[10] = zz; e[11] = 0; e[12] = A.x; e[13] = A.y; e[14] = A.z; e[15] = 1; return M; }
}
