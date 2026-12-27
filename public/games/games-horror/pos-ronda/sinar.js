'use strict';
/* Pencahayaan akhir di GPU untuk Pos Ronda (ruang terbuka: langit malam & kilat, kabut jarak,
   lampu titik berwarna dinamis, kabut lembap rendah, bayangan senter dinamis, sudut gelap SSAO,
   debu di dalam sorot senter, dan garis hujan).
   Kalau WebGL2 tidak tersedia atau dimatikan, engine.js kembali ke jalur CPU tanpa galat. */
const Sinar = (() => {
  let c = null, gl = null, pr = null, U = {}, hidup = false, siapOk = false, bw = 0, bh = 0, nol = new Float32Array(1), skyRef = null;
  const plBuf = new Float32Array(16), pcBuf = new Float32Array(16);
  const VS = `#version 300 es
void main(){vec2 p=vec2(gl_VertexID==1?3.:-1.,gl_VertexID==2?3.:-1.);gl_Position=vec4(p,0.,1.);}`;
  const FS = `#version 300 es
precision highp float;precision highp int;precision highp sampler2D;out vec4 O;
uniform sampler2D C,Z,L,S,SKY;
uniform vec2 R,SR,HO,M;
uniform float FOC,SF,fl,lk,reach,fogD,gray,vig,tb,seed,grain,shade,ao,vol,tear,yaw,hor,skyK,hasSky,rain,rainT,fade,mist;
uniform vec3 fRGB,amb,lamp,fog,tint,cam,rx,ux,fx;
uniform vec4 PL[4];
uniform vec4 PC[4];
float h1(vec2 p){p=fract(p*vec2(.1031,.1030));p+=dot(p,p.yx+33.33);return fract((p.x+p.y)*p.x);}
float bay(ivec2 p){int b[16]=int[16](0,4,1,5,6,2,7,3,1,5,0,4,7,3,6,2);return float(b[(p.y&3)*4+(p.x&3)]);}
float coneM(vec2 p){float d=length(p-M)/R.y;float v=d<.2?1.:d<.5?1.-(d-.2)/.3*.72:d<.72?.28*(1.-(d-.5)/.22):0.;return v+.09*exp(-pow((d-.43)/.03,2.))+.025;}
float vis(vec2 sp,float iz){ivec2 q=ivec2(sp);if(q.x<0||q.y<0||q.x>=int(SR.x)||q.y>=int(SR.y))return 1.;return texelFetch(S,q,0).r>iz*1.028+.003?0.:1.;}
vec2 sm(vec3 v){return SR*.5+vec2(v.x-HO.x,-(v.y-HO.y))*SF/v.z;}
void main(){
  ivec2 p=ivec2(gl_FragCoord.x,R.y-gl_FragCoord.y);
  if(tear>0.){float b=floor(float(p.y)/5.);if(h1(vec2(b,floor(seed*997.)))<tear*.18)p.x=clamp(p.x+int((h1(vec2(b,seed*31.))-.5)*R.x*.16*tear),0,int(R.x)-1);}
  vec2 P=vec2(p);
  float iz=texelFetch(Z,p,0).r;
  float n=(h1(P+seed*61.)*2.-1.)*grain+bay(p)*.7;
  float z=iz>0.?1./iz:42.;
  vec3 v=vec3((P.x-R.x*.5)/FOC,(R.y*.5-P.y)/FOC,1.)*z;
  vec3 w=cam+rx*v.x+ux*v.y+fx*v.z;
  float cm=coneM(P);
  float fk=1.-exp(-z*fogD);
  vec3 r=fog;
  if(iz<=0.){
    if(hasSky>.5){
      float colA=atan((P.x-R.x*.5)/FOC);
      float su=fract((colA+yaw)*.15915494);
      float sv=clamp((P.y-hor)/FOC*.62+1.,0.,.9999);
      r=texture(SKY,vec2(su,sv)).rgb*255.*skyK;
    }
  }else{
    vec3 c=texelFetch(C,p,0).rgb*255.;
    vec2 q=texelFetch(L,p,0).rg*255.;
    float lq=q.y;
    float l=lq>=200.?lq*.01:lq*lk*.01;
    float at=1.55/(1.+.10*z/reach+.075*z*z/(reach*reach));
    float sh=1.;
    if(shade>0.&&fl>0.005){
      vec2 s=sm(v);
      float a=0.;
      for(int i=0;i<4;i++)a+=vis(s+vec2(float(i&1),float(i>>1))*1.1-.55,iz);
      sh=mix(1.,a*.25,shade);
    }
    float o=1.;
    if(ao>0.&&lq<200.){
      float s=0.;
      float rr=clamp(.32*FOC/z,2.,R.y*.13);
      float a0=h1(P)*6.28318;
      for(int i=0;i<8;i++){
        float a=a0+float(i)*2.4;
        float d=rr*(float(i)+.7)/8.;
        vec2 t=P+vec2(cos(a),sin(a))*d;
        if(t.x<0.||t.y<0.||t.x>=R.x||t.y>=R.y)continue;
        float z2=1./max(texelFetch(Z,ivec2(t),0).r,.001);
        vec2 t2=P-vec2(cos(a),sin(a))*d;
        float z3=1./max(texelFetch(Z,ivec2(clamp(t2,vec2(0.),R-1.)),0).r,.001);
        float dz=z-(z2+z3)*.5;
        s+=smoothstep(.012,.16,dz)*smoothstep(.65,.12,abs(z-z2));
      }
      o=mix(1.-ao*min(1.,s/4.2),1.,fk*.85);
    }
    vec3 pt=vec3(0.);
    if(lq<200.){
      for(int i=0;i<4;i++){
        float rad=PL[i].w;
        if(rad>0.){
          float d=length(PL[i].xyz-w);
          if(d<rad){
            float e=1.-d/rad;
            pt+=PC[i].rgb*(e*e/(1.+.16*d*d));
          }
        }
      }
    }
    float F=cm*q.x*at*fl/256.*sh;
    r=mix(c*(amb*o+l*lamp*o+F*fRGB+pt*mix(1.,o,.5)),fog,fk);
  }
  if(mist>0.005&&iz>0.){
    float hBand=smoothstep(1.85,.12,w.y);
    float zBand=smoothstep(2.2,11.5,z)*(1.-fk*.4);
    float drift=.5+.32*sin(w.x*.34+rainT*.22+sin(w.z*.21-rainT*.14))+.18*cos(w.z*.42-rainT*.19+w.x*.16);
    float mk=mist*hBand*zBand*clamp(drift,0.,1.)*.36;
    vec3 mCol=fog*1.45+vec3(9.,13.,15.)+fRGB*46.*fl*max(cm-.025,0.);
    for(int i=0;i<4;i++){
      float rad=PL[i].w;
      if(rad>0.){
        float d=length(PL[i].xyz-w);
        if(d<rad*1.15){
          float e=1.-d/(rad*1.15);
          mCol+=PC[i].rgb*38.*e*e;
        }
      }
    }
    r=mix(r,mCol,clamp(mk,0.,.46));
  }
  if(vol>0.&&fl>0.005){
    float g=0.;
    float zz=min(z,9.5);
    float j=h1(P+seed*17.);
    for(int i=0;i<8;i++){
      float t=zz*(float(i)+j)/8.;
      if(t<.35)continue;
      vec3 q=v/v.z*t;
      float wv=1./(1.+.22*t+.065*t*t);
      g+=vis(sm(q),1./t)*wv;
    }
    float dust=.82+.36*h1(floor(P*.5+vec2(0.,rainT*4.)));
    r+=fRGB*fl*vol*g*(zz/8.)*pow(max(cm-.025,0.),1.35)*14.*dust;
  }
  if(rain>0.01){
    float rk=0.;float sc=R.y/220.;
    for(int i=0;i<2;i++){
      float fi=float(i);
      float sl=.10+fi*.06;
      float sx=floor((P.x+P.y*sl)/max(1.,sc*.8));
      float spd=(190.+fi*120.)*sc*(.7+.6*h1(vec2(sx,13.7+fi*9.)));
      float ch=(26.+fi*18.)*sc;
      float yS=P.y-rainT*spd+h1(vec2(sx,3.1+fi))*500.;
      float cy=floor(yS/ch);
      float fy=fract(yS/ch);
      float on=step(1.-rain*(.044+fi*.03),h1(vec2(sx,cy+fi*71.)));
      float len=.22+.26*h1(vec2(sx+7.,cy));
      float dr=on*step(fy,len)*(.35+.65*fy/len);
      rk+=dr*(1.-fi*.35);
    }
    float lr=14.+60.*max(cm-.025,0.)*fl+32.*amb.b;
    r+=vec3(.88,.94,1.06)*rk*lr;
  }
  float m=dot(r,vec3(.35,.5,.15));
  r+=(m-r)*gray;
  vec2 a=P/R*2.-1.;
  float d=dot(a,a)*.62;
  r=r*(1.-vig*min(1.,d*d*1.15));
  r=r*tint*fade+n;
  r=pow(clamp(r,0.,300.)/300.,vec3(1./(.92+.28*tb)))*262.*(.86+.14*tb);
  r=floor(min(r,255.)/4.)*4.;
  O=vec4(r/255.,1.);
}`;

  function siap() {
    if (c) return siapOk;
    try {
      c = document.createElement('canvas'); c.id = 'cvgl';
      c.style.cssText = 'position:fixed;inset:0;width:100%;height:100%;image-rendering:pixelated;pointer-events:none;display:none';
      document.getElementById('cv').after(c);
      gl = c.getContext('webgl2', { alpha: false, antialias: false, depth: false, powerPreference: 'low-power', failIfMajorPerformanceCaveat: true });
      if (!gl) throw 0;
      rakit(); siapOk = true; hidup = true;
      c.addEventListener('webglcontextlost', e => { e.preventDefault(); hidup = false; c.style.display = 'none'; });
      c.addEventListener('webglcontextrestored', () => {
        try { U = {}; bw = bh = 0; skyRef = null; rakit(); siapOk = true; hidup = typeof opt === 'undefined' ? true : !!opt.gpu; }
        catch (x) { siapOk = false; hidup = false; }
      });
    } catch (e) {
      siapOk = false; hidup = false;
      if (c) c.style.display = 'none';
      if (e) console.warn('Cahaya GPU tidak dipakai:', e.message || e);
    }
    return siapOk;
  }

  function rakit() {
    const mk = (t, s) => {
      const q = gl.createShader(t); gl.shaderSource(q, s); gl.compileShader(q);
      if (!gl.getShaderParameter(q, gl.COMPILE_STATUS)) throw new Error(gl.getShaderInfoLog(q));
      return q;
    };
    pr = gl.createProgram(); gl.attachShader(pr, mk(gl.VERTEX_SHADER, VS)); gl.attachShader(pr, mk(gl.FRAGMENT_SHADER, FS)); gl.linkProgram(pr);
    if (!gl.getProgramParameter(pr, gl.LINK_STATUS)) throw new Error(gl.getProgramInfoLog(pr));
    gl.useProgram(pr); gl.bindVertexArray(gl.createVertexArray());
    ['C', 'Z', 'L', 'S', 'SKY'].forEach((n, i) => {
      const t = gl.createTexture(); gl.activeTexture(gl.TEXTURE0 + i); gl.bindTexture(gl.TEXTURE_2D, t);
      gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, gl.NEAREST);
      gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MAG_FILTER, gl.NEAREST);
      gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_S, i === 4 ? gl.REPEAT : gl.CLAMP_TO_EDGE);
      gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE);
      gl.uniform1i(gl.getUniformLocation(pr, n), i);
    });
    gl.pixelStorei(gl.UNPACK_ALIGNMENT, 1);
  }

  const u = n => U[n] ?? (U[n] = gl.getUniformLocation(pr, n));
  const f1 = (n, v) => gl.uniform1f(u(n), v), f2 = (n, a, b) => gl.uniform2f(u(n), a, b), f3 = (n, v) => gl.uniform3f(u(n), v[0], v[1], v[2]);
  const unggah = (i, dalam, w, h, fmt, tipe, data) => { gl.activeTexture(gl.TEXTURE0 + i); gl.texImage2D(gl.TEXTURE_2D, 0, dalam, w, h, 0, fmt, tipe, data); };

  /* mutu: 2 semua (bayangan + SSAO + debu), 1 bayangan saja, 0 paling ringan */
  const X = { mutu: 2, ox: 0.26, oy: -0.22 };

  function resolve(o, B) {
    if (!hidup || !gl) return;
    if (c.style.display) c.style.display = '';
    const { W, H, foc, col, zb, lit, rek } = B, cm = B.cam || Engine.cam, b = B.basis || [1, 0, 0, 0, 1, 0, 0, 0, -1];
    if (bw !== W || bh !== H) { bw = c.width = W; bh = c.height = H; gl.viewport(0, 0, W, H); }
    const nyala = (o.flash || 0) > 0.005;
    const dim = Math.max(W, H) > 330 ? 240 : 168;
    const SW = W >= H ? dim : Math.max(64, Math.round(dim * W / H));
    const SH = W >= H ? Math.max(64, Math.round(dim * H / W)) : dim;
    const SFo = foc * SW / W * 0.9;
    let S = nol, sw = 1, sh = 1;
    if (nyala && X.mutu > 0) { S = B.bayang(rek, X.ox, X.oy, SW, SH, SFo); sw = SW; sh = SH; }
    unggah(0, gl.RGBA8, W, H, gl.RGBA, gl.UNSIGNED_BYTE, new Uint8Array(col.buffer));
    unggah(1, gl.R32F, W, H, gl.RED, gl.FLOAT, zb);
    unggah(2, gl.RG8, W, H, gl.RG, gl.UNSIGNED_BYTE, new Uint8Array(lit.buffer));
    unggah(3, gl.R32F, sw, sh, gl.RED, gl.FLOAT, S);
    if (o.sky && skyRef !== o.sky) {
      const s = o.sky.mips[0];
      unggah(4, gl.RGBA8, s.w, s.h, gl.RGBA, gl.UNSIGNED_BYTE, new Uint8Array(s.d.buffer));
      skyRef = o.sky;
    }
    plBuf.fill(0); pcBuf.fill(0);
    const pts = o.ptLights;
    if (pts && pts.length) {
      const m = Math.min(4, pts.length);
      for (let i = 0; i < m; i++) {
        const p = pts[i];
        if (!p || !(p[6] > 0)) continue;
        const j = i * 4;
        plBuf[j] = p[0]; plBuf[j + 1] = p[1]; plBuf[j + 2] = p[2]; plBuf[j + 3] = p[6];
        pcBuf[j] = p[3]; pcBuf[j + 1] = p[4]; pcBuf[j + 2] = p[5]; pcBuf[j + 3] = 1;
      }
    }
    gl.uniform4fv(u('PL'), plBuf);
    gl.uniform4fv(u('PC'), pcBuf);
    const ti = o.tint || [1, 1, 1], penuh = X.mutu > 1;
    f2('R', W, H); f2('SR', sw, sh); f2('HO', X.ox, X.oy);
    f2('M', W / 2 - (o.mx || 0) * H, H / 2 - (o.my || 0) * H);
    f1('FOC', foc); f1('SF', SFo); f1('fl', o.flash || 0); f1('lk', o.lampK ?? 1);
    f1('reach', B.reach || 1); f1('fogD', B.fogD || 0);
    f1('gray', o.gray || 0); f1('vig', o.vig || 0); f1('tb', B.terang); f1('seed', Math.random()); f1('grain', o.grain ?? 9);
    f1('shade', X.mutu > 0 ? (o.shade ?? 0.92) : 0);
    f1('ao', penuh ? (o.ao ?? 0.48) : 0);
    f1('vol', nyala && penuh ? (o.vol ?? 0.24) : 0);
    f1('tear', o.tear > 0.01 ? o.tear : 0);
    f1('yaw', cm.yaw); f1('hor', H / 2 + Math.tan(cm.pitch) * foc);
    f1('skyK', o.skyK || 1); f1('hasSky', o.sky ? 1 : 0);
    f1('rain', o.rain || 0); f1('rainT', o.rainT || 0); f1('fade', o.fade ?? 1);
    f1('mist', penuh ? (o.mist || 0) : (o.mist || 0) * 0.5);
    f3('fRGB', o.flashRGB || [1, 0.96, 0.84]); f3('amb', o.amb); f3('lamp', o.lampRGB); f3('fog', o.fog); f3('tint', ti);
    f3('cam', [cm.x, cm.y, cm.z]); f3('rx', [b[0], b[1], b[2]]); f3('ux', [b[3], b[4], b[5]]); f3('fx', [b[6], b[7], b[8]]);
    gl.drawArrays(gl.TRIANGLES, 0, 3);
  }

  const mati = () => { if (c && !c.style.display) c.style.display = 'none'; };
  /* bila GPU yang kewalahan, turunkan cahayanya dulu, baru resolusinya */
  const turun = () => { if (!hidup || X.mutu === 0) return false; X.mutu--; return true; };
  return {
    siap, resolve, mati, turun, X,
    get tersedia() { return siapOk; },
    get hidup() { return hidup; },
    set hidup(v) { hidup = !!v && siapOk && !!gl; if (!hidup) mati(); },
    get kanvas() { return hidup ? c : document.getElementById('cv'); }
  };
})();
