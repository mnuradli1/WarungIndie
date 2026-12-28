'use strict';
/* Pencahayaan akhir di GPU khusus Foto Arwah. Raster 3D tetap dihitung CPU (engine.js);
   di sini dihitung bayangan senter & kilat kamera, lampu titik berwarna dinamis (pantulan kilat,
   lampu merah kamar gelap, lampu studio), warna ruang per palet, gelap sudut (SSAO),
   debu sorot (volumetrik), kabut jarak, bekas kilat di retina (sisa), dan robekan layar.
   Kalau WebGL2 tidak tersedia atau dimatikan, engine.js otomatis memakai jalur CPU. */
const Sinar = (() => {
  let c = null, gl = null, pr = null, U = {}, ada = false, hidup = false, bw = 0, bh = 0, sw0 = 0, sh0 = 0;
  let texA = null, hasA = false;
  const nol = new Float32Array(1), pAmb = new Float32Array(48), pLamp = new Float32Array(48);
  const ptPos = new Float32Array(16), ptCol = new Float32Array(16);

  const VS = `#version 300 es
void main(){vec2 p=vec2(gl_VertexID==1?3.:-1.,gl_VertexID==2?3.:-1.);gl_Position=vec4(p,0.,1.);}`;

  const FS = `#version 300 es
precision highp float;precision highp int;precision highp sampler2D;out vec4 O;
uniform sampler2D C,Z,L,S,A;
uniform vec2 R,SR,HO,M;
uniform float FOC,SF,fl,lk,reach,fogD,kilat,sisa,gray,vig,tb,seed,grain,shade,ao,vol,tear;
uniform vec3 fRGB,fog,tint,cam,rx,ux,fx,pAmb[16],pLamp[16];
uniform vec4 PL[4];
uniform vec4 PC[4];
float h1(vec2 p){p=fract(p*vec2(.1031,.1030));p+=dot(p,p.yx+33.33);return fract((p.x+p.y)*p.x);}
float bay(ivec2 p){int b[16]=int[16](0,4,1,5,6,2,7,3,1,5,0,4,7,3,6,2);return float(b[(p.y&3)*4+(p.x&3)]);}
float coneM(vec2 p){float d=length(p-M)/min(R.x,R.y);float v=d<.2?1.:d<.5?1.-(d-.2)/.3*.72:d<.72?.28*(1.-(d-.5)/.22):0.;return v+.09*exp(-pow((d-.43)/.03,2.))+.025;}
float vis(vec2 sp,float iz){ivec2 q=ivec2(sp);if(q.x<0||q.y<0||q.x>=int(SR.x)||q.y>=int(SR.y))return 1.;return texelFetch(S,q,0).r>iz*1.035+.004?0.:1.;}
vec2 sm(vec3 v){return SR*.5+vec2(v.x-HO.x,-(v.y-HO.y))*SF/max(v.z,.05);}
vec3 vAt(ivec2 q){ivec2 qc=clamp(q,ivec2(0),ivec2(R)-1);float iq=texelFetch(Z,qc,0).r;float zq=iq>0.?1./iq:40.;return vec3((float(qc.x)-R.x*.5)/FOC,(R.y*.5-float(qc.y))/FOC,1.)*zq;}
vec3 recN(ivec2 p,vec3 v){vec3 vL=vAt(p-ivec2(1,0)),vR=vAt(p+ivec2(1,0)),vD=vAt(p+ivec2(0,1)),vU=vAt(p-ivec2(0,1));vec3 dX=(abs(vR.z-v.z)<abs(v.z-vL.z))?(vR-v):(v-vL);vec3 dY=(abs(vU.z-v.z)<abs(v.z-vD.z))?(vU-v):(v-vD);vec3 n=cross(dX,dY);float ln=dot(n,n);if(ln<1e-9)return vec3(0.,0.,-1.);n*=inversesqrt(ln);return dot(n,-v)<0.?-n:n;}
float pcf8(vec2 s,float iz,float rad,float ang){vec2 pd[8]=vec2[8](vec2(-.61,.18),vec2(.29,.64),vec2(.69,-.24),vec2(-.21,-.67),vec2(-.91,-.35),vec2(.88,.41),vec2(-.15,.94),vec2(.32,-.89));float ca=cos(ang),sa=sin(ang),a=0.;for(int i=0;i<8;i++){vec2 d=vec2(pd[i].x*ca-pd[i].y*sa,pd[i].x*sa+pd[i].y*ca)*rad;a+=vis(s+d,iz);}return a*.125;}
float bPat(vec3 p){float pan=sin(p.x*14.)*cos(p.z*14.)*.45;float gr=sin(p.x*36.+p.y*22.+p.z*31.)*.55;return pan+gr;}
vec3 bumpNW(vec3 p,vec3 n,float k){float e=.014,b0=bPat(p);vec3 gr=vec3(bPat(p+vec3(e,0.,0.))-b0,bPat(p+vec3(0.,e,0.))-b0,bPat(p+vec3(0.,0.,e))-b0);gr-=n*dot(gr,n);return normalize(n-gr*k);}
vec3 filmicHDR(vec3 col,float tb,float dith){vec3 x=pow(max(col,vec3(0.))/275.,vec3(1./(.92+.28*tb)))*(.90+.15*tb);vec3 toe=x*x/(x+.024);vec3 s=max(toe-.72,vec3(0.));vec3 y=min(toe,vec3(.72))+.28*(1.-exp(-s/.28));float hi=smoothstep(.82,1.55,max(x.r,max(x.g,x.b)));y=mix(y,vec3(dot(y,vec3(.299,.587,.114))),hi*.34);return clamp(y+dith/255.,0.,1.);}
void main(){
 ivec2 p=ivec2(clamp(int(gl_FragCoord.x),0,int(R.x)-1),clamp(int(R.y-gl_FragCoord.y),0,int(R.y)-1));
 if(tear>0.){float b=floor(float(p.y)/5.);if(h1(vec2(b,floor(seed*997.)))<tear*.16)p.x=clamp(p.x+int((h1(vec2(b,seed*31.))-.5)*R.x*.16*tear),0,int(R.x)-1);}
 vec2 P=vec2(p);float iz=texelFetch(Z,p,0).r;
 vec2 av=P/R*2.-1.;float vd=dot(av,av)*.62;
 vec3 r=fog;float z=iz>0.?1./iz:40.;
 vec3 v=vec3((P.x-R.x*.5)/FOC,(R.y*.5-P.y)/FOC,1.)*z;
 float cm=coneM(P);
 float lqCur=0.;int pidCur=0;
 if(iz>0.){
  vec3 c=texelFetch(C,p,0).rgb*255.;
  if(ao>0.){
   float caW=clamp((vd*.34+tear*1.4)*R.x*.0024,0.,2.2);
   if(caW>.25){
    int cd=int(caW+.5);
    ivec2 off=ivec2(round(normalize(av+vec2(1e-4))*float(cd)));
    float cr=texelFetch(C,clamp(p+off,ivec2(0),ivec2(R)-1),0).r*255.;
    float cb=texelFetch(C,clamp(p-off,ivec2(0),ivec2(R)-1),0).b*255.;
    float caM=clamp(vd*.18+tear*.35,0.,.42);
    c.r=mix(c.r,cr,caM);c.b=mix(c.b,cb,caM);
   }
  }
  vec4 q=texelFetch(L,p,0);
  float fq=q.r*255.,lq=q.g*255.;lqCur=lq;
  int pid=clamp(int(q.b*255.+.5),0,15);pidCur=pid;
  float l=lq>=200.?lq*.01:lq*lk*.01;
  float zr=z/max(reach,.01);
  float at=1.55/(1.+.10*zr+.075*zr*zr);
  float fk=1.-exp(-z*fogD),ik=1.-fk;
  float sh=1.;
  if(shade>0.&&fl>0.){
   vec2 s=sm(v);
   if(ao>0.){sh=mix(1.,pcf8(s,iz,mix(.95,1.85,clamp(z/8.,0.,1.)),h1(P)*6.28318),shade);}
   else{float acc=0.;for(int i=0;i<4;i++)acc+=vis(s+vec2(float(i&1),float(i>>1))*1.1-.55,iz);sh=mix(1.,acc*.25,shade);}
  }
  float o=1.;
  if(ao>0.&&lq<200.){float s=0.;float rr=clamp(.3*FOC/z,2.,min(R.x,R.y)*.13);float a0=h1(P)*6.28318;
   for(int i=0;i<8;i++){float ang=a0+float(i)*2.4;float d=rr*(float(i)+.7)/8.;
    vec2 t=P+vec2(cos(ang),sin(ang))*d;if(t.x<0.||t.y<0.||t.x>=R.x||t.y>=R.y)continue;
    float z2=1./max(texelFetch(Z,ivec2(t),0).r,.001);
    vec2 t2=P-vec2(cos(ang),sin(ang))*d;float z3=1./max(texelFetch(Z,ivec2(clamp(t2,vec2(0.),R-1.)),0).r,.001);
    float dz=z-(z2+z3)*.5;s+=smoothstep(.012,.16,dz)*smoothstep(.62,.12,abs(z-z2));}
   o=1.-ao*min(1.,s/4.2);}
  vec3 nv=recN(p,v);
  vec3 nw=normalize(rx*nv.x+ux*nv.y+fx*nv.z);
    if(ao>0.&&z<12.){float bk=0.24*smoothstep(12.,1.2,z);nw=bumpNW(cam+rx*v.x+ux*v.y+fx*v.z,nw,bk);nv=normalize(vec3(dot(nw,rx),dot(nw,ux),dot(nw,fx)));}
  vec3 V=normalize(-v);
  float hemi=lq>=200.?1.:(.88+.15*nw.y);
  float fres=pow(1.-max(dot(nv,V),0.),3.0);
  vec3 w=cam+rx*v.x+ux*v.y+fx*v.z;
  vec3 Vw=normalize(cam-w);
  float F=cm*fq*at*fl/256.*sh;
  vec3 specSum=vec3(0.);
  if(lq<200.){
   float gloss=clamp(.32+.30*smoothstep(.12,.72,dot(c/255.,vec3(.3,.5,.2)))+.14*max(nw.y,0.),.24,.76);
   if(F>.002||kilat>.02){
    vec3 Lf=normalize(vec3(HO.x,HO.y,0.)-v);
    float ndl=max(dot(nv,Lf),0.);
    vec3 Hf=normalize(Lf+V);
    float ndh=max(dot(nv,Hf),0.);
    float sp=(pow(ndh,16.)*.13+pow(ndh,54.)*gloss*.42)*smoothstep(.05,.24,ndl);
    specSum+=(fRGB*F+vec3(kilat*.55))*sp*175.;
   }
  }
  vec3 pt=vec3(0.);
  for(int i=0;i<4;i++){
   float rad=PL[i].w;
   if(rad>.01){
    vec3 ld=PL[i].xyz-w;float d2=dot(ld,ld),r2=rad*rad;
    if(d2<r2){
     float d=sqrt(d2),e=1.-d/rad,att=(e*e/(1.+.34*d2))*PC[i].w;
     vec3 ldir=ld/max(d,.001);
     float wrap=lq>=200.?1.:clamp(dot(nw,ldir)*.54+.46,.22,1.);
     pt+=PC[i].rgb*att*wrap;
     if(lq<200.){
      vec3 Hp=normalize(ldir+Vw);
      float psp=pow(max(dot(nw,Hp),0.),32.)*max(dot(nw,ldir),0.)*.28;
      specSum+=PC[i].rgb*att*psp*125.;
     }
    }
   }
  }
  vec3 rim=(pAmb[pid]*18.+fog*.14+fRGB*F*28.)*fres*.26*o*(lq>=200.?0.:1.);
  vec3 direct=(pAmb[pid]*hemi+l*pLamp[pid])*(lq>=200.?1.:o)+vec3(kilat)+F*fRGB+pt*(lq>=200.?.15:o);
  r=(c*direct+specSum+rim)*ik+fog*fk;
 }
 if(ao>0.&&lqCur<200.){
  vec3 blm=vec3(0.);
  float bsc=max(1.,R.y/230.),a0=h1(P+3.1)*6.28318;
  for(int i=0;i<8;i++){
   float ang=a0+float(i)*.785398;
   float rad=((i&1)==0?2.4:5.5)*bsc;
   ivec2 np=clamp(p+ivec2(cos(ang)*rad,sin(ang)*rad),ivec2(0),ivec2(R)-1);
   float nlq=texelFetch(L,np,0).g*255.;
   if(nlq>=195.){
    float wgt=(i&1)==0?1.:.55;
    blm+=texelFetch(C,np,0).rgb*255.*(nlq*.0028)*wgt;
   }
  }
  r+=blm*pLamp[pidCur]*.12;
 }
 if(vol>0.){float g=0.;vec3 pg=vec3(0.);float zz=min(z,6.5);float j=h1(P+seed*17.);
  for(int i=0;i<7;i++){float t=zz*(float(i)+j)/7.;if(t<.28)continue;vec3 qv=v/max(v.z,.05)*t;
   float av2=exp(-t*fogD*.65)/(1.+.3*t+.12*t*t);g+=vis(sm(qv),1./t)*av2;
   vec3 qw=cam+rx*qv.x+ux*qv.y+fx*qv.z;
   for(int k=0;k<4;k++){float rad=PL[k].w;if(rad>.01){vec3 ld=PL[k].xyz-qw;float d2=dot(ld,ld);if(d2<rad*rad){float e=1.-sqrt(d2)/rad;pg+=PC[k].rgb*(e*e)*av2*PC[k].w;}}}}
  r+=(fRGB*fl*g*pow(max(cm-.025,0.),1.4)*18.+pg*5.2)*vol*zz/7.;}
 float m=dot(r,vec3(.35,.5,.15));r+=(m-r)*gray;
 r=r*(1.-vig*min(1.,vd*vd*1.15));
 float visMask=smoothstep(.003,.04,max(tint.r,max(tint.g,tint.b)));
 float gNoise=(h1(P+seed*61.)*2.-1.)*grain*.52*visMask;
 float dith=(bay(p)/7.-.5)*.9*visMask;
 r=r*tint+gNoise;
 vec3 outCol=filmicHDR(r,tb,dith);
 if(sisa>.02){vec3 prev=texture(A,gl_FragCoord.xy/R).rgb;float lum=dot(prev,vec3(.375,.5,.125));float dd=lum*sisa*.78;if(dd>.015)outCol=max(vec3(0.),outCol-vec3(dd,dd*.8,dd*.55));}
 O=vec4(outCol,1.);
}`;

  function siap() {
    try {
      c = document.getElementById('cvgl');
      if (!c) { c = document.createElement('canvas'); c.id = 'cvgl'; c.style.imageRendering = 'auto'; c.setAttribute('aria-hidden', 'true'); c.style.display = 'none'; document.getElementById('cv').after(c); }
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
    const { W, H, foc, col, zb, lit, rek } = B, b = B.basis || [1, 0, 0, 0, 1, 0, 0, 0, -1], cm = B.cam || Engine.cam;
    const baru = bw !== W || bh !== H;
    if (baru) { bw = c.width = W; bh = c.height = H; gl.viewport(0, 0, W, H); }

    const nyala = (o.flash || 0) > 0, rl = o.ekstra && o.ekstra.length ? rek.concat(o.ekstra) : rek;
    let ox = o.jp ? 0.16 : X.ox, oy = o.jp ? 0.14 : X.oy;
    if (typeof Geo !== 'undefined' && Geo.wallBlocked && B.basis) {
      if (Geo.wallBlocked(cm.x, cm.z, cm.x + b[0] * ox + b[3] * oy, cm.z + b[2] * ox + b[5] * oy)) { ox *= 0.25; oy *= 0.25; }
      if (Geo.wallBlocked(cm.x, cm.z, cm.x + b[0] * ox + b[3] * oy, cm.z + b[2] * ox + b[5] * oy)) { ox = 0; oy = 0; }
    }

    const dim = Math.max(W, H) > 330 ? 256 : 176;
    const SW = W >= H ? dim : Math.max(64, Math.round(dim * W / H)), SH = W >= H ? Math.max(64, Math.round(dim * H / W)) : dim, SFo = foc * SW / W * 0.9;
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

    /* hingga 4 lampu titik berwarna dinamis di ruang dunia: [x, y, z, r, g, b, radius, intensitas?] */
    ptPos.fill(0); ptCol.fill(0);
    const pts = o.ptLights; let adaPt = false;
    if (pts && pts.length) {
      const lim = Math.min(4, pts.length);
      for (let i = 0; i < lim; i++) {
        const q = pts[i]; if (!q || q.length < 7 || !(q[6] > 0.01)) continue;
        const k = i * 4;
        ptPos[k] = q[0]; ptPos[k + 1] = q[1]; ptPos[k + 2] = q[2]; ptPos[k + 3] = q[6];
        ptCol[k] = q[3]; ptCol[k + 1] = q[4]; ptCol[k + 2] = q[5]; ptCol[k + 3] = q[7] ?? 1;
        adaPt = true;
      }
    }
    gl.uniform4fv(u('PL'), ptPos);
    gl.uniform4fv(u('PC'), ptCol);

    const f = o.fade ?? 1, ti = o.tint || [1, 1, 1], penuh = X.mutu > 1, ref = Math.min(W, H);
    f2('R', W, H); f2('SR', sw, sh); f2('HO', ox, oy);
    f2('M', W / 2 - (o.mx || 0) * ref, H / 2 - (o.my || 0) * ref);
    f1('FOC', foc); f1('SF', SFo); f1('fl', o.flash || 0); f1('lk', o.lampK ?? 1);
    f1('reach', B.reach || 1); f1('fogD', B.fogD || 0);
    f1('kilat', o.kilat || 0); f1('sisa', hasA && o.sisa > 0.02 ? o.sisa : 0);
    f1('gray', o.gray || 0); f1('vig', o.vig || 0); f1('tb', B.terang || 1);
    f1('seed', Math.random()); f1('grain', o.grain ?? 9);
    f1('shade', X.mutu > 0 ? (o.shade ?? 0.92) : 0);
    f1('ao', penuh ? (o.ao ?? 0.46) : 0);
    f1('vol', (nyala || adaPt) && penuh ? (o.vol ?? 0.24) : 0);
    f1('tear', o.tear > 0.01 ? o.tear : 0);
    f3('fRGB', o.flashRGB || [1, 0.96, 0.84]);
    f3('fog', o.fog || [8, 8, 8]);
    f3('tint', [ti[0] * f, ti[1] * f, ti[2] * f]);
    f3('cam', [cm.x, cm.y, cm.z]);
    f3('rx', [b[0], b[1], b[2]]);
    f3('ux', [b[3], b[4], b[5]]);
    f3('fx', [b[6], b[7], b[8]]);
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
