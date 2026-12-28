'use strict';
/* Pencahayaan akhir di GPU untuk Raga. Raster 3D tetap dihitung CPU (engine.js); di sini hanya cahaya akhir,
   bayangan dinamis lampu kamera IR / senter, gelap di sudut (SSAO), debu sorot, langit jendela/teras,
   kabut jarak, dan efek pita VHS. Bila WebGL2 tidak tersedia, engine.js otomatis memakai jalur CPU. */
const Sinar = (() => {
  let c = null, gl = null, pr = null, U = {}, hidup = false, mau = true, bw = 0, bh = 0;
  let lastSky = null, nol = new Float32Array(1), nolC = new Uint8Array([0, 0, 0, 255]), rb = null;
  const plBuf = new Float32Array(16), pcBuf = new Float32Array(16);
  const VS = `#version 300 es
void main(){vec2 p=vec2(gl_VertexID==1?3.:-1.,gl_VertexID==2?3.:-1.);gl_Position=vec4(p,0.,1.);}`;
  const FS = `#version 300 es
precision highp float;precision highp int;precision highp sampler2D;out vec4 O;
uniform sampler2D C,Z,L,S,SKY;
uniform vec2 R,SR,HO,M;
uniform float FOC,SF,fl,lk,reach,fogD,maskM,hasSky,skyK,yaw,hor,gray,vig,tb,seed,tSeed,grain,shade,ao,vol,tear,vhs,rain;
uniform vec3 fRGB,amb,lamp,fog,tint,CAM,RX,UX,FX;
uniform vec4 PL[4];
uniform vec4 PC[4];
float h1(vec2 p){p=fract(p*vec2(.1031,.1030));p+=dot(p,p.yx+33.33);return fract((p.x+p.y)*p.x);}
float bay(ivec2 p){int b[16]=int[16](0,4,1,5,6,2,7,3,1,5,0,4,7,3,6,2);return float(b[(p.y&3)*4+(p.x&3)]);}
float coneM(vec2 p){
  float d=length(p-M)/R.y;
  if(maskM>1.5)return max(.1,1.-d*d*1.05);
  if(maskM>.5){float b=(p.y-M.y)/R.y;return max(.16,1.02-d*d*.95+b*.16);}
  float v=d<.2?1.:d<.5?1.-(d-.2)/.3*.72:d<.72?.28*(1.-(d-.5)/.22):0.;
  return v+.09*exp(-pow((d-.43)/.03,2.))+.025;
}
float vis(vec2 sp,float iz){
  ivec2 q=ivec2(sp);
  if(q.x<0||q.y<0||q.x>=int(SR.x)||q.y>=int(SR.y))return 1.;
  return texelFetch(S,q,0).r>iz*1.032+.004?0.:1.;
}
vec2 sm(vec3 v){return SR*.5+vec2(v.x-HO.x,-(v.y-HO.y))*SF/v.z;}
vec3 vAt(ivec2 q){ivec2 qc=clamp(q,ivec2(0),ivec2(R)-1);float iq=texelFetch(Z,qc,0).r;float zq=iq>0.?1./iq:40.;return vec3((float(qc.x)-R.x*.5)/FOC,(R.y*.5-float(qc.y))/FOC,1.)*zq;}
vec3 recN(ivec2 p,vec3 v){vec3 vL=vAt(p-ivec2(1,0)),vR=vAt(p+ivec2(1,0)),vD=vAt(p+ivec2(0,1)),vU=vAt(p-ivec2(0,1));vec3 dX=(abs(vR.z-v.z)<abs(v.z-vL.z))?(vR-v):(v-vL);vec3 dY=(abs(vU.z-v.z)<abs(v.z-vD.z))?(vU-v):(v-vD);vec3 n=cross(dX,dY);float ln=dot(n,n);if(ln<1e-9)return vec3(0.,0.,-1.);n*=inversesqrt(ln);return dot(n,-v)<0.?-n:n;}
float pcf8(vec2 s,float iz,float rad,float ang){vec2 pd[8]=vec2[8](vec2(-.61,.18),vec2(.29,.64),vec2(.69,-.24),vec2(-.21,-.67),vec2(-.91,-.35),vec2(.88,.41),vec2(-.15,.94),vec2(.32,-.89));float ca=cos(ang),sa=sin(ang),a=0.;for(int i=0;i<8;i++){vec2 d=vec2(pd[i].x*ca-pd[i].y*sa,pd[i].x*sa+pd[i].y*ca)*rad;a+=vis(s+d,iz);}return a*.125;}
float bPat(vec3 p){float pl=sin(p.x*24.+p.z*19.)*cos(p.y*22.-p.z*15.);float wd=sin(p.x*38.+p.y*14.)*.36;return pl*.6+wd*.4;}
vec3 bumpNW(vec3 p,vec3 n,float k){float e=.014,b0=bPat(p);vec3 gr=vec3(bPat(p+vec3(e,0.,0.))-b0,bPat(p+vec3(0.,e,0.))-b0,bPat(p+vec3(0.,0.,e))-b0);gr-=n*dot(gr,n);return normalize(n-gr*k);}
vec3 filmicHDR(vec3 col,float tb,float dith){vec3 x=pow(max(col,vec3(0.))/275.,vec3(1./(.92+.28*tb)))*(.90+.15*tb);vec3 toe=x*x/(x+.024);vec3 s=max(toe-.72,vec3(0.));vec3 y=min(toe,vec3(.72))+.28*(1.-exp(-s/.28));float hi=smoothstep(.82,1.55,max(x.r,max(x.g,x.b)));y=mix(y,vec3(dot(y,vec3(.299,.587,.114))),hi*.34);return clamp(y+dith/255.,0.,1.);}
void main(){
  ivec2 ri=ivec2(R)-1;
  ivec2 p=clamp(ivec2(gl_FragCoord.x,R.y-gl_FragCoord.y),ivec2(0),ri);
  float yn=float(p.y)/max(R.y,1.);
  float hs=0.;
  if(vhs>0.){
    if(yn>.965){float k=(yn-.965)/.035;hs=sin(tSeed*6.2+yn*80.)*k*R.x*.018*vhs;p.x=clamp(p.x+int(hs),0,ri.x);}
  }
  float tShift=0.;
  if(tear>0.){
    float b=floor(float(p.y)/4.);
    float rnd=h1(vec2(b,floor(tSeed*9.)));
    if(rnd<tear*.18){
      tShift=(h1(vec2(b,floor(tSeed*6.)+7.3))-.5)*R.x*.15*tear;
      p.x=clamp(p.x+int(tShift),0,ri.x);
    }
  }
  vec2 P=vec2(p);
  float iz=texelFetch(Z,p,0).r;
  vec2 av=P/R*2.-1.;float dv=dot(av,av)*.62;
  vec3 r=fog;
  float z=iz>0.?1./iz:40.;
  vec3 v=vec3((P.x-R.x*.5)/FOC,(R.y*.5-P.y)/FOC,1.)*z;
  float cm=coneM(P);
  float lqCur=0.;
  if(iz<=0.){
    if(hasSky>.5){
      float ang=atan((P.x-R.x*.5)/FOC)+yaw;
      float su=fract(ang*.15915494);
      float sv=clamp((P.y-hor)/FOC*.62+1.,0.,.999);
      r=texture(SKY,vec2(su,sv)).rgb*255.*skyK;
    }
  }else{
    vec3 c=texelFetch(C,p,0).rgb*255.;
    if(ao>0.&&(vhs>.01||tear>.02)){
      int cd=max(1,int((vhs*.85+tear*1.6)*R.x*.0028+.5));
      float cr=texelFetch(C,clamp(p+ivec2(cd,0),ivec2(0),ri),0).r*255.;
      float cb=texelFetch(C,clamp(p-ivec2(cd,0),ivec2(0),ri),0).b*255.;
      float cmx=clamp(vhs*.28+tear*.38,0.,.48);
      c.r=mix(c.r,cr,cmx);c.b=mix(c.b,cb,cmx);
    }
    vec2 q=texelFetch(L,p,0).rg*255.;
    float lq=q.y;lqCur=lq;
    float l=lq>=200.?lq*.01:lq*lk*.01;
    float at=1.55/(1.+.10*z/reach+.075*z*z/(reach*reach));
    float sh=1.;
    if(shade>0.&&fl>0.){
      vec2 s=sm(v);
      if(ao>0.){sh=mix(1.,pcf8(s,iz,mix(.95,1.85,clamp(z/8.,0.,1.)),h1(P)*6.283185),shade);}
      else{float acc=0.;for(int i=0;i<4;i++)acc+=vis(s+vec2(float(i&1),float(i>>1))*1.1-.55,iz);sh=mix(1.,acc*.25,shade);}
    }
    float o=1.;
    if(ao>0.&&lq<200.){
      float s=0.;float rr=clamp(.28*FOC/z,2.,R.y*.12);float a0=h1(P)*6.283185;
      for(int i=0;i<8;i++){
        float ang=a0+float(i)*2.39996;float d=rr*(float(i)+.7)/8.;
        vec2 off=vec2(cos(ang),sin(ang))*d;
        vec2 t1=P+off;
        if(t1.x<0.||t1.y<0.||t1.x>=R.x||t1.y>=R.y)continue;
        float iz2=texelFetch(Z,ivec2(t1),0).r;
        if(iz2<=.0005)continue;
        float z2=1./iz2;
        vec2 t2=clamp(P-off,vec2(0.),R-1.);
        float iz3=texelFetch(Z,ivec2(t2),0).r;
        float z3=iz3>.0005?1./iz3:z;
        float dz=z-(z2+z3)*.5;
        s+=smoothstep(.014,.17,dz)*smoothstep(.58,.11,abs(z-z2));
      }
      o=1.-ao*min(1.,s/4.4);
    }
    vec3 nv=recN(p,v);
    vec3 nw=normalize(RX*nv.x+UX*nv.y+FX*nv.z);
    vec3 wp=CAM+RX*v.x+UX*v.y+FX*v.z;
    if(ao>0.&&z<12.){float bk=0.25*smoothstep(12.,1.2,z);nw=bumpNW(wp,nw,bk);nv=normalize(vec3(dot(nw,RX),dot(nw,UX),dot(nw,FX)));}
    vec3 V=normalize(-v);
    vec3 Vw=normalize(CAM-wp);
    float hemi=lq>=200.?1.:(.87+.16*nw.y);
    float fres=pow(1.-max(dot(nv,V),0.),3.0);
    float F=cm*q.x*at*fl/256.*sh;
    vec3 specSum=vec3(0.);
    float gloss=clamp(.26+.22*rain+(maskM>1.5?.26:0.)+.14*max(nw.y,0.),.22,.82);
    if(lq<200.&&F>.002){
      vec3 Lf=normalize(vec3(HO.x,HO.y,0.)-v);
      float ndl=max(dot(nv,Lf),0.);
      vec3 Hf=normalize(Lf+V);
      float ndh=max(dot(nv,Hf),0.);
      float sp=(pow(ndh,16.)*.12+pow(ndh,52.)*gloss*.42)*smoothstep(.05,.24,ndl);
      specSum+=fRGB*F*sp*170.;
    }
    vec3 pt=vec3(0.);
    if(lq<200.){
      for(int i=0;i<4;i++){
        float lr=PL[i].w;
        if(lr<=.001)continue;
        vec3 d=PL[i].xyz-wp;
        float d2=dot(d,d);
        if(d2>=lr*lr)continue;
        float dd=sqrt(d2),e=1.-dd/lr;
        float att=e*e/(1.+d2*.42)*PC[i].a;
        vec3 ldir=d/max(dd,.001);
        float wrap=clamp(dot(nw,ldir)*.54+.46,.22,1.);
        pt+=PC[i].rgb*att*wrap;
        vec3 Hp=normalize(ldir+Vw);
        float psp=pow(max(dot(nw,Hp),0.),28.)*max(dot(nw,ldir),0.)*gloss*.32;
        specSum+=PC[i].rgb*att*psp*120.;
      }
    }
    float fk=fogD>0.?(1.-exp(-z*fogD)):0.;
    vec3 rim=(amb*18.+fog*.14+fRGB*F*26.)*fres*.22*o*(lq>=200.?0.:1.);
    r=mix(c*(amb*o*hemi+l*lamp*(lq>=200.?1.:o)+pt*(.35+.65*o)+F*fRGB)+specSum+rim,fog,fk);
  }
  if(ao>0.&&lqCur<200.){
    vec3 blm=vec3(0.);
    float bsc=max(1.,R.y/230.),a0=h1(P+3.1)*6.28318;
    for(int i=0;i<8;i++){
      float ang=a0+float(i)*.785398;
      float rad=((i&1)==0?2.4:5.5)*bsc;
      ivec2 np=clamp(p+ivec2(cos(ang)*rad,sin(ang)*rad),ivec2(0),ri);
      float nlq=texelFetch(L,np,0).g*255.;
      if(nlq>=195.){
        float wgt=(i&1)==0?1.:.55;
        blm+=texelFetch(C,np,0).rgb*255.*(nlq*.0028)*wgt;
      }
    }
    r+=blm*lamp*.11;
  }
  if(vol>0.&&fl>0.){
    float g=0.;float zz=min(z,6.5);float j=h1(P+seed*17.);
    for(int i=0;i<7;i++){
      float t=zz*(float(i)+j)/7.;
      if(t<.25)continue;
      vec3 qv=v/v.z*t;
      g+=vis(sm(qv),1./t)/(1.+.32*t+.14*t*t);
    }
    float cPow=maskM>1.5?pow(max(cm-.1,0.),1.35):pow(max(cm-.025,0.),1.4);
    r+=fRGB*fl*vol*g*zz/7.*cPow*18.;
  }
  if(rain>0.){
    float rx=floor(P.x/2.);
    float rn=h1(vec2(rx,floor(tSeed*14.)));
    if(rn<rain*.16){
      float ry=fract(yn*2.2+tSeed*1.9+h1(vec2(rx,3.7)));
      if(ry<.14)r+=vec3(1.,1.,1.12)*(10.+36.*cm*fl)*(1.-ry/.14);
    }
  }
  float m=dot(r,vec3(.35,.5,.15));
  r+=(m-r)*gray;
  if(vhs>0.){
    float sl=1.-.085*vhs*float(p.y&1);
    float bar=exp(-pow((yn-fract(tSeed*.14))/.028,2.))*vhs;
    r=r*sl+vec3(9.,11.,10.)*bar;
    if(abs(tShift)>.5||abs(hs)>.5){
      r+=vec3(8.,-2.,-6.)*vhs*clamp((tShift+hs)/8.,-1.,1.);
    }
  }
  r=r*(1.-vig*min(1.,dv*dv*1.15));
  float visMask=smoothstep(.003,.04,max(tint.r,max(tint.g,tint.b)));
  float gNoise=(h1(P+seed*61.)*2.-1.)*grain*.52*visMask;
  float dith=(bay(p)/7.-.5)*.9*visMask;
  r=r*tint+gNoise;
  O=vec4(filmicHDR(r,tb,dith),1.);
}`;

  function siap() {
    try {
      c = document.createElement('canvas'); c.id = 'cvgl'; c.style.imageRendering = 'auto';
      c.setAttribute('aria-hidden', 'true');
      c.style.cssText = 'position:fixed;inset:0;width:100%;height:100%;image-rendering:auto;pointer-events:none;display:none';
      const cv = document.getElementById('cv'); if (cv) cv.after(c);
      gl = c.getContext('webgl2', { alpha: false, antialias: false, depth: false, preserveDrawingBuffer: true, powerPreference: 'low-power', failIfMajorPerformanceCaveat: true });
      if (!gl) throw 0;
      rakit(); hidup = mau;
      c.addEventListener('webglcontextlost', e => { e.preventDefault(); hidup = false; c.style.display = 'none'; });
      c.addEventListener('webglcontextrestored', () => { try { U = {}; bw = bh = 0; lastSky = null; rakit(); hidup = mau; } catch (x) { hidup = false; mati(); } });
    } catch (e) { hidup = false; gl = null; if (c) c.style.display = 'none'; if (e) console.warn('Cahaya GPU tidak dipakai:', e.message || e); }
  }
  function rakit() {
    const mk = (t, s) => { const q = gl.createShader(t); gl.shaderSource(q, s); gl.compileShader(q); if (!gl.getShaderParameter(q, gl.COMPILE_STATUS)) throw new Error(gl.getShaderInfoLog(q)); return q; };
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
    unggah(4, gl.RGBA8, 1, 1, gl.RGBA, gl.UNSIGNED_BYTE, nolC);
  }
  const u = n => U[n] ?? (U[n] = gl.getUniformLocation(pr, n));
  const f1 = (n, v) => gl.uniform1f(u(n), v), f2 = (n, a, b) => gl.uniform2f(u(n), a, b), f3 = (n, v) => gl.uniform3f(u(n), v[0], v[1], v[2]);
  const f4v = (n, v) => gl.uniform4fv(u(n), v);
  const unggah = (i, dalam, w, h, fmt, tipe, data) => { gl.activeTexture(gl.TEXTURE0 + i); gl.texImage2D(gl.TEXTURE_2D, 0, dalam, w, h, 0, fmt, tipe, data); };
  /* mutu: 2 semua (bayangan + SSAO + debu), 1 bayangan saja, 0 pencahayaan dasar GPU */
  const X = { mutu: 2, ox: .14, oy: -.12 };
  let tPhase = 0;

  function resolve(o, B) {
    if (!gl || !hidup) return false;
    if (c.style.display) c.style.display = '';
    const { W, H, foc, col, zb, lit, rek, reach, fogD, maskM } = B;
    if (bw !== W || bh !== H) { bw = c.width = W; bh = c.height = H; gl.viewport(0, 0, W, H); }
    const nyala = (o.flash || 0) > 0;
    /* geser lampu bayangan aman di dalam radius tabrakan (0.23m): IR kamera dekat lensa, senter di samping */
    const ox = maskM === 2 ? .08 : X.ox, oy = maskM === 2 ? .06 : X.oy;
    const SW = W > 330 ? 224 : 160, SH = Math.max(80, Math.round(SW * H / W)), SFo = foc * SW / W * .92;
    let S = nol, sw = 1, sh = 1;
    if (nyala && X.mutu > 0 && rek && rek.length) { S = B.bayang(rek, ox, oy, SW, SH, SFo); sw = SW; sh = SH; }
    unggah(0, gl.RGBA8, W, H, gl.RGBA, gl.UNSIGNED_BYTE, new Uint8Array(col.buffer));
    unggah(1, gl.R32F, W, H, gl.RED, gl.FLOAT, zb);
    unggah(2, gl.RG8, W, H, gl.RG, gl.UNSIGNED_BYTE, new Uint8Array(lit.buffer));
    unggah(3, gl.R32F, sw, sh, gl.RED, gl.FLOAT, S);
    if (o.sky && o.sky.mips && o.sky.mips[0]) {
      if (o.sky !== lastSky) { lastSky = o.sky; const s0 = o.sky.mips[0]; unggah(4, gl.RGBA8, s0.w, s0.h, gl.RGBA, gl.UNSIGNED_BYTE, new Uint8Array(s0.d.buffer)); }
      f1('hasSky', 1);
    } else f1('hasSky', 0);
    const f = o.fade ?? 1, ti = o.tint || [1, 1, 1], penuh = X.mutu > 1;
    const vhs = o.vhs ? (typeof o.vhs === 'number' ? o.vhs : 1) : 0;
    tPhase = (tPhase + 0.016) % 1000;
    plBuf.fill(0); pcBuf.fill(0);
    const pts = o.ptLights;
    if (pts && pts.length) {
      let k = 0;
      for (let i = 0; i < pts.length && k < 4; i++) {
        const l = pts[i]; if (!l || !(l.r > .01) || !((l.i ?? 1) > .001)) continue;
        const j = k * 4, rgb = l.rgb || [1, 1, 1];
        plBuf[j] = l.x; plBuf[j + 1] = l.y; plBuf[j + 2] = l.z; plBuf[j + 3] = l.r;
        pcBuf[j] = rgb[0]; pcBuf[j + 1] = rgb[1]; pcBuf[j + 2] = rgb[2]; pcBuf[j + 3] = l.i ?? 1;
        k++;
      }
    }
    f2('R', W, H); f2('SR', sw, sh); f2('HO', ox, oy);
    f2('M', W / 2 - (o.mx || 0) * H, H / 2 - (o.my || 0) * H);
    f1('FOC', foc); f1('SF', SFo); f1('fl', o.flash || 0); f1('lk', o.lampK ?? 1);
    f1('reach', reach || 1); f1('fogD', o.fogD ?? fogD ?? 0); f1('maskM', maskM || 0);
    f1('skyK', o.skyK ?? 1); f1('yaw', B.yaw || 0); f1('hor', H / 2 + Math.tan(B.pitch || 0) * foc);
    f1('gray', o.gray || 0); f1('vig', o.vig || 0); f1('tb', B.terang);
    f1('seed', Math.random()); f1('tSeed', o.tSeed ?? tPhase); f1('grain', o.grain ?? 9);
    f1('shade', X.mutu > 0 && nyala ? (o.shade ?? .88) : 0);
    f1('ao', penuh ? (o.ao ?? .34) : 0);
    f1('vol', nyala && penuh ? (o.vol ?? (maskM === 2 ? .22 : .28)) : 0);
    f1('tear', o.tear > .01 ? o.tear : 0); f1('vhs', vhs); f1('rain', o.rain || 0);
    f3('fRGB', o.flashRGB || [1, .96, .84]); f3('amb', o.amb); f3('lamp', o.lampRGB);
    f3('fog', o.fog); f3('tint', [ti[0] * f, ti[1] * f, ti[2] * f]);
    f3('CAM', B.cam || [0, 0, 0]); f3('RX', B.rx || [1, 0, 0]); f3('UX', B.ux || [0, 1, 0]); f3('FX', B.fx || [0, 0, -1]);
    f4v('PL', plBuf); f4v('PC', pcBuf);
    gl.drawArrays(gl.TRIANGLES, 0, 3);
    return true;
  }
  /* salin bingkai terakhir dari GPU ke buffer CPU (jika Engine.snap dipakai langsung di jalur GPU) */
  function baca(outU32) {
    if (!gl || !bw || !bh || outU32.length !== bw * bh) return false;
    try {
      if (!rb || rb.length !== bw * bh * 4) rb = new Uint8Array(bw * bh * 4);
      gl.readPixels(0, 0, bw, bh, gl.RGBA, gl.UNSIGNED_BYTE, rb);
      const src = new Uint32Array(rb.buffer);
      for (let y = 0; y < bh; y++) { const s = (bh - 1 - y) * bw, d = y * bw; outU32.set(src.subarray(s, s + bw), d); }
      return true;
    } catch (e) { return false; }
  }
  const mati = () => { if (c && !c.style.display) c.style.display = 'none'; };
  /* bila GPU yang kewalahan, turunkan cahayanya dulu, baru resolusinya */
  const turun = () => { if (!hidup || X.mutu === 0) return false; X.mutu--; return true; };
  const resetMutu = () => { X.mutu = 2; };
  return {
    siap, resolve, baca, mati, turun, resetMutu, X,
    get ada() { return !!gl; },
    get hidup() { return hidup && !!gl; },
    set hidup(v) { mau = !!v; hidup = mau && !!gl; if (!hidup) mati(); },
    get kanvas() { return hidup && c ? c : document.getElementById('cv'); }
  };
})();
