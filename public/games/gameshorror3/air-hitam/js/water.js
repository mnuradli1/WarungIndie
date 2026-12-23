'use strict';
/* ============================================================================
   WATER - air hitam PLTA Karang Hitam
   Permukaan satu gambar (1 draw). Dua peta dari denah: tinggi benda (buih tepi,
   kedalaman, jalur pantulan) dan cahaya. Pantulan: sinar pantul ditelusuri di
   peta tinggi lalu warnanya diambil dari layar yang sudah digambar.
   Butuh engine.js + level.js. Panggil Water.draw dari kait fx R.scene.
   ========================================================================== */
const Water = (() => {
  let R, gl, mesh, box, lake, hm, lm, nt, scr = null, scrW = 0, scrH = 0, P = [], skyP = null, last = 0, dripT = 0, near4 = [], nearT = -9;
  const D = () => Level.data, rings = [], wakes = [{ k: 0 }, { k: 0 }], bub = [], drops = [], RS = new Float32Array(32), RQ = new Float32Array(8), WK = new Float32Array(8), WS = new Float32Array(2), LP = new Float32Array(16), LC = new Float32Array(12);
  const rnd = RNG(99), rr = (a, b) => a + (b - a) * rnd();
  const SKY = `
uniform sampler2D uNz; uniform float uT,uFl;
vec3 skyc(vec3 d){
 float y=max(d.y,.02); vec2 p=d.xz/(y+.22);
 float a=texture2D(uNz,p*.045+vec2(uT*.0035,uT*.0012)).w, b=texture2D(uNz,p*.13-vec2(uT*.007,0.)).w;
 float c=smoothstep(.22,.95,a*.72+b*.42); vec3 k=mix(vec3(.004,.007,.009),vec3(.034,.046,.052),c*c);
 k+=uFl*vec3(.62,.74,.9)*(.10+1.1*pow(c,3.)+.5*b*c)*smoothstep(-.1,.5,1.-abs(d.y-.25));
 return mix(vec3(.026,.040,.047)+uFl*vec3(.16,.2,.25),k,smoothstep(0.,.16,d.y));
}`;
  const VS = `attribute vec3 aP; attribute vec2 aU; uniform mat4 uVP; uniform float uY; varying vec3 vW;
void main(){ float y=min(uY,aU.x); if(y>aU.y) y=-60.; vW=vec3(aP.x,y,aP.z); gl_Position=uVP*vec4(vW,1.); }`;
  const FS = `
uniform vec3 uCam,uLP,uLD,uLC,uFog,uFluor; uniform vec2 uCone; uniform float uFogD,uBeam,uEmg,uUnder,uLake; uniform mat4 uVP;
uniform sampler2D uHM,uLM,uScr; uniform vec4 uR[8]; uniform float uRq[8]; uniform vec4 uK[2]; uniform vec2 uKs; uniform vec4 uL4[4]; uniform vec3 uC4[4]; uniform vec4 uPL; uniform vec3 uPC; uniform vec4 uSh;
varying vec3 vW;
const vec2 SZ=vec2(80.,62.5);
float hgt(vec2 p){ return texture2D(uHM,p/SZ).r*8.-2.5; }
vec3 dec(vec3 s){ s=min(s,vec3(.985)); return -log(1.-s*s); }
vec3 lgt(vec2 p){ vec4 c=texture2D(uLM,p/SZ); return c.rgb*c.rgb*3.*uEmg+uFluor*c.a*c.a; }
void main(){
 vec3 V=vW-uCam; float vd=length(V); V/=vd; vec2 p=vW.xz;
 /* riak: dua lapis derau bergerak + cincin + jejak */
 float sc=mix(1.,.36,uLake), am=mix(.085,.34,uLake);
 vec4 n1=texture2D(uNz,p*.21*sc+vec2(uT*.011,uT*.017)), n2=texture2D(uNz,p*.53*sc+vec2(-uT*.023,uT*.013));
 vec2 n=((n1.xy-.5)*1.25+(n2.xy-.5)*.75)*2.*am*(uLake>.5?1.:1./(1.+vd*.035));
 float churn=0.;
#ifdef LO
 for(int i=0;i<4;i++){
#else
 for(int i=0;i<8;i++){
#endif
  vec4 r=uR[i]; if(r.w>.001){ vec2 q=p-r.xy; float d=length(q)+.001, f=r.z*1.55, e=d-f; float w=r.w*exp(-abs(e)*2.6)*exp(-r.z*.75)*smoothstep(uRq[i],uRq[i]*.35,d); n+=q/d*sin(e*13.)*w; churn+=r.w*exp(-d*2.2)*exp(-r.z*1.6)*.5; }
 }
 for(int i=0;i<2;i++){ if(uKs[i]>.01){ vec2 q=p-uK[i].xy; float a=-(q.x*uK[i].z+q.y*uK[i].w), s=-q.x*uK[i].w+q.y*uK[i].z, b=abs(s), w=.42*max(a,0.)+.35; float on=smoothstep(-1.,.6,a)*exp(-max(a,0.)*.16)*uKs[i]; vec2 sd=vec2(-uK[i].w,uK[i].z)*sign(s);
  n+=sd*sin((b-w)*7.-a*.8)*exp(-(b-w)*(b-w)*2.2)*on*.42; n+=vec2(uK[i].z,uK[i].w)*sin(a*3.2+uT*3.)*exp(-b*b*1.2)*on*.18; churn+=on*(exp(-b*b*2.4)*.55*smoothstep(-.6,1.2,a)+exp(-(b-w)*(b-w)*9.)*.35); } }
 vec3 N=normalize(vec3(-n.x,1.,-n.y));
 float h=uLake+uSh.w>.5?-30.:hgt(p), dp=max(vW.y-h,0.); vec3 lb=uLake>.5?uFluor*.05:uSh.w>.5?vec3(.10,.055,.025)*uEmg+uFluor*.15:lgt(p);
 vec3 L=vW-uLP; float ld=length(L); L/=ld; float c0=dot(L,uLD), spot=smoothstep(uCone.x,uCone.y,c0); spot=(spot*(.45+.55*smoothstep(uCone.y,1.,c0))+.03*smoothstep(.2,1.,c0))/(1.+.05*ld*ld);
 vec3 col; float al=1.;
 if(uUnder<.5){
  float cv=max(dot(-V,N),0.), fr=.025+.975*pow(1.-cv,5.); fr=min(fr*1.15,.93);
  float path=dp/max(-V.y,.18), tr=exp(-path*3.1);
  /* keruh: menyala di tempat senter masuk */
  vec3 murk=vec3(.010,.021,.017)*(lb*2.4+.10)+vec3(.020,.050,.038)*uLC*spot*(.55+.9*n1.w)*.5;
  vec3 Rf=reflect(V,N); Rf.y=abs(Rf.y)+.01; Rf=normalize(Rf);
  vec3 rc;
#ifdef LO
  rc=lb*(.10+.12*n1.w)+uFog*1.4; if(uLake>.5) rc=skyc(Rf);
#else
  if(uLake>.5) rc=skyc(Rf); else {
   vec3 hp=vW; float t=.35;
   if(uSh.w>.5){ vec2 e=(sign(Rf.xz)*uSh.z-(p-uSh.xy))/(sign(Rf.xz)*max(abs(Rf.xz),vec2(1e-4))); t=min(e.x,e.y); hp=vW+Rf*t; } else {
   float st=.30, hit=0.;
   for(int i=0;i<STEPS;i++){ hp=vW+Rf*t; float hh=hgt(hp.xz); if(hh>hp.y||hp.y>8.8||hp.x<0.||hp.z<0.||hp.x>80.||hp.z>62.5){hit=1.;break;} t+=st; st*=GROW; }
   if(hit>.5){ float a=t-st/GROW; for(int k=0;k<3;k++){ float m=.5*(a+t); vec3 q=vW+Rf*m; if(hgt(q.xz)>q.y||q.y>8.8) t=m; else a=m; } hp=vW+Rf*t; } }
   vec4 q=uVP*vec4(hp,1.); vec2 uv=q.xy/q.w*.5+.5; vec2 e=min(uv,1.-uv); float on=q.w>0.?smoothstep(0.,.10,min(e.x,e.y)):0.;
   vec3 fb=lgt(vW.xz+Rf.xz*min(t,4.))*.09+uFog*.8; vec3 sc3=dec(texture2D(uScr,clamp(uv,.002,.998)).rgb);
   rc=mix(fb,sc3,on);
  }
#endif
  /* kilau: lampu darurat memanjang di atas air, senter pecah */
  for(int i=0;i<4;i++){ vec3 Q=uL4[i].xyz-vW; float q=length(Q); Q/=q; float a=max(1.-q*uL4[i].w,0.); float g=max(dot(Rf,Q),0.); rc+=uC4[i]*a*(pow(g,900.)*9.+pow(g,90.)*.35)*uEmg; }
  { vec3 Q=uPL.xyz-vW; float q=dot(Q,Q), a=max(1.-q*uPL.w,0.); Q*=inversesqrt(q+.001); float g=max(dot(Rf,Q),0.); rc+=uPC*a*(pow(g,240.)*2.5+pow(g,24.)*.22); }
  float sg=pow(max(dot(N,normalize(-L-V)),0.),420.)*spot; rc+=uLC*sg*1.6; { float fa=max(dot(n,-normalize(V.xz+1e-4)),0.)/am; rc+=uLC*spot*(pow(min(fa,1.5),3.)*.035+pow(min(fa,1.32),8.)*.026*(.35+.9*n2.w))*vec3(.8,1.,.92); }
  /* buih dan sampah halus */
  float ed=uLake+uSh.w>.5?0.:smoothstep(.34,.02,dp)*smoothstep(-.02,.04,dp), nz=n2.w*.6+n1.w*.5;
  float fo=smoothstep(.52,.80,nz+ed*.42)*ed*.85+smoothstep(.55,.95,nz+churn*.55)*min(churn,1.)*.8; float film=uLake>.5?smoothstep(.62,.8,n1.w*.55+n2.w*.5)*.10:smoothstep(.56,.74,texture2D(uNz,p*.06+vec2(uT*.002,0.)).w)*.10*n2.w;
  vec3 fl=(lb*1.1+uLC*spot*.55+.004)*vec3(.23,.25,.20);
#ifdef LO
  col=mix(murk,rc,fr); al=1.-tr*(1.-fr);
#else
  vec2 su=gl_FragCoord.xy/uRes; vec2 of=n*min(dp,.8)*.16/(1.+vd*.25); vec3 un=dec(texture2D(uScr,clamp(su+of,.002,.998)).rgb);
  col=mix(murk*(1.-tr)+un*tr*vec3(.75,.95,.86),rc,fr);
#endif
  col=mix(col,fl,min(fo+film,.9)); 
  float f=1.-exp(-vd*uFogD*(1.+vd*uFogD)); col=mix(col,uFog*(uLake>.5?1.3+uFl*12.:1.),f); if(uLake<.5) col+=uLC*uBeam*pow(max(dot(V,uLD),0.),18.)*(1.-exp(-vd*.10));
 } else {
  /* dari bawah: jendela Snell terang di atas kepala, di luarnya cermin gelap yang berkilau */
  N=normalize(vec3(-n.x*2.2,1.,-n.y*2.2)); float cu=max(dot(V,N),0.), s2=1.77*(1.-cu*cu); float win=smoothstep(1.12,.72,s2);
  vec3 up=lb*1.5+uFog*.5;
#ifndef LO
  vec2 su=gl_FragCoord.xy/uRes; up=dec(texture2D(uScr,clamp(su+n*.35,.002,.998)).rgb)*1.25+lb*.30;
#endif
  float ca=smoothstep(.30,.0,abs(n1.w-n2.w)); ca*=ca; vec3 mir=vec3(.012,.030,.024)*(lb*2.+.25)+vec3(.05,.10,.08)*uLC*spot*ca*.9;
  col=mix(mir,up,win*.85); col+=(lb+.02)*vec3(.35,.55,.48)*smoothstep(.10,.0,abs(s2-1.))*.35; col+=uLC*spot*ca*ca*vec3(.040,.075,.060);
  float fo=smoothstep(.55,.95,n2.w*.6+n1.w*.5+churn*.55)*min(churn,1.); col=mix(col,(lb+uLC*spot*.5)*vec3(.3,.36,.32),fo*.6);
  float f=1.-exp(-vd*uFogD*(1.+vd*uFogD)); col=mix(col,uFog,f); col+=uLC*uBeam*pow(max(dot(V,uLD),0.),18.)*(1.-exp(-vd*.10));
 }
 gl_FragColor=vec4(sqrt(1.-exp(-col)),al);
}`;
  const tier = () => { const k = R.level < 2 || R.soft ? 0 : R.level < 5 ? 1 : 2; if (P[k]) return P[k]; const d = k ? `#define STEPS ${k > 1 ? 15 : 8}\n#define GROW ${k > 1 ? '1.24' : '1.55'}\n` : '#define LO\n'; const p = R.prog(VS, d + GLSL.prec + 'uniform vec2 uRes;\n' + SKY + FS); p.lo = !k; return P[k] = p; };

  const tex2 = (data, w, h, rep) => { const t = gl.createTexture(); gl.bindTexture(gl.TEXTURE_2D, t); gl.pixelStorei(gl.UNPACK_PREMULTIPLY_ALPHA_WEBGL, false); gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA, w, h, 0, gl.RGBA, gl.UNSIGNED_BYTE, data); const wr = rep ? gl.REPEAT : gl.CLAMP_TO_EDGE; if (rep) gl.generateMipmap(gl.TEXTURE_2D); for (const [k, v] of [[gl.TEXTURE_WRAP_S, wr], [gl.TEXTURE_WRAP_T, wr], [gl.TEXTURE_MIN_FILTER, rep ? gl.LINEAR_MIPMAP_LINEAR : gl.LINEAR], [gl.TEXTURE_MAG_FILTER, gl.LINEAR]]) gl.texParameteri(gl.TEXTURE_2D, k, v); return t; };
  /* kisi datar: tiap kotak membawa tinggi maksimum (kantong udara) dan plafon */
  function grid(qs) { const v = [], i = []; for (const [x0, z0, x1, z1, lim, top] of qs) { const b = v.length / 5; v.push(x0, 0, z0, lim, top, x1, 0, z0, lim, top, x1, 0, z1, lim, top, x0, 0, z1, lim, top); i.push(b, b + 1, b + 2, b, b + 2, b + 3); } const vb = gl.createBuffer(), ib = gl.createBuffer(); gl.bindBuffer(gl.ARRAY_BUFFER, vb); gl.bufferData(gl.ARRAY_BUFFER, new Float32Array(v), gl.STATIC_DRAW); gl.bindBuffer(gl.ELEMENT_ARRAY_BUFFER, ib); gl.bufferData(gl.ELEMENT_ARRAY_BUFFER, new Uint16Array(i), gl.STATIC_DRAW); return { vb, ib, n: i.length }; }

  function jobs(r) {
    R = r; gl = r.gl; return [
      () => { /* derau berulang: xy kemiringan, z tinggi, w bercak */
        const s = 256, H = new Float32Array(s * s), A = new Uint8Array(s * s * 4); for (let y = 0, k = 0; y < s; y++) for (let x = 0; x < s; x++, k++) { const u = x / s, v = y / s, w = N.fbm(u, v, 4, 3) * .16; H[k] = N.fbm(u + w, v, 6, 5) + .16 * Math.sin((u * 3 + v * 5 + w * 2) * TAU) + .10 * Math.sin((u * 7 - v * 4 + w * 3) * TAU); }
        for (let y = 0, k = 0; y < s; y++) for (let x = 0; x < s; x++, k++) { const dx = H[y * s + (x + 1) % s] - H[y * s + (x + s - 1) % s], dy = H[((y + 1) % s) * s + x] - H[((y + s - 1) % s) * s + x], j = k * 4; A[j] = clamp(128 + dx * 900, 0, 255); A[j + 1] = clamp(128 + dy * 900, 0, 255); A[j + 2] = clamp(H[k] * 160, 0, 255); A[j + 3] = clamp((N.fbm(x / s, y / s, 5, 5) - .22) * 1.75 * 255, 0, 255); } nt = tex2(A, s, s, true);
      },
      () => { const q = Level.raster, A = new Uint8Array(q.RW * q.RH * 4); for (let k = 0; k < q.RW * q.RH; k++) A[k * 4] = clamp((q.Ob[k] + 2.5) / 8 * 255, 0, 255); hm = tex2(A, q.RW, q.RH); },
      () => { const w = Level.W * 5, h = Level.H * 5, A = new Uint8Array(w * h * 4), F = new Uint8Array(w * h); for (let z = 0, k = 0; z < h; z++) for (let x = 0; x < w; x++, k++) { const X = (x + .5) * .5, Z = (z + .5) * .5, f = Level.floor(X, Z); if (f > 90) continue; const m = Level.mulAt(X, Z, Math.min(1.1, Level.ceil(X, Z) - .2)); F[k] = 1; for (let a = 0; a < 4; a++) A[k * 4 + a] = m[a] * 255; } /* rembes ke dinding supaya tepi tidak gelap */ for (let z = 1; z < h - 1; z++) for (let x = 1; x < w - 1; x++) { const k = z * w + x; if (F[k]) continue; for (const d of [-1, 1, -w, w]) if (F[k + d]) { for (let a = 0; a < 4; a++) A[k * 4 + a] = A[(k + d) * 4 + a]; break; } } lm = tex2(A, w, h); },
      () => { const q = Level.sub, qs = [], pk = {}; for (const p of D().pockets) pk[Math.floor(p.z / q.S) * q.W2 + Math.floor(p.x / q.S)] = p.y; for (let z = 0; z < q.H2; z++) { let run = null; for (let x = 0; x <= q.W2; x++) { const k = z * q.W2 + x, ok = x < q.W2 && q.cell[k], lim = ok ? (pk[k] === undefined ? 90 : pk[k]) : 0, tp = ok ? q.top[k] : 0; if (run && (!ok || run[4] !== lim || run[5] !== tp)) { qs.push(run); run = null; } if (ok) { if (!run) run = [x * q.S, z * q.S, 0, (z + 1) * q.S, lim, tp]; run[2] = (x + 1) * q.S; } } } mesh = grid(qs); const s = D().shaft, h = s.half; box = grid([[s.cx - h, s.cz - h, s.cx + h, s.cz + h, 900, 900]]); lake = grid([[75.4, -60, 142, 118, 900, 900]]); }
    ];
  }

  /* cincin riak: kuat 0..1, jari = jangkauan meter. Yang lemah tidak menggusur yang kuat */
  function ripple(x, z, kuat, jari) { let r = null; if (rings.length < 8) rings.push(r = {}); else { for (const q of rings) if (!r || q.k * Math.exp(-q.a) < r.k * Math.exp(-r.a)) r = q; if (r.k * Math.exp(-r.a) > kuat) return; } r.x = x; r.z = z; r.a = 0; r.k = clamp(kuat, 0, 1.4); r.j = jari || 4; }
  /* jejak renang berbentuk V; dipanggil tiap frame selama bergerak. Dua perenang sekaligus */
  function wake(x, z, yaw, laju) { let w = null; for (const q of wakes) if (q.k > .02 && hyp(q.x - x, q.z - z) < 2.5) w = q; if (!w) w = wakes[0].k <= wakes[1].k ? wakes[0] : wakes[1]; w.x = x; w.z = z; if (w.k > .02) { const d = angDiff(w.yaw, yaw); w.yaw += d * .12; } else w.yaw = yaw; w.to = clamp(laju / 3.2, 0, 1.3); w.on = .15; }
  function bubbles(x, y, z, n, sp) { for (let i = 0; i < n && bub.length < 70; i++) bub.push({ x: x + rr(-1, 1) * (sp || .2), y: y + rr(-.2, .2), z: z + rr(-1, 1) * (sp || .2), v: rr(.5, 1.3), s: rr(.012, .045), p: rr(0, 6) }); }

  function step(cam, t) {
    let dt = clamp(t - last, 0, .1); if (Math.abs(t - last) > 1) dt = .016; last = t;
    for (let i = rings.length - 1; i >= 0; i--) { rings[i].a += dt; if (rings[i].a * 1.55 > rings[i].j + 1 || rings[i].a > 6) rings.splice(i, 1); }
    for (const w of wakes) { if (w.on > 0) { w.on -= dt; w.k = damp(w.k, w.to, 4, dt); } else w.k = damp(w.k, 0, 1.2, dt); }
    const c = cam.p, mode = Level.mode, W0 = Level.water;
    /* tetes dari plafon */
    if (mode === 0 && (dripT -= dt) < 0) { dripT = rr(.35, 1.3); const a = rnd() * TAU, d = rr(1.5, 9), x = c[0] + Math.cos(a) * d, z = c[2] + Math.sin(a) * d, h = Level.ceil(x, z); if (h > W0 + .6 && Level.floor(x, z) < W0) drops.push({ x, y: Math.min(h, W0 + 7), z, v: 0 }); }
    for (let i = drops.length - 1; i >= 0; i--) { const q = drops[i]; q.v += 9.8 * dt; q.y -= q.v * dt; if (q.y < W0) { ripple(q.x, q.z, .16, 1.3); if (api.onDrip) api.onDrip(q.x, W0, q.z); drops.splice(i, 1); } else if (c[1] > W0) R.sprite([q.x, q.y, q.z], .10, 2, [.10, .13, .14], .8, .10); }
    for (let i = bub.length - 1; i >= 0; i--) { const q = bub[i]; q.y += q.v * dt; q.x += Math.sin(t * 5 + q.p) * .15 * dt; const s = Level.surfaceAt(q.x, q.z); if (q.y > Math.min(s, Level.ceil(q.x, q.z) - .02)) { if (rnd() < .3) ripple(q.x, q.z, .12, .9); bub.splice(i, 1); } else R.sprite([q.x, q.y, q.z], q.s, 3, [.10, .16, .15], .9); }
    if (mode === 2) rain(c, t); else if (api.under) motes(c, t);
  }
  /* lumpur melayang di sorot senter */
  function motes(c, t) {
    const L = R.light, n = R.level < 2 ? 26 : 64, B = 3.2; for (let i = 0; i < n; i++) { const h = (k) => { const s = Math.sin(i * 12.9898 + k * 78.233) * 43758.5453; return s - Math.floor(s); }, w = (v, a) => ((v - a) % B + B * 1.5) % B - B / 2, x = c[0] + w(h(1) * B + Math.sin(t * .2 + i) * .2, c[0]), y = c[1] + w(h(2) * B - t * .03, c[1]), z = c[2] + w(h(3) * B + t * .05, c[2]); const dx = x - L.p[0], dy = y - L.p[1], dz = z - L.p[2], d = Math.sqrt(dx * dx + dy * dy + dz * dz) + .01, s = smooth(L.cone[0] - .08, L.cone[1], (dx * L.d[0] + dy * L.d[1] + dz * L.d[2]) / d) * smooth(.25, .7, d) / (1 + d * .8); const b = (.02 + s * .5) * (L.c[1] > .05 ? 1 : .2) * (y < Level.water ? 1 : 0); if (b > .015) R.sprite([x, y, z], .006 + h(4) * .016, h(5) > .8 ? 1 : 0, [.30 * b, .46 * b, .36 * b], 1); }
  }
  function rain(c, t) { const n = R.level < 2 ? 60 : 170, L = R.light; for (let i = 0; i < n; i++) { const h = (k) => { const s = Math.sin(i * 41.13 + k * 17.77) * 9631.77; return s - Math.floor(s); }, r = 1.2 + h(1) * 11, a = h(2) * TAU, sp = 13 + h(3) * 5, y = 9 - ((t * sp + h(4) * 14) % 14), x = c[0] + Math.cos(a) * r - y * .16, z = c[2] + Math.sin(a) * r + y * .05; if (x < 70.3 && c[1] + y < 33.6) continue; const dx = x - L.p[0], dy = c[1] + y - L.p[1], dz = z - L.p[2], d = Math.sqrt(dx * dx + dy * dy + dz * dz), s = smooth(L.cone[0], L.cone[1], (dx * L.d[0] + dy * L.d[1] + dz * L.d[2]) / d) / (1 + d * .25) * Math.min(1, L.c[0]), b = .035 + s * .22 + (api.flash || 0) * .25; R.sprite([x, c[1] + y, z], .34, 2, [b * .75, b * .92, b], .8, .035); } }

  function copy() { const w = R.w, h = R.h; gl.activeTexture(gl.TEXTURE3); if (!scr || scrW !== w || scrH !== h) { if (scr) gl.deleteTexture(scr); scr = gl.createTexture(); scrW = w; scrH = h; gl.bindTexture(gl.TEXTURE_2D, scr); gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA, w, h, 0, gl.RGBA, gl.UNSIGNED_BYTE, null); for (const [k, v] of [[gl.TEXTURE_WRAP_S, gl.CLAMP_TO_EDGE], [gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE], [gl.TEXTURE_MIN_FILTER, gl.LINEAR], [gl.TEXTURE_MAG_FILTER, gl.LINEAR]]) gl.texParameteri(gl.TEXTURE_2D, k, v); } else gl.bindTexture(gl.TEXTURE_2D, scr); gl.copyTexSubImage2D(gl.TEXTURE_2D, 0, 0, 0, 0, 0, w, h); }
  /* empat lampu terdekat yang tidak terhalang, untuk kilau memanjang */
  function lights(cam, t) { if (Math.abs(t - nearT) > .4) { nearT = t; const c = cam.p, tw = Level.mode !== 0; near4 = Level.data.lamps.filter(l => !!l.t === tw && l.c[0] + l.c[1] + l.c[2] > .5).map(l => ({ l, d: hyp(l.x - c[0], l.z - c[2]) })).filter(a => a.d < 34).sort((a, b) => a.d - b.d).filter(a => tw || Level.ray(c[0], Math.max(c[1], Level.water + .3), c[2], l_(a.l, 0), a.l.y, l_(a.l, 2), .4)).slice(0, 9); } halo(cam); for (let i = 0; i < 4; i++) { const a = near4[i]; LP.set(a ? [a.l.x, a.l.y, a.l.z, 1 / (a.l.r * 3)] : [0, -99, 0, 1], i * 4); LC.set(a ? a.l.c : [0, 0, 0], i * 3); } }
  /* halo kabut di sekitar lampu */
  function halo(cam) { const e = R.env.emg, u = api.under; for (const a of near4) { const l = a.l, d = Math.hypot(l.x - cam.p[0], l.y - cam.p[1], l.z - cam.p[2]), f = Math.exp(-d * R.env.fogD * 1.1) * smooth(.5, 2.5, d) * e * (u ? .25 : 1), m = Math.max(l.c[0], l.c[1], l.c[2]), k = .34 * f * Math.min(1.3, m) / m; if (l.y < Level.water || l.h) continue; const p = [l.x, l.y, l.z]; R.sprite(p, .42 + l.r * .02, 0, l.c.map(v => v * k), 1); R.sprite(p, 1.1 + l.r * .09, 0, l.c.map(v => v * k * .32), 1); } }
  const l_ = (l, k) => k ? l.z : l.x;

  function draw(vp, cam, t) {
    if (!mesh) return; const m = Level.mode, c = cam.p, y = m === 2 ? Level.data.top.water : Level.water, u0 = m !== 2 && c[1] < (m ? y : Level.surfaceAt(c[0], c[2])); api.under = u0; step(cam, t);
    const p = tier(), g = m === 2 ? lake : m === 1 ? box : mesh; if (!p.lo) copy(); lights(cam, t); const u = R.use(p), L = R.light, e = R.env;
    gl.uniformMatrix4fv(u.uVP, false, vp); const f1 = (n, v) => { if (u[n]) gl.uniform1f(u[n], v); }, f3 = (n, v) => { if (u[n]) gl.uniform3fv(u[n], v); };
    f1('uY', y); f1('uT', t % 1000); f1('uFl', api.flash || 0); f1('uUnder', u0 ? 1 : 0); f1('uLake', m === 2 ? 1 : 0); f1('uFogD', e.fogD); f1('uBeam', L.beam); f1('uEmg', e.emg); f3('uCam', c); f3('uLP', L.p); f3('uLD', L.d); f3('uLC', L.c); f3('uFog', e.fog); f3('uFluor', e.fluor); if (u.uCone) gl.uniform2fv(u.uCone, L.cone); if (u.uRes) gl.uniform2f(u.uRes, R.w, R.h);
    RS.fill(0); const rs = p.lo ? rings.slice().sort((a, b) => b.k * Math.exp(-b.a) - a.k * Math.exp(-a.a)) : rings; rs.forEach((r, i) => { if (i < 8) { RS.set([r.x, r.z, r.a, r.k], i * 4); RQ[i] = r.j; } }); if (u.uR) gl.uniform4fv(u.uR, RS); if (u.uRq) gl.uniform1fv(u.uRq, RQ);
    wakes.forEach((w, i) => { WK.set([w.x || 0, w.z || 0, Math.cos(w.yaw || 0), Math.sin(w.yaw || 0)], i * 4); WS[i] = w.k; }); if (u.uK) gl.uniform4fv(u.uK, WK); if (u.uKs) gl.uniform2fv(u.uKs, WS); if (u.uL4) gl.uniform4fv(u.uL4, LP); if (u.uC4) gl.uniform3fv(u.uC4, LC);
    const sf = D().shaft; if (u.uSh) gl.uniform4f(u.uSh, sf.cx, sf.cz, sf.half, m === 1 ? 1 : 0); const q = R.pl[1]; if (u.uPL) gl.uniform4f(u.uPL, q.p[0], q.p[1], q.p[2], 1 / (q.r * q.r)); f3('uPC', q.c);
    const bt = (n, k, x) => { if (!u[n]) return; gl.activeTexture(gl.TEXTURE0 + k); gl.bindTexture(gl.TEXTURE_2D, x); gl.uniform1i(u[n], k); }; bt('uScr', 3, scr); bt('uHM', 4, hm); bt('uLM', 5, lm); bt('uNz', 6, nt); gl.activeTexture(gl.TEXTURE0);
    gl.disable(gl.CULL_FACE); gl.depthMask(false); gl.enable(gl.BLEND); gl.blendFunc(gl.SRC_ALPHA, gl.ONE_MINUS_SRC_ALPHA); gl.bindBuffer(gl.ARRAY_BUFFER, g.vb); gl.bindBuffer(gl.ELEMENT_ARRAY_BUFFER, g.ib); R.attrs([[p.a.aP, 3, gl.FLOAT, false, 20, 0], [p.a.aU, 2, gl.FLOAT, false, 20, 12]]); gl.drawElements(gl.TRIANGLES, g.n, gl.UNSIGNED_SHORT, 0); R.draws++; R.tris += g.n / 3; gl.enable(gl.CULL_FACE); R.curMat = null;
  }
  /* langit badai + sambaran; dipanggil dari kait sky saat di puncak */
  function sky(vp, cam, t, flash) {
    if (Level.mode !== 2) return; api.flash = flash || 0; if (!skyP) skyP = R.prog(`attribute vec2 aP; varying vec2 v; void main(){v=aP; gl_Position=vec4(aP,.99999,1.);}`, GLSL.prec + SKY + `
varying vec2 v; uniform vec3 uF,uRt,uUp; uniform vec2 uTn; uniform float uSd;
void main(){ vec3 d=normalize(uF+uRt*v.x*uTn.x+uUp*v.y*uTn.y); vec3 c=skyc(d); float a=atan(d.z,d.x);
 if(uFl>.05){ float y=d.y, x=uSd+(texture2D(uNz,vec2(y*.9+uSd,.37)).w-.5)*.34+(texture2D(uNz,vec2(y*3.7,uSd)).w-.5)*.09; float w=abs(a-x); float on=smoothstep(.02,.05,y)*smoothstep(.62,.4,y); c+=on*uFl*(vec3(.9,.95,1.)*.00022/(w*w+.00004)+vec3(.3,.4,.6)*.012/(w+.05)); }
 gl_FragColor=vec4(sqrt(1.-exp(-c)),1.); }`);
    const u = R.use(skyP), asp = R.w / R.h, tn = Math.tan((cam.fov || R.fov) / 2); gl.uniform3fv(u.uF, R.camF); gl.uniform3fv(u.uRt, R.camR); gl.uniform3fv(u.uUp, R.camU); gl.uniform2f(u.uTn, tn * asp, tn); gl.uniform1f(u.uT, t % 1000); gl.uniform1f(u.uFl, api.flash); gl.uniform1f(u.uSd, api.bolt); gl.activeTexture(gl.TEXTURE6); gl.bindTexture(gl.TEXTURE_2D, nt); gl.uniform1i(u.uNz, 6); gl.activeTexture(gl.TEXTURE0); gl.depthMask(false); gl.disable(gl.BLEND); gl.bindBuffer(gl.ARRAY_BUFFER, R.qb); R.attrs([[skyP.a.aP, 2, gl.FLOAT, false, 0, 0]]); gl.disable(gl.CULL_FACE); gl.drawArrays(gl.TRIANGLES, 0, 3); gl.enable(gl.CULL_FACE); R.draws++; R.curMat = null;
  }
  /* mata di bawah air: kabut hijau pekat, warna senter terserap. Panggil SETELAH env/light/post frame ini diisi; k = 0..1 peralihan */
  function env(r, cam, under, k) {
    if (!under) return; k = k === undefined ? 1 : k; const e = r.env, L = r.light, o = r.post, mx = (a, b) => a.map((v, i) => lerp(v, b[i], k)); e.fog = mx(e.fog, [.0040, .0125, .0100]); e.fogD = lerp(e.fogD, .135, k); e.amb = mx(e.amb, [.004, .011, .009]); e.fluor = e.fluor.map((v, i) => v * lerp(1, [.3, .6, .55][i], k)); L.c = L.c.map((v, i) => v * lerp(1, [.55, 1.0, .80][i], k)); L.beam = lerp(L.beam, .075, k); o.tint = mx(o.tint, [.72, 1.10, .98]); o.ab = lerp(o.ab, .16, k); o.vig = lerp(o.vig, 1.0, k);
  }
  /* suasana puncak bendungan */
  function outdoor(r, cam, t, flash) { const e = r.env, f = api.flash = flash || 0; e.fog = [.012 + f * .10, .019 + f * .125, .023 + f * .15]; e.fogD = .0085; e.amb = [.020 + f * .16, .028 + f * .19, .034 + f * .23]; e.fluor = [.05 + f * .8, .07 + f * .95, .09 + f * 1.15]; r.light.shadow = r.light.shadow && f < .3; }
  const api = { jobs, ripple, wake, bubbles, draw, env, sky, outdoor, under: false, flash: 0, bolt: .25, onDrip: null, clear() { rings.length = bub.length = drops.length = 0; wakes[0].k = wakes[1].k = 0; }, rings };
  return api;
})();
