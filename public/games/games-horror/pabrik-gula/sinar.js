'use strict';
/* Pencahayaan industri di GPU (WebGL2) untuk Musim Giling.
   Raster 3D tetap dihitung CPU (engine.js); di sini dilakukan pemetaan palet tiap ruang,
   bayangan dinamis senter (termasuk jeruji & roda gigi), lampu titik dinamis berwarna
   (lentera Mandor, bara ketel, neon lab, panel/gerbang), SSAO sudut mesin/tembok,
   berkas uap & debu ampas volumetrik, kabut jarak, langit malam, dan robekan sinyal.
   Bila WebGL2 tidak tersedia atau dimatikan, engine.js otomatis memakai jalur CPU. */
const Sinar = (() => {
  let c = null, gl = null, pr = null, U = {}, hidup = false, bw = 0, bh = 0, lastSky = null;
  const nol = new Float32Array(1), nolB = new Uint8Array(4);
  const pAmbBuf = new Float32Array(24), pLampBuf = new Float32Array(24);
  const plBuf = new Float32Array(16), pcBuf = new Float32Array(16);
  const VS = `#version 300 es
void main(){vec2 p=vec2(gl_VertexID==1?3.:-1.,gl_VertexID==2?3.:-1.);gl_Position=vec4(p,0.,1.);}`;
  const FS = `#version 300 es
precision highp float;precision highp int;precision highp sampler2D;out vec4 O;
uniform sampler2D C,Z,L,S,SKY;
uniform vec2 R,SR,HO,M;
uniform float FOC,SF,fl,lk,attR,attF,gray,vig,tb,seed,grain,shade,ao,vol,tear,time,skyOn,skyK,skyH,camYaw,camPitch;
uniform vec3 fRGB,volRGB,fog,tint,cam,rx,ux,fx;
uniform vec3 pAmb[8],pLamp[8];
uniform vec4 PL[4],PC[4];
float h1(vec2 p){p=fract(p*vec2(.1031,.1030));p+=dot(p,p.yx+33.33);return fract((p.x+p.y)*p.x);}
float bay(ivec2 p){int b[16]=int[16](0,4,1,5,6,2,7,3,1,5,0,4,7,3,6,2);return float(b[(p.y&3)*4+(p.x&3)]);}
float coneM(vec2 p){float d=length(p-M)/R.y;float v=d<.2?1.:d<.5?1.-(d-.2)/.3*.72:d<.72?.28*(1.-(d-.5)/.22):0.;return v+.09*exp(-pow((d-.43)/.03,2.))+.025;}
float vis(vec2 sp,float iz){ivec2 q=ivec2(sp);if(q.x<0||q.y<0||q.x>=int(SR.x)||q.y>=int(SR.y))return 1.;return texelFetch(S,q,0).r>iz*1.032+.004?0.:1.;}
vec2 sm(vec3 v){return SR*.5+vec2(v.x-HO.x,-(v.y-HO.y))*SF/v.z;}
void main(){
 ivec2 p=clamp(ivec2(gl_FragCoord.x,R.y-gl_FragCoord.y),ivec2(0),ivec2(R)-1);
 if(tear>0.){float b=floor(float(p.y)/5.);if(h1(vec2(b,floor(seed*997.)))<tear*.16)p.x=clamp(p.x+int((h1(vec2(b,seed*31.))-.5)*R.x*.16*tear),0,int(R.x)-1);}
 vec2 P=vec2(p);
 float iz=texelFetch(Z,p,0).r;
 float n=(h1(P+seed*61.)*2.-1.)*grain+bay(p)*.7;
 float z=iz>0.?1./iz:40.;
 vec2 vp=vec2((P.x-R.x*.5)/FOC,(R.y*.5-P.y)/FOC);
 vec3 v=vec3(vp.x,vp.y,1.)*z;
 vec3 wPos=cam+(rx*vp.x+ux*vp.y+fx)*z;
 float cm=coneM(P);
 vec3 r=fog;
 if(iz<=0.){
  if(skyOn>.5){
   float colA=atan(vp.x);
   float su=fract((colA+camYaw)*.15915494);
   float hor=R.y*.5+tan(camPitch)*FOC;
   float sv=clamp((P.y-hor)/FOC*.62+1.,0.,1.-.5/skyH);
   r=texture(SKY,vec2(su,sv)).rgb*255.*skyK;
  }
 }else{
  vec3 c=texelFetch(C,p,0).rgb*255.;
  vec3 q=texelFetch(L,p,0).rgb*255.;
  float lq=q.g;
  int pi=clamp(int(q.b+.5),0,7);
  float l=lq>=200.?lq*.01:lq*lk*.01;
  float zr=z/max(attR,.1);
  float at=1.55/(1.+.10*zr+.075*zr*zr);
  float sh=1.;
  if(shade>0.&&fl>0.){
   vec2 s=sm(v);float a=0.;
   for(int i=0;i<4;i++)a+=vis(s+vec2(float(i&1),float(i>>1))*1.1-.55,iz);
   sh=mix(1.,a*.25,shade);
  }
  float o=1.;
  if(ao>0.&&lq<200.){
   float s=0.;float rr=clamp(.32*FOC/z,2.,R.y*.13);float a0=h1(P)*6.283;
   for(int i=0;i<8;i++){
    float ang=a0+float(i)*2.4;float d=rr*(float(i)+.7)/8.;
    vec2 t=P+vec2(cos(ang),sin(ang))*d;
    if(t.x<0.||t.y<0.||t.x>=R.x||t.y>=R.y)continue;
    float z2=1./max(texelFetch(Z,ivec2(t),0).r,.001);
    vec2 t2=P-vec2(cos(ang),sin(ang))*d;
    float z3=1./max(texelFetch(Z,ivec2(clamp(t2,vec2(0.),R-1.)),0).r,.001);
    float dz=z-(z2+z3)*.5;
    s+=smoothstep(.012,.16,dz)*smoothstep(.65,.12,abs(z-z2));
   }
   o=1.-ao*min(1.,s/4.0);
  }
  vec3 pt=vec3(0.);
  if(lq<199.5){
   for(int i=0;i<4;i++){
    float rad=PL[i].w;
    if(rad<=.001)continue;
    vec3 ld=PL[i].xyz-wPos;
    float d=length(ld);
    if(d<rad){
     float u=1.-d/rad;
     pt+=PC[i].rgb*(u*u/(1.+d*d*.34));
    }
   }
  }
  float F=cm*q.r*at*fl/256.*sh;
  float fk=1.-exp(-z*attF);
  float em=step(199.5,lq);
  vec3 litCol=c*(pAmb[pi]*o+l*pLamp[pi]*mix(o,1.,em)+F*fRGB+pt*(.58+.42*o));
  r=mix(litCol,fog,fk);
 }
 if(vol>0.&&fl>0.){
  float g=0.;float zz=min(z,8.2);float j=h1(P+seed*17.);float sw=h1(floor(P*.25))*6.283;
  for(int i=0;i<7;i++){
   float t=zz*(float(i)+j)/7.;
   if(t<.28)continue;
   vec3 qv=v/v.z*t;
   float wisp=.78+.22*sin(t*1.45-time*1.15+sw);
   g+=vis(sm(qv),1./t)*wisp/(1.+.26*t+.11*t*t);
  }
  r+=volRGB*fl*vol*g*zz/7.*pow(max(cm-.025,0.),1.45)*18.;
 }
 float m=dot(r,vec3(.35,.5,.15));r+=(m-r)*gray;
 vec2 a=P/R*2.-1.;float d=dot(a,a)*.62;
 r=r*(1.-vig*min(1.,d*d*1.15));
 r=r*tint+n;
 r=pow(clamp(r,0.,300.)/300.,vec3(1./(.92+.28*tb)))*262.*(.86+.14*tb);
 r=floor(min(r,255.)/4.)*4.;
 O=vec4(r/255.,1.);
}`;

  function siap() {
    try {
      const cv = document.getElementById('cv'); if (!cv) return;
      c = document.getElementById('cvgl') || document.createElement('canvas');
      c.id = 'cvgl'; c.setAttribute('aria-hidden', 'true');
      c.style.cssText = 'position:fixed;inset:0;width:100%;height:100%;image-rendering:pixelated;pointer-events:none;display:none';
      if (!c.parentNode) cv.after(c);
      gl = c.getContext('webgl2', { alpha: false, antialias: false, depth: false, powerPreference: 'low-power', failIfMajorPerformanceCaveat: true });
      if (!gl) throw 0;
      rakit(); hidup = true;
      c.addEventListener('webglcontextlost', e => { e.preventDefault(); hidup = false; c.style.display = 'none'; });
      c.addEventListener('webglcontextrestored', () => { try { U = {}; bw = bh = 0; lastSky = null; rakit(); hidup = typeof opt !== 'undefined' ? opt.gpu !== false : true; } catch (x) { hidup = false; } });
    } catch (e) {
      hidup = false; gl = null; if (c) c.style.display = 'none';
      if (e) console.warn('Cahaya GPU tidak dipakai:', e.message || e);
    }
  }

  function rakit() {
    const mk = (t, s) => {
      const q = gl.createShader(t); gl.shaderSource(q, s); gl.compileShader(q);
      if (!gl.getShaderParameter(q, gl.COMPILE_STATUS)) throw new Error(gl.getShaderInfoLog(q));
      return q;
    };
    pr = gl.createProgram();
    gl.attachShader(pr, mk(gl.VERTEX_SHADER, VS));
    gl.attachShader(pr, mk(gl.FRAGMENT_SHADER, FS));
    gl.linkProgram(pr);
    if (!gl.getProgramParameter(pr, gl.LINK_STATUS)) throw new Error(gl.getProgramInfoLog(pr));
    gl.useProgram(pr);
    gl.bindVertexArray(gl.createVertexArray());
    gl.pixelStorei(gl.UNPACK_ALIGNMENT, 1);
    ['C', 'Z', 'L', 'S', 'SKY'].forEach((n, i) => {
      const t = gl.createTexture();
      gl.activeTexture(gl.TEXTURE0 + i);
      gl.bindTexture(gl.TEXTURE_2D, t);
      gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, gl.NEAREST);
      gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MAG_FILTER, gl.NEAREST);
      gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_S, n === 'SKY' ? gl.REPEAT : gl.CLAMP_TO_EDGE);
      gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE);
      if (i === 1 || i === 3) gl.texImage2D(gl.TEXTURE_2D, 0, gl.R32F, 1, 1, 0, gl.RED, gl.FLOAT, nol);
      else gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA8, 1, 1, 0, gl.RGBA, gl.UNSIGNED_BYTE, nolB);
      gl.uniform1i(gl.getUniformLocation(pr, n), i);
    });
  }

  const u = n => U[n] ?? (U[n] = gl.getUniformLocation(pr, n));
  const f1 = (n, v) => gl.uniform1f(u(n), v);
  const f2 = (n, a, b) => gl.uniform2f(u(n), a, b);
  const f3 = (n, v) => gl.uniform3f(u(n), v[0], v[1], v[2]);
  const unggah = (i, dalam, w, h, fmt, tipe, data) => {
    gl.activeTexture(gl.TEXTURE0 + i);
    gl.texImage2D(gl.TEXTURE_2D, 0, dalam, w, h, 0, fmt, tipe, data);
  };

  /* mutu: 2 penuh (bayangan + SSAO + uap volumetrik), 1 bayangan senter saja, 0 pencahayaan GPU ringan
     ox, oy berada ketat di dalam radius tabrakan pemain (0.28m) agar kamera bayangan tidak menembus tembok */
  const X = { mutu: 2, ox: 0.19, oy: -0.16 };

  function resolve(o, B) {
    if (!gl || !pr || (gl.isContextLost && gl.isContextLost())) return false;
    try {
      if (c.style.display) c.style.display = '';
      const { W, H, foc, col, zb, lit, rek, basis } = B;
      if (bw !== W || bh !== H) { bw = c.width = W; bh = c.height = H; gl.viewport(0, 0, W, H); }
      const senter = o.senter !== undefined ? !!o.senter : (o.flash > 1.0);
      const nyala = senter && o.flash > 0;
      const SW = W > 330 ? 256 : 176, SH = Math.max(96, Math.round(SW * H / W)), SFo = foc * SW / W * 0.9;
      let S = nol, sw = 1, sh = 1;
      if (nyala && X.mutu > 0) { S = B.bayang(rek, X.ox, X.oy, SW, SH, SFo); sw = SW; sh = SH; }
      unggah(0, gl.RGBA8, W, H, gl.RGBA, gl.UNSIGNED_BYTE, new Uint8Array(col.buffer));
      unggah(1, gl.R32F, W, H, gl.RED, gl.FLOAT, zb);
      unggah(2, gl.RGBA8, W, H, gl.RGBA, gl.UNSIGNED_BYTE, new Uint8Array(lit.buffer));
      unggah(3, gl.R32F, sw, sh, gl.RED, gl.FLOAT, S);
      if (o.sky && o.sky !== lastSky) {
        const sk = o.sky.mips[0];
        unggah(4, gl.RGBA8, sk.w, sk.h, gl.RGBA, gl.UNSIGNED_BYTE, new Uint8Array(sk.d.buffer));
        lastSky = o.sky;
      }
      const pl = o.pal || [{}], bk = o.kilat || 0;
      for (let i = 0; i < 8; i++) {
        const entry = pl[i] || pl[0] || {}, A = entry.amb || o.amb, C = entry.lamp || o.lampRGB;
        const k = i * 3;
        pAmbBuf[k] = A[0] + bk; pAmbBuf[k + 1] = A[1] + bk; pAmbBuf[k + 2] = A[2] + bk;
        pLampBuf[k] = C[0]; pLampBuf[k + 1] = C[1]; pLampBuf[k + 2] = C[2];
      }
      gl.uniform3fv(u('pAmb'), pAmbBuf);
      gl.uniform3fv(u('pLamp'), pLampBuf);

      plBuf.fill(0); pcBuf.fill(0);
      if (o.ptLights && o.ptLights.length) {
        for (let i = 0; i < o.ptLights.length && i < 4; i++) {
          const L = o.ptLights[i];
          if (!L || !(L[6] > 0)) continue;
          const j = i * 4;
          plBuf[j] = L[0]; plBuf[j + 1] = L[1]; plBuf[j + 2] = L[2]; plBuf[j + 3] = L[6];
          pcBuf[j] = L[3]; pcBuf[j + 1] = L[4]; pcBuf[j + 2] = L[5]; pcBuf[j + 3] = 1;
        }
      }
      gl.uniform4fv(u('PL'), plBuf);
      gl.uniform4fv(u('PC'), pcBuf);

      const f = o.fade ?? 1, ti = o.tint || [1, 1, 1], penuh = X.mutu > 1;
      const cm = B.cam || [Engine.cam.x, Engine.cam.y, Engine.cam.z];
      const bs = basis || [1, 0, 0, 0, 1, 0, 0, 0, -1];
      f2('R', W, H); f2('SR', sw, sh); f2('HO', X.ox, X.oy); f2('M', W / 2 - (o.mx || 0) * H, H / 2 - (o.my || 0) * H);
      f1('FOC', foc); f1('SF', SFo); f1('fl', o.flash || 0); f1('lk', o.lampK ?? 1);
      f1('attR', B.attReach || 1); f1('attF', B.attFog || 0);
      f1('gray', o.gray || 0); f1('vig', o.vig || 0); f1('tb', B.terang); f1('seed', Math.random()); f1('grain', o.grain ?? 9);
      f1('shade', nyala && X.mutu > 0 ? 0.92 : 0);
      f1('ao', penuh ? (o.ao ?? 0.56) : 0);
      f1('vol', nyala && penuh ? (o.vol ?? 0.34) : 0);
      f1('tear', o.tear > 0.01 ? o.tear : 0);
      f1('time', o.time || 0);
      f1('skyOn', o.sky ? 1 : 0); f1('skyK', o.skyK ?? 1); f1('skyH', o.sky ? o.sky.mips[0].h : 64);
      f1('camYaw', Engine.cam.yaw); f1('camPitch', Engine.cam.pitch);
      f3('fRGB', o.flashRGB || [1, 0.95, 0.8]);
      f3('volRGB', o.volRGB || [1.0, 0.89, 0.68]);
      f3('fog', o.fog);
      f3('tint', [ti[0] * f, ti[1] * f, ti[2] * f]);
      f3('cam', cm);
      f3('rx', [bs[0], bs[1], bs[2]]);
      f3('ux', [bs[3], bs[4], bs[5]]);
      f3('fx', [bs[6], bs[7], bs[8]]);
      gl.drawArrays(gl.TRIANGLES, 0, 3);
      return true;
    } catch (e) {
      hidup = false; mati(); return false;
    }
  }

  const mati = () => { if (c && !c.style.display) c.style.display = 'none'; };
  /* bila GPU kewalahan, turunkan efek cahayanya dulu, baru resolusi */
  const turun = () => { if (!hidup || X.mutu === 0) return false; X.mutu--; return true; };
  return {
    siap, resolve, mati, turun, X,
    get ada() { return !!gl; },
    get tersedia() { return !!gl; },
    get hidup() { return hidup; },
    set hidup(v) { hidup = !!(v && gl); if (!hidup) mati(); },
    get kanvas() { return hidup && c ? c : document.getElementById('cv'); }
  };
})();
