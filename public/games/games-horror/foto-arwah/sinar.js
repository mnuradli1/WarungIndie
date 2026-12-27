'use strict';
/* Pencahayaan akhir di GPU khusus Foto Arwah. Raster 3D tetap dihitung CPU (engine.js);
   di sini dihitung bayangan senter & kilat kamera, warna ruang per palet, gelap sudut (SSAO),
   debu sorot (volumetrik), kabut jarak, bekas kilat di retina (sisa), dan robekan layar.
   Kalau WebGL2 tidak tersedia atau dimatikan, engine.js otomatis memakai jalur CPU. */
const Sinar = (() => {
  let c = null, gl = null, pr = null, U = {}, ada = false, hidup = false, bw = 0, bh = 0, sw0 = 0, sh0 = 0;
  let texA = null, hasA = false;
  const nol = new Float32Array(1), pAmb = new Float32Array(48), pLamp = new Float32Array(48);

  const VS = `#version 300 es
void main(){vec2 p=vec2(gl_VertexID==1?3.:-1.,gl_VertexID==2?3.:-1.);gl_Position=vec4(p,0.,1.);}`;

  const FS = `#version 300 es
precision highp float;precision highp int;precision highp sampler2D;out vec4 O;
uniform sampler2D C,Z,L,S,A;
uniform vec2 R,SR,HO,M;
uniform float FOC,SF,fl,lk,reach,fogD,kilat,sisa,gray,vig,tb,seed,grain,shade,ao,vol,tear;
uniform vec3 fRGB,fog,tint,pAmb[16],pLamp[16];
float h1(vec2 p){p=fract(p*vec2(.1031,.1030));p+=dot(p,p.yx+33.33);return fract((p.x+p.y)*p.x);}
float bay(ivec2 p){int b[16]=int[16](0,4,1,5,6,2,7,3,1,5,0,4,7,3,6,2);return float(b[(p.y&3)*4+(p.x&3)]);}
float coneM(vec2 p){float d=length(p-M)/R.y;float v=d<.2?1.:d<.5?1.-(d-.2)/.3*.72:d<.72?.28*(1.-(d-.5)/.22):0.;return v+.09*exp(-pow((d-.43)/.03,2.))+.025;}
float vis(vec2 sp,float iz){ivec2 q=ivec2(sp);if(q.x<0||q.y<0||q.x>=int(SR.x)||q.y>=int(SR.y))return 1.;return texelFetch(S,q,0).r>iz*1.035+.004?0.:1.;}
vec2 sm(vec3 v){return SR*.5+vec2(v.x-HO.x,-(v.y-HO.y))*SF/max(v.z,.05);}
void main(){
 ivec2 p=ivec2(clamp(int(gl_FragCoord.x),0,int(R.x)-1),clamp(int(R.y-gl_FragCoord.y),0,int(R.y)-1));
 if(tear>0.){float b=floor(float(p.y)/5.);if(h1(vec2(b,floor(seed*997.)))<tear*.16)p.x=clamp(p.x+int((h1(vec2(b,seed*31.))-.5)*R.x*.16*tear),0,int(R.x)-1);}
 vec2 P=vec2(p);float iz=texelFetch(Z,p,0).r;
 float n=(h1(P+seed*61.)*2.-1.)*grain+bay(p)*.7;
 vec3 r=fog;float z=iz>0.?1./iz:40.;
 vec3 v=vec3((P.x-R.x*.5)/FOC,(R.y*.5-P.y)/FOC,1.)*z;
 float cm=coneM(P);
 if(iz>0.){
  vec3 c=texelFetch(C,p,0).rgb*255.;
  vec4 q=texelFetch(L,p,0);
  float fq=q.r*255.,lq=q.g*255.;
  int pid=clamp(int(q.b*255.+.5),0,15);
  float l=lq>=200.?lq*.01:lq*lk*.01;
  float zr=z/max(reach,.01);
  float at=1.55/(1.+.10*zr+.075*zr*zr);
  float fk=1.-exp(-z*fogD),ik=1.-fk;
  float sh=1.;
  if(shade>0.&&fl>0.){vec2 s=sm(v);float a=0.;for(int i=0;i<4;i++)a+=vis(s+vec2(float(i&1),float(i>>1))*1.1-.55,iz);sh=mix(1.,a*.25,shade);}
  float o=1.;
  if(ao>0.&&lq<200.){float s=0.;float rr=clamp(.3*FOC/z,2.,R.y*.13);float a0=h1(P)*6.28318;
   for(int i=0;i<8;i++){float a=a0+float(i)*2.4;float d=rr*(float(i)+.7)/8.;
    vec2 t=P+vec2(cos(a),sin(a))*d;if(t.x<0.||t.y<0.||t.x>=R.x||t.y>=R.y)continue;
    float z2=1./max(texelFetch(Z,ivec2(t),0).r,.001);
    vec2 t2=P-vec2(cos(a),sin(a))*d;float z3=1./max(texelFetch(Z,ivec2(clamp(t2,vec2(0.),R-1.)),0).r,.001);
    float dz=z-(z2+z3)*.5;s+=smoothstep(.012,.16,dz)*smoothstep(.62,.12,abs(z-z2));}
   o=1.-ao*min(1.,s/4.2);}
  float F=cm*fq*at*fl/256.*sh;
  vec3 direct=(pAmb[pid]+l*pLamp[pid])*o+vec3(kilat)+F*fRGB;
  r=c*direct*ik+fog*fk;
 }
 if(vol>0.){float g=0.;float zz=min(z,6.5);float j=h1(P+seed*17.);
  for(int i=0;i<7;i++){float t=zz*(float(i)+j)/7.;if(t<.28)continue;vec3 qv=v/max(v.z,.05)*t;
   float av=exp(-t*fogD*.65)/(1.+.3*t+.12*t*t);g+=vis(sm(qv),1./t)*av;}
  r+=fRGB*fl*vol*g*zz/7.*pow(max(cm-.025,0.),1.4)*18.;}
 float m=dot(r,vec3(.35,.5,.15));r+=(m-r)*gray;
 vec2 a=P/R*2.-1.;float vd=dot(a,a)*.62;r=r*(1.-vig*min(1.,vd*vd*1.15));
 r=r*tint+n;
 r=pow(clamp(r,0.,300.)/300.,vec3(1./(.92+.28*tb)))*262.*(.86+.14*tb);
 r=floor(min(r,255.)/4.)*4.;
 if(sisa>.02){vec3 prev=texture(A,gl_FragCoord.xy/R).rgb*255.;float lum=dot(prev,vec3(.375,.5,.125));float dd=lum*sisa*.8;if(dd>=4.)r=max(vec3(0.),r-vec3(dd,dd*.8,dd*.55));}
 O=vec4(r/255.,1.);
}`;

  function siap() {
    try {
      c = document.getElementById('cvgl');
      if (!c) { c = document.createElement('canvas'); c.id = 'cvgl'; c.setAttribute('aria-hidden', 'true'); c.style.display = 'none'; document.getElementById('cv').after(c); }
      gl = c.getContext('webgl2', { alpha: false, antialias: false, depth: false, preserveDrawingBuffer: true, powerPreference: 'low-power', failIfMajorPerformanceCaveat: true });
      if (!gl) throw 0;
      rakit();
      ada = hidup = true;
      c.addEventListener('webglcontextlost', e => { e.preventDefault(); hidup = false; hasA = false; c.style.display = 'none'; });
      c.addEventListener('webglcontextrestored', () => { try { U = {}; bw = bh = sw0 = sh0 = 0; hasA = false; rakit(); ada = true; hidup = typeof opt === 'undefined' ? true : opt.gpu !== false; } catch (x) { ada = hidup = false; } });
    } catch (e) {
      ada = hidup = false; gl = null;
      if (c) c.style.display = 'none';
      if (e) console.warn('Cahaya GPU tidak dipakai:', e.message || e);
    }
  }

  function rakit() {
    const mk = (t, s) => { const q = gl.createShader(t); gl.shaderSource(q, s); gl.compileShader(q); if (!gl.getShaderParameter(q, gl.COMPILE_STATUS)) throw new Error(gl.getShaderInfoLog(q)); return q; };
    pr = gl.createProgram(); gl.attachShader(pr, mk(gl.VERTEX_SHADER, VS)); gl.attachShader(pr, mk(gl.FRAGMENT_SHADER, FS)); gl.linkProgram(pr);
    if (!gl.getProgramParameter(pr, gl.LINK_STATUS)) throw new Error(gl.getProgramInfoLog(pr));
    gl.useProgram(pr); gl.bindVertexArray(gl.createVertexArray());
    ['C', 'Z', 'L', 'S', 'A'].forEach((n, i) => {
      const t = gl.createTexture(), filt = n === 'A' ? gl.LINEAR : gl.NEAREST;
      gl.activeTexture(gl.TEXTURE0 + i); gl.bindTexture(gl.TEXTURE_2D, t);
      gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, filt);
      gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MAG_FILTER, filt);
      gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_S, gl.CLAMP_TO_EDGE);
      gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE);
      gl.uniform1i(gl.getUniformLocation(pr, n), i);
      if (n === 'A') { texA = t; gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA, 1, 1, 0, gl.RGBA, gl.UNSIGNED_BYTE, new Uint8Array(4)); }
    });
    /* uji tekstur float R32F agar aman di semua driver */
    gl.activeTexture(gl.TEXTURE3); gl.texImage2D(gl.TEXTURE_2D, 0, gl.R32F, 1, 1, 0, gl.RED, gl.FLOAT, nol);
    if (gl.getError() !== gl.NO_ERROR) throw new Error('R32F tidak didukung');
    sw0 = sh0 = 1;
    gl.pixelStorei(gl.UNPACK_ALIGNMENT, 1);
  }

  const u = n => U[n] !== undefined ? U[n] : (U[n] = gl.getUniformLocation(pr, n) || gl.getUniformLocation(pr, n + '[0]'));
  const f1 = (n, v) => gl.uniform1f(u(n), v);
  const f2 = (n, a, b) => gl.uniform2f(u(n), a, b);
  const f3 = (n, v) => gl.uniform3f(u(n), v[0], v[1], v[2]);
  const unggah = (i, baru, dalam, w, h, fmt, tipe, data) => {
    gl.activeTexture(gl.TEXTURE0 + i);
    if (baru) gl.texImage2D(gl.TEXTURE_2D, 0, dalam, w, h, 0, fmt, tipe, data);
    else gl.texSubImage2D(gl.TEXTURE_2D, 0, 0, 0, w, h, fmt, tipe, data);
  };

  /* mutu: 2 semua (bayangan + SSAO + debu), 1 hanya bayangan senter, 0 tanpa bayangan senter.
     ox/oy berada aman di dalam jari-jari tabrakan pemain (0.30 m) dan dicek terhadap dinding. */
  const X = { mutu: 2, ox: 0.18, oy: -0.17 };

  function resolve(o, B) {
    if (c.style.display) c.style.display = '';
    const { W, H, foc, col, zb, lit, rek } = B, baru = bw !== W || bh !== H;
    if (baru) { bw = c.width = W; bh = c.height = H; gl.viewport(0, 0, W, H); }

    const nyala = (o.flash || 0) > 0, rl = o.ekstra && o.ekstra.length ? rek.concat(o.ekstra) : rek;
    let ox = o.jp ? 0.16 : X.ox, oy = o.jp ? 0.14 : X.oy;
    if (typeof Geo !== 'undefined' && Geo.wallBlocked && B.basis) {
      const b = B.basis, c0 = Engine.cam;
      if (Geo.wallBlocked(c0.x, c0.z, c0.x + b[0] * ox + b[3] * oy, c0.z + b[2] * ox + b[5] * oy)) { ox *= 0.25; oy *= 0.25; }
      if (Geo.wallBlocked(c0.x, c0.z, c0.x + b[0] * ox + b[3] * oy, c0.z + b[2] * ox + b[5] * oy)) { ox = 0; oy = 0; }
    }

    const SW = W > 330 ? 256 : 176, SH = Math.max(96, Math.round(SW * H / W)), SFo = foc * SW / W * 0.9;
    let S = nol, sw = 1, sh = 1;
    if (nyala && X.mutu > 0) { S = B.bayang(rl, ox, oy, SW, SH, SFo); sw = SW; sh = SH; }
    const sBaru = sw !== sw0 || sh !== sh0; if (sBaru) { sw0 = sw; sh0 = sh; }

    unggah(0, baru, gl.RGBA8, W, H, gl.RGBA, gl.UNSIGNED_BYTE, new Uint8Array(col.buffer));
    unggah(1, baru, gl.R32F, W, H, gl.RED, gl.FLOAT, zb);
    unggah(2, baru, gl.RGBA8, W, H, gl.RGBA, gl.UNSIGNED_BYTE, new Uint8Array(lit.buffer));
    unggah(3, sBaru, gl.R32F, sw, sh, gl.RED, gl.FLOAT, S);

    /* palet warna per ruang (maks 16 ruang) */
    const pl = o.pal || [{}], defA = o.amb || [0.15, 0.15, 0.15], defL = o.lampRGB || [1.5, 1.3, 1.0];
    for (let i = 0; i < 16; i++) {
      const q = pl[i] || {}, A = q.amb || defA, Lc = q.lamp || defL, k = i * 3;
      pAmb[k] = A[0]; pAmb[k + 1] = A[1]; pAmb[k + 2] = A[2];
      pLamp[k] = Lc[0]; pLamp[k + 1] = Lc[1]; pLamp[k + 2] = Lc[2];
    }
    gl.uniform3fv(u('pAmb'), pAmb);
    gl.uniform3fv(u('pLamp'), pLamp);

    const f = o.fade ?? 1, ti = o.tint || [1, 1, 1], penuh = X.mutu > 1;
    f2('R', W, H); f2('SR', sw, sh); f2('HO', ox, oy);
    f2('M', W / 2 - (o.mx || 0) * H, H / 2 - (o.my || 0) * H);
    f1('FOC', foc); f1('SF', SFo); f1('fl', o.flash || 0); f1('lk', o.lampK ?? 1);
    f1('reach', B.reach || 1); f1('fogD', B.fogD || 0);
    f1('kilat', o.kilat || 0); f1('sisa', hasA && o.sisa > 0.02 ? o.sisa : 0);
    f1('gray', o.gray || 0); f1('vig', o.vig || 0); f1('tb', B.terang || 1);
    f1('seed', Math.random()); f1('grain', o.grain ?? 9);
    f1('shade', X.mutu > 0 ? (o.shade ?? 0.92) : 0);
    f1('ao', penuh ? (o.ao ?? 0.46) : 0);
    f1('vol', nyala && penuh ? (o.vol ?? 0.24) : 0);
    f1('tear', o.tear > 0.01 ? o.tear : 0);
    f3('fRGB', o.flashRGB || [1, 0.96, 0.84]);
    f3('fog', o.fog || [8, 8, 8]);
    f3('tint', [ti[0] * f, ti[1] * f, ti[2] * f]);
    gl.drawArrays(gl.TRIANGLES, 0, 3);
  }

  /* simpan tangkapan terakhir di GPU untuk bekas kilat di retina (sisa) */
  function rekam() {
    if (!hidup || !gl || !texA || !bw || !bh) return;
    gl.activeTexture(gl.TEXTURE4);
    gl.bindTexture(gl.TEXTURE_2D, texA);
    gl.copyTexImage2D(gl.TEXTURE_2D, 0, gl.RGBA, 0, 0, bw, bh, 0);
    hasA = true;
  }

  const mati = () => { if (c && c.style.display !== 'none') c.style.display = 'none'; };
  /* bila GPU yang kewalahan, turunkan mutu cahayanya dulu, baru resolusinya */
  const turun = () => { if (!hidup || X.mutu === 0) return false; X.mutu--; return true; };

  return {
    siap, resolve, rekam, mati, turun, X,
    get ada() { return ada; },
    get hidup() { return hidup; },
    set hidup(v) { hidup = !!v && ada && !!gl; if (!hidup) { hasA = false; mati(); } },
    get kanvas() { return hidup && c ? c : document.getElementById('cv'); }
  };
})();
