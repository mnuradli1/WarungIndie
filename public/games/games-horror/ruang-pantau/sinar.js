'use strict';
/* Pencahayaan akhir & tabung CRT CCTV di GPU (WebGL2) khusus Ruang Pantau.
   - Ruang fisik: bayangan dinamis lampu darurat/sorot, hingga 4 lampu titik berwarna dinamis
     (pendar CRT cyan-hijau, lampu meja darurat kuning hangat, percik biru panel sekring, suar merah lorong),
     SSAO sudut, debu melayang, pendar lampu & layar, kabut jarak.
   - Layar CCTV : bayangan IR night-vision, lampu titik darurat (suar merah berputar Lorong 8 <2Hz),
     SSAO, garis pindai CRT, lengkung kaca halus, jejak fosfor, gangguan pita/anomali (<3Hz).
   - Foto arsip : foto siang bersih tanpa garis CRT, SSAO halus, kertas hangat.
   Bila WebGL2 tidak tersedia atau dimatikan, engine.js otomatis memakai jalur CPU tanpa galat. */
const Sinar = (() => {
  let c = null, gl = null, pr = null, U = {}, hidup = false, ada = false, bw = 0, bh = 0;
  let texPrev = null, hasPrev = false, readBuf = null;
  const nol = new Float32Array(1), plBuf = new Float32Array(16), pcBuf = new Float32Array(16);
  const VS = `#version 300 es
void main(){vec2 p=vec2(gl_VertexID==1?3.:-1.,gl_VertexID==2?3.:-1.);gl_Position=vec4(p,0.,1.);}`;
  const FS = `#version 300 es
precision highp float;precision highp int;precision highp sampler2D;out vec4 O;
uniform sampler2D C,Z,L,S,PR;
uniform vec2 R,SR,HO,M;
uniform float FOC,SF,fl,lk,gray,vig,tb,seed,grain,shade,ao,vol,tear,reach,fogD,maskT,cctv,photo,anom,snow,gh,tm,booth;
uniform vec3 fRGB,amb,lamp,fog,tint,cam,rx,ux,fx;
uniform vec4 PL[4];
uniform vec4 PC[4];
float h1(vec2 p){p=fract(p*vec2(.1031,.1030));p+=dot(p,p.yx+33.33);return fract((p.x+p.y)*p.x);}
float bay(ivec2 p){int b[16]=int[16](0,4,1,5,6,2,7,3,1,5,0,4,7,3,6,2);return float(b[(p.y&3)*4+(p.x&3)]);}
float coneM(vec2 p){
  float d=length(p-M)/R.y;
  if(maskT>1.5)return max(.1,1.-d*d*1.05);
  if(maskT>.5){float b=(p.y-M.y)/R.y;return max(.16,1.02-d*d*.95+b*.16);}
  float v=d<.2?1.:d<.5?1.-(d-.2)/.3*.72:d<.72?.28*(1.-(d-.5)/.22):0.;
  return v+.09*exp(-pow((d-.43)/.03,2.))+.025;
}
float vis(vec2 sp,float iz){
  ivec2 q=ivec2(sp);
  if(q.x<0||q.y<0||q.x>=int(SR.x)||q.y>=int(SR.y))return 1.;
  return texelFetch(S,q,0).r>iz*1.032+.004?0.:1.;
}
vec2 sm(vec3 v){return SR*.5+vec2(v.x-HO.x,-(v.y-HO.y))*SF/max(v.z,.05);}
vec3 vAt(ivec2 q){ivec2 qc=clamp(q,ivec2(0),ivec2(R)-1);float iq=texelFetch(Z,qc,0).r;float zq=iq>0.?1./iq:42.;return vec3((float(qc.x)-R.x*.5)/FOC,(R.y*.5-float(qc.y))/FOC,1.)*zq;}
vec3 recN(ivec2 p,vec3 v){vec3 vL=vAt(p-ivec2(1,0)),vR=vAt(p+ivec2(1,0)),vD=vAt(p+ivec2(0,1)),vU=vAt(p-ivec2(0,1));vec3 dX=(abs(vR.z-v.z)<abs(v.z-vL.z))?(vR-v):(v-vL);vec3 dY=(abs(vU.z-v.z)<abs(v.z-vD.z))?(vU-v):(v-vD);vec3 n=cross(dX,dY);float ln=dot(n,n);if(ln<1e-9)return vec3(0.,0.,-1.);n*=inversesqrt(ln);return dot(n,-v)<0.?-n:n;}
float pcf8(vec2 s,float iz,float rad,float ang){vec2 pd[8]=vec2[8](vec2(-.61,.18),vec2(.29,.64),vec2(.69,-.24),vec2(-.21,-.67),vec2(-.91,-.35),vec2(.88,.41),vec2(-.15,.94),vec2(.32,-.89));float ca=cos(ang),sa=sin(ang),a=0.;for(int i=0;i<8;i++){vec2 d=vec2(pd[i].x*ca-pd[i].y*sa,pd[i].x*sa+pd[i].y*ca)*rad;a+=vis(s+d,iz);}return a*.125;}
float bPat(vec3 p){vec3 g=abs(fract(p*2.6)-.5);float grout=smoothstep(.44,.495,max(g.x,max(g.y,g.z)));float plaster=sin(p.x*31.+p.z*27.)*cos(p.y*29.)*.28;return -grout*.85+plaster;}
vec3 bumpNW(vec3 p,vec3 n,float k){float e=.014,b0=bPat(p);vec3 gr=vec3(bPat(p+vec3(e,0.,0.))-b0,bPat(p+vec3(0.,e,0.))-b0,bPat(p+vec3(0.,0.,e))-b0);gr-=n*dot(gr,n);return normalize(n-gr*k);}
vec3 filmicHDR(vec3 col,float tb,float dith){vec3 x=pow(max(col,vec3(0.))/275.,vec3(1./(.92+.28*tb)))*(.90+.15*tb);vec3 toe=x*x/(x+.024);vec3 s=max(toe-.72,vec3(0.));vec3 y=min(toe,vec3(.72))+.28*(1.-exp(-s/.28));float hi=smoothstep(.82,1.55,max(x.r,max(x.g,x.b)));y=mix(y,vec3(dot(y,vec3(.299,.587,.114))),hi*.34);return clamp(y+dith/255.,0.,1.);}
vec3 sampleScene(ivec2 p,out float outZ,out float outEm,out float outCm,out vec3 outV){
  vec2 P=vec2(p);
  float iz=texelFetch(Z,p,0).r;
  float z=iz>0.?1./iz:42.;
  outZ=z;
  vec3 v=vec3((P.x-R.x*.5)/FOC,(R.y*.5-P.y)/FOC,1.)*z;
  outV=v;
  float cm=coneM(P);
  outCm=cm;
  outEm=0.;
  if(iz<=0.)return fog;
  vec3 c=texelFetch(C,p,0).rgb*255.;
  vec2 q=texelFetch(L,p,0).rg*255.;
  float lq=q.y;
  outEm=lq>=200.?1.:0.;
  float l=lq>=200.?lq*.01:lq*lk*.01;
  float at=1.55/(1.+.10*z/reach+.075*z*z/(reach*reach));
  float sh=1.;
  if(shade>0.&&fl>0.&&lq<200.){
    vec2 s=sm(v);
    if(ao>0.){sh=mix(1.,pcf8(s,iz,mix(.95,1.8,clamp(z/8.,0.,1.)),h1(P)*6.28318),shade);}
    else{float acc=0.;for(int i=0;i<4;i++)acc+=vis(s+vec2(float(i&1),float(i>>1))*1.15-.575,iz);sh=mix(1.,acc*.25,shade);}
  }
  float o=1.;
  if(ao>0.&&lq<200.){
    float s=0.;float rr=clamp(.28*FOC/z,2.,R.y*.12);
    float a0=h1(P)*6.283;
    for(int i=0;i<8;i++){
      float ang=a0+float(i)*2.399;
      float d=rr*(float(i)+.7)/8.;
      vec2 of=vec2(cos(ang),sin(ang))*d;
      vec2 t1=clamp(P+of,vec2(0.),R-1.),t2=clamp(P-of,vec2(0.),R-1.);
      float z2=1./max(texelFetch(Z,ivec2(t1),0).r,.001);
      float z3=1./max(texelFetch(Z,ivec2(t2),0).r,.001);
      float dz=z-(z2+z3)*.5;
      s+=smoothstep(.012,.16,dz)*smoothstep(.65,.12,abs(z-z2));
    }
    o=1.-ao*min(1.,s/4.3);
  }
  vec3 nv=recN(p,v);
  vec3 nw=normalize(rx*nv.x+ux*nv.y+fx*nv.z);
    if(ao>0.&&z<12.){float bk=0.26*smoothstep(12.,1.2,z);nw=bumpNW(cam+rx*v.x+ux*v.y+fx*v.z,nw,bk);nv=normalize(vec3(dot(nw,rx),dot(nw,ux),dot(nw,fx)));}
  vec3 V=normalize(-v);
  vec3 w=cam+rx*v.x+ux*v.y+fx*v.z;
  vec3 Vw=normalize(cam-w);
  float hemi=lq>=200.?1.:(.87+.16*nw.y);
  float fres=pow(1.-max(dot(nv,V),0.),3.0);
  float F=cm*q.x*at*fl/256.*sh;
  vec3 specSum=vec3(0.);
  float tileGloss=clamp(.32+.32*max(nw.y,0.)+(cctv>.5?.18:0.),.24,.82);
  if(lq<200.&&F>.002){
    vec3 Lf=normalize(vec3(HO.x,HO.y,0.)-v);
    float ndl=max(dot(nv,Lf),0.);
    vec3 Hf=normalize(Lf+V);
    float ndh=max(dot(nv,Hf),0.);
    float sp=(pow(ndh,16.)*.13+pow(ndh,52.)*tileGloss*.42)*smoothstep(.05,.24,ndl);
    specSum+=fRGB*F*sp*170.;
  }
  vec3 pt=vec3(0.);
  for(int i=0;i<4;i++){
    float rad=PL[i].w;
    if(rad>.01){
      vec3 dl=PL[i].xyz-w;
      float d=length(dl);
      if(d<rad){
        float u=1.-d/rad;
        float att=(u*u)/(1.+.34*d*d);
        vec3 ldir=dl/max(d,.001);
        float wrap=lq>=200.?1.:clamp(dot(nw,ldir)*.54+.46,.22,1.);
        pt+=PC[i].rgb*att*wrap;
        if(lq<200.){
          vec3 Hp=normalize(ldir+Vw);
          float psp=pow(max(dot(nw,Hp),0.),30.)*max(dot(nw,ldir),0.)*tileGloss*.34;
          specSum+=PC[i].rgb*att*psp*125.;
        }
      }
    }
  }
  float fk=1.-exp(-z*fogD);
  vec3 rim=(amb*18.+fog*.15+fRGB*F*28.)*fres*.24*o*(lq>=200.?0.:1.);
  vec3 litC=c*(amb*o*hemi+l*lamp*(lq>=200.?1.:o)+pt*(lq>=200.?.14:mix(.55,1.,o))+F*fRGB)+specSum+rim;
  return mix(litC,fog,fk);
}
void main(){
  vec2 uv=vec2(gl_FragCoord.x/R.x,1.-gl_FragCoord.y/R.y);
  float edgeMask=1.;
  if(cctv>.5){
    vec2 q=uv*2.-1.;
    float r2=dot(q,q);
    q*=1.+r2*.032;
    uv=q*.5+.5;
    if(uv.x<0.||uv.x>1.||uv.y<0.||uv.y>1.){O=vec4(.012,.016,.014,1.);return;}
    vec2 bd=smoothstep(vec2(0.),vec2(.022),uv)*smoothstep(vec2(1.),vec2(.978),uv);
    edgeMask=bd.x*bd.y;
  }
  ivec2 p=clamp(ivec2(uv*R),ivec2(0),ivec2(R)-1);
  float tearShift=0.;
  if(tear>.01){
    float b=floor(float(p.y)/4.);
    float h=h1(vec2(b,floor(seed*997.)));
    if(h<tear*.18){
      tearShift=(h1(vec2(b,seed*31.))-.5)*R.x*.16*tear;
      p.x=clamp(p.x+int(tearShift),0,int(R.x)-1);
    }
  }
  float z,em,cm;vec3 v;
  vec3 r=sampleScene(p,z,em,cm,v);
  /* pendar lembut sumber nyala (tabung lampu, LED panel, layar monitor, suar koridor) 8-tap optik */
  if(ao>0.&&em<.5){
    vec3 glow=vec3(0.);
    float bsc=max(1.,R.y/230.),a0=h1(vec2(p)+3.1)*6.28318;
    for(int i=0;i<8;i++){
      float ang=a0+float(i)*.785398;
      float rad=((i&1)==0?2.4:5.5)*bsc;
      ivec2 np=clamp(p+ivec2(cos(ang)*rad,sin(ang)*rad),ivec2(0),ivec2(R)-1);
      float lq=texelFetch(L,np,0).g*255.;
      if(lq>=195.){
        float wgt=(i&1)==0?1.:.55;
        glow+=texelFetch(C,np,0).rgb*255.*(lq*.0026)*wgt;
      }
    }
    r+=glow*(booth>.5?.14:.09)*lamp;
  }
  /* debu melayang di sorot lampu darurat / IR kamera */
  if(vol>0.&&fl>0.){
    float g=0.,zz=min(z,7.5),j=h1(vec2(p)+seed*17.);
    vec3 ray=v/max(v.z,.05);
    for(int i=0;i<6;i++){
      float t=zz*(float(i)+j)/6.;
      if(t<.28)continue;
      vec3 q=ray*t;
      vec3 wp=cam+rx*q.x+ux*q.y+fx*q.z;
      float mote=.8+.2*sin(wp.x*6.8+tm*.45)*cos(wp.y*5.7-tm*.32+wp.z*5.1);
      g+=vis(sm(q),1./t)*mote/(1.+.28*t+.11*t*t);
    }
    r+=fRGB*fl*vol*g*zz/6.*pow(max(cm-.05,0.),1.35)*15.;
  }
  /* anomali kromatik halus di tepi layar CCTV saat ada gangguan / sosok dekat */
  if(cctv>.5&&(anom>.01||tear>.05)){
    float ca=clamp((anom*.9+tear*.8)*(.55+length(uv*2.-1.)*.65),0.,2.6);
    int dx=max(1,int(ca*1.8));
    ivec2 pL=clamp(p-ivec2(dx,0),ivec2(0),ivec2(R)-1);
    ivec2 pR=clamp(p+ivec2(dx,0),ivec2(0),ivec2(R)-1);
    float d0,d1,d2;vec3 dv;
    vec3 cL=sampleScene(pL,d0,d1,d2,dv);
    vec3 cR=sampleScene(pR,d0,d1,d2,dv);
    float mixK=clamp(anom*.45+tear*.35,0.,.55);
    r.r=mix(r.r,cR.r,mixK);
    r.b=mix(r.b,cL.b,mixK);
  }
  /* salju statis pita rusak / tanpa sinyal */
  if(snow>.01){
    float sn=h1(vec2(p)+vec2(seed*317.,seed*123.));
    float band=smoothstep(.88,1.,sin(uv.y*24.+tm*2.8)*.5+.5);
    r=mix(r,vec3(sn*165.+band*42.),clamp(snow*.62+band*snow*.25,0.,.88));
  }
  /* kontras inframerah CCTV dan garis pindai tabung */
  if(cctv>.5){
    float m0=dot(r,vec3(.32,.54,.14));
    r+=(m0-r)*gray;
    r=r*(.92+.18*smoothstep(18.,180.,m0));
    float scan=1.-.12*(.5+.5*sin(gl_FragCoord.y*3.14159));
    float barY=fract(tm*.22);
    float humBar=exp(-pow((uv.y-barY)/.045,2.))*.075*(1.+anom);
    r=r*(scan+humBar);
  } else {
    float m0=dot(r,vec3(.35,.5,.15));
    r+=(m0-r)*gray;
    if(photo>.5){
      float lm=clamp(dot(r,vec3(.35,.5,.15))/240.,0.,1.);
      r=mix(r,vec3(204.,188.,150.)*(.38+.74*lm),.14);
    }
  }
  vec2 a=uv*2.-1.;
  float d=dot(a,a)*.62;
  r*=1.-vig*min(1.,d*d*1.15);
  float visMask=smoothstep(.003,.04,edgeMask*max(tint.r,max(tint.g,tint.b)));
  float gNoise=(h1(vec2(p)+seed*61.)*2.-1.)*grain*.52*visMask;
  float dith=(bay(p)/7.-.5)*.9*visMask;
  r=r*tint*edgeMask+gNoise;
  vec3 colOut=filmicHDR(r,tb,dith);
  /* jejak fosfor tabung CRT dari bingkai sebelumnya */
  if(gh>.5){
    vec3 prev=texture(PR,vec2(gl_FragCoord.x/R.x,gl_FragCoord.y/R.y)).rgb;
    colOut=mix(prev,colOut,.77);
  }
  O=vec4(colOut,1.);
}`;

  function siap() {
    try {
      c = document.getElementById('cvgl');
      if (!c) {
        c = document.createElement('canvas');
        c.id = 'cvgl'; c.style.imageRendering = 'auto';
        c.setAttribute('aria-hidden', 'true');
        c.style.display = 'none';
        document.getElementById('cv').after(c);
      }
      gl = c.getContext('webgl2', {
        alpha: false, antialias: false, depth: false,
        preserveDrawingBuffer: true,
        powerPreference: 'low-power',
        failIfMajorPerformanceCaveat: true
      });
      if (!gl) throw 0;
      rakit();
      ada = true;
      hidup = true;
      c.addEventListener('webglcontextlost', e => { e.preventDefault(); hidup = false; mati(); });
      c.addEventListener('webglcontextrestored', () => { try { U = {}; bw = 0; hasPrev = false; rakit(); ada = true; hidup = true; } catch (x) { hidup = false; ada = false; } });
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
    ['C', 'Z', 'L', 'S', 'PR'].forEach((n, i) => {
      const t = gl.createTexture();
      gl.activeTexture(gl.TEXTURE0 + i);
      gl.bindTexture(gl.TEXTURE_2D, t);
      for (const k of [gl.TEXTURE_MIN_FILTER, gl.TEXTURE_MAG_FILTER]) gl.texParameteri(gl.TEXTURE_2D, k, gl.NEAREST);
      for (const k of [gl.TEXTURE_WRAP_S, gl.TEXTURE_WRAP_T]) gl.texParameteri(gl.TEXTURE_2D, k, gl.CLAMP_TO_EDGE);
      gl.uniform1i(gl.getUniformLocation(pr, n), i);
      if (n === 'PR') texPrev = t;
    });
    gl.pixelStorei(gl.UNPACK_ALIGNMENT, 1);
  }
  const u = n => U[n] ?? (U[n] = gl.getUniformLocation(pr, n));
  const f1 = (n, v) => gl.uniform1f(u(n), v);
  const f2 = (n, a, b) => gl.uniform2f(u(n), a, b);
  const f3 = (n, v) => gl.uniform3f(u(n), v[0], v[1], v[2]);
  const unggah = (i, dalam, w, h, fmt, tipe, data) => {
    gl.activeTexture(gl.TEXTURE0 + i);
    gl.texImage2D(gl.TEXTURE_2D, 0, dalam, w, h, 0, fmt, tipe, data);
  };
  /* mutu: 2 penuh (bayangan+SSAO+debu), 1 bayangan tanpa SSAO/debu, 0 ringan tanpa bayangan */
  const X = { mutu: 2, ox: 0.22, oy: -0.14 };

  function resolve(o, B) {
    if (c.style.display) { c.style.display = ''; if (document.body) document.body.classList.add('gpu'); }
    const { W, H, foc, col, zb, lit, rek } = B;
    if (bw !== W || bh !== H) {
      bw = c.width = W; bh = c.height = H;
      gl.viewport(0, 0, W, H);
      hasPrev = false;
      readBuf = null;
    }
    const isCctv = o.cctv ? 1 : 0, isPhoto = o.photo ? 1 : 0, isBooth = o.booth ? 1 : 0;
    const ox = isCctv ? 0.16 : X.ox, oy = isCctv ? -0.10 : X.oy;
    const nyala = (o.flash || 0) > 0.01;
    const SW = W > 330 ? 224 : 160, SH = Math.max(64, Math.round(SW * H / W)), SFo = foc * SW / W * 0.92;
    let S = nol, sw = 1, sh = 1;
    if (nyala && X.mutu > 0 && rek.length) {
      S = B.bayang(rek, ox, oy, SW, SH, SFo);
      sw = SW; sh = SH;
    }
    unggah(0, gl.RGBA8, W, H, gl.RGBA, gl.UNSIGNED_BYTE, new Uint8Array(col.buffer));
    unggah(1, gl.R32F, W, H, gl.RED, gl.FLOAT, zb);
    unggah(2, gl.RG8, W, H, gl.RG, gl.UNSIGNED_BYTE, new Uint8Array(lit.buffer));
    unggah(3, gl.R32F, sw, sh, gl.RED, gl.FLOAT, S);
    const useGh = !!(o.ghost && hasPrev);
    if (!hasPrev) {
      unggah(4, gl.RGBA8, 1, 1, gl.RGBA, gl.UNSIGNED_BYTE, new Uint8Array([0, 0, 0, 255]));
    }
    const f = o.fade ?? 1, ti = o.tint || [1, 1, 1], penuh = X.mutu > 1;
    const b = B.basis || [1, 0, 0, 0, 1, 0, 0, 0, -1];
    const cm = B.cam || [Engine.cam.x, Engine.cam.y, Engine.cam.z];
    f2('R', W, H); f2('SR', sw, sh); f2('HO', ox, oy);
    f2('M', W / 2 - (o.mx || 0) * H, H / 2 - (o.my || 0) * H);
    f1('FOC', foc); f1('SF', SFo);
    f1('fl', o.flash || 0); f1('lk', o.lampK ?? 1);
    f1('gray', o.gray || 0); f1('vig', o.vig || 0);
    f1('tb', B.terang); f1('seed', Math.random()); f1('grain', o.grain ?? 9);
    f1('shade', X.mutu > 0 ? (o.shade ?? (isCctv ? 0.86 : 0.92)) : 0);
    f1('ao', penuh ? (o.ao ?? (isPhoto ? 0.34 : isCctv ? 0.44 : 0.54)) : 0);
    f1('vol', nyala && penuh ? (o.vol ?? (isCctv ? 0.16 : 0.22)) : 0);
    f1('tear', o.tear > 0.01 ? o.tear : 0);
    f1('reach', B.reach || 1); f1('fogD', B.fogD || 0); f1('maskT', B.maskType ?? 2);
    f1('cctv', isCctv); f1('photo', isPhoto); f1('booth', isBooth);
    f1('anom', o.anom || 0); f1('snow', o.snow || 0);
    f1('gh', useGh ? 1 : 0);
    f1('tm', (typeof performance !== 'undefined' ? performance.now() : Date.now()) * 0.001);
    f3('fRGB', o.flashRGB || [1, 0.96, 0.84]);
    f3('amb', o.amb); f3('lamp', o.lampRGB); f3('fog', o.fog);
    f3('tint', [ti[0] * f, ti[1] * f, ti[2] * f]);
    f3('cam', cm);
    f3('rx', [b[0], b[1], b[2]]);
    f3('ux', [b[3], b[4], b[5]]);
    f3('fx', [b[6], b[7], b[8]]);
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
    if (o.ghost) {
      gl.activeTexture(gl.TEXTURE4);
      gl.bindTexture(gl.TEXTURE_2D, texPrev);
      gl.copyTexImage2D(gl.TEXTURE_2D, 0, gl.RGBA, 0, 0, W, H, 0);
      hasPrev = true;
    } else {
      hasPrev = false;
    }
  }

  /* salin bingkai GPU saat ini ke tekstur layar monitor di ruang pantau */
  function snap(t, k = 1) {
    if (!gl || !bw || !bh) return false;
    try {
      if (!readBuf || readBuf.length !== bw * bh * 4) readBuf = new Uint8Array(bw * bh * 4);
      gl.readPixels(0, 0, bw, bh, gl.RGBA, gl.UNSIGNED_BYTE, readBuf);
      for (const m of t.mips) for (let y = 0, i = 0; y < m.h; y++) {
        const sy = bh - 1 - Math.min(bh - 1, (y + 0.5) / m.h * bh | 0), row = sy * bw;
        for (let x = 0; x < m.w; x++, i++) {
          const idx = (row + Math.min(bw - 1, (x + 0.5) / m.w * bw | 0)) * 4;
          m.d[i] = 0xff000000 | ((readBuf[idx + 2] * k) | 0) << 16 | ((readBuf[idx + 1] * k) | 0) << 8 | ((readBuf[idx] * k) | 0);
        }
      }
      return true;
    } catch (e) { return false; }
  }

  const mati = () => { if (c && c.style.display !== 'none') c.style.display = 'none'; if (document.body) document.body.classList.remove('gpu'); hasPrev = false; };
  const turun = () => { if (!hidup || X.mutu === 0) return false; X.mutu--; return true; };
  return {
    siap, resolve, snap, mati, turun, X,
    get ada() { return ada; },
    get hidup() { return hidup; },
    set hidup(v) { hidup = !!v && ada && !!gl; if (!hidup) mati(); },
    get kanvas() { return hidup && c ? c : document.getElementById('cv'); }
  };
})();
