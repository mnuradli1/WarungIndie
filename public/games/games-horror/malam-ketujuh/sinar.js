'use strict';
/* Pencahayaan akhir di GPU (WebGL2) untuk Malam Ketujuh.
   Raster 3D tetap dihitung CPU (engine.js); di sini dihitung bayangan senter dinamis, lampu titik
   berwarna dinamis (hingga 4 sumber di ruang dunia), gelap sudut (SSAO), debu volumetrik di dalam
   sorot senter, kabut jarak yang cocok dengan Engine.setAtt, bintik film, dither Bayer, vinyet,
   dan robekan pita saat ketegangan memuncak.
   Bila WebGL2 tidak tersedia atau dimatikan, engine.js otomatis kembali ke jalur CPU tanpa galat. */
const Sinar = (() => {
  let c = null, gl = null, pr = null, U = {}, hidup = false, bisa = false, bw = 0, bh = 0;
  const nol = new Float32Array(1), plBuf = new Float32Array(16), pcBuf = new Float32Array(16);
  const VS = `#version 300 es
void main(){vec2 p=vec2(gl_VertexID==1?3.:-1.,gl_VertexID==2?3.:-1.);gl_Position=vec4(p,0.,1.);}`;
  const FS = `#version 300 es
precision highp float;precision highp int;precision highp sampler2D;out vec4 O;
uniform sampler2D C,Z,L,S;
uniform vec2 R,SR,HO,M;
uniform float FOC,SF,fl,lk,reach,fogD,gray,vig,tb,seed,tnow,grain,shade,ao,vol,tear;
uniform vec3 fRGB,amb,lamp,fog,tint,cam,rx,ux,fx;
uniform vec4 PL[4];
uniform vec4 PC[4];
float h1(vec2 p){p=fract(p*vec2(.1031,.1030));p+=dot(p,p.yx+33.33);return fract((p.x+p.y)*p.x);}
float bay(ivec2 p){int b[16]=int[16](0,4,1,5,6,2,7,3,1,5,0,4,7,3,6,2);return float(b[(p.y&3)*4+(p.x&3)]);}
float coneM(vec2 p){float d=length(p-M)/R.y;float v=d<.2?1.:d<.5?1.-(d-.2)/.3*.72:d<.72?.28*(1.-(d-.5)/.22):0.;return v+.09*exp(-pow((d-.43)/.03,2.))+.025;}
float vis(vec2 sp,float iz){ivec2 q=ivec2(sp);if(q.x<0||q.y<0||q.x>=int(SR.x)||q.y>=int(SR.y))return 1.;return texelFetch(S,q,0).r>iz*1.038+.004?0.:1.;}
vec2 sm(vec3 v){return SR*.5+vec2(v.x-HO.x,-(v.y-HO.y))*SF/max(v.z,.05);}
void main(){
  ivec2 p=ivec2(gl_FragCoord.x,R.y-gl_FragCoord.y);
  if(tear>0.){
    float b=floor(float(p.y)/5.);
    if(h1(vec2(b,floor(seed*997.)))<tear*.17)
      p.x=clamp(p.x+int((h1(vec2(b,seed*31.))-.5)*R.x*.16*tear),0,int(R.x)-1);
  }
  vec2 P=vec2(p);
  float iz=texelFetch(Z,p,0).r;
  float n=(h1(P+seed*61.)*2.-1.)*grain+bay(p)*.7;
  vec3 r=fog;
  float z=iz>0.?1./iz:40.;
  vec3 v=vec3((P.x-R.x*.5)/FOC,(R.y*.5-P.y)/FOC,1.)*z;
  float cm=coneM(P);
  if(iz>0.){
    vec3 c=texelFetch(C,p,0).rgb*255.;
    vec2 q=texelFetch(L,p,0).rg*255.;
    float lq=q.y;
    float l=lq>=200.?lq*.01:lq*lk*.01;
    float zr=z/max(reach,.05);
    float at=1.55/(1.+.10*zr+.075*zr*zr);
    float sh=1.;
    if(shade>0.&&fl>.002){
      vec2 s=sm(v);
      float a=0.;
      for(int i=0;i<4;i++)a+=vis(s+vec2(float(i&1),float(i>>1))*1.1-.55,iz);
      sh=mix(1.,a*.25,shade);
    }
    float o=1.;
    if(ao>0.&&lq<200.){
      float s=0.;
      float rr=clamp(.28*FOC/z,2.,R.y*.12);
      float a0=h1(P)*6.28318;
      for(int i=0;i<8;i++){
        float a=a0+float(i)*2.39996;
        float d=rr*(float(i)+.7)/8.;
        vec2 off=vec2(cos(a),sin(a))*d;
        vec2 t1=P+off;
        if(t1.x<0.||t1.y<0.||t1.x>=R.x||t1.y>=R.y)continue;
        float z2=1./max(texelFetch(Z,ivec2(t1),0).r,.001);
        vec2 t2=clamp(P-off,vec2(0.),R-1.);
        float z3=1./max(texelFetch(Z,ivec2(t2),0).r,.001);
        float dz=z-(z2+z3)*.5;
        s+=smoothstep(.012,.16,dz)*smoothstep(.62,.12,abs(z-z2));
      }
      o=1.-ao*min(1.,s/4.2);
    }
    float F=cm*q.x*at*fl/256.*sh;
    vec3 w=cam+rx*v.x+ux*v.y+fx*v.z;
    vec3 pt=vec3(0.);
    for(int i=0;i<4;i++){
      float rad=PL[i].w;
      if(rad>.01){
        vec3 dl=PL[i].xyz-w;
        float d=length(dl);
        if(d<rad){
          float u=1.-d/rad;
          pt+=PC[i].rgb*(u*u)/(1.+.32*d*d);
        }
      }
    }
    float fogK=1.-exp(-z*fogD);
    vec3 litCol=c*(amb*o+l*lamp*o+pt*mix(.55,1.,o)+F*fRGB);
    r=mix(litCol,fog,fogK);
  }
  if(vol>0.&&fl>.01){
    float g=0.;
    float zz=min(z,7.2);
    float j=h1(P+seed*17.);
    vec3 ray=v/max(v.z,.001);
    for(int i=0;i<8;i++){
      float t=zz*(float(i)+j)/8.;
      if(t<.24)continue;
      vec3 q=ray*t;
      float sv=shade>0.?vis(sm(q),1./t):1.;
      vec3 wp=cam+rx*q.x+ux*q.y+fx*q.z;
      float mote=.78+.22*sin(wp.x*7.1+tnow*.42)*cos(wp.y*5.9-tnow*.34+wp.z*5.3);
      g+=sv*mote/(1.+.28*t+.11*t*t);
    }
    r+=fRGB*fl*vol*g*(zz/8.)*pow(max(cm-.025,0.),1.45)*18.;
  }
  if(gray>0.){float m=dot(r,vec3(.35,.5,.15));r+=(m-r)*gray;}
  vec2 a=P/R*2.-1.;float dv=dot(a,a)*.62;
  r=r*(1.-vig*min(1.,dv*dv*1.15));
  r=r*tint+n;
  r=pow(clamp(r,0.,300.)/300.,vec3(1./(.92+.28*tb)))*262.*(.86+.14*tb);
  r=floor(min(r,255.)/4.)*4.;
  O=vec4(r/255.,1.);
}`;

  function siap() {
    try {
      const base = document.getElementById('cv'); if (!base) return;
      c = document.createElement('canvas'); c.id = 'cvgl'; c.setAttribute('aria-hidden', 'true');
      c.style.cssText = 'position:fixed;inset:0;width:100%;height:100%;image-rendering:pixelated;pointer-events:none;display:none';
      base.after(c);
      gl = c.getContext('webgl2', { alpha: false, antialias: false, depth: false, powerPreference: 'low-power', failIfMajorPerformanceCaveat: true });
      if (!gl) throw 0;
      rakit(); bisa = true; hidup = true;
      c.addEventListener('webglcontextlost', e => { e.preventDefault(); hidup = false; c.style.display = 'none'; });
      c.addEventListener('webglcontextrestored', () => { try { U = {}; bw = bh = 0; rakit(); bisa = true; hidup = typeof opt === 'undefined' || opt.gpu !== false; } catch (x) { bisa = hidup = false; } });
    } catch (e) {
      bisa = false; hidup = false;
      if (c) c.style.display = 'none';
    }
  }
  function rakit() {
    const mk = (t, s) => { const q = gl.createShader(t); gl.shaderSource(q, s); gl.compileShader(q); if (!gl.getShaderParameter(q, gl.COMPILE_STATUS)) throw new Error(gl.getShaderInfoLog(q)); return q; };
    pr = gl.createProgram(); gl.attachShader(pr, mk(gl.VERTEX_SHADER, VS)); gl.attachShader(pr, mk(gl.FRAGMENT_SHADER, FS)); gl.linkProgram(pr);
    if (!gl.getProgramParameter(pr, gl.LINK_STATUS)) throw new Error(gl.getProgramInfoLog(pr));
    gl.useProgram(pr); gl.bindVertexArray(gl.createVertexArray());
    ['C', 'Z', 'L', 'S'].forEach((n, i) => {
      const t = gl.createTexture(); gl.activeTexture(gl.TEXTURE0 + i); gl.bindTexture(gl.TEXTURE_2D, t);
      gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, gl.NEAREST); gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MAG_FILTER, gl.NEAREST);
      gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_S, gl.CLAMP_TO_EDGE); gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE);
      gl.uniform1i(gl.getUniformLocation(pr, n), i);
    });
    gl.pixelStorei(gl.UNPACK_ALIGNMENT, 1);
  }
  const u = n => U[n] ?? (U[n] = gl.getUniformLocation(pr, n));
  const f1 = (n, v) => gl.uniform1f(u(n), v), f2 = (n, a, b) => gl.uniform2f(u(n), a, b), f3 = (n, v) => gl.uniform3f(u(n), v[0], v[1], v[2]);
  const unggah = (i, dalam, w, h, fmt, tipe, data) => { gl.activeTexture(gl.TEXTURE0 + i); gl.texImage2D(gl.TEXTURE_2D, 0, dalam, w, h, 0, fmt, tipe, data); };

  /* mutu: 2 penuh (bayangan + SSAO + debu), 1 bayangan senter saja, 0 tanpa peta bayangan.
     ox/oy tetap di dalam jari-jari tabrakan pemain (0.27 m) supaya senter tidak menembus dinding lorong sempit. */
  const X = { mutu: 2, ox: 0.16, oy: -0.18 };
  function resolve(o, B) {
    if (!gl || !hidup) return;
    if (c.style.display) c.style.display = '';
    const { W, H, foc, col, zb, lit, rek } = B;
    if (bw !== W || bh !== H) { bw = c.width = W; bh = c.height = H; gl.viewport(0, 0, W, H); }
    const fl = o.flash || 0, nyala = fl > 0.002;
    const SW = W > 330 ? 240 : 168, SH = Math.max(96, Math.round(SW * H / Math.max(1, W))), SFo = foc * SW / Math.max(1, W) * 0.92;
    let S = nol, sw = 1, sh = 1;
    if (nyala && X.mutu > 0) { S = B.bayang(rek, X.ox, X.oy, SW, SH, SFo); sw = SW; sh = SH; }
    unggah(0, gl.RGBA8, W, H, gl.RGBA, gl.UNSIGNED_BYTE, new Uint8Array(col.buffer));
    unggah(1, gl.R32F, W, H, gl.RED, gl.FLOAT, zb);
    unggah(2, gl.RG8, W, H, gl.RG, gl.UNSIGNED_BYTE, new Uint8Array(lit.buffer));
    unggah(3, gl.R32F, sw, sh, gl.RED, gl.FLOAT, S);
    const f = o.fade ?? 1, ti = o.tint || [1, 1, 1], b = B.basis, penuh = X.mutu > 1;
    f2('R', W, H); f2('SR', sw, sh); f2('HO', X.ox, X.oy); f2('M', W / 2 - (o.mx || 0) * H, H / 2 - (o.my || 0) * H);
    f1('FOC', foc); f1('SF', SFo); f1('fl', fl); f1('lk', o.lampK ?? 1); f1('reach', B.reach || 1); f1('fogD', B.fogD || 0);
    f1('gray', o.gray || 0); f1('vig', o.vig || 0); f1('tb', B.terang); f1('seed', Math.random()); f1('tnow', o.time || 0); f1('grain', o.grain ?? 9);
    f1('shade', X.mutu > 0 ? (o.shade ?? 0.92) : 0);
    f1('ao', penuh ? (o.ao ?? 0.48) : 0);
    f1('vol', nyala && penuh ? (o.vol ?? 0.28) : 0);
    f1('tear', o.tear > 0.01 ? o.tear : 0);
    f3('fRGB', o.flashRGB || [1, 0.96, 0.84]); f3('amb', o.amb); f3('lamp', o.lampRGB); f3('fog', o.fog);
    f3('tint', [ti[0] * f, ti[1] * f, ti[2] * f]);
    f3('cam', [Engine.cam.x, Engine.cam.y, Engine.cam.z]);
    f3('rx', b.slice(0, 3)); f3('ux', b.slice(3, 6)); f3('fx', b.slice(6, 9));
    plBuf.fill(0); pcBuf.fill(0);
    const pts = o.ptLights;
    if (pts && pts.length) {
      const lim = Math.min(4, pts.length);
      for (let i = 0; i < lim; i++) {
        const p = pts[i]; if (!p) continue;
        const k = i * 4;
        plBuf[k] = p[0] || 0; plBuf[k + 1] = p[1] || 0; plBuf[k + 2] = p[2] || 0; plBuf[k + 3] = Math.max(0, p[6] || 0);
        pcBuf[k] = p[3] || 0; pcBuf[k + 1] = p[4] || 0; pcBuf[k + 2] = p[5] || 0; pcBuf[k + 3] = 1;
      }
    }
    gl.uniform4fv(u('PL'), plBuf);
    gl.uniform4fv(u('PC'), pcBuf);
    gl.drawArrays(gl.TRIANGLES, 0, 3);
  }
  const mati = () => { if (c && !c.style.display) c.style.display = 'none'; };
  const turun = () => { if (!hidup || X.mutu === 0) return false; X.mutu--; return true; };
  return {
    siap, resolve, mati, turun, X,
    get bisa() { return bisa; },
    get hidup() { return hidup; },
    set hidup(v) { hidup = !!(v && bisa && gl); if (!hidup) mati(); },
    get kanvas() { return hidup && c ? c : document.getElementById('cv'); }
  };
})();
