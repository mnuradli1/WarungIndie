'use strict';
/* Pencahayaan akhir di GPU (WebGL2) khusus untuk Langsir.
   Raster 3D tetap dihitung CPU (engine.js); di sini hanya bayangan lampu gantung yang berayun, bayangan senter,
   SSAO di sudut-sudut pelat baja, debu/kabut volumetrik di bawah bohlam, pendar lampu (halo), kabut jarak,
   robekan pita saat genting, grain, dan Bayer dithering. Jika WebGL2 tidak tersedia, engine.js memakai CPU. */
const Sinar = (() => {
  let c = null, gl = null, pr = null, U = {}, hidup = false, ada = false, bw = 0, bh = 0;
  let skyRef = null;
  const nolF = new Float32Array(1), nolB = new Uint8Array(4);
  const hlBuf = new Float32Array(24), hlcBuf = new Float32Array(24);
  const plBuf = new Float32Array(16), pcBuf = new Float32Array(16);
  const VS = `#version 300 es
void main(){vec2 p=vec2(gl_VertexID==1?3.:-1.,gl_VertexID==2?3.:-1.);gl_Position=vec4(p,0.,1.);}`;
  const FS = `#version 300 es
precision highp float;precision highp int;precision highp sampler2D;out vec4 O;
uniform sampler2D C,Z,L,S,T,SKY;
uniform vec2 R,SR,LS,HO,M,BUL;
uniform float FOC,SF,LF,fl,lk,lsh,gray,vig,tb,seed,grain,shade,ao,vol,mist,tear,useSky,skyK,yaw,hor,hlN,time;
uniform vec3 FOGP,fRGB,amb,lamp,fog,tint,cam,rx,ux,fx,LP,Lr,Lu,Lf;
uniform vec4 HL[6],HLC[6],PL[4],PC[4];
float h1(vec2 p){p=fract(p*vec2(.1031,.1030));p+=dot(p,p.yx+33.33);return fract((p.x+p.y)*p.x);}
float bay(ivec2 p){int b[16]=int[16](0,4,1,5,6,2,7,3,1,5,0,4,7,3,6,2);return float(b[(p.y&3)*4+(p.x&3)]);}
float coneM(vec2 p){float d=length(p-M)/R.y;float v=d<.2?1.:d<.5?1.-(d-.2)/.3*.72:d<.72?.28*(1.-(d-.5)/.22):0.;return v+.09*exp(-pow((d-.43)/.03,2.))+.025;}
float visS(vec2 sp,float iz){ivec2 q=ivec2(sp);if(q.x<0||q.y<0||q.x>=int(SR.x)||q.y>=int(SR.y))return 1.;return texelFetch(S,q,0).r>iz*1.035+.004?0.:1.;}
vec2 sm(vec3 v){return SR*.5+vec2(v.x-HO.x,-(v.y-HO.y))*SF/v.z;}
vec3 vAt(ivec2 q){ivec2 qc=clamp(q,ivec2(0),ivec2(R)-1);float iq=texelFetch(Z,qc,0).r;float zq=iq>0.?1./iq:40.;return vec3((float(qc.x)-R.x*.5)/FOC,(R.y*.5-float(qc.y))/FOC,1.)*zq;}
vec3 recN(ivec2 p,vec3 v){vec3 vL=vAt(p-ivec2(1,0)),vR=vAt(p+ivec2(1,0)),vD=vAt(p+ivec2(0,1)),vU=vAt(p-ivec2(0,1));vec3 dX=(abs(vR.z-v.z)<abs(v.z-vL.z))?(vR-v):(v-vL);vec3 dY=(abs(vU.z-v.z)<abs(v.z-vD.z))?(vU-v):(v-vD);vec3 n=cross(dX,dY);float ln=dot(n,n);if(ln<1e-9)return vec3(0.,0.,-1.);n*=inversesqrt(ln);return dot(n,-v)<0.?-n:n;}
float pcf8S(vec2 s,float iz,float rad,float ang){vec2 pd[8]=vec2[8](vec2(-.61,.18),vec2(.29,.64),vec2(.69,-.24),vec2(-.21,-.67),vec2(-.91,-.35),vec2(.88,.41),vec2(-.15,.94),vec2(.32,-.89));float ca=cos(ang),sa=sin(ang),a=0.;for(int i=0;i<8;i++){vec2 d=vec2(pd[i].x*ca-pd[i].y*sa,pd[i].x*sa+pd[i].y*ca)*rad;a+=visS(s+d,iz);}return a*.125;}
float bPat(vec3 p){vec2 sg=abs(fract(vec2(p.x+p.z,p.y)*1.8)-.5);float seam=smoothstep(.45,.495,max(sg.x,sg.y));float brush=sin(p.x*44.+p.z*44.+p.y*12.)*.28;return -seam*.8+brush;}
vec3 bumpNW(vec3 p,vec3 n,float k){float e=.014,b0=bPat(p);vec3 gr=vec3(bPat(p+vec3(e,0.,0.))-b0,bPat(p+vec3(0.,e,0.))-b0,bPat(p+vec3(0.,0.,e))-b0);gr-=n*dot(gr,n);return normalize(n-gr*k);}
vec3 filmicHDR(vec3 col,float tb,float dith){vec3 x=pow(max(col,vec3(0.))/275.,vec3(1./(.92+.28*tb)))*(.90+.15*tb);vec3 toe=x*x/(x+.024);vec3 s=max(toe-.72,vec3(0.));vec3 y=min(toe,vec3(.72))+.28*(1.-exp(-s/.28));float hi=smoothstep(.82,1.55,max(x.r,max(x.g,x.b)));y=mix(y,vec3(dot(y,vec3(.299,.587,.114))),hi*.34);return clamp(y+dith/255.,0.,1.);}
float visLamp(vec3 wPos,float ang){
 vec3 ld=wPos-LP;vec3 k=vec3(dot(ld,Lr),dot(ld,Lu),dot(ld,Lf));
 if(k.z<=.14)return 1.;
 vec2 sp=LS*.5+vec2(k.x,-k.y)*LF/k.z;
 if(sp.x<1.||sp.y<1.||sp.x>=LS.x-1.||sp.y>=LS.y-1.)return 1.;
 float izL=1./k.z;float a=0.;
 if(ao>0.){
  vec2 pd[8]=vec2[8](vec2(-.61,.18),vec2(.29,.64),vec2(.69,-.24),vec2(-.21,-.67),vec2(-.91,-.35),vec2(.88,.41),vec2(-.15,.94),vec2(.32,-.89));
  float ca=cos(ang),sa=sin(ang);
  for(int i=0;i<8;i++){vec2 d=vec2(pd[i].x*ca-pd[i].y*sa,pd[i].x*sa+pd[i].y*ca)*1.45;ivec2 e=clamp(ivec2(sp+d),ivec2(0),ivec2(LS)-1);a+=texelFetch(T,e,0).r>izL*1.045+.005?0.:.125;}
 }else{
  for(int i=0;i<4;i++){ivec2 e=ivec2(sp+vec2(float(i&1),float(i>>1))*1.15-.575);a+=texelFetch(T,e,0).r>izL*1.045+.005?0.:.25;}
 }
 vec2 edge=min(sp,LS-sp)/(LS*.12);float em=clamp(min(edge.x,edge.y),0.,1.);
 return mix(1.,a,em);
}
void main(){
 ivec2 p=clamp(ivec2(gl_FragCoord.x,R.y-gl_FragCoord.y),ivec2(0),ivec2(R)-1);
 if(tear>0.){float b=floor(float(p.y)/5.);if(h1(vec2(b,floor(seed*997.)))<tear*.16)p.x=clamp(p.x+int((h1(vec2(b,seed*31.))-.5)*R.x*.16*tear),0,int(R.x)-1);}
 vec2 P=vec2(p);float iz=texelFetch(Z,p,0).r;
 vec2 av=P/R*2.-1.;float dv=dot(av,av)*.62;
 float z=iz>0.?1./iz:40.;
 vec2 vp=vec2((P.x-R.x*.5)/FOC,(R.y*.5-P.y)/FOC);
 vec3 v=vec3(vp.x,vp.y,1.)*z;
 vec3 dir=rx*vp.x+ux*vp.y+fx;
 vec3 wPos=cam+dir*z;
 float radDist=z*length(vec2(1.,vp.x));
 float cm=coneM(P);
 vec3 r=fog;
 bool isEmCur=false;
 float rotA=h1(P)*6.283185;
 if(iz<=0.){
  if(useSky>.5){
   float u=fract((atan(vp.x)+yaw)*.15915494);
   float vs=clamp((P.y-hor)/FOC*.62+1.,0.,.999);
   r=texture(SKY,vec2(u,vs)).rgb*255.*skyK;
  }else if(fog.r+fog.g+fog.b>12.&&dir.y>0.){
   float glow=pow(clamp(dot(normalize(dir),normalize(vec3(-.42,.72,-.55))),0.,1.),8.);
   r=fog*mix(BUL.x,BUL.y,clamp(dir.y*.8+.2,0.,1.))+vec3(36.,42.,48.)*glow;
  }
 }else{
  vec3 c=texelFetch(C,p,0).rgb*255.;
  vec3 q=texelFetch(L,p,0).rgb;
  float lq=q.g*255.;
  bool isEm=lq>=199.5;isEmCur=isEm;
  float l=isEm?lq*.01:lq*lk*.01;
  float am=mix(BUL.x,BUL.y,q.b);
  float at=1.55/(1.+.10*radDist/FOGP.x+.075*radDist*radDist/(FOGP.x*FOGP.x));
  float sh=1.;
  if(shade>0.&&fl>0.){
   vec2 s=sm(v);
   if(ao>0.){sh=mix(1.,pcf8S(s,iz,mix(.95,1.85,clamp(z/8.5,0.,1.)),rotA),shade);}
   else{float acc=0.;for(int i=0;i<4;i++)acc+=visS(s+vec2(float(i&1),float(i>>1))*1.1-.55,iz);sh=mix(1.,acc*.25,shade);}
  }
  float o=1.;
  if(ao>0.&&!isEm){
   float s=0.;float rr=clamp(.26*FOC/z,2.,R.y*.12);
   for(int i=0;i<8;i++){
    float ang=rotA+float(i)*2.39996;float d=rr*(float(i)+.7)/8.;
    vec2 ofs=vec2(cos(ang),sin(ang))*d;
    vec2 t1=P+ofs;if(t1.x<0.||t1.y<0.||t1.x>=R.x||t1.y>=R.y)continue;
    float z2=1./max(texelFetch(Z,ivec2(t1),0).r,.001);
    vec2 t2=clamp(P-ofs,vec2(0.),R-1.);
    float z3=1./max(texelFetch(Z,ivec2(t2),0).r,.001);
    float dz=z-(z2+z3)*.5;
    s+=smoothstep(.012,.15,dz)*smoothstep(.58,.10,abs(z-z2));
   }
   o=1.-ao*min(1.,s/4.0);
  }
  float lvis=1.;
  if(lsh>0.&&!isEm&&l>.02){lvis=mix(1.-lsh,1.,visLamp(wPos,rotA));}
  vec3 nv=recN(p,v);
  vec3 nw=normalize(rx*nv.x+ux*nv.y+fx*nv.z);
    if(ao>0.&&z<12.){float bk=0.35*smoothstep(12.,1.2,z);nw=bumpNW(wPos,nw,bk);nv=normalize(vec3(dot(nw,rx),dot(nw,ux),dot(nw,fx)));}
  vec3 V=normalize(-v);
  vec3 Vw=normalize(cam-wPos);
  float hemi=isEm?1.:(.85+.18*nw.y);
  float fres=pow(1.-max(dot(nv,V),0.),2.7);
  float F=cm*(q.r*255.)*at*fl/256.*sh;
  vec3 specSum=vec3(0.);
  if(!isEm){
   float steel=clamp(.40+.32*smoothstep(.08,.60,dot(c/255.,vec3(.32,.46,.22))),.32,.84);
   if(F>.002){
    vec3 Lf0=normalize(vec3(HO.x,HO.y,0.)-v);
    float ndl=max(dot(nv,Lf0),0.);
    vec3 Hf=normalize(Lf0+V);
    float ndh=max(dot(nv,Hf),0.);
    float sp=(pow(ndh,14.)*.16+pow(ndh,48.)*steel*.48)*smoothstep(.05,.24,ndl);
    specSum+=fRGB*F*sp*180.;
   }
   if(lk>.04&&l>.02){
    vec3 ldB=LP-wPos;float db=length(ldB);vec3 ldirB=ldB/max(db,.001);
    vec3 Hb=normalize(ldirB+Vw);
    float bsp=pow(max(dot(nw,Hb),0.),30.)*max(dot(nw,ldirB),0.)*steel*.42*lvis/(1.+.65*db*db);
    specSum+=lamp*lk*bsp*135.;
   }
  }
  float k=1.-exp(-radDist*FOGP.y)*(FOGP.z>0.?clamp((FOGP.z-radDist)/7.,0.,1.):1.);
  if(mist>0.&&wPos.y<.9){k+=(1.-k)*mist*(1.-max(wPos.y,0.)/.9)*smoothstep(3.,12.,radDist);}
  float ik=1.-k;
  float oAmb=isEm?1.:o;
  float oLamp=isEm?1.:((.42+.58*o)*lvis);
  vec3 pt=vec3(0.);
  if(!isEm){
   for(int i=0;i<4;i++){
    float rad=PL[i].w;
    if(rad<=.001)continue;
    vec3 ld=PL[i].xyz-wPos;
    float d=length(ld);
    if(d<rad){
     float u=1.-d/rad;
     float att=u*u/(1.+d*d*.42);
     vec3 ldir=ld/max(d,.001);
     float wrap=clamp(dot(nw,ldir)*.54+.46,.22,1.);
     pt+=PC[i].rgb*att*wrap;
     vec3 Hp=normalize(ldir+Vw);
     float psp=pow(max(dot(nw,Hp),0.),30.)*max(dot(nw,ldir),0.)*.38;
     specSum+=PC[i].rgb*att*psp*130.;
    }
   }
  }
  vec3 rim=(amb*am*20.+fog*.16+fRGB*F*32.+lamp*lk*10.)*fres*.28*o*(isEm?0.:1.);
  r=(c*(amb*am*oAmb*hemi+l*lamp*oLamp+F*fRGB+pt*(.55+.45*o))+specSum+rim)*ik+fog*k;
 }
 if(ao>0.&&!isEmCur){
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
  r+=blm*lamp*.13;
 }
 if(vol>0.){
  float j=h1(P+seed*17.);
  if(lk>.04){
   float g=0.;float zz=min(z,3.8);
   for(int i=0;i<6;i++){
    float t=zz*(float(i)+j)/6.;if(t<.18)continue;
    vec3 qp=cam+dir*t;vec3 ld=qp-LP;float dl=length(ld);
    float cone=smoothstep(.08,-.28,ld.y/max(dl,.05));
    float mote=.74+.26*sin(qp.x*6.5+time*.65)*cos(qp.z*5.8-time*.45+qp.y*4.5);
    float vl=lsh>0.?mix(.25,1.,visLamp(qp,rotA)):1.;
    g+=vl*cone*mote/(1.+1.55*dl*dl);
   }
   r+=lamp*lk*vol*g*(zz/6.)*14.5;
  }
  if(fl>0.){
   float gf=0.;float zz=min(z,7.);
   for(int i=0;i<7;i++){float t=zz*(float(i)+j)/7.;if(t<.25)continue;vec3 qv=v/v.z*t;gf+=visS(sm(qv),1./t)/(1.+.3*t+.12*t*t);}
   r+=fRGB*fl*vol*gf*zz/7.*pow(max(cm-.025,0.),1.4)*20.;
  }
 }
 if(gray>0.){float m=dot(r,vec3(.35,.5,.15));r+=(m-r)*gray;}
 r=r*(1.-vig*min(1.,dv*dv*1.15));
 float visMask=smoothstep(.003,.04,max(tint.r,max(tint.g,tint.b)));
 float gNoise=(h1(P+seed*61.)*2.-1.)*grain*.52*visMask;
 float dith=(bay(p)/7.-.5)*.9*visMask;
 r=r*tint+gNoise;
 int nH=int(hlN);
 for(int i=0;i<6;i++){
  if(i>=nH)break;
  vec2 hd=P-HL[i].xy;float hr=HL[i].z;
  float dd=1.-dot(hd,hd)/(hr*hr);
  if(dd>0.){r+=HLC[i].rgb*(dd*dd*HL[i].w);}
 }
 O=vec4(filmicHDR(r,tb,dith),1.);
}`;

  function siap() {
    try {
      const cv = document.getElementById('cv');
      if (!cv) return;
      c = document.getElementById('cvgl');
      if (!c) { c = document.createElement('canvas'); c.id = 'cvgl'; c.style.imageRendering = 'auto'; cv.after(c); }
      c.style.display = 'none';
      gl = c.getContext('webgl2', { alpha: false, antialias: false, depth: false, powerPreference: 'low-power', failIfMajorPerformanceCaveat: true });
      if (!gl) throw 0;
      rakit();
      ada = true;
      hidup = true;
      c.addEventListener('webglcontextlost', e => { e.preventDefault(); hidup = false; c.style.display = 'none'; });
      c.addEventListener('webglcontextrestored', () => {
        try { U = {}; bw = 0; skyRef = null; rakit(); ada = true; hidup = typeof opt === 'undefined' || opt.gpu !== false; }
        catch (x) { hidup = false; ada = false; if (c) c.style.display = 'none'; }
      });
    } catch (e) {
      hidup = false; ada = false;
      if (c) c.style.display = 'none';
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
    const names = ['C', 'Z', 'L', 'S', 'T', 'SKY'];
    names.forEach((n, i) => {
      const t = gl.createTexture();
      gl.activeTexture(gl.TEXTURE0 + i);
      gl.bindTexture(gl.TEXTURE_2D, t);
      for (const k of [gl.TEXTURE_MIN_FILTER, gl.TEXTURE_MAG_FILTER]) gl.texParameteri(gl.TEXTURE_2D, k, gl.NEAREST);
      gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_S, i === 5 ? gl.REPEAT : gl.CLAMP_TO_EDGE);
      gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE);
      if (i === 1 || i === 3 || i === 4) gl.texImage2D(gl.TEXTURE_2D, 0, gl.R32F, 1, 1, 0, gl.RED, gl.FLOAT, nolF);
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

  /* mutu: 2 semua (bayangan lampu + SSAO + debu), 1 tanpa debu dan SSAO, 0 hanya pencahayaan GPU + fog/grain */
  const X = { mutu: 2, ox: .3, oy: -.26 };

  function resolve(o, B) {
    if (c.style.display) c.style.display = '';
    const { W, H, foc, col, zb, lit, rek, basis } = B;
    if (bw !== W || bh !== H) { bw = c.width = W; bh = c.height = H; gl.viewport(0, 0, W, H); }
    const rl = o.ekstra && o.ekstra.length ? rek.concat(o.ekstra) : rek;
    const nyalaFl = (o.flash || 0) > 0;
    const lk = o.lampK ?? 1;
    const SW = W > 330 ? 256 : 176, SH = Math.round(SW * H / W), SFo = foc * SW / W * .9;
    let S = nolF, sw = 1, sh = 1;
    if (nyalaFl && X.mutu > 0) { S = B.bayang(rl, X.ox, X.oy, SW, SH, SFo); sw = SW; sh = SH; }

    unggah(0, gl.RGBA8, W, H, gl.RGBA, gl.UNSIGNED_BYTE, new Uint8Array(col.buffer));
    unggah(1, gl.R32F, W, H, gl.RED, gl.FLOAT, zb);
    unggah(2, gl.RGBA8, W, H, gl.RGBA, gl.UNSIGNED_BYTE, new Uint8Array(lit.buffer));
    unggah(3, gl.R32F, sw, sh, gl.RED, gl.FLOAT, S);

    /* bayangan dinamis lampu gantung kabin yang berayun */
    const lp = o.lampPos;
    let lshVal = 0, lsw = 1, lshH = 1, lFoc = 74;
    if (lp && lk > .04 && X.mutu > 0) {
      lsw = W > 330 ? 160 : 128; lshH = Math.round(lsw * 1.33); lFoc = lsw * .52;
      const q = B.peta(rl, { x: lp[0], y: lp[1], z: lp[2], yaw: 0, pitch: -1.52 }, lsw, lshH, lFoc);
      unggah(4, gl.R32F, lsw, lshH, gl.RED, gl.FLOAT, q.z);
      f3('LP', [lp[0], lp[1], lp[2]]);
      f3('Lr', q.b.slice(0, 3)); f3('Lu', q.b.slice(3, 6)); f3('Lf', q.b.slice(6, 9));
      lshVal = o.lsh ?? .52;
    } else {
      f3('LP', lp ? [lp[0], lp[1], lp[2]] : [0, 1.91, -.25]);
      f3('Lr', [1, 0, 0]); f3('Lu', [0, 0, -1]); f3('Lf', [0, -1, 0]);
    }

    if (o.sky && o.sky.mips && o.sky.mips[0]) {
      if (skyRef !== o.sky) {
        skyRef = o.sky;
        const sm0 = o.sky.mips[0];
        unggah(5, gl.RGBA8, sm0.w, sm0.h, gl.RGBA, gl.UNSIGNED_BYTE, new Uint8Array(sm0.d.buffer));
      }
      f1('useSky', 1); f1('skyK', o.skyK || 1);
    } else {
      f1('useSky', 0); f1('skyK', 1);
    }

    const f = o.fade ?? 1, ti = o.tint || [1, 1, 1], penuh = X.mutu > 1;
    const [b0, b1] = o.bulan || [1, 1];
    let hn = 0;
    if (o.halo) {
      const cx = Engine.cam.x, cy = Engine.cam.y, cz = Engine.cam.z;
      for (let k = 0; k < o.halo.length && hn < 6; k++) {
        const [hx, hy, hz, hr, hk, cr = 120, cg = 72, cb = 30] = o.halo[k];
        const x = hx - cx, y = hy - cy, z = hz - cz;
        const zz = x * basis[6] + y * basis[7] + z * basis[8];
        if (zz < .35) continue;
        const px = W * .5 + (x * basis[0] + y * basis[1] + z * basis[2]) * foc / zz;
        const py = H * .5 - (x * basis[3] + y * basis[4] + z * basis[5]) * foc / zz;
        const rr = Math.min(H * .45, hr * foc / zz);
        if (rr < 2 || px < -rr || py < -rr || px > W + rr || py > H + rr) continue;
        const ix = Math.max(0, Math.min(W - 1, px | 0)), iy = Math.max(0, Math.min(H - 1, py | 0));
        if (zb[iy * W + ix] > 1 / (zz - .3)) continue;
        const j = hn * 4;
        hlBuf[j] = px; hlBuf[j + 1] = py; hlBuf[j + 2] = rr; hlBuf[j + 3] = hk * f;
        hlcBuf[j] = cr; hlcBuf[j + 1] = cg; hlcBuf[j + 2] = cb; hlcBuf[j + 3] = 1 / zz;
        hn++;
      }
    }

    f2('R', W, H); f2('SR', sw, sh); f2('LS', lsw, lshH); f2('HO', X.ox, X.oy);
    f2('M', W * .5 - (o.mx || 0) * H, H * .5 - (o.my || 0) * H);
    f2('BUL', b0, b1);
    f1('FOC', foc); f1('SF', SFo); f1('LF', lFoc);
    f1('fl', o.flash || 0); f1('lk', lk); f1('lsh', lshVal);
    f1('gray', o.gray || 0); f1('vig', o.vig || 0); f1('tb', B.terang);
    f1('seed', Math.random()); f1('grain', o.grain ?? 9);
    f1('shade', X.mutu > 0 ? .94 : 0);
    f1('ao', penuh ? (o.ao ?? .52) : 0);
    f1('vol', penuh ? (o.vol ?? (nyalaFl ? .3 : lp && lk > .04 ? .22 : 0)) : 0);
    f1('mist', o.mist || 0);
    f1('tear', o.tear > .01 ? o.tear : 0);
    f1('yaw', Engine.cam.yaw); f1('hor', H * .5 + Math.tan(Engine.cam.pitch) * foc);
    f1('hlN', hn); f1('time', (performance.now() * .001) % 1000);
    f3('FOGP', [B.attReach || 1, B.attFog || 0, B.attTepi || 0]);
    f3('fRGB', o.flashRGB || [1, .96, .84]);
    f3('amb', o.amb); f3('lamp', o.lampRGB); f3('fog', o.fog);
    f3('tint', [ti[0] * f, ti[1] * f, ti[2] * f]);
    f3('cam', [Engine.cam.x, Engine.cam.y, Engine.cam.z]);
    f3('rx', basis.slice(0, 3)); f3('ux', basis.slice(3, 6)); f3('fx', basis.slice(6, 9));
    gl.uniform4fv(u('HL'), hlBuf);
    gl.uniform4fv(u('HLC'), hlcBuf);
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
    gl.drawArrays(gl.TRIANGLES, 0, 3);
  }

  const mati = () => { if (c && c.style.display !== 'none') c.style.display = 'none'; };
  /* bila GPU yang kewalahan, turunkan cahayanya dulu, baru resolusinya */
  const turun = () => { if (!hidup || X.mutu === 0) return false; X.mutu--; return true; };

  return {
    siap, resolve, mati, turun, X,
    get ada() { return ada; },
    get hidup() { return hidup; },
    set hidup(v) { hidup = !!(v && ada && gl); if (!hidup) mati(); },
    get kanvas() { return hidup && c ? c : document.getElementById('cv'); }
  };
})();
