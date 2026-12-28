'use strict';
/* Pencahayaan akhir di GPU (WebGL2) khusus untuk Kampung Kosong:
   ruang terbuka bermandikan sinar bulan, kabut jarak & kabut tanah yang merayap, bayangan senter dinamis,
   gelap sudut (SSAO), debu/kabut volumetrik di dalam sorot senter, pendar pelita, bintik film,
   dither Bayer, vinyet, dan robekan pita saat ancaman mendekat.
   Bila WebGL2 tidak tersedia atau dimatikan, engine.js otomatis kembali ke jalur CPU tanpa galat. */
const Sinar = (() => {
  let c = null, gl = null, pr = null, U = {}, hidup = false, siapOk = false, bw = 0, bh = 0, skyRef = null;
  const nol = new Float32Array(1), haloBuf = new Float32Array(24), plBuf = new Float32Array(16), pcBuf = new Float32Array(16);
  const VS = `#version 300 es
void main(){vec2 p=vec2(gl_VertexID==1?3.:-1.,gl_VertexID==2?3.:-1.);gl_Position=vec4(p,0.,1.);}`;
  const FS = `#version 300 es
precision highp float;precision highp int;precision highp sampler2D;out vec4 O;
uniform sampler2D C,Z,L,S,SKY;
uniform vec2 R,SR,HO,M,bulan;
uniform float FOC,SF,fl,lk,reach,fogD,tepi,mist,gray,vig,tb,seed,tnow,grain,shade,ao,vol,tear,yaw,hor,skyK,hasSky,rain,fade;
uniform vec3 fRGB,amb,lamp,fog,tint,cam,rx,ux,fx;
uniform vec4 HALO[6];
uniform int nHalo;
uniform vec4 PL[4];
uniform vec4 PC[4];
uniform int nPL;
float h1(vec2 p){p=fract(p*vec2(.1031,.1030));p+=dot(p,p.yx+33.33);return fract((p.x+p.y)*p.x);}
float bay(ivec2 p){int b[16]=int[16](0,4,1,5,6,2,7,3,1,5,0,4,7,3,6,2);return float(b[(p.y&3)*4+(p.x&3)]);}
float coneM(vec2 p){float d=length(p-M)/R.y;float v=d<.2?1.:d<.5?1.-(d-.2)/.3*.72:d<.72?.28*(1.-(d-.5)/.22):0.;return v+.09*exp(-pow((d-.43)/.03,2.))+.025;}
float vis(vec2 sp,float iz){ivec2 q=ivec2(sp);if(q.x<0||q.y<0||q.x>=int(SR.x)||q.y>=int(SR.y))return 1.;return texelFetch(S,q,0).r>iz*1.032+.003?0.:1.;}
vec2 sm(vec3 v){return SR*.5+vec2(v.x-HO.x,-(v.y-HO.y))*SF/max(v.z,.05);}
vec3 vAt(ivec2 q){ivec2 qc=clamp(q,ivec2(0),ivec2(R)-1);float iq=texelFetch(Z,qc,0).r;float zq=iq>0.?1./iq:42.;return vec3((float(qc.x)-R.x*.5)/FOC,(R.y*.5-float(qc.y))/FOC,1.)*zq;}
vec3 recN(ivec2 p,vec3 v){vec3 vL=vAt(p-ivec2(1,0)),vR=vAt(p+ivec2(1,0)),vD=vAt(p+ivec2(0,1)),vU=vAt(p-ivec2(0,1));vec3 dX=(abs(vR.z-v.z)<abs(v.z-vL.z))?(vR-v):(v-vL);vec3 dY=(abs(vU.z-v.z)<abs(v.z-vD.z))?(vU-v):(v-vD);vec3 n=cross(dX,dY);float ln=dot(n,n);if(ln<1e-9)return vec3(0.,0.,-1.);n*=inversesqrt(ln);return dot(n,-v)<0.?-n:n;}
float pcf8(vec2 s,float iz,float rad,float ang){vec2 pd[8]=vec2[8](vec2(-.61,.18),vec2(.29,.64),vec2(.69,-.24),vec2(-.21,-.67),vec2(-.91,-.35),vec2(.88,.41),vec2(-.15,.94),vec2(.32,-.89));float ca=cos(ang),sa=sin(ang),a=0.;for(int i=0;i<8;i++){vec2 d=vec2(pd[i].x*ca-pd[i].y*sa,pd[i].x*sa+pd[i].y*ca)*rad;a+=vis(s+d,iz);}return a*.125;}
float bPat(vec3 p){float bark=sin(p.x*19.+sin(p.y*12.))*cos(p.z*21.+p.y*15.);float soil=sin((p.x-p.z)*33.)*.38;return bark*.6+soil*.4;}
vec3 bumpNW(vec3 p,vec3 n,float k){float e=.014,b0=bPat(p);vec3 gr=vec3(bPat(p+vec3(e,0.,0.))-b0,bPat(p+vec3(0.,e,0.))-b0,bPat(p+vec3(0.,0.,e))-b0);gr-=n*dot(gr,n);return normalize(n-gr*k);}
vec3 filmicHDR(vec3 col,float tb,float dith){vec3 x=pow(max(col,vec3(0.))/275.,vec3(1./(.92+.28*tb)))*(.90+.15*tb);vec3 toe=x*x/(x+.024);vec3 s=max(toe-.72,vec3(0.));vec3 y=min(toe,vec3(.72))+.28*(1.-exp(-s/.28));float hi=smoothstep(.82,1.55,max(x.r,max(x.g,x.b)));y=mix(y,vec3(dot(y,vec3(.299,.587,.114))),hi*.34);return clamp(y+dith/255.,0.,1.);}
void main(){
  ivec2 p=ivec2(gl_FragCoord.x,R.y-gl_FragCoord.y);
  if(tear>0.){
    float b=floor(float(p.y)/5.);
    if(h1(vec2(b,floor(seed*997.)))<tear*.17)
      p.x=clamp(p.x+int((h1(vec2(b,seed*31.))-.5)*R.x*.16*tear),0,int(R.x)-1);
  }
  vec2 P=vec2(p);
  float iz=texelFetch(Z,p,0).r;
  vec2 av=P/R*2.-1.;float dv=dot(av,av)*.62;
  float z=iz>0.?1./iz:42.;
  vec3 v=vec3((P.x-R.x*.5)/FOC,(R.y*.5-P.y)/FOC,1.)*z;
  float cm=coneM(P);
  vec3 r=fog;
  float lqCur=0.;
  if(iz<=0.){
    if(hasSky>.5){
      float colA=atan((P.x-R.x*.5)/FOC);
      float su=fract((colA+yaw)*.15915494);
      float sv=clamp((P.y-hor)/FOC*.62+1.,0.,.9999);
      r=texture(SKY,vec2(su,sv)).rgb*255.*skyK;
    }
  }else{
    vec3 c=texelFetch(C,p,0).rgb*255.;
    vec3 q=texelFetch(L,p,0).rgb;
    float fN=q.r*255.;
    float lq=q.g*255.;lqCur=lq;
    float am=mix(bulan.x,bulan.y,q.b);
    float l=lq>=200.?lq*.01:lq*lk*.01;
    float dRad=length(vec2(v.x,v.z));
    float zr=dRad/max(reach,.05);
    float at=1.55/(1.+.10*zr+.075*zr*zr);
    float tepiK=tepi>0.?clamp((tepi-dRad)/7.,0.,1.):1.;
    float fk=1.-exp(-dRad*fogD)*tepiK;
    vec3 wp=cam+rx*v.x+ux*v.y+fx*v.z;
    if(mist>0.){
      if(wp.y<.92){
        float mh=1.-max(0.,wp.y)/.92;
        float md=clamp((dRad-2.8)/9.,0.,1.);
        float drift=.88+.12*sin(wp.x*.52+tnow*.32)*cos(wp.z*.48-tnow*.25);
        fk+=(1.-fk)*mist*mh*md*drift;
      }
    }
    float sh=1.;
    if(shade>0.&&fl>.005){
      vec2 s=sm(v);
      if(ao>0.){sh=mix(1.,pcf8(s,iz,mix(.95,1.9,clamp(z/9.,0.,1.)),h1(P)*6.28318),shade);}
      else{float acc=0.;for(int i=0;i<4;i++)acc+=vis(s+vec2(float(i&1),float(i>>1))*1.1-.55,iz);sh=mix(1.,acc*.25,shade);}
    }
    float o=1.;
    if(ao>0.&&lq<200.){
      float s=0.;
      float rr=clamp(.30*FOC/z,2.,R.y*.125);
      float a0=h1(P)*6.28318;
      for(int i=0;i<8;i++){
        float ang=a0+float(i)*2.39996;
        float d=rr*(float(i)+.7)/8.;
        vec2 off=vec2(cos(ang),sin(ang))*d;
        vec2 t1=P+off;
        if(t1.x<0.||t1.y<0.||t1.x>=R.x||t1.y>=R.y)continue;
        float z2=1./max(texelFetch(Z,ivec2(t1),0).r,.001);
        vec2 t2=clamp(P-off,vec2(0.),R-1.);
        float z3=1./max(texelFetch(Z,ivec2(t2),0).r,.001);
        float dz=z-(z2+z3)*.5;
        s+=smoothstep(.012,.16,dz)*smoothstep(.65,.12,abs(z-z2));
      }
      o=mix(1.-ao*min(1.,s/4.2),1.,fk*.82);
    }
    vec3 nv=recN(p,v);
    vec3 nw=normalize(rx*nv.x+ux*nv.y+fx*nv.z);
    if(ao>0.&&z<12.){float bk=0.28*smoothstep(12.,1.2,z);nw=bumpNW(wp,nw,bk);nv=normalize(vec3(dot(nw,rx),dot(nw,ux),dot(nw,fx)));}
    vec3 V=normalize(-v);
    vec3 Vw=normalize(cam-wp);
    float dew=clamp(.18+rain*.52+mist*.20,0.,.84)*smoothstep(-.15,.85,nw.y);
    float hemi=lq>=200.?1.:(.86+.17*nw.y);
    float fres=pow(1.-max(dot(nv,V),0.),3.0);
    float F=cm*fN*at*fl/256.*sh;
    vec3 specSum=vec3(0.);
    if(lq<200.&&F>.002){
      vec3 Lf=normalize(vec3(HO.x,HO.y,0.)-v);
      float ndl=max(dot(nv,Lf),0.);
      vec3 Hf=normalize(Lf+V);
      float ndh=max(dot(nv,Hf),0.);
      float sp=(pow(ndh,14.)*(.10+dew*.12)+pow(ndh,46.)*(.18+dew*.44))*smoothstep(.05,.24,ndl);
      specSum+=fRGB*F*sp*165.;
    }
    vec3 dynL=vec3(0.);
    if(nPL>0){
      for(int i=0;i<4;i++){
        if(i>=nPL)break;
        vec3 ld=PL[i].xyz-wp;
        float dist2=dot(ld,ld);
        float rad=max(PL[i].w,.05);
        float dL=sqrt(dist2);
        if(dL<rad){
          float att=1.-dL/rad;
          att=att*att/(1.+dist2*.14);
          vec3 ldir=ld/max(dL,.001);
          float wrap=lq>=200.?1.:clamp(dot(nw,ldir)*.52+.48,.24,1.);
          dynL+=PC[i].rgb*att*wrap;
          if(lq<200.){
            vec3 Hp=normalize(ldir+Vw);
            float psp=pow(max(dot(nw,Hp),0.),26.)*max(dot(nw,ldir),0.)*(.16+dew*.32);
            specSum+=PC[i].rgb*att*psp*115.;
          }
        }
      }
    }
    vec3 moonRim=(amb*am*22.+fog*.18+fRGB*F*26.)*fres*(.20+dew*.26)*o*(lq>=200.?0.:1.);
    r=mix(c*(amb*am*o*hemi+l*lamp*(lq>=200.?1.:o)+dynL*mix(o,1.,.35)+F*fRGB)+specSum+moonRim,fog,fk);
  }
  if(ao>0.&&lqCur<200.){
    vec3 blm=vec3(0.);
    float bsc=max(1.,R.y/230.),a0=h1(P+3.1)*6.28318;
    for(int i=0;i<8;i++){
      float ang=a0+float(i)*.785398;
      float rad=((i&1)==0?2.5:5.5)*bsc;
      ivec2 np=clamp(p+ivec2(cos(ang)*rad,sin(ang)*rad),ivec2(0),ivec2(R)-1);
      float nlq=texelFetch(L,np,0).g*255.;
      if(nlq>=195.){
        float wgt=(i&1)==0?1.:.55;
        blm+=texelFetch(C,np,0).rgb*255.*(nlq*.0028)*wgt;
      }
    }
    r+=blm*lamp*.12;
  }
  if(vol>0.&&fl>.005){
    float g=0.;
    float zz=min(z,9.);
    float j=h1(P+seed*17.);
    vec3 ray=v/max(v.z,.001);
    for(int i=0;i<8;i++){
      float t=zz*(float(i)+j)/8.;
      if(t<.3)continue;
      vec3 q=ray*t;
      float sv=shade>0.?vis(sm(q),1./t):1.;
      vec3 wp=cam+rx*q.x+ux*q.y+fx*q.z;
      float mote=.78+.22*sin(wp.x*4.7+tnow*.38)*cos(wp.y*4.1-tnow*.28+wp.z*4.3);
      float lowBoost=1.+mist*.55*clamp(1.-wp.y/1.2,0.,1.);
      g+=sv*mote*lowBoost/(1.+.24*t+.075*t*t);
    }
    r+=fRGB*fl*vol*g*(zz/8.)*pow(max(cm-.025,0.),1.38)*13.5;
  }
  if(rain>.01){
    float rk=0.;float sc=R.y/220.;
    for(int i=0;i<2;i++){
      float fi=float(i);
      float sl=.10+fi*.06;
      float sx=floor((P.x+P.y*sl)/max(1.,sc*.8));
      float spd=(190.+fi*120.)*sc*(.7+.6*h1(vec2(sx,13.7+fi*9.)));
      float ch=(26.+fi*18.)*sc;
      float yS=P.y-tnow*spd+h1(vec2(sx,3.1+fi))*500.;
      float cy=floor(yS/ch);
      float fy=fract(yS/ch);
      float on=step(1.-rain*(.044+fi*.03),h1(vec2(sx,cy+fi*71.)));
      float len=.22+.26*h1(vec2(sx+7.,cy));
      float dr=on*step(fy,len)*(.35+.65*fy/len);
      rk+=dr*(1.-fi*.35);
    }
    float lr=14.+60.*max(cm-.025,0.)*fl+28.*amb.b;
    r+=vec3(.88,.94,1.06)*rk*lr;
  }
  if(gray>0.){float m=dot(r,vec3(.35,.5,.15));r+=(m-r)*gray;}
  r=r*(1.-vig*min(1.,dv*dv*1.15));
  float visMask=smoothstep(.003,.04,fade*max(tint.r,max(tint.g,tint.b)));
  float gNoise=(h1(P+seed*61.)*2.-1.)*grain*.52*visMask;
  float dith=(bay(p)/7.-.5)*.9*visMask;
  r=r*tint*fade+gNoise;
  for(int i=0;i<6;i++){
    if(i>=nHalo)break;
    vec4 hl=HALO[i];
    vec2 hd=P-hl.xy;
    float dd=1.-dot(hd,hd)/max(hl.z*hl.z,1.);
    if(dd>0.)r+=vec3(130.,78.,32.)*(dd*dd*hl.w);
  }
  O=vec4(filmicHDR(r,tb,dith),1.);
}`;

  function siap() {
    if (c) return siapOk;
    try {
      const base = document.getElementById('cv'); if (!base) return false;
      c = document.createElement('canvas'); c.id = 'cvgl'; c.style.imageRendering = 'auto'; c.setAttribute('aria-hidden', 'true');
      c.style.display = 'none';
      base.after(c);
      gl = c.getContext('webgl2', { alpha: false, antialias: false, depth: false, powerPreference: 'low-power', failIfMajorPerformanceCaveat: true });
      if (!gl) throw 0;
      rakit(); siapOk = true; hidup = true;
      c.addEventListener('webglcontextlost', e => { e.preventDefault(); hidup = false; c.style.display = 'none'; });
      c.addEventListener('webglcontextrestored', () => {
        try { U = {}; bw = bh = 0; skyRef = null; rakit(); siapOk = true; hidup = typeof opt === 'undefined' ? true : opt.gpu !== false; }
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

  /* mutu: 2 penuh (bayangan + SSAO + debu), 1 bayangan senter saja, 0 paling ringan.
     ox/oy tetap di dalam jari-jari tabrakan pemain (0,30 m) agar senter tidak menembus dinding rumah. */
  const X = { mutu: 2, ox: 0.20, oy: -0.18 };

  function resolve(o, B) {
    if (!hidup || !gl) return;
    if (c.style.display !== 'block') c.style.display = 'block';
    const { W, H, foc, col, zb, lit, rek } = B;
    if (bw !== W || bh !== H) { bw = c.width = W; bh = c.height = H; gl.viewport(0, 0, W, H); }
    const fl = o.flash || 0, nyala = fl > 0.005;
    const bayOn = nyala && X.mutu > 0 && (o.bay === undefined || o.bay > 0);
    const SW = W > 330 ? 240 : 168, SH = Math.max(96, Math.round(SW * H / Math.max(1, W))), SFo = foc * SW / Math.max(1, W) * 0.92;
    let S = nol, sw = 1, sh = 1;
    if (bayOn) { S = B.bayang(rek, X.ox, X.oy, SW, SH, SFo); sw = SW; sh = SH; }
    unggah(0, gl.RGBA8, W, H, gl.RGBA, gl.UNSIGNED_BYTE, new Uint8Array(col.buffer));
    unggah(1, gl.R32F, W, H, gl.RED, gl.FLOAT, zb);
    unggah(2, gl.RGBA8, W, H, gl.RGBA, gl.UNSIGNED_BYTE, new Uint8Array(lit.buffer));
    unggah(3, gl.R32F, sw, sh, gl.RED, gl.FLOAT, S);
    if (o.sky && skyRef !== o.sky) {
      const s = o.sky.mips[0];
      unggah(4, gl.RGBA8, s.w, s.h, gl.RGBA, gl.UNSIGNED_BYTE, new Uint8Array(s.d.buffer));
      skyRef = o.sky;
    }
    const b = B.basis, fade = o.fade ?? 1;
    let nh = 0;
    if (o.halo && o.halo.length) {
      const [rx0, ry0, rz0, ux0, uy0, uz0, fx0, fy0, fz0] = b;
      const cx0 = Engine.cam.x, cy0 = Engine.cam.y, cz0 = Engine.cam.z;
      for (let i = 0; i < o.halo.length && nh < 6; i++) {
        const [hx, hy, hz, hr, hk] = o.halo[i];
        const x = hx - cx0, y = hy - cy0, z = hz - cz0;
        const zz = x * fx0 + y * fy0 + z * fz0;
        if (zz < 0.4) continue;
        const px = W * 0.5 + (x * rx0 + y * ry0 + z * rz0) * foc / zz;
        const py = H * 0.5 - (x * ux0 + y * uy0 + z * uz0) * foc / zz;
        const rr = Math.min(H * 0.45, hr * foc / zz);
        const ix = px | 0, iy = py | 0;
        if (rr < 2 || ix < -rr || iy < -rr || ix >= W + rr || iy >= H + rr) continue;
        const qx = Math.max(0, Math.min(W - 1, ix)), qy = Math.max(0, Math.min(H - 1, iy));
        if (zb[qy * W + qx] > 1 / (zz - 0.35)) continue;
        haloBuf[nh * 4] = px; haloBuf[nh * 4 + 1] = py; haloBuf[nh * 4 + 2] = rr; haloBuf[nh * 4 + 3] = hk * fade;
        nh++;
      }
    }
    const ti = o.tint || [1, 1, 1], bl = o.bulan || [1, 1], penuh = X.mutu > 1;
    f2('R', W, H); f2('SR', sw, sh); f2('HO', X.ox, X.oy);
    f2('M', W / 2 - (o.mx || 0) * H, H / 2 - (o.my || 0) * H);
    f2('bulan', bl[0], bl[1]);
    f1('FOC', foc); f1('SF', SFo); f1('fl', fl); f1('lk', o.lampK ?? 1);
    f1('reach', B.reach || 1); f1('fogD', B.fogD || 0); f1('tepi', B.tepi || 0); f1('mist', o.mist || 0);
    f1('gray', o.gray || 0); f1('vig', o.vig || 0); f1('tb', B.terang);
    f1('seed', Math.random()); f1('tnow', o.time || 0); f1('grain', o.grain ?? 9);
    f1('shade', bayOn ? (o.shade ?? 0.90) : 0);
    f1('ao', penuh ? (o.ao ?? 0.48) : 0);
    f1('vol', bayOn && penuh ? (o.vol ?? 0.26) : 0);
    f1('tear', o.tear > 0.01 ? o.tear : 0);
    f1('yaw', Engine.cam.yaw); f1('hor', H / 2 + Math.tan(Engine.cam.pitch) * foc);
    f1('skyK', o.skyK || 1); f1('hasSky', o.sky ? 1 : 0); f1('rain', o.rain || 0); f1('fade', fade);
    f3('fRGB', o.flashRGB || [1, 0.96, 0.84]); f3('amb', o.amb); f3('lamp', o.lampRGB); f3('fog', o.fog); f3('tint', ti);
    f3('cam', [Engine.cam.x, Engine.cam.y, Engine.cam.z]);
    f3('rx', b.slice(0, 3)); f3('ux', b.slice(3, 6)); f3('fx', b.slice(6, 9));
    let npl = 0;
    if (o.ptLights && o.ptLights.length) {
      for (let i = 0; i < o.ptLights.length && npl < 4; i++) {
        const p = o.ptLights[i];
        if (!p || p.length < 7 || p[6] <= 0.05) continue;
        const k = npl * 4;
        plBuf[k] = p[0]; plBuf[k + 1] = p[1]; plBuf[k + 2] = p[2]; plBuf[k + 3] = p[6];
        pcBuf[k] = p[3]; pcBuf[k + 1] = p[4]; pcBuf[k + 2] = p[5]; pcBuf[k + 3] = 1;
        npl++;
      }
    }
    gl.uniform4fv(u('HALO'), haloBuf);
    gl.uniform1i(u('nHalo'), nh);
    gl.uniform4fv(u('PL'), plBuf);
    gl.uniform4fv(u('PC'), pcBuf);
    gl.uniform1i(u('nPL'), npl);
    gl.drawArrays(gl.TRIANGLES, 0, 3);
  }

  const mati = () => { if (c && c.style.display !== 'none') c.style.display = 'none'; };
  const turun = () => { if (!hidup || X.mutu === 0) return false; X.mutu--; return true; };
  return {
    siap, resolve, mati, turun, X,
    get tersedia() { return siapOk; },
    get hidup() { return hidup; },
    set hidup(v) { hidup = !!(v && siapOk && gl); if (!hidup) mati(); },
    get kanvas() { return hidup && c ? c : document.getElementById('cv'); }
  };
})();
