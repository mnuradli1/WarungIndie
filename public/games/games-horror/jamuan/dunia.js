/* JAMUAN - halaman rumah, meja panjang, hidangan, kain putih, langit, dan tangan pemain */
'use strict';
const MEJA = { t: .76, l: .64, p: 8.12 };
class Dunia {
  constructor(adegan, mutu) {
    this.a = adegan; this.mutu = mutu; this.waktu = 0; this.sore = 0; this._wLangit = 0; this._awan = .14; this._awanSasar = .14; this._hangat = 0; this._hangatSasar = 0; this._modAwan = 1; this._soreDasar = 0;
    this.uKain = { uWaktu: { value: 0 }, uAngin: { value: 1 }, uSil: { value: Array.from({ length: 4 }, () => new THREE.Vector4(0, 0, 0, 0)) }, uSilJ: { value: new THREE.Vector4(0, 0, 0, 0) }, uDaun: { value: 1 }, uWaktu2: { value: 0 } };
    this._cahaya(); this._langit(); this._tanah(); this._meja(); this._kursi(); this._hidangan(); this._kain(); this._rumah(); this._tanaman(); this._debu();
    adegan.fog = new THREE.Fog(0xf6eeda, 10, 58); this._warnaKabut = [1.06, 1, .87]; this.aturRupa(0, 0); this.aturSore(0);
  }
  _cahaya() {
    const m = this.matahari = new THREE.DirectionalLight(0xfff0ce, 3.25); m.position.set(.02, 22, .02); m.target.position.set(0, 0, 0); this.a.add(m, m.target); m.castShadow = true;
    const u = this.mutu >= 1 ? 2048 : 1024; m.shadow.mapSize.set(u, u); const c = m.shadow.camera; c.left = -12.5; c.right = 12.5; c.top = 12.5; c.bottom = -12.5; c.near = 1; c.far = 60; m.shadow.bias = -.0012; m.shadow.normalBias = .02; m.shadow.radius = 2.2;
    this.langitCahaya = new THREE.HemisphereLight(0xdce8f0, 0xd8bc8c, 1.52); this.a.add(this.langitCahaya);
  }
  _langit() {
    this.uLangit = { uSore: { value: 0 }, uGelap: { value: 0 }, uWaktu: { value: 0 }, uAwan: { value: .14 }, uRupa: { value: new V3(1, 1, 1) }, uMat: { value: new V3(0, 1, 0) } };
    const m = new THREE.ShaderMaterial({ side: THREE.BackSide, depthWrite: false, fog: false, uniforms: this.uLangit, vertexShader: 'varying vec3 d; void main(){ d=normalize(position); vec4 p=projectionMatrix*modelViewMatrix*vec4(position,1.); gl_Position=p.xyww; }', fragmentShader: `varying vec3 d; uniform float uSore,uGelap,uWaktu,uAwan; uniform vec3 uMat,uRupa;
      float hs(vec2 p){ p=fract(p*vec2(123.34,456.21)); p+=dot(p,p+45.32); return fract(p.x*p.y); } float ns(vec2 p){ vec2 i=floor(p),f=fract(p); f=f*f*(3.-2.*f); return mix(mix(hs(i),hs(i+vec2(1,0)),f.x),mix(hs(i+vec2(0,1)),hs(i+vec2(1,1)),f.x),f.y); }
      float aw(vec2 p){ float s=0.,a=.5; for(int i=0;i<${this.mutu >= 1 ? 5 : 3};i++){ s+=a*ns(p); p=p*2.03+vec2(17.3,9.1); a*=.5; } return s; }
      void main(){ vec3 n=normalize(d); float h=clamp(n.y,0.,1.); vec3 a=mix(vec3(.96,.90,.78),vec3(.46,.60,.70),pow(h,.50));
      vec2 pa=n.xz/(n.y+.22); float c1=aw(pa*1.3+vec2(uWaktu*.0042,uWaktu*.0012)), c2=aw(pa*3.1-vec2(uWaktu*.006,3.)); float amb=mix(.46,.30,clamp(uAwan,0.,1.)); float am=smoothstep(amb,amb+.34,c1*.72+c2*.30)*smoothstep(.02,.22,h); a=mix(a,mix(vec3(1.02,.98,.92),vec3(.95,.91,.83),uAwan*.55),am*(.75+.20*uAwan)); a*=1.-(.12+.07*uAwan)*smoothstep(.52,.84,c1)*am; vec3 b=mix(vec3(1.05,.70,.40),vec3(.42,.46,.56),pow(h,.5)); vec3 c=mix(a,b,uSore); float s=max(dot(n,normalize(uMat)),0.); c+=vec3(1.,.93,.78)*(pow(s,900.)*14.+pow(s,24.)*.55+pow(s,4.)*.22)*(1.-.22*uAwan*am); c*=1.-uGelap*.55; c*=uRupa; gl_FragColor=vec4(c*1.12,60.); }` });
    this.langit = new THREE.Mesh(new THREE.SphereGeometry(70, 24, 16), m); this.langit.frustumCulled = false; this.langit.renderOrder = 5; /* paling akhir: hanya langit yang benar-benar terlihat yang dihitung */ this.a.add(this.langit);
  }
  _tanah() { const m = new THREE.Mesh(new THREE.PlaneGeometry(120, 120), this.bTanah = new THREE.MeshLambertMaterial({ map: TEKSTUR.tanah(), color: 0xf0e2cc })); m.rotation.x = -PI / 2; m.receiveShadow = true; m.material.map.repeat.set(26, 26); this.a.add(m);
    this.bTanah.onBeforeCompile = s => { s.fragmentShader = s.fragmentShader.replace('#include <map_fragment>', `vec4 tk = texture2D(map, vMapUv), tr = texture2D(map, vMapUv*6.7+.31), tb = texture2D(map, vMapUv*.23); diffuseColor.rgb *= tk.rgb*mix(1.,dot(tr.rgb,vec3(.33))*2.1,.55)*mix(1.,dot(tb.rgb,vec3(.33))*2.0,.5); diffuseColor.rgb = mix(vec3(dot(diffuseColor.rgb,vec3(.34,.5,.16))),diffuseColor.rgb,.62);`); }; this.bTanah.customProgramCacheKey = () => 'tanah1'; this._serakan(); }
  /* daun kering dan bunga kamboja yang gugur */
  _serakan() {
    const r = pengacak(909), M = new M4(), q = new Q4(), e = new THREE.Euler(), S = new V3(); const g = new THREE.PlaneGeometry(1, 1, 2, 2); g.rotateX(-PI / 2); { const p = g.attributes.position; for (let i = 0; i < p.count; i++) p.setY(i, (p.getX(i) ** 2 + p.getZ(i) ** 2) * .35); g.computeVertexNormals(); }
    const buatI = (t, n, w) => { const m = new THREE.InstancedMesh(g, new THREE.MeshLambertMaterial({ map: t, alphaTest: .45, side: THREE.DoubleSide, color: w }), n); m.frustumCulled = false; this.a.add(m); return m; };
    const taruh = (m, i, x, y, z, s) => m.setMatrixAt(i, M.compose(new V3(x, y, z), q.setFromEuler(e.set(r.antara(-.2, .2), r() * 6, r.antara(-.2, .2))), S.set(s, s, s)));
    const dk = buatI(TEKSTUR.daunKering(), 260, 0xffffff); for (let i = 0; i < 260; i++) { let x, z; do { x = r.antara(-6.2, 6.4); z = r.antara(-13.5, 20); } while (Math.abs(x) < 1.0 && Math.abs(z) < 8.4 && r() < .6); taruh(dk, i, x, .006, z, r.antara(.05, .12)); }
    const kb = this.kamboja = buatI(TEKSTUR.kamboja(), 90, 0xf2ece0); this.gugur = []; for (let i = 0; i < 90; i++) { if (i < 12) { this.gugur.push({ i, x: r.antara(-5.5, 5.5), z: r.antara(-6, 12), y: r.antara(0, 4), v: r.antara(.22, .4), f: r() * 9 }); continue; } const dm = i < 22; let x = r.antara(-6, 6.2), z = r.antara(-12, 19), y = .008; if (dm) { x = r.antara(-.5, .5); z = r.antara(-7.5, 7.5); y = MEJA.t + .012; } else if (Math.abs(x) < .8 && Math.abs(z) < 8.4) x += 1.6 * Math.sign(x || 1); taruh(kb, i, x, y, z, r.antara(.055, .08)); }
  }
  _bunga(dt) { const M = Dunia._bM || (Dunia._bM = { m: new M4(), q: new Q4(), e: new THREE.Euler(), p: new V3(), s: new V3() }), w = this._wDebu || this.waktu; for (const b of this.gugur) { b.y -= b.v * dt; if (b.y < .01) { b.y = 3.6 + (b.f % 1); b.x = Math.sin(b.f * 7.7 + w) * 5.5; b.z = 3 + Math.cos(b.f * 3.3 + w * .7) * 9; } const g = w * 1.3 + b.f; M.m.compose(M.p.set(b.x + Math.sin(g) * .18, b.y, b.z + Math.cos(g * .8) * .15), M.q.setFromEuler(M.e.set(Math.sin(g) * .6, g * .7, Math.cos(g * 1.1) * .6)), M.s.set(.07, .07, .07)); this.kamboja.setMatrixAt(b.i, M.m); } this.kamboja.instanceMatrix.needsUpdate = true; }
  _meja() {
    const kayu = this.bKayu = new THREE.MeshLambertMaterial({ map: TEKSTUR.kayu() });
    /* taplak: permukaan atas rata, tepi menggantung bergelombang */
    const p = [], uv = [], ix = [], nx = 10, nz = 150, L = MEJA.l, P = MEJA.p; const prof = [[-L - .03, -.36], [-L - .022, -.18], [-L - .006, -.02], [-L + .03, .004], [-L * .4, .006], [L * .4, .006], [L - .03, .004], [L + .006, -.02], [L + .022, -.18], [L + .03, -.36]];
    for (let i = 0; i <= nz; i++) { const z = -P + 2 * P * i / nz; for (let j = 0; j < nx; j++) { const [x, y] = prof[j], g = jepit(-y / .36); const w = Math.sin(z * 7.3) * .026 + Math.sin(z * 17.7 + 1) * .013; p.push(x + Math.sign(x) * w * g, MEJA.t + y + Math.sin(z * 3.1) * .012 * g, z); uv.push(j / (nx - 1), i / nz); } }
    for (let i = 0; i < nz; i++) for (let j = 0; j < nx - 1; j++) { const a = i * nx + j, b = a + 1, c = a + nx, d = c + 1; ix.push(a, c, b, b, c, d); }
    const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(p, 3)); g.setAttribute('uv', new THREE.Float32BufferAttribute(uv, 2)); g.setIndex(ix); g.computeVertexNormals();
    const t = this.taplak = new THREE.Mesh(g, new THREE.MeshLambertMaterial({ map: TEKSTUR.taplak(), color: 0xc9c2b2, side: THREE.DoubleSide })); t.castShadow = t.receiveShadow = true; this.a.add(t);
    for (const s of [-1, 1]) { const e = new THREE.PlaneGeometry(L * 2 + .06, .36, 20, 3), q = e.attributes.position; for (let i = 0; i < q.count; i++) { const y = (.18 - q.getY(i)) / .36; q.setZ(i, Math.sin(q.getX(i) * 9) * .03 * y + .012 * y); } e.computeVertexNormals(); const m = new THREE.Mesh(e, t.material); m.position.set(0, MEJA.t - .176, s * P); if (s < 0) m.rotation.y = PI; m.receiveShadow = true; this.a.add(m); }
    const papan = new THREE.Mesh(new THREE.BoxGeometry(L * 2, .035, P * 2), kayu); papan.position.y = MEJA.t - .02; papan.castShadow = true; this.a.add(papan);
    const kk = new THREE.InstancedMesh(new THREE.BoxGeometry(.07, MEJA.t - .03, .07), kayu, 14), M = new M4(); let n = 0; for (let i = 0; i < 7; i++) for (const s of [-1, 1]) kk.setMatrixAt(n++, M.makeTranslation(s * .5, (MEJA.t - .03) / 2, -P + .35 + i * (2 * P - .7) / 6)); kk.castShadow = true; this.a.add(kk);
  }
  _kursi() {
    const b = []; const kotak = (w, h, d, x, y, z) => b.push(geserGeo(new THREE.BoxGeometry(w, h, d), x, y, z));
    kotak(.40, .03, .38, 0, .425, 0); for (const x of [-.175, .175]) { kotak(.034, .425, .034, x, .212, .16); kotak(.034, .92, .034, x, .46, -.175); } kotak(.36, .06, .02, 0, .86, -.18); kotak(.36, .045, .018, 0, .72, -.178); for (const x of [-.09, 0, .09]) kotak(.03, .30, .014, x, .60, -.178); kotak(.34, .02, .02, 0, .2, .16);
    this.kursi = new THREE.InstancedMesh(gabungGeo(b), this.bKayu, 42); this.kursi.castShadow = true; this.kursi.receiveShadow = true; this.kursi.frustumCulled = false; this.a.add(this.kursi); this.dKursi = [];
    let i = 0; for (let k = 0; k < 20; k++) for (const s of [1, -1]) this.dKursi.push({ i: i++, s, k, x: s * 1.02, z: 7.6 - k * .8, y: -s * PI / 2, m: 0 }); this.dKursi.push({ i: i++, s: 0, k: -1, x: 0, z: 8.66, y: PI, m: 0 }); this.dKursi.push({ i: i++, s: 0, k: 99, x: 0, z: -9.0, y: 0, m: 0, sembunyi: true });
    this.susunKursi();
  }
  /* letak kursi: s=0,k=-1 kursi pemain di ujung meja */
  letakKursi(s, k) { return this.dKursi.find(q => q.s === s && q.k === k); }
  susunKursi() { const M = new M4(), q = new Q4(), e = new THREE.Euler(), sk = new V3(); for (const d of this.dKursi) { e.set(d.rebah || 0, d.y, 0, 'YXZ'); q.setFromEuler(e); const m = d.m || 0; M.compose(new V3(d.x - Math.sin(d.y) * m, d.sembunyi ? -9 : 0, d.z - Math.cos(d.y) * m), q, sk.set(1, 1, 1)); this.kursi.setMatrixAt(d.i, M); } this.kursi.instanceMatrix.needsUpdate = true; }
  /* gundukan nasi: bentuknya menggumpal, butirnya dari tekstur timbul */
  _nasi(r, h, biji, n = 26) {
    const g = new THREE.SphereGeometry(1, n, Math.round(n * .55), 0, TAU, 0, PI / 2), p = g.attributes.position, u = g.attributes.uv, f = biji * 1.7, S = Math.sin;
    for (let i = 0; i < p.count; i++) { const x = p.getX(i), y = p.getY(i), z = p.getZ(i), a = Math.atan2(x, z), q = Math.acos(jepit(y)) / (PI / 2); const l = 1 + .07 * S(a * 3 + f) * q + .05 * S(a * 5 - f * 2) * q + .035 * S(x * 9 + f) * S(z * 8 - f), t = 1 + .10 * S(x * 5 + f * 3) * S(z * 6 + f) * (1 - q * q); p.setXYZ(i, x * r * l, Math.pow(y, .82) * h * t, z * r * l); const bs = q * (r + h) * .8 / Math.max(.0001, Math.hypot(x, z)); u.setXY(i, x * bs / .085, z * bs / .085); }
    g.computeVertexNormals(); return g;
  }
  /* satu sisir pisang */
  _pisang() { const g = []; for (let b = 0; b < 7; b++) { const c = [], n = 11; for (let i = 0; i <= n; i++) { const u = i / n, r = .0165 * Math.min(1, Math.sin(Math.min(1, u * 1.25 + .16) * PI * .5)) * (u > .82 ? campur(1, .34, (u - .82) / .18) : 1) * (u < .12 ? campur(.42, 1, u / .12) : 1); c.push({ y: 0, w: r, d: r }); } const q = cincinGeo(c, 9, true), P = q.attributes.position, w = new Float32Array(P.count * 3); for (let i = 0; i < P.count; i++) { const k = i < (n + 1) * 10 ? Math.floor(i / 10) / n : i === (n + 1) * 10 ? 0 : 1, a = -.95 + k * 1.75, R = .092; const x = P.getX(i), z = P.getZ(i); P.setXYZ(i, Math.sin(a) * (R + x), .098 - Math.cos(a) * (R + x), z); const t = k < .08 || k > .94 ? .30 : 1 - .20 * Math.abs(Math.sin(k * 23 + b)) * (k > .5 ? 1 : .4); w[i * 3] = t; w[i * 3 + 1] = t * .97; w[i * 3 + 2] = t * .8; } q.setAttribute('color', new THREE.BufferAttribute(w, 3)); q.deleteAttribute('uv'); q.computeVertexNormals(); q.rotateX((b - 3) * .16); q.translate(0, Math.abs(b - 3) * .003, (b - 3) * .021); g.push(q); } return gabungGeo(g); }
  _hidangan() {
    const lat = (pts, seg = 40) => new THREE.LatheGeometry(pts.map(q => new THREE.Vector2(q[0], q[1])), seg);
    const enamel = new THREE.MeshPhongMaterial({ map: TEKSTUR.enamel(), color: 0xddd9ce, shininess: 78, specular: 0x777368, side: THREE.DoubleSide, vertexColors: true });
    const piring = lat([[.0005, .006], [.075, .006], [.1, .016], [.118, .024], [.121, .022], [.1, .008], [.07, 0]]); { const p = piring.attributes.position, w = new Float32Array(p.count * 3).fill(1); for (let i = 0; i < p.count; i++) if (Math.hypot(p.getX(i), p.getZ(i)) > .115) { w[i * 3] = .12; w[i * 3 + 1] = .2; w[i * 3 + 2] = .42; } piring.setAttribute('color', new THREE.BufferAttribute(w, 3)); }
    const inst = (g, b, n, bay = false) => { const m = new THREE.InstancedMesh(g, b, n); m.frustumCulled = false; m.receiveShadow = true; m.castShadow = bay; this.a.add(m); return m; };
    this.piring = inst(piring, enamel, 41); const tn = TEKSTUR.nasi(); this.bNasi = pantulkan(new THREE.MeshPhongMaterial({ map: tn, bumpMap: tn, bumpScale: 1.6, color: 0xe6e0d0, shininess: 26, specular: 0x2c2a26 }), 'nasi'); this.nasi = inst(this._nasi(.066, .042, 3), this.bNasi, 41);
    this.lauk = inst(new THREE.IcosahedronGeometry(.021, 1), new THREE.MeshPhongMaterial({ color: 0x6b3216, shininess: 60, specular: 0x553311 }), 41 * 3);
    const kaca = lat([[.0005, .002], [.026, .002], [.031, .1], [.029, .1], [.0245, .008], [.0005, .008]], 14); this.gelas = inst(kaca, new THREE.MeshPhongMaterial({ color: 0xe8f2f0, transparent: true, opacity: .20, shininess: 190, specular: 0xffffff, side: THREE.DoubleSide, depthWrite: false }), 41); this.gelas.renderOrder = 3; this.teh = inst(new THREE.CylinderGeometry(.0262, .0232, .066, 14), new THREE.MeshPhongMaterial({ color: 0x8a4a12, emissive: 0x3a1a02, shininess: 120, specular: 0x665544 }), 41);
    /* deretan tengah meja */
    const r = pengacak(77), M = new M4(), q = new Q4(), s = new V3(), any = this.tAnyam = TEKSTUR.anyaman(); const bAny = new THREE.MeshLambertMaterial({ map: any, side: THREE.DoubleSide });

    const tudung = lat([[.0005, .16], [.03, .158], [.08, .142], [.13, .1], [.158, .04], [.165, .0]], 34); this.tudungKecil = inst(tudung, bAny, 19, true);
    const mangkuk = lat([[.0005, .004], [.045, .004], [.07, .024], [.088, .052], [.096, .064], [.092, .063], [.066, .024], [.04, .01]], 30); warnaiGeo(mangkuk, 1, 1, 1); { const p = mangkuk.attributes.position, w = mangkuk.attributes.color; for (let i = 0; i < p.count; i++) if (p.getY(i) > .0615) w.setXYZ(i, .12, .2, .42); } this.mangkuk = inst(mangkuk, enamel, 26);
    /* kuah memantulkan langit. Pada hidangan kelima ada yang ikut terpantul di belakangmu. */
    this.bKuah = pantulkan(new THREE.MeshPhongMaterial({ map: TEKSTUR.kuah(), color: 0xffffff, shininess: 160, specular: 0x777766 }), 'kuah', `
      { vec3 V = normalize(vViewPosition), R = reflect(-V,normal), U = (viewMatrix*vec4(0.,1.,0.,0.)).xyz; float F = .03+.97*pow(1.-saturate(dot(normal,V)),5.); vec3 lg = vec3(.98,.97,.92)*mix(.55,1.,smoothstep(.0,.9,dot(R,U)));
        vec2 kc = vKp; float k = max(length(kc-vec2(0.,-.006))-.036, kc.y-.018); float bh = max(abs(kc.x)-.046-.25*(kc.y-.02), .016-kc.y); k = min(k, bh); float sl = uTudung*smoothstep(.0035,-.0035,k);
        reflectedLight.indirectSpecular += lg*(F*1.5+.055)*(1.-.92*sl); reflectedLight.indirectDiffuse *= 1.-.45*sl; reflectedLight.directDiffuse *= 1.-.45*sl; }`, 'varying vec2 vKp; uniform float uTudung;', { uTudung: CAHAYA.uTudung });
    { const lm = this.bKuah.onBeforeCompile; this.bKuah.onBeforeCompile = function (s, r) { lm.call(this, s, r); s.vertexShader = s.vertexShader.replace('#include <common>', '#include <common>\nvarying vec2 vKp;').replace('#include <begin_vertex>', `#include <begin_vertex>
      vec3 ps = (modelMatrix*instanceMatrix*vec4(0.,0.,0.,1.)).xyz; vec2 ke = normalize(cameraPosition.xz-ps.xz); vKp = vec2(position.x*ke.y-position.z*ke.x, dot(position.xz,ke));`); }; }
    this.kuah = inst(new THREE.CircleGeometry(.079, 30).rotateX(-PI / 2), this.bKuah, 26);
    this.tumpuk = inst(this._nasi(.15, .16, 9, 40), this.bNasi, 8, true);
    const gd = new THREE.CircleGeometry(.2, 40, 0, TAU); gd.rotateX(-PI / 2); { const p = gd.attributes.position, u = gd.attributes.uv; for (let i = 0; i < p.count; i++) { const x = p.getX(i), z = p.getZ(i), r = Math.hypot(x, z) / .2; p.setXYZ(i, x * 1.05, .002 + .016 * r * r * r * (1 + .6 * Math.sin(Math.atan2(x, z) * 3)), z * 1.35); u.setXY(i, .5 + x * 1.9, .5 + z * 1.6); } gd.computeVertexNormals(); }
    this.daun = inst(gd, pantulkan(new THREE.MeshPhongMaterial({ map: TEKSTUR.daun(), color: 0x9aa886, shininess: 40, specular: 0x222818, side: THREE.DoubleSide }), 'daun'), 8);
    this.pisang = inst(this._pisang(), pantulkan(new THREE.MeshPhongMaterial({ vertexColors: true, color: 0xc79a2c, shininess: 22, specular: 0x2a2410 }), 'pisang'), 7, true);
    /* alas daun pisang sepanjang meja, hanya pada hidangan ketiga */
    { const g = new THREE.PlaneGeometry(.62, 15.2, 10, 120), p = g.attributes.position, u = g.attributes.uv; g.rotateX(-PI / 2); for (let i = 0; i < p.count; i++) { const x = p.getX(i), z = p.getZ(i), e = Math.abs(x) / .31; p.setXYZ(i, x * (1 + .07 * Math.sin(z * 4.1) + .03 * Math.sin(z * 11)), .001 + .010 * e * e * e * (1 + Math.sin(z * 6)), z); u.setXY(i, (z / 1.9 + (x > 0 ? 0 : 0)) % 1000, .5 + x / .62 * .96); } g.computeVertexNormals(); const t = TEKSTUR.daunPanjang(); const m = this.alasDaun = new THREE.Mesh(g, pantulkan(new THREE.MeshPhongMaterial({ map: t, color: 0x9fae8c, shininess: 36, specular: 0x20261a, side: THREE.DoubleSide }), 'daun')); m.position.y = MEJA.t + .008; m.receiveShadow = true; m.visible = false; this.a.add(m); }
    /* uap di atas mangkuk */
    { const n = 26 * 5, g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.BufferAttribute(new Float32Array(n * 3), 3)); const m = this.uap = new THREE.Points(g, new THREE.PointsMaterial({ map: TEKSTUR.gumpal(), size: .17, transparent: true, opacity: .13, depthWrite: false, color: 0xfff6e2 })); m.frustumCulled = false; m.visible = false; m.renderOrder = 4; this.a.add(m); }
    /* bayangan kontak: benda punya bayangan, para tamu tidak */
    { const g = new THREE.PlaneGeometry(2, 2); g.rotateX(-PI / 2); const m = this.kontak = new THREE.InstancedMesh(g, new THREE.MeshBasicMaterial({ map: TEKSTUR.teduh(), blending: 5, blendSrc: 200, blendDst: 202, blendEquation: 100, /* kali: gelapkan yang di bawahnya */ transparent: true, depthWrite: false, fog: false, toneMapped: false, polygonOffset: true, polygonOffsetFactor: -2, polygonOffsetUnits: -2 }), 190); m.frustumCulled = false; m.renderOrder = 1; this.a.add(m); }
    this.aturHidangan(0);
    /* letak piring dan gelas tiap kursi */
    this.dPiring = []; for (const d of this.dKursi) { if (d.k === 99) continue; const fx = Math.sin(d.y), fz = Math.cos(d.y), rx = -fz, rz = fx; const ox = d.s ? d.s * .985 : 0, oz = d.s ? d.z : 8.58; this.dPiring.push({ s: d.s, k: d.k, x: ox + fx * .50, z: oz + fz * .50, gx: ox + fx * .52 - rx * .19, gz: oz + fz * .52 - rz * .19, isi: 1, gisi: 1 }); }
    this.susunPiring();
    /* piring tertutup yang berkeliling pada hidangan ketiga */
    this.keliling = new THREE.Group(); const bp = new THREE.Mesh(lat([[.0005, .012], [.13, .012], [.17, .03], [.175, .028], [.14, 0]], 28), enamel.clone()); bp.material.vertexColors = false; bp.material.color.set(0xd8c9a0); this.tutupKeliling = new THREE.Mesh(tudung, bAny); this.tutupKeliling.scale.set(.98, 1.05, .98); this.tutupKeliling.position.y = .025; this.isiKeliling = new THREE.Group(); this.isiKeliling.position.y = .03; this.keliling.add(bp, this.isiKeliling, this.tutupKeliling); this.keliling.visible = false; this.a.add(this.keliling);
    this.kartu41 = new THREE.Mesh(new THREE.PlaneGeometry(.12, .06), new THREE.MeshLambertMaterial({ map: TEKSTUR.kartu('41'), side: THREE.DoubleSide })); this.kartu41.position.set(-.19, MEJA.t + .036, 7.98); this.kartu41.rotation.set(-.42, 0, 0); this.a.add(this.kartu41);
  }
  /* isi tengah meja berganti tiap hidangan */
  aturHidangan(n) {
    this.nHid = n; const r = pengacak(77), M = new M4(), q = new Q4(), s = new V3(1, 1, 1), Y = new V3(0, 1, 0), O = this.dTengah = []; let nt = 0, np = 0, nm = 0, nb = 0; const y = MEJA.t + .008;
    for (let i = 0; i < 19; i++) { const z = 7.2 - i * .8 + r.antara(-.05, .05), x = r.antara(-.07, .07), a = r() * 6, j = i % 3; let jenis = ['tudung', 'nasi', 'pisang'][j]; if (n === 3) jenis = 'tudung'; if (n === 4) jenis = j === 0 ? 'tudung' : j === 1 ? 'daun' : ''; if (n === 5) jenis = ''; if (n === 6) jenis = j === 0 ? 'tudung' : '';
      q.setFromAxisAngle(Y, a); M.compose(new V3(x, y + (n === 3 ? .006 : 0), z), q, s);
      if (jenis === 'tudung') { this.tudungKecil.setMatrixAt(nt++, M); O.push([x, z, .215]); } else if (jenis === 'nasi' && np < 8) { this.tumpuk.setMatrixAt(np, M); this.daun.setMatrixAt(np, M); np++; O.push([x, z, .26]); } else if (jenis === 'daun' && np < 8) { M.compose(new V3(x, y, z), q, s); this.daun.setMatrixAt(np, M); this.tumpuk.setMatrixAt(np, M.clone().multiply(new M4().makeScale(.55, .18, .5))); np++; O.push([x, z, .24]); } else if (jenis === 'pisang' && nb < 7) { this.pisang.setMatrixAt(nb++, M); O.push([x, z, .16]); }
      for (const sd of [-1, 1]) { const ada = r() < .72, X = x + sd * .27, Z = z + r.antara(-.15, .15); if (!ada || nm >= 26 || n === 1 || n === 3 || n === 6) continue; M.compose(new V3(X, y, Z), q.identity(), s); this.mangkuk.setMatrixAt(nm, M); M.compose(new V3(X, y + .046, Z), q.setFromAxisAngle(Y, r() * 6), s); this.kuah.setMatrixAt(nm, M); nm++; O.push([X, Z, .118]); } }
    this.tudungKecil.count = nt; this.tumpuk.count = this.daun.count = np; this.pisang.count = nb; this.mangkuk.count = this.kuah.count = nm; for (const m of [this.tudungKecil, this.tumpuk, this.daun, this.pisang, this.mangkuk, this.kuah]) m.instanceMatrix.needsUpdate = true;
    this.alasDaun.visible = n === 3; this.uap.visible = n === 2 && this.mutu >= 1; CAHAYA.uTudung.value = n === 5 ? 1 : 0; this.bKuah.color.setRGB(...(n === 5 ? [.10, .11, .11] : [1, 1, 1])); if (this.dPiring) this.susunPiring();
  }
  _susunKontak() { const M = new M4(), q = new Q4(), s = new V3(), y = MEJA.t + .0092; let n = 0; const T = (x, z, r) => { if (n < 190) this.kontak.setMatrixAt(n++, M.compose(new V3(x, y, z), q, s.set(r, 1, r))); }; for (const p of this.dPiring) { T(p.x, p.z, .175); if (!p.dipegang) T(p.gx, p.gz, .062); } for (const [x, z, r] of this.dTengah) T(x, z, r); this.kontak.count = n; this.kontak.instanceMatrix.needsUpdate = true; }
  /* kartu nomor 41 ikut ke mana pun kamu duduk */
  kartuKe(P) { const fx = Math.sin(P.yawBadan), fz = Math.cos(P.yawBadan), c = this.kartu41; c.visible = true; c.rotation.order = 'YXZ'; c.position.set(P.x + fx * .62 - fz * .21, MEJA.t + .036, P.z + fz * .62 + fx * .21); c.rotation.set(-.42, P.yawBadan + PI, 0); }
  dataPiring(s, k) { return this.dPiring.find(p => p.s === s && p.k === k); }
  susunPiring() { const M = new M4(), q = new Q4(), s = new V3(), y = MEJA.t + .008; this.dPiring.forEach((p, i) => { M.compose(new V3(p.x, y, p.z), q.identity(), s.set(1, 1, 1)); this.piring.setMatrixAt(i, M); const v = p.isi; M.compose(new V3(p.x, y + .005, p.z), q.setFromAxisAngle(new V3(0, 1, 0), i * 1.7), s.set(v > .02 ? .55 + .45 * v : .0001, v > .02 ? .25 + .75 * v : .0001, v > .02 ? .55 + .45 * v : .0001)); this.nasi.setMatrixAt(i, M); for (let j = 0; j < 3; j++) { const a = i * 2.1 + j * .62; M.compose(new V3(p.x + Math.cos(a) * .072, y + .02, p.z + Math.sin(a) * .072), q.setFromAxisAngle(new V3(.3, 1, .2).normalize(), i + j), s.set(1.1, .7, .8)); this.lauk.setMatrixAt(i * 3 + j, M); } if (!p.dipegang) { M.compose(new V3(p.gx, y, p.gz), q.identity(), s.set(1, 1, 1)); this.gelas.setMatrixAt(i, M); M.compose(new V3(p.gx, y + .009 + .033 * p.gisi, p.gz), q.identity(), s.set(1, Math.max(.01, p.gisi), 1)); this.teh.setMatrixAt(i, M); } }); for (const m of [this.piring, this.nasi, this.lauk, this.gelas, this.teh]) m.instanceMatrix.needsUpdate = true; this._susunKontak(); }
  /* gelas mengikuti tangan yang sedang minum */
  gelasDiTangan(s, k, mat) { const i = this.dPiring.findIndex(p => p.s === s && p.k === k); if (i < 0) return; const p = this.dPiring[i]; if (!mat) { if (p.dipegang) { p.dipegang = false; this._perluPiring = true; } return; } p.dipegang = true; const L = Dunia._L || (Dunia._L = { a: new M4(), b: new M4(), g: new M4().makeRotationX(PI / 2 + .25).setPosition(-.0, -.045, .048), t: new M4().makeTranslation(0, .042, 0) }); L.a.multiplyMatrices(mat, L.g); this.gelas.setMatrixAt(i, L.a); L.b.multiplyMatrices(L.a, L.t); this.teh.setMatrixAt(i, L.b); this.gelas.instanceMatrix.needsUpdate = this.teh.instanceMatrix.needsUpdate = true; }
  _kain() {
    const g = new THREE.PlaneGeometry(2.5, 2.35, 32, 12); g.translate(0, -1.175, 0); const m = this.bKain = new THREE.MeshLambertMaterial({ color: 0xf7f3e9, side: THREE.DoubleSide, emissive: 0xf4ead4, emissiveIntensity: .44 }); const u = this.uKain;
    m.onBeforeCompile = s => { Object.assign(s.uniforms, u); s.vertexShader = s.vertexShader.replace('#include <common>', '#include <common>\nuniform float uWaktu,uAngin; varying vec3 vDn; ').replace('#include <begin_vertex>', `#include <begin_vertex>
      vec4 dn = instanceMatrix*vec4(position,1.); float bb = clamp(-position.y/2.35,0.,1.); float fs = dn.z*1.3+dn.x*1.7;
      transformed.z += (sin(uWaktu*1.1+fs+position.x*1.6)*.16+sin(uWaktu*2.3+fs*2.+position.x*3.1)*.05)*bb*bb*uAngin + sin(position.x*9.+fs)*.022; transformed.x += sin(uWaktu*.9+fs)*.03*bb*uAngin; transformed.y -= .085*(1.-sqrt(abs(sin(position.x*3.77))))*(1.-bb)*(1.-bb); vDn = (instanceMatrix*vec4(transformed,1.)).xyz;`);
      s.fragmentShader = s.fragmentShader.replace('#include <common>', `#include <common>\nvarying vec3 vDn; uniform vec4 uSil[4]; uniform vec4 uSilJ; uniform float uDaun; uniform float uWaktu2; float hk(vec2 p){ p=fract(p*vec2(123.34,456.21)); p+=dot(p,p+45.32); return fract(p.x*p.y); } float nk(vec2 p){ vec2 i=floor(p),f=fract(p); f=f*f*(3.-2.*f); return mix(mix(hk(i),hk(i+vec2(1,0)),f.x),mix(hk(i+vec2(0,1)),hk(i+vec2(1,1)),f.x),f.y); }
      /* bayangan orang di balik kain: x=letak z, y=tinggi, z=pekat, w=lembut */
      float orang(vec2 p, vec4 s, float j){ if(s.z<.003) return 0.; float h=s.y, e=s.w; vec2 q=vec2(p.x-s.x,p.y); float d=1e3; float bd=length(vec2(q.x/(.19+.05*step(1.5,j)), (q.y-h*.42)/(h*.45)))-1.; d=min(d,bd*.2); float lh=length(vec2(q.x/.24,(q.y-h*.77)/.12))-1.; d=min(d,lh*.13); if(j>1.5){ float dm=max(length(vec2(q.x,(q.y-h*.84)*1.0))-.27, h*.84-q.y); d=min(d,dm);} else { d=min(d,length(vec2(q.x/.095,(q.y-h*.915)/.125))*.11-.11); } float ln=abs(q.x)-.24-.03*sin(q.y*3.); d=min(d,max(max(ln, -(abs(q.x)-.17)), abs(q.y-h*.56)-h*.2)); return s.z*(1.-smoothstep(-e,e,d)); }`)
        .replace('#include <emissivemap_fragment>', `#include <emissivemap_fragment>
      float sl=0.; for(int i=0;i<4;i++){ sl=max(sl,orang(vec2(vDn.z,vDn.y),uSil[i],uSilJ[i])); } if(vDn.x>-5.) sl=0.; float ll=vDn.z+vDn.x*.7; float lp=.5+.5*sin(ll*8.7+sin(ll*3.1)*1.7+vDn.y*.35); lp*=.55+.45*sin(ll*19.+vDn.y*.8); float jh=(.95+.05*sin(vDn.y*170.)*sin(ll*170.))*(1.-.26*lp*smoothstep(2.6,.4,vDn.y)-.08*lp); diffuseColor.rgb*=jh*(1.-sl*.97); totalEmissiveRadiance*=.72+.28*jh;
      /* kain lama: debu tanah merayap naik, kelim ganda, dan bayang daun yang bergerak di bagian atas */
      float db=smoothstep(.95,.08,vDn.y)*(.55+.45*sin(ll*3.7+sin(ll*9.1)*1.3)); vec3 kd=mix(vec3(1.),vec3(.80,.66,.47),db*.75); float kl=smoothstep(.012,.004,abs(vDn.y-.235))*.30; diffuseColor.rgb*=kd*(1.-kl); totalEmissiveRadiance*=kd*(1.-kl);
      if(uDaun>.01){ vec2 pd=vec2(ll*1.1+sin(uWaktu2*.5+vDn.y)*.06,vDn.y*1.5); float dn2=nk(pd*2.3+vec2(uWaktu2*.05,0.))*.6+nk(pd*5.1+vec2(sin(uWaktu2*.7)*.2,1.7))*.4; float bd=smoothstep(.36,.72,dn2)*smoothstep(1.2,2.2,vDn.y)*uDaun; diffuseColor.rgb*=1.-.20*bd; totalEmissiveRadiance*=1.-.24*bd; }
      totalEmissiveRadiance*=(1.-sl);`); };
    const M = new M4(), q = new Q4(), e = new THREE.Euler(), d = []; for (let i = 0; i < 11; i++) { d.push([-6.4, 2.45, -13 + i * 2.62, PI / 2]); d.push([6.6, 2.45, -13 + i * 2.62, PI / 2]); } for (const x of [-5.2, -2.62, 2.62, 5.2]) d.push([x, 2.45, 15.6, 0]);
    this.kain = new THREE.InstancedMesh(g, m, d.length); d.forEach((k, i) => { e.set(0, k[3], 0); M.compose(new V3(k[0], k[1], k[2]), q.setFromEuler(e), new V3(1, 1, 1)); this.kain.setMatrixAt(i, M); }); this.kain.frustumCulled = false; this.kain.castShadow = false; this.kain.receiveShadow = true; this.a.add(this.kain);
    const tl = []; for (const x of [-6.4, 6.6]) { const c = new THREE.CylinderGeometry(.008, .008, 30, 5); c.rotateX(PI / 2); c.translate(x, 2.47, 0); tl.push(c); for (let i = 0; i < 6; i++) tl.push(geserGeo(new THREE.CylinderGeometry(.045, .055, 2.7, 7), x, 1.35, -14.3 + i * 5.24)); } for (const x of [-6.4, -1.35, 1.35, 6.6]) tl.push(geserGeo(new THREE.CylinderGeometry(.05, .06, 2.7, 7), x, 1.35, 15.6)); const t = new THREE.Mesh(gabungGeo(tl), new THREE.MeshLambertMaterial({ color: 0x8c6f49 })); t.castShadow = true; this.a.add(t);
  }
  _rumah() {
    const G = this.rumah = new THREE.Group(), dd = new THREE.MeshLambertMaterial({ map: TEKSTUR.dinding() }), kayu = this.bKayu, gt = new THREE.MeshLambertMaterial({ map: TEKSTUR.genteng(), side: THREE.DoubleSide }), gelap = new THREE.MeshBasicMaterial({ color: 0x050404 });
    const kt = (w, h, d, x, y, z, b, by = true) => { const m = new THREE.Mesh(new THREE.BoxGeometry(w, h, d), b); m.position.set(x, y, z); m.castShadow = m.receiveShadow = by; G.add(m); return m; };
    kt(17, .42, 6, 0, .21, -17.2, new THREE.MeshLambertMaterial({ color: 0xb9ab90 })); kt(3, .21, .5, 0, .1, -13.95, new THREE.MeshLambertMaterial({ color: 0xa89a80 }));
    for (const x of [-4.95, 4.95]) kt(7, 3, .2, x, 1.9, -18.4, dd); kt(2.9, .8, .2, 0, 3.05, -18.4, dd); kt(2.4, 2.5, .05, 0, 1.62, -18.9, gelap); for (const x of [-1.24, 1.24]) kt(.14, 2.6, .3, x, 1.7, -18.36, kayu); kt(2.62, .14, .3, 0, 2.95, -18.36, kayu); const daunPintu = kt(1.1, 2.4, .06, -1.65, 1.62, -18.0, kayu); daunPintu.rotation.y = 1.15; const dp2 = kt(1.1, 2.4, .06, 1.65, 1.62, -18.0, kayu); dp2.rotation.y = -1.15;
    for (const x of [-5.6, 5.6]) { kt(1.3, 1.4, .08, x, 1.95, -18.28, gelap, false); for (let i = -2; i <= 2; i++) kt(.05, 1.4, .1, x + i * .26, 1.95, -18.24, kayu, false); kt(1.5, .1, .16, x, 2.7, -18.25, kayu); kt(1.5, .1, .16, x, 1.2, -18.25, kayu); }
    for (const x of [-8, -4.8, -1.75, 1.75, 4.8, 8]) { kt(.17, 3, .17, x, 1.9, -14.6, kayu); kt(.34, .2, .34, x, .52, -14.6, new THREE.MeshLambertMaterial({ color: 0x8f8473 })); }
    const atap = new THREE.BufferGeometry(); const A = [[-10.2, 3.25, -13.6], [10.2, 3.25, -13.6], [6.4, 4.7, -16.6], [-6.4, 4.7, -16.6], [3.6, 7.6, -18.4], [-3.6, 7.6, -18.4], [-10.2, 3.25, -23], [10.2, 3.25, -23], [6.4, 4.7, -20.2], [-6.4, 4.7, -20.2]]; const F = [[0, 1, 2, 3], [3, 2, 4, 5], [1, 7, 8, 2], [2, 8, 4, 4], [6, 0, 3, 9], [9, 3, 5, 5]]; const p = [], uv = [], ix = []; F.forEach(f => { const o = p.length / 3; f.forEach((v, i) => { p.push(...A[v]); uv.push([0, 1, .8, .2][i], [0, 0, .45, .45][i]); }); ix.push(o, o + 1, o + 2, o, o + 2, o + 3); }); atap.setAttribute('position', new THREE.Float32BufferAttribute(p, 3)); atap.setAttribute('uv', new THREE.Float32BufferAttribute(uv, 2)); atap.setIndex(ix); atap.computeVertexNormals(); const at = new THREE.Mesh(atap, gt); at.castShadow = true; G.add(at); kt(20.3, .24, 9.3, 0, 3.16, -18.3, kayu, false); this.a.add(G);
    /* pagar bambu jauh di belakang pemain */
    const pg = []; for (let i = 0; i < 60; i++) { const x = -15 + i * .5; if (Math.abs(x) < 1.3) continue; pg.push(geserGeo(new THREE.CylinderGeometry(.045, .045, 1.5 + (i * 37 % 10) * .03, 5), x, .75, 21)); } const m = new THREE.Mesh(gabungGeo(pg), new THREE.MeshLambertMaterial({ color: 0xb59a62 })); this.a.add(m);
  }
  _tanaman() {
    const r = pengacak(303), b = [], dn = []; const M = new M4(), q = new Q4(); const daun = new THREE.PlaneGeometry(.52, 2.3, 4, 9); { const p = daun.attributes.position; for (let i = 0; i < p.count; i++) { const v = (p.getY(i) + 1.15) / 2.3; const x = p.getX(i); p.setXYZ(i, x, Math.sin(v * 1.9) * 1.25, v * v * 1.6 - Math.abs(x) * .3); } daun.computeVertexNormals(); }
    const btg = [], letak = [[-9.3, -9], [-9.8, -3], [-9, 4], [-10, 10], [9.6, -7], [9.2, 0], [10, 6], [9.4, 12], [-5, 19], [5.4, 19.5], [-11, -14], [11, -13]]; for (const [x, z] of letak) for (let k = 0; k < 2; k++) { const X = x + r.antara(-.9, .9), Z = z + r.antara(-1, 1), H = r.antara(1.7, 2.8); btg.push(geserGeo(new THREE.CylinderGeometry(.08, .14, H, 7), X, H / 2, Z)); const n = 8; for (let i = 0; i < n; i++) dn.push([X, H - .1, Z, i / n * TAU + r() * .5, r.antara(.75, 1.15), r.antara(-.25, .35)]); }
    this.a.add(new THREE.Mesh(gabungGeo(btg), new THREE.MeshLambertMaterial({ color: 0x9a9458 }))); const md = new THREE.InstancedMesh(daun, new THREE.MeshLambertMaterial({ map: TEKSTUR.daun(), alphaTest: .5, side: THREE.DoubleSide, color: 0xb9bd9a, emissive: 0x141a08 }), dn.length); const e = new THREE.Euler(0, 0, 0, 'YXZ'); dn.forEach((d, i) => { e.set(d[5], d[3], 0); M.compose(new V3(d[0], d[1], d[2]), q.setFromEuler(e), new V3(d[4], d[4], d[4])); md.setMatrixAt(i, M); }); this.a.add(md);
    /* barisan pohon di kejauhan: dua tirai melingkar yang dilukis daun demi daun */
    for (const [R, H, biji, w] of [[40, 15, 5, 0], [28, 9.5, 9, 1]]) { const g = new THREE.CylinderGeometry(R, R, H, 48, 1, true), t = TEKSTUR.pepohonan(biji, w); t.repeat.set(w ? 3 : 2, 1); const m = new THREE.Mesh(g, new THREE.MeshBasicMaterial({ map: t, alphaTest: .5, side: THREE.BackSide, color: 0xffffff })); m.position.y = H / 2 - .4; m.rotation.y = biji; m.renderOrder = -5; this.a.add(m); (this.tirai = this.tirai || []).push(m); }
  }
  /* debu dan serbuk siang bolong yang mengambang di udara panas, lalu ikut membeku saat halaman senyap */
  _debu() {
    const n = this.mutu >= 1 ? 110 : 54, r = pengacak(717), p = new Float32Array(n * 3); this.dDebu = [];
    for (let i = 0; i < n; i++) { const d = { x: r.antara(-3.4, 3.4), y: r.antara(.88, 2.75), z: r.antara(-8.5, 10.5), f: r() * TAU, v: r.antara(.08, .24) }; this.dDebu.push(d); p[i * 3] = d.x; p[i * 3 + 1] = d.y; p[i * 3 + 2] = d.z; }
    const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.BufferAttribute(p, 3));
    const m = this.debu = new THREE.Points(g, new THREE.PointsMaterial({ map: TEKSTUR.gumpal(), size: .034, transparent: true, opacity: .30, depthWrite: false, color: 0xfff6dc }));
    m.frustumCulled = false; m.renderOrder = 4; this.a.add(m); this._wDebu = 0;
  }
  get waktuPanas() { return this._wDebu || 0; }
  _gerakDebu(dt, sunyi) {
    if (!this.debu) return; const beku = sunyi >= .72; const k = beku ? 0 : 1 - jepit(sunyi / .72, 0, 1); this._wDebu += dt * k; const w = this._wDebu, P = this.debu.geometry.attributes.position;
    for (let i = 0; i < this.dDebu.length; i++) { const d = this.dDebu[i], f = d.f; P.setXYZ(i, d.x + Math.sin(w * d.v + f) * .22, d.y + Math.sin(w * .32 + f * 1.7) * .08, d.z + Math.cos(w * d.v * .8 + f) * .24); }
    P.needsUpdate = true; this.debu.material.opacity = (.28 + .08 * this.sore) * (1 - .45 * (this.kabut || 0));
  }
  /* sore 0..1: matahari tergelincir dan bayangan kembali memanjang */
  /* kabut siang yang makin dekat tiap hidangan */
  aturKabut(v) { this.kabut = v; this.a.fog.near = campur(10, 3.2, v); this.a.fog.far = campur(58, 21, v); }
  /* modulasi halus sudut matahari & awan lintas hidangan 1-6 (hidangan 1 tetap lurus di atas kepala) */
  aturCuaca(n, segera = false) {
    const m = (CAHAYA.MATAHARI && CAHAYA.MATAHARI[n]) || { sudut: 0, awan: .14, hangat: 0 };
    this._awanSasar = m.awan; this._hangatSasar = m.hangat;
    if (segera) { this._awan = m.awan; this._hangat = m.hangat; this._soreSasar = null; this.aturSore(m.sudut); }
    else this._soreSasar = m.sudut;
  }
  aturSore(v, _dariCuaca = false) { if (!_dariCuaca) this._soreSasar = null; this.sore = v; this._soreDasar = v; const a = v * 1.13; const x = Math.sin(a) * .92, z = Math.sin(a) * .39, y = Math.cos(a); this.matahari.position.set(x * 24 + .02, y * 24, z * 24 + .02); this.uLangit.uMat.value.set(x, y, z); this.uLangit.uSore.value = v; this.langitCahaya.intensity = campur(1.52, .70, v); this.langitCahaya.color.setRGB(campur(.86, .62, v), campur(.91, .62, v), campur(.94, .74, v)); this._warnaKabut = [campur(1.06, 1.10, v), campur(1.0, .72, v), campur(.87, .42, v)]; this.bKain.emissive.setRGB(.96, campur(.92, .66, v), campur(.83, .38, v)); this._terapSinar(); this.terapRupa(); }
  _terapSinar() {
    const v = this.sore, hg = jepit(this._hangat || 0, 0, 1), md = this._modAwan || 1;
    const hEff = jepit(v + hg * .22, 0, 1);
    this.matahari.color.setRGB(1, campur(.94, .66, hEff), campur(.80, .36, hEff));
    this.matahari.intensity = campur(3.25, 3.95, v) * md;
  }
  /* tiap hidangan punya cahaya sendiri: warna pantulan meja, langit, taplak, dan warna akhir */
  aturRupa(n, lama = 6) { const R = CAHAYA.RUPA[n] || CAHAYA.RUPA[0]; this._rupa = { a: this._rupaKini ? this._rupaKini.map(q => q.slice()) : null, b: [R.p, R.l, R.t, R.g], u: lama > 0 && this._rupaKini ? 0 : 1, lama: Math.max(.01, lama) }; if (this._rupa.u) { this._rupaKini = this._rupa.b.map(q => q.slice()); this.terapRupa(); } }
  terapRupa() { const r = this._rupaKini; if (!r) return; const k = (1 - .55 * this.sore) * campur(.92, 1.04, this._modAwan || 1), w = this._warnaKabut; CAHAYA.uPantul.value.set(r[0][0] * k, r[0][1] * k, r[0][2] * k); this.uLangit.uRupa.value.set(...r[1]); this.a.fog.color.setRGB(w[0] * r[1][0], w[1] * r[1][1], w[2] * r[1][2]); this.taplak.material.color.setRGB(.585 * r[2][0], .54 * r[2][1], .45 * r[2][2]); this.warnaAkhir = r[3]; }
  /* kursi ikut terdorong ke belakang saat penghuninya berdiri */
  kursiIkut(K, P) { let u = false; for (const d of this.dKursi) { if (d.k === 99) continue; let b = 0; if (P.s === d.s && P.k === d.k && !P.jalan) b = P.berdiri; else { const t = K.tamu.find(q => q.ada && q.s === d.s && q.k === d.k); if (t) b = t.berdiri; } const m = b * .56; if (Math.abs(m - d.m) > .004) { d.m = m; u = true; } } if (u) this.susunKursi(); }
  langkah(dt, sunyi = 0) {
    this.waktu += dt; const beku = sunyi >= .72, kSunyi = beku ? 0 : 1 - jepit(sunyi / .72, 0, 1);
    const ang = this.uKain.uAngin.value; this._wKain = (this._wKain || 0) + dt * (ang > 1.2 ? 1 : campur(1, .16, jepit(sunyi))); this.uKain.uWaktu.value = this.uKain.uWaktu2.value = this._wKain;
    this._wLangit += dt * kSunyi; this.uLangit.uWaktu.value = this._wLangit;
    this._awan = dekati(this._awan, this._awanSasar, .25, dt); this._hangat = dekati(this._hangat, this._hangatSasar, .25, dt); this.uLangit.uAwan.value = this._awan;
    if (this._soreSasar !== null && this._soreSasar !== undefined) {
      const sBaru = dekati(this.sore, this._soreSasar, .32, dt);
      if (Math.abs(sBaru - this._soreSasar) < .0008) { const sT = this._soreSasar; this._soreSasar = null; this.aturSore(sT, true); }
      else this.aturSore(sBaru, true);
    }
    /* bayangan awan tipis melintas perlahan (<0.08 Hz) di halaman siang, ikut membeku saat hening */
    const awGel = .5 + .5 * Math.sin(this._wLangit * .17 + Math.sin(this._wLangit * .07) * 1.4);
    this._modAwan = 1 - awGel * (.03 + .11 * this._awan);
    this._terapSinar();
    const rp = this._rupa; if (rp && rp.u < 1) { rp.u = Math.min(1, rp.u + dt / rp.lama); const e = halus(0, 1, rp.u); this._rupaKini = rp.a.map((q, i) => q.map((v, j) => campur(v, rp.b[i][j], e))); } this.terapRupa();
    if (this.uap.visible) { const P = this.uap.geometry.attributes.position, m = this.mangkuk.instanceMatrix.array, w = this._wDebu || this.waktu; for (let i = 0; i < P.count; i++) { const b = Math.floor(i / 5); if (b >= this.mangkuk.count) { P.setXYZ(i, 0, -9, 0); continue; } const u = (w * .16 + i * .2 + b * .37) % 1; P.setXYZ(i, m[b * 16 + 12] + Math.sin(w * .8 + i * 2.1 + u * 4) * .035 * u + .02 * Math.sin(i), MEJA.t + .06 + u * .34, m[b * 16 + 14] + Math.cos(w * .6 + i * 1.7 + u * 3) * .03 * u); } P.needsUpdate = true; }
    this._bunga(dt * kSunyi); this._gerakDebu(dt, sunyi); if (this._perluPiring) { this._perluPiring = false; this.susunPiring(); }
  }
}

/* ---------- Tubuh pemain ---------- */
class TubuhSendiri {
  constructor(adegan) {
    this.g = new THREE.Group(); adegan.add(this.g); this.bKulit = new THREE.MeshPhongMaterial({ vertexColors: true, color: 0x8f6f5a, shininess: 18, specular: 0x2a221a }); this.bBaju = new THREE.MeshLambertMaterial({ color: 0x5f6f78, map: TEKSTUR.kainPolos() });
    const m = (g, b) => { const o = new THREE.Mesh(g, b); o.matrixAutoUpdate = false; o.frustumCulled = false; o.castShadow = true; this.g.add(o); return o; };
    this.l = [m(TUBUH.ruas(.30, .056, .05, 14), this.bBaju), m(TUBUH.ruas(.30, .056, .05, 14), this.bBaju)]; this.h = [m(TUBUH.ruas(.265, .052, .058, 16), this.bBaju), m(TUBUH.ruas(.265, .052, .058, 16), this.bBaju)]; this.t = [m(TUBUH.tangan(-1, 1, 14, [1.42, 1.34, 1.30]), this.bKulit), m(TUBUH.tangan(1, 1, 14, [1.42, 1.34, 1.30]), this.bKulit)];
    this.kaki = m(TUBUH.kakiPemain(), new THREE.MeshLambertMaterial({ color: 0x4a4238, map: TEKSTUR.kainPolos() })); this.badan = m(TUBUH.badan(), new THREE.MeshLambertMaterial({ colorWrite: false, depthWrite: false })); this.kepala = m(new THREE.SphereGeometry(.1, 10, 8), new THREE.MeshLambertMaterial({ colorWrite: false, depthWrite: false }));
    this.butir = new THREE.Mesh(TUBUH.kepalNasi(.019), new THREE.MeshLambertMaterial({ color: 0xe9e4d6 })); this.butir.visible = false; this.g.add(this.butir);
    /* sendok logam di samping piring pemain: ikut bergetar tipis saat tangan mulai meniru meja tanpa disuruh */
    { const sd = gabungGeo([geserGeo(new THREE.CylinderGeometry(.0035, .0042, .145, 7), 0, 0, 0), (() => { const s = new THREE.SphereGeometry(.0155, 10, 7); s.scale(1, 1.45, .36); s.translate(0, .084, .002); return s; })()]); this.sendok = m(sd, new THREE.MeshPhongMaterial({ color: 0xc8c3b8, shininess: 130, specular: 0xffffff })); }
    { const g = new THREE.TorusGeometry(.0595, .0042, 6, 28); g.rotateX(PI / 2); this.gelang = new THREE.Mesh(g, new THREE.MeshPhongMaterial({ color: 0xc01414, emissive: 0x3a0202, shininess: 10 })); this.gelang.matrixAutoUpdate = false; this.gelang.frustumCulled = false; this.gelang.visible = false; this.g.add(this.gelang); }
    this.pose = 'meja'; this.u = 0; this.R = new V3(-.16, .79, .36); this.L = new V3(.17, .79, .36); this.berdiri = 0; this.akar = new M4(); this.waktu = 0; this.pucat = 0; this.wKulit = new THREE.Color(0x8f6f5a); this.wMati = new THREE.Color(0x8f8a80); this.kedut = 0;
  }
  main(p) { this.pose = p; this.u = 0; }
  langkah(dt, P) {
    this.waktu += dt; this.u += dt; const u = this.u, S = Math.sin;
    const skG = (P.guncang === undefined ? 1 : jepit(P.guncang, 0, 1)) * (P.lembut ? .35 : 1);
    const gm = (P.gemetar || 0) * (P.lembut ? .45 : 1);
    const telan = P.telan || 0;
    let Rx = -.16, Ry = .792, Rz = .33, Lx = .175, Ly = .792, Lz = .33, laju = 10, nR = null, nL = null; this.pegangGelas = 0; const w = this.waktu; const pe = this.pose;
    if (P.berdiri > .5) { Rx = -.24; Lx = .24; Ry = Ly = .72; Rz = Lz = .1; }
    if (pe === 'suap' || pe === 'telan') { const s = halus(0, .22, u), m = halus(.26, .5, u) - halus(pe === 'telan' ? 1.0 : .62, pe === 'telan' ? 1.3 : .9, u); Rx = campur(campur(Rx, -.03, s), -.03, m); Ry = campur(.79, 1.045, m); Rz = campur(campur(Rz, .47, s), .155, m); laju = 20; if (u > 1.4) this.main('meja'); }
    else if (pe === 'minum') { const p = halus(0, .2, u) - halus(1.3, 1.5, u), m = halus(.24, .5, u) - halus(1.0, 1.28, u); Lx = campur(campur(Lx, .26, p), .035, m); Ly = campur(.80, 1.02, m); Lz = campur(campur(Lz, .43, p), .185, m); this.pegangGelas = u > .2 && u < 1.36 ? 1 : 0; laju = 18; if (u > 1.55) this.main('meja'); }
    else if (pe === 'tepuk') { const j = u < .12 ? campur(.15, .0, halus(.0, .12, u)) : campur(.0, .15, halus(.18, .45, u)); Rx = -j - .012; Lx = j + .012; Ry = Ly = 1.0; Rz = Lz = .34; laju = 34; nR = [1, .05, .1]; nL = [-1, .05, .1]; if (u > .55) this.main('meja'); }
    else if (pe === 'tawa') { const o = S(u * 21) * .006; Lx = .06; Ly = 1.0 + o; Lz = .16; laju = 14; if (u > 1.5) this.main('meja'); }
    else if (pe === 'tunduk') { Rx = -.12; Lx = .12; Ry = Ly = .60; Rz = Lz = .20; laju = 9; }
    else if (pe === 'buang') { Rx = -.34 + S(w * 17) * .012; Ry = .44 + S(w * 23) * .008; Rz = .22; Lx = -.19; Ly = .56; Lz = .24; laju = 10; }
    else if (pe === 'tunjuk') { Rx = -.08; Ry = 1.0; Rz = .5; laju = 8; }
    else if (pe === 'suapiKanan') { const s = halus(0, .5, u), m = halus(.6, 1.35, u) - halus(2.5, 3.1, u); Rx = campur(campur(Rx, -.03, s), -.60, m); Ry = campur(.79, 1.02, m); Rz = campur(campur(Rz, .47, s), .26, m); laju = 9; if (u > 3.3) this.main('meja'); }
    else if (pe === 'genggam') { Rx = -.02 + S(w * 34) * .006; Lx = -.012 + S(w * 34) * .005; Ry = .80; Ly = .832; Rz = .34; Lz = .325; laju = 18; }
    else if (pe === 'pindah') { Rx = -.36; Ry = .74; Rz = .12; Lx = .36; Ly = .74; Lz = .12; laju = 8; }
    else if (pe === 'baca') { Rx = -.06; Lx = .08; Ry = Ly = .66; Rz = Lz = .26; laju = 9; }
    /* setelah menelan suapan, tangan yang diam mulai berkedut tipis menirukan irama meja (menghormati ATUR.guncang/goyang & ATUR.lembut) */
    let tarik = 0, kedut = 0;
    if (pe === 'meja' && P.berdiri < .4 && P.tunduk < .35 && telan > 0) {
      tarik = jepit(telan / 6, 0, 1) * skG;
      kedut = Math.pow(Math.max(0, S(w * 2.1 + S(w * .72) * 1.6)), 4) * tarik;
      const tGerak = P.tubuhAktif || P.isyAktif || (P.makanMeja && telan >= 2 ? 'suap' : '');
      const ku = P.tubuhAktif ? jepit(.28 + .32 * tarik, .22, .60) * skG : (.07 + .16 * tarik) * (.40 + .60 * kedut);
      if (tGerak === 'suap') { Rx = campur(Rx, -.048, ku); Ry = campur(Ry, .845, ku); Rz = campur(Rz, .445, ku); }
      else if (tGerak === 'minum') { Lx = campur(Lx, .245, ku); Ly = campur(Ly, .84, ku); Lz = campur(Lz, .42, ku); }
      else if (tGerak === 'tepuk') { Rx = campur(Rx, -.055, ku); Lx = campur(Lx, .055, ku); Ry = campur(Ry, .875, ku); Ly = campur(Ly, .875, ku); }
      else if (tGerak === 'tawa') { Lx = campur(Lx, .09, ku); Ly = campur(Ly, .885, ku); Lz = campur(Lz, .24, ku); }
      else if (tGerak === 'tunduk') { Rx = campur(Rx, -.13, ku); Lx = campur(Lx, .13, ku); Ry = campur(Ry, .71, ku); Ly = campur(Ly, .71, ku); Rz = campur(Rz, .26, ku); Lz = campur(Lz, .26, ku); }
    }
    this.kedut = dekati(this.kedut || 0, tarik * (.5 + .5 * kedut), 8, dt);
    const gt1 = S(w * 19.5) * .0036 * tarik + S(w * 7.3) * .0024 * kedut;
    const gt2 = S(w * 24.2 + 1.4) * .0030 * tarik;
    const g1 = S(w * 27) * .0022 * gm + gt1, g2 = S(w * 33 + 1) * .0022 * gm + gt2; const nf = S(w * 1.6) * .002;
    this.R.set(dekati(this.R.x, Rx, laju, dt) + g1, dekati(this.R.y, Ry, laju, dt) + nf + g2, dekati(this.R.z, Rz, laju, dt)); this.L.set(dekati(this.L.x, Lx, laju, dt) + g2, dekati(this.L.y, Ly, laju, dt) + nf, dekati(this.L.z, Lz, laju, dt));
    this.berdiri = P.berdiri; const A = TubuhSendiri._A || (TubuhSendiri._A = { q: new Q4(), e: new THREE.Euler(), s: new V3(1, 1, 1), sh: new V3(), t: new V3(), el: new V3(), n: new V3(), p: new V3(), o: new M4(), y: new V3(0, 1, 0) });
    A.q.setFromAxisAngle(A.y, P.yawBadan); this.akar.compose(A.p.set(P.x, 0, P.z), A.q, A.s); const b = P.berdiri, hy = campur(.50, .92, b), lr = P.tunduk * .10;
    for (const i of [0, 1]) { const s = i ? 1 : -1, T = i ? this.L : this.R; A.sh.set(s * .185, hy + .385 - lr * .5, -.05 + lr); A.t.copy(T); Kerumunan.ik(A.sh, A.t, .30, .265, s * .75, -.8, -.2, A.el); Kerumunan.tulang(A.o, A.sh, A.el, 0, 0, 1); this.l[i].matrix.multiplyMatrices(this.akar, A.o); Kerumunan.tulang(A.o, A.el, A.t, 0, 0, 1); this.h[i].matrix.multiplyMatrices(this.akar, A.o);
      A.n.copy(A.t).sub(A.el).normalize(); let n = i ? nL : nR, nx = 0, ny = -1, nz = 0; if (n) { [nx, ny, nz] = n; A.n.set(-s * .06, .72, .68).normalize(); } else if (T.y > .92) { A.n.set(-s * .25, .7, -.6).normalize(); nx = -s; ny = 0; nz = -.2; if (pe === 'tunjuk' && !i) { A.n.set(.05, .1, 1).normalize(); nx = 0; ny = -1; } } else if (T.y > .75 && b < .4) { A.n.set(-s * .28, -.10, 1).normalize(); } A.p.copy(A.t).add(A.n); Kerumunan.tulang(A.o, A.t, A.p, nx, ny, nz); this.t[i].matrix.multiplyMatrices(this.akar, A.o); if (i) this.gelang.matrix.multiplyMatrices(this.t[1].matrix, TubuhSendiri._g || (TubuhSendiri._g = new M4().makeTranslation(0, .034, 0))); }
    A.o.compose(A.p.set(0, hy, 0), A.q.identity(), A.s); this.kaki.matrix.multiplyMatrices(this.akar, A.o); this.kaki.visible = b < .4; this.badan.matrix.copy(this.kaki.matrix); A.o.makeTranslation(0, hy + .64, .02); this.kepala.matrix.multiplyMatrices(this.akar, A.o);
    /* sendok di tepi kanan piring ikut sedikit miring/bergetar saat tangan berkedut ke arah piring */
    if (this.sendok) {
      this.sendok.visible = b < .45 && !P.jalan && !P.transit;
      if (this.sendok.visible) {
        const gS = (this.kedut * .9 + gm * .18) * skG, goyS = S(w * 29) * .028 * gS, angkatS = (pe === 'suap' || pe === 'telan' ? halus(0, .25, u) * (1 - halus(.7, 1.1, u)) * .014 : 0) + kedut * .006;
        A.e.set(PI / 2 - .06 - angkatS * 5, .14 + goyS, goyS * 1.4, 'YXZ'); A.q.setFromEuler(A.e);
        A.o.compose(A.p.set(-.138 + goyS * .06, MEJA.t + .016 + angkatS, .475 + S(w * 21) * .0025 * gS), A.q, A.s);
        this.sendok.matrix.multiplyMatrices(this.akar, A.o);
      }
    }
    this.bKulit.color.lerpColors(this.wKulit, this.wMati, P.pucat);
    const bw = (pe === 'suap' || pe === 'telan') && u > .2 && u < (pe === 'telan' ? .62 : .8) || pe === 'suapiKanan' && u > .5 && u < 2.0; this.butir.visible = bw; if (bw) { this.butir.position.set(this.R.x + .01, this.R.y + .055, this.R.z - .02).applyMatrix4(this.akar); }
    for (const o of this.g.children) o.updateMatrixWorld();
  }
  tampak(v) { this.g.visible = v; }
}
