'use strict';
/* Pencahayaan bawah tanah di GPU (WebGL2) untuk Sumur Tua.
   Rasterisasi 3D tetap dihitung CPU (engine.js); di sini dihitung bayangan lentera dinamis,
   cahaya titik berwarna dinamis (lentera, mata air, sumur, altar), gelap sudut terowongan (SSAO),
   kabut jarak yang setara dengan Engine.setAtt, debu lembap dalam pendar lentera, serta bias dan
   riak cahaya air saat menyelam. Jika WebGL2 tidak tersedia atau dimatikan, engine.js otomatis kembali ke CPU. */
const Sinar = (() => {
  let c = null, gl = null, pr = null, U = {}, hidup = false, ada = false, bw = 0, bh = 0;
  const nol = new Float32Array(1);
  const plBuf = new Float32Array(16), pcBuf = new Float32Array(16);
  const VS = `#version 300 es
void main(){vec2 p=vec2(gl_VertexID==1?3.:-1.,gl_VertexID==2?3.:-1.);gl_Position=vec4(p,0.,1.);}`;
  const FS = `#version 300 es
precision highp float;precision highp int;precision highp sampler2D;out vec4 O;
uniform sampler2D C,Z,L,S;
uniform vec2 R,SR,HO,M;
uniform float FOC,SF,fl,lk,attR,fogD,gray,vig,tb,seed,grain,shade,ao,vol,tear,under,utime,maskMode;
uniform vec3 fRGB,amb,lamp,fog,tint,cam,rx,ux,fx;
uniform vec4 PL[4],PC[4];
float h1(vec2 p){p=fract(p*vec2(.1031,.1030));p+=dot(p,p.yx+33.33);return fract((p.x+p.y)*p.x);}
float bay(ivec2 p){int b[16]=int[16](0,4,1,5,6,2,7,3,1,5,0,4,7,3,6,2);return float(b[(p.y&3)*4+(p.x&3)]);}
float coneM(vec2 p){
  float d=length(p-M)/R.y;
  if(maskMode>1.5)return max(.1,1.-d*d*1.05);
  if(maskMode>.5){float b=(p.y-M.y)/R.y;return max(.16,1.02-d*d*.95+b*.16);}
  float v=d<.2?1.:d<.5?1.-(d-.2)/.3*.72:d<.72?.28*(1.-(d-.5)/.22):0.;
  return v+.09*exp(-pow((d-.43)/.03,2.))+.025;
}
float vis(vec2 sp,float iz){
  ivec2 q=ivec2(sp);
  if(q.x<0||q.y<0||q.x>=int(SR.x)||q.y>=int(SR.y))return 1.;
  return texelFetch(S,q,0).r>iz*1.045+.006?0.:1.;
}
vec2 sm(vec3 v){return SR*.5+vec2(v.x-HO.x,-(v.y-HO.y))*SF/max(v.z,.05);}
vec3 vAt(ivec2 q){ivec2 qc=clamp(q,ivec2(0),ivec2(R)-1);float iq=texelFetch(Z,qc,0).r;float zq=iq>0.?1./iq:40.;return vec3((float(qc.x)-R.x*.5)/FOC,(R.y*.5-float(qc.y))/FOC,1.)*zq;}
vec3 recN(ivec2 p,vec3 v){vec3 vL=vAt(p-ivec2(1,0)),vR=vAt(p+ivec2(1,0)),vD=vAt(p+ivec2(0,1)),vU=vAt(p-ivec2(0,1));vec3 dX=(abs(vR.z-v.z)<abs(v.z-vL.z))?(vR-v):(v-vL);vec3 dY=(abs(vU.z-v.z)<abs(v.z-vD.z))?(vU-v):(v-vD);vec3 n=cross(dX,dY);float ln=dot(n,n);if(ln<1e-9)return vec3(0.,0.,-1.);n*=inversesqrt(ln);return dot(n,-v)<0.?-n:n;}
float pcf8(vec2 s,float iz,float rad,float ang){vec2 pd[8]=vec2[8](vec2(-.61,.18),vec2(.29,.64),vec2(.69,-.24),vec2(-.21,-.67),vec2(-.91,-.35),vec2(.88,.41),vec2(-.15,.94),vec2(.32,-.89));float ca=cos(ang),sa=sin(ang),a=0.;for(int i=0;i<8;i++){vec2 d=vec2(pd[i].x*ca-pd[i].y*sa,pd[i].x*sa+pd[i].y*ca)*rad;a+=vis(s+d,iz);}return a*.125;}
float bPat(vec3 p){float row=floor(p.y*6.5);float bx=abs(fract(p.x*2.8+p.z*2.8+mod(row,2.)*.5)-.5),by=abs(fract(p.y*6.5)-.5);float mortar=smoothstep(.42,.49,max(bx,by));float wet=sin(p.x*26.+p.z*23.)*cos(p.y*31.)*.32;return -mortar*.9+wet;}
vec3 bumpNW(vec3 p,vec3 n,float k){float e=.014,b0=bPat(p);vec3 gr=vec3(bPat(p+vec3(e,0.,0.))-b0,bPat(p+vec3(0.,e,0.))-b0,bPat(p+vec3(0.,0.,e))-b0);gr-=n*dot(gr,n);return normalize(n-gr*k);}
vec3 filmicHDR(vec3 col,float tb,float dith){vec3 x=pow(max(col,vec3(0.))/275.,vec3(1./(.92+.28*tb)))*(.90+.15*tb);vec3 toe=x*x/(x+.024);vec3 s=max(toe-.72,vec3(0.));vec3 y=min(toe,vec3(.72))+.28*(1.-exp(-s/.28));float hi=smoothstep(.82,1.55,max(x.r,max(x.g,x.b)));y=mix(y,vec3(dot(y,vec3(.299,.587,.114))),hi*.34);return clamp(y+dith/255.,0.,1.);}
void main(){
  ivec2 p=clamp(ivec2(gl_FragCoord.x,R.y-gl_FragCoord.y),ivec2(0),ivec2(R)-1);
  if(tear>0.){
    float b=floor(float(p.y)/5.);
    if(h1(vec2(b,floor(seed*997.)))<tear*.16)
      p.x=clamp(p.x+int((h1(vec2(b,seed*31.))-.5)*R.x*.16*tear),0,int(R.x)-1);
  }
  vec2 P=vec2(p);
  if(under>.01){
    vec2 wv=vec2(sin(P.y*.09+utime*2.6),cos(P.x*.08+utime*2.1))*1.5*under;
    p=clamp(ivec2(P+wv),ivec2(0),ivec2(R)-1);
    P=vec2(p);
  }
  float iz=texelFetch(Z,p,0).r;
  vec2 av=P/R*2.-1.;float vd=dot(av,av)*.62;
  vec3 r=fog;
  float z=iz>0.?1./iz:40.;
  vec3 v=vec3((P.x-R.x*.5)/FOC,(R.y*.5-P.y)/FOC,1.)*z;
  vec3 wPos=cam+rx*v.x+ux*v.y+fx*v.z;
  float cm=coneM(P);
  float lqCur=0.;
  if(iz>0.){
    vec3 c=texelFetch(C,p,0).rgb*255.;
    vec2 q=texelFetch(L,p,0).rg*255.;
    float lq=q.y;lqCur=lq;
    float l=lq>=200.?lq*.01:lq*lk*.01;
    float zr=z/max(attR,.01);
    float at=1.55/(1.+.10*zr+.075*zr*zr);
    float fk=1.-exp(-z*fogD);
    float sh=1.;
    if(shade>0.&&fl>0.&&lq<200.){
      vec2 s=sm(v);
      float sf=shade*smoothstep(.52,.88,z);
      if(ao>0.){sh=mix(1.,pcf8(s,iz,mix(.95,1.85,clamp(z/8.,0.,1.)),h1(P)*6.28318),sf);}
      else{float acc=0.;for(int i=0;i<4;i++)acc+=vis(s+vec2(float(i&1),float(i>>1))*1.15-.575,iz);sh=mix(1.,acc*.25,sf);}
    }
    float o=1.;
    if(ao>0.&&lq<200.){
      float s=0.;
      float rr=clamp(.32*FOC/z,2.,R.y*.13);
      float a0=h1(P)*6.28318;
      for(int i=0;i<8;i++){
        float ang=a0+float(i)*2.39996;
        float d=rr*(float(i)+.7)/8.;
        vec2 t=P+vec2(cos(ang),sin(ang))*d;
        if(t.x<0.||t.y<0.||t.x>=R.x||t.y>=R.y)continue;
        float z2=1./max(texelFetch(Z,ivec2(t),0).r,.001);
        vec2 t2=clamp(P-vec2(cos(ang),sin(ang))*d,vec2(0.),R-1.);
        float z3=1./max(texelFetch(Z,ivec2(t2),0).r,.001);
        float dz=z-(z2+z3)*.5;
        s+=smoothstep(.012,.16,dz)*smoothstep(.64,.12,abs(z-z2));
      }
      o=1.-ao*smoothstep(.45,.85,z)*min(1.,s/4.0);
    }
    vec3 nv=recN(p,v);
    vec3 nw=normalize(rx*nv.x+ux*nv.y+fx*nv.z);
    if(ao>0.&&z<12.){float bk=0.40*smoothstep(12.,1.2,z);nw=bumpNW(wPos,nw,bk);nv=normalize(vec3(dot(nw,rx),dot(nw,ux),dot(nw,fx)));}
    vec3 V=normalize(-v);
    vec3 Vw=normalize(cam-wPos);
    float hemi=lq>=200.?1.:(.85+.18*nw.y);
    float fres=pow(1.-max(dot(nv,V),0.),2.8);
    float F=cm*q.x*at*fl/256.*sh;
    vec3 specSum=vec3(0.);
    float wetStone=clamp(.44+.26*sin(wPos.x*2.1+wPos.z*1.7)*cos(wPos.y*2.4)+under*.25,.28,.88);
    if(lq<200.&&F>.002){
      vec3 Lf=normalize(vec3(HO.x,HO.y,0.)-v);
      float ndl=max(dot(nv,Lf),0.);
      vec3 Hf=normalize(Lf+V);
      float ndh=max(dot(nv,Hf),0.);
      float sp=(pow(ndh,14.)*.15+pow(ndh,54.)*wetStone*.52)*smoothstep(.05,.24,ndl);
      specSum+=fRGB*F*sp*180.;
    }
    vec3 pt=vec3(0.);
    if(lq<200.){
      for(int i=0;i<4;i++){
        float rad=PL[i].w;
        if(rad<=.001)continue;
        vec3 ld=PL[i].xyz-wPos;
        float d=length(ld);
        if(d<rad){
          float u=1.-d/rad;
          float psh=(i==0)?mix(.45,1.,sh):1.;
          float att=(u*u/(1.+d*d*.36))*psh;
          vec3 ldir=ld/max(d,.001);
          float wrap=clamp(dot(nw,ldir)*.54+.46,.22,1.);
          pt+=PC[i].rgb*att*wrap;
          vec3 Hp=normalize(ldir+Vw);
          float psp=pow(max(dot(nw,Hp),0.),34.)*max(dot(nw,ldir),0.)*wetStone*.42;
          specSum+=PC[i].rgb*att*psp*145.;
        }
      }
    }
    vec3 rim=(amb*18.+fog*.18+fRGB*F*32.)*fres*(.28+under*.22)*o*(lq>=200.?0.:1.);
    vec3 litC=c*(amb*o*hemi+l*lamp*(lq>=200.?1.:o)+F*fRGB+pt*(.58+.42*o))+specSum+rim;
    if(under>.01&&lq<200.){
      float ca=sin(wPos.x*3.1+utime*1.5)*sin(wPos.z*3.3-utime*1.2)+sin((wPos.x+wPos.z)*2.2+wPos.y*1.6+utime*1.05);
      float ca2=sin(wPos.x*5.2-utime*1.9+wPos.z*4.4);
      float cs=(smoothstep(.50,1.65,ca)+smoothstep(.65,1.0,ca2)*.35)*.19*under*exp(-z*.18)*(0.5+0.5*max(nw.y,0.));
      litC+=c*vec3(.18,.58,.54)*cs;
    }
    r=litC*(1.-fk)+fog*fk;
  }
  if(ao>0.&&lqCur<200.){
    vec3 blm=vec3(0.);
    float bsc=max(1.,R.y/230.),a0=h1(P+3.1)*6.28318;
    for(int i=0;i<8;i++){
      float ang=a0+float(i)*.785398;
      float rad=((i&1)==0?2.5:5.6)*bsc;
      ivec2 np=clamp(p+ivec2(cos(ang)*rad,sin(ang)*rad),ivec2(0),ivec2(R)-1);
      float nlq=texelFetch(L,np,0).g*255.;
      if(nlq>=195.){
        float wgt=(i&1)==0?1.:.55;
        blm+=texelFetch(C,np,0).rgb*255.*(nlq*.0028)*wgt;
      }
    }
    r+=blm*lamp*.12;
  }
  if(vol>0.&&under<.5){
    float j=h1(P+seed*17.);
    if(fl>.01){
      float g=0.;
      float zz=min(z,6.8);
      float vm=smoothstep(.16,1.,cm);vm*=vm;
      for(int i=0;i<7;i++){
        float t=zz*(float(i)+j)/7.;
        if(t<.3)continue;
        vec3 q=v/v.z*t;
        vec3 wq=cam+rx*q.x+ux*q.y+fx*q.z;
        float mist=.76+.24*sin(wq.x*1.9+utime*.45)*cos(wq.y*2.3-utime*.32+wq.z*1.6);
        g+=vis(sm(q),1./t)*mist/(1.+.35*t+.14*t*t);
      }
      r+=fRGB*fl*vol*g*zz/7.*vm*11.5;
    }
    vec3 air=vec3(0.);
    float za=min(z,14.);
    for(int k=1;k<4;k++){
      float sc=PC[k].w,rad=PL[k].w;
      if(sc<=.001||rad<=.001)continue;
      float ag=0.;
      for(int i=0;i<5;i++){
        float t=za*(float(i)+j)/5.;
        if(t<.35)continue;
        vec3 q=v/v.z*t;
        vec3 wq=cam+rx*q.x+ux*q.y+fx*q.z;
        float dl=length(PL[k].xyz-wq);
        if(dl<rad){
          float u=1.-dl/rad;
          float drift=.8+.2*sin(wq.x*1.4+utime*.35)*cos(wq.z*1.3-utime*.28+wq.y*1.2);
          ag+=u*u*drift/(1.+.28*dl*dl);
        }
      }
      air+=PC[k].rgb*sc*ag*(za/5.)*16.;
    }
    r+=air*vol;
  }
  float m=dot(r,vec3(.35,.5,.15));
  r+=(m-r)*gray;
  r=r*(1.-vig*min(1.,vd*vd*1.15));
  float visMask=smoothstep(.003,.04,max(tint.r,max(tint.g,tint.b)));
  float gNoise=(h1(P+seed*61.)*2.-1.)*grain*.52*visMask;
  float dith=(bay(p)/7.-.5)*.9*visMask;
  r=r*tint+gNoise;
  O=vec4(filmicHDR(r,tb,dith),1.);
}`;

  function siap() {
    if (c) return ada;
    try {
      c = document.createElement('canvas');
      c.id = 'cvgl'; c.style.imageRendering = 'auto';
      c.setAttribute('aria-hidden', 'true');
      c.style.display = 'none';
      const cv = document.getElementById('cv');
      if (!cv) throw 0;
      cv.after(c);
      gl = c.getContext('webgl2', { alpha: false, antialias: false, depth: false, powerPreference: 'low-power', failIfMajorPerformanceCaveat: true });
      if (!gl) throw 0;
      rakit();
      ada = true;
      hidup = true;
      c.addEventListener('webglcontextlost', e => { e.preventDefault(); hidup = false; mati(); });
      c.addEventListener('webglcontextrestored', () => {
        try { U = {}; bw = bh = 0; rakit(); ada = true; if (typeof opt === 'undefined' || opt.gpu !== false) hidup = true; }
        catch (x) { ada = false; hidup = false; mati(); }
      });
    } catch (e) {
      ada = false; hidup = false; mati();
      if (e) console.warn('Cahaya GPU tidak dipakai:', e.message || e);
    }
    return ada;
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
    ['C', 'Z', 'L', 'S'].forEach((n, i) => {
      const t = gl.createTexture();
      gl.activeTexture(gl.TEXTURE0 + i);
      gl.bindTexture(gl.TEXTURE_2D, t);
      gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, gl.NEAREST);
      gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MAG_FILTER, gl.NEAREST);
      gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_S, gl.CLAMP_TO_EDGE);
      gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE);
      gl.uniform1i(gl.getUniformLocation(pr, n), i);
    });
    gl.pixelStorei(gl.UNPACK_ALIGNMENT, 1);
  }

  const u = n => U[n] ?? (U[n] = gl.getUniformLocation(pr, n));
  const f1 = (n, v) => gl.uniform1f(u(n), v);
  const f2 = (n, a, b) => gl.uniform2f(u(n), a, b);
  const f3 = (n, v) => gl.uniform3f(u(n), v[0], v[1], v[2]);
  const f4v = (n, v) => gl.uniform4fv(u(n), v);
  const unggah = (i, dalam, w, h, fmt, tipe, data) => {
    gl.activeTexture(gl.TEXTURE0 + i);
    gl.texImage2D(gl.TEXTURE_2D, 0, dalam, w, h, 0, fmt, tipe, data);
  };

  /* mutu: 2 penuh (bayangan + SSAO + debu lembap), 1 bayangan saja, 0 ringan tanpa bayangan */
  const X = { mutu: 2, ox: 0.14, oy: -0.14 };

  function resolve(o, B) {
    if (!gl || (gl.isContextLost && gl.isContextLost())) { hidup = false; mati(); return false; }
    if (c.style.display) c.style.display = '';
    const { W, H, foc, col, zb, lit, rek } = B;
    if (bw !== W || bh !== H) { bw = c.width = W; bh = c.height = H; gl.viewport(0, 0, W, H); }
    const nyala = (o.flash || 0) > 0.01;
    const ox = o.ox ?? X.ox, oy = o.oy ?? X.oy;
    const SW = W > 330 ? 224 : 160, SH = Math.max(90, Math.round(SW * H / W)), SFo = foc * SW / W * 0.9;
    let S = nol, sw = 1, sh = 1;
    if (nyala && X.mutu > 0) { S = B.bayang(rek, ox, oy, SW, SH, SFo); sw = SW; sh = SH; }
    unggah(0, gl.RGBA8, W, H, gl.RGBA, gl.UNSIGNED_BYTE, new Uint8Array(col.buffer));
    unggah(1, gl.R32F, W, H, gl.RED, gl.FLOAT, zb);
    unggah(2, gl.RG8, W, H, gl.RG, gl.UNSIGNED_BYTE, new Uint8Array(lit.buffer));
    unggah(3, gl.R32F, sw, sh, gl.RED, gl.FLOAT, S);

    plBuf.fill(0); pcBuf.fill(0);
    let hasScatter = false;
    const pts = o.ptLights;
    if (pts && pts.length) {
      for (let i = 0; i < pts.length && i < 4; i++) {
        const L = pts[i];
        if (!L || !(L[6] > 0)) continue;
        const j = i * 4, sc = L[7] || 0;
        plBuf[j] = L[0]; plBuf[j + 1] = L[1]; plBuf[j + 2] = L[2]; plBuf[j + 3] = L[6];
        pcBuf[j] = L[3]; pcBuf[j + 1] = L[4]; pcBuf[j + 2] = L[5]; pcBuf[j + 3] = sc;
        if (i > 0 && sc > 0.001) hasScatter = true;
      }
    }

    const f = o.fade ?? 1, ti = o.tint || [1, 1, 1], b = B.basis, penuh = X.mutu > 1;
    const cm = B.cam || [Engine.cam.x, Engine.cam.y, Engine.cam.z];
    const mMode = B.mask === 'ir' ? 2 : B.mask === 'lentera' ? 1 : 0;
    f2('R', W, H);
    f2('SR', sw, sh);
    f2('HO', ox, oy);
    f2('M', W / 2 - (o.mx || 0) * H, H / 2 - (o.my || 0) * H);
    f1('FOC', foc);
    f1('SF', SFo);
    f1('fl', o.flash || 0);
    f1('lk', o.lampK ?? 1);
    f1('attR', B.attReach || 1);
    f1('fogD', o.fogD ?? B.attFog ?? 0);
    f1('gray', o.gray || 0);
    f1('vig', o.vig || 0);
    f1('tb', B.terang || 1);
    f1('seed', Math.random());
    f1('grain', o.grain ?? 9);
    f1('shade', nyala && X.mutu > 0 ? (o.shade ?? 0.9) : 0);
    f1('ao', penuh ? (o.ao ?? 0.56) : 0);
    f1('vol', (nyala || hasScatter) && penuh ? (o.vol ?? 0.28) : 0);
    f1('tear', o.tear > 0.01 ? o.tear : 0);
    f1('under', o.under || 0);
    f1('utime', o.time || 0);
    f1('maskMode', mMode);
    f3('fRGB', o.flashRGB || [1, 0.96, 0.84]);
    f3('amb', o.amb);
    f3('lamp', o.lampRGB);
    f3('fog', o.fog);
    f3('tint', [ti[0] * f, ti[1] * f, ti[2] * f]);
    f3('cam', cm);
    f3('rx', b.slice(0, 3));
    f3('ux', b.slice(3, 6));
    f3('fx', b.slice(6, 9));
    f4v('PL', plBuf);
    f4v('PC', pcBuf);
    gl.drawArrays(gl.TRIANGLES, 0, 3);
    return true;
  }

  const mati = () => { if (c && c.style.display !== 'none') c.style.display = 'none'; };
  const turun = () => { if (!hidup || X.mutu === 0) return false; X.mutu--; return true; };
  return {
    siap, resolve, mati, turun, X,
    get ada() { return ada; },
    get hidup() { return hidup; },
    set hidup(v) { hidup = !!v && ada; if (!hidup) mati(); },
    get kanvas() { return hidup ? c : document.getElementById('cv'); }
  };
})();
