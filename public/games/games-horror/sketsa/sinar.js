'use strict';
/* Pencahayaan akhir di GPU. Raster 3D tetap dihitung CPU (engine.js); di sini hanya cahaya, bayangan senter, bayangan
   jendela dan kilat, kabut kedalaman, gelap di sudut, serta debu di dalam sorot. Kalau WebGL2 tidak ada, engine.js memakai jalur CPU. */
const Sinar = (() => {
  let c = null, gl = null, pr = null, U = {}, hidup = false, diinginkan = true, tersedia = false, bw = 0, bh = 0, nol = new Float32Array(1);
  const plBuf = new Float32Array(16), pcBuf = new Float32Array(16);
  const VS = `#version 300 es
void main(){vec2 p=vec2(gl_VertexID==1?3.:-1.,gl_VertexID==2?3.:-1.);gl_Position=vec4(p,0.,1.);}`;
  const FS = `#version 300 es
precision highp float;precision highp int;precision highp sampler2D;out vec4 O;
uniform sampler2D C,Z,L,S,T;uniform vec2 R,SR,HO,M,LS;uniform float FOC,SF,fl,lk,gray,vig,tb,seed,grain,shade,ao,vol,LF,krt,tear,reach,fogK,rain;uniform vec3 fRGB,amb,lamp,fog,tint,cam,rx,ux,fx,LP,Lr,Lu,Lf,LC;uniform vec4 LW;uniform vec4 PL[4];uniform vec4 PC[4];
float h1(vec2 p){p=fract(p*vec2(.1031,.1030));p+=dot(p,p.yx+33.33);return fract((p.x+p.y)*p.x);}
float bay(ivec2 p){int b[16]=int[16](0,4,1,5,6,2,7,3,1,5,0,4,7,3,6,2);return float(b[(p.y&3)*4+(p.x&3)]);}
float coneM(vec2 p){float d=length(p-M)/min(R.x,R.y);float v=d<.2?1.:d<.5?1.-(d-.2)/.3*.72:d<.72?.28*(1.-(d-.5)/.22):0.;return v+.09*exp(-pow((d-.43)/.03,2.))+.025;}
float vis(vec2 sp,float iz){ivec2 q=ivec2(sp);if(q.x<0||q.y<0||q.x>=int(SR.x)||q.y>=int(SR.y))return 1.;return texelFetch(S,q,0).r>iz*1.035+.004?0.:1.;}
vec2 sm(vec3 v){return SR*.5+vec2(v.x-HO.x,-(v.y-HO.y))*SF/v.z;}
vec3 vAt(ivec2 q){ivec2 qc=clamp(q,ivec2(0),ivec2(R)-1);float iq=texelFetch(Z,qc,0).r;float zq=iq>0.?1./iq:40.;return vec3((float(qc.x)-R.x*.5)/FOC,(R.y*.5-float(qc.y))/FOC,1.)*zq;}
vec3 recN(ivec2 p,vec3 v){vec3 vL=vAt(p-ivec2(1,0)),vR=vAt(p+ivec2(1,0)),vD=vAt(p+ivec2(0,1)),vU=vAt(p-ivec2(0,1));vec3 dX=(abs(vR.z-v.z)<abs(v.z-vL.z))?(vR-v):(v-vL);vec3 dY=(abs(vU.z-v.z)<abs(v.z-vD.z))?(vU-v):(v-vD);vec3 n=cross(dX,dY);float ln=dot(n,n);if(ln<1e-9)return vec3(0.,0.,-1.);n*=inversesqrt(ln);return dot(n,-v)<0.?-n:n;}
float pcf8(vec2 s,float iz,float rad,float ang){vec2 pd[8]=vec2[8](vec2(-.61,.18),vec2(.29,.64),vec2(.69,-.24),vec2(-.21,-.67),vec2(-.91,-.35),vec2(.88,.41),vec2(-.15,.94),vec2(.32,-.89));float ca=cos(ang),sa=sin(ang),a=0.;for(int i=0;i<8;i++){vec2 d=vec2(pd[i].x*ca-pd[i].y*sa,pd[i].x*sa+pd[i].y*ca)*rad;a+=vis(s+d,iz);}return a*.125;}
float bPat(vec3 p){float pl=sin(p.x*22.+sin(p.z*8.))*cos(p.y*24.+p.z*17.);float wd=sin(p.x*36.+p.z*12.)*.35;return pl*.62+wd*.38;}
vec3 bumpNW(vec3 p,vec3 n,float k){float e=.014,b0=bPat(p);vec3 gr=vec3(bPat(p+vec3(e,0.,0.))-b0,bPat(p+vec3(0.,e,0.))-b0,bPat(p+vec3(0.,0.,e))-b0);gr-=n*dot(gr,n);return normalize(n-gr*k);}
vec3 filmicHDR(vec3 col,float tb,float dith){vec3 x=pow(max(col,vec3(0.))/275.,vec3(1./(.92+.28*tb)))*(.90+.15*tb);vec3 toe=x*x/(x+.024);vec3 s=max(toe-.72,vec3(0.));vec3 y=min(toe,vec3(.72))+.28*(1.-exp(-s/.28));float hi=smoothstep(.82,1.55,max(x.r,max(x.g,x.b)));y=mix(y,vec3(dot(y,vec3(.299,.587,.114))),hi*.34);return clamp(y+dith/255.,0.,1.);}
void main(){ivec2 p=ivec2(gl_FragCoord.x,R.y-gl_FragCoord.y);
 if(tear>0.){float b=floor(float(p.y)/5.);if(h1(vec2(b,floor(seed*997.)))<tear*.16)p.x=clamp(p.x+int((h1(vec2(b,seed*31.))-.5)*R.x*.16*tear),0,int(R.x)-1);}
 vec2 P=vec2(p);float iz=texelFetch(Z,p,0).r;vec2 av=P/R*2.-1.;float vd=dot(av,av)*.62;vec3 r=fog;
 float z=iz>0.?1./iz:40.;vec3 v=vec3((P.x-R.x*.5)/FOC,(R.y*.5-P.y)/FOC,1.)*z;float cm=coneM(P);float lqCur=0.;float rotA=h1(P)*6.28318;
 if(iz>0.){vec3 c=texelFetch(C,p,0).rgb*255.;
  if(ao>0.&&krt<.5){float caW=clamp((vd*.28+tear*1.35)*R.x*.0022,0.,2.0);if(caW>.25){int cd=int(caW+.5);ivec2 off=ivec2(round(normalize(av+vec2(1e-4))*float(cd)));float cr=texelFetch(C,clamp(p+off,ivec2(0),ivec2(R)-1),0).r*255.;float cb=texelFetch(C,clamp(p-off,ivec2(0),ivec2(R)-1),0).b*255.;float caM=clamp(vd*.16+tear*.34,0.,.40);c.r=mix(c.r,cr,caM);c.b=mix(c.b,cb,caM);}}
  vec2 q=texelFetch(L,p,0).rg*255.;float lq=q.y;lqCur=lq;float l=lq>=200.?lq*.01:lq*lk*.01;float zr=z/max(reach,.05);float at=1.55/(1.+.10*zr+.075*zr*zr);
  float sh=1.;if(shade>0.&&fl>0.){vec2 s=sm(v);if(ao>0.){sh=mix(1.,pcf8(s,iz,mix(.95,1.85,clamp(z/8.,0.,1.)),rotA),shade);}else{float acc=0.;for(int i=0;i<4;i++)acc+=vis(s+vec2(float(i&1),float(i>>1))*1.1-.55,iz);sh=mix(1.,acc*.25,shade);}}
  float o=1.;if(ao>0.&&lq<200.){float s=0.;float rr=clamp(.3*FOC/z,2.,min(R.x,R.y)*.13);for(int i=0;i<8;i++){float ang=rotA+float(i)*2.4;float d=rr*(float(i)+.7)/8.;vec2 t=P+vec2(cos(ang),sin(ang))*d;if(t.x<0.||t.y<0.||t.x>=R.x||t.y>=R.y)continue;float z2=1./max(texelFetch(Z,ivec2(t),0).r,.001);
     vec2 t2=P-vec2(cos(ang),sin(ang))*d;float z3=1./max(texelFetch(Z,ivec2(clamp(t2,vec2(0.),R-1.)),0).r,.001);float dz=z-(z2+z3)*.5;s+=smoothstep(.012,.16,dz)*smoothstep(.62,.12,abs(z-z2));}o=1.-ao*min(1.,s/4.2);}
  vec3 nv=recN(p,v);vec3 nw=normalize(rx*nv.x+ux*nv.y+fx*nv.z);
    if(ao>0.&&z<12.){float bk=0.26*smoothstep(12.,1.2,z);nw=bumpNW(cam+rx*v.x+ux*v.y+fx*v.z,nw,bk);nv=normalize(vec3(dot(nw,rx),dot(nw,ux),dot(nw,fx)));}vec3 V=normalize(-v);
  float hemi=lq>=200.?1.:(.87+.16*nw.y);float fres=pow(1.-max(dot(nv,V),0.),3.0);
  float F=cm*q.x*at*fl/256.*sh;float su=0.;vec3 w=cam+rx*v.x+ux*v.y+fx*v.z;vec3 Vw=normalize(cam-w);
  vec3 specSum=vec3(0.);
  float gloss=clamp(.26+.28*rain+.16*max(nw.y,0.),.20,.74);
  if(lq<200.&&F>.002){vec3 Lf0=normalize(vec3(HO.x,HO.y,0.)-v);float ndl=max(dot(nv,Lf0),0.);vec3 Hf=normalize(Lf0+V);float ndh=max(dot(nv,Hf),0.);float sp=(pow(ndh,16.)*.11+pow(ndh,52.)*gloss*.38)*smoothstep(.05,.24,ndl);specSum+=fRGB*F*sp*165.;}
  if(LW.z>0.){vec3 d=w-LP;vec3 k=vec3(dot(d,Lr),dot(d,Lu),dot(d,Lf));if(k.z>.1){bool X=LW.w<.5;float t=X?(LW.x-LP.x)/d.x:(LW.x-LP.z)/d.z;vec3 h=LP+d*t;float dz=(X?h.z:h.x)-LW.y;if(t>0.&&t<1.&&abs(dz)<LW.z&&h.y>.95&&h.y<2.25){float bar=step(.07,abs(dz))*step(.05,abs(fract((dz/LW.z*.5+.5)*7.)-.5)*2.)*step(.03,abs(h.y-1.82));vec2 s=LS*.5+vec2(k.x,-k.y)*LF/k.z;float a=0.;
     if(ao>0.){vec2 pd[8]=vec2[8](vec2(-.61,.18),vec2(.29,.64),vec2(.69,-.24),vec2(-.21,-.67),vec2(-.91,-.35),vec2(.88,.41),vec2(-.15,.94),vec2(.32,-.89));float ca=cos(rotA),sa=sin(rotA);for(int i=0;i<8;i++){vec2 of=vec2(pd[i].x*ca-pd[i].y*sa,pd[i].x*sa+pd[i].y*ca)*1.45;ivec2 e=ivec2(s+of);a+=(e.x<0||e.y<0||e.x>=int(LS.x)||e.y>=int(LS.y))?0.:texelFetch(T,e,0).r>1./k.z*1.012+.0015?0.:.125;}}
     else{for(int i=0;i<4;i++){ivec2 e=ivec2(s+vec2(float(i&1),float(i>>1))*1.2-.6);a+=(e.x<0||e.y<0||e.x>=int(LS.x)||e.y>=int(LS.y))?0.:texelFetch(T,e,0).r>1./k.z*1.012+.0015?0.:.25;}}
     float tepi=smoothstep(LW.z,LW.z*.86,abs(dz))*smoothstep(.95,1.05,h.y)*smoothstep(2.25,2.15,h.y);su=bar*a*tepi*smoothstep(11.,4.,length(w-h));}}}
  vec3 pt=vec3(0.);
  if(lq<200.){for(int i=0;i<4;i++){float rad=PL[i].w;if(rad>0.){vec3 dp=PL[i].xyz-w;float pd2=dot(dp,dp);if(pd2<rad*rad){float pd=sqrt(pd2),pe=1.-pd/rad,att=PC[i].a*pe*pe/(1.+pd2*.25);vec3 ldir=dp/max(pd,.001);float wrap=clamp(dot(nw,ldir)*.54+.46,.22,1.);pt+=PC[i].rgb*att*wrap;vec3 Hp=normalize(ldir+Vw);float psp=pow(max(dot(nw,Hp),0.),28.)*max(dot(nw,ldir),0.)*gloss*.28;specSum+=PC[i].rgb*att*psp*115.;}}}}
  float fk=fogK>0.?1.-exp(-z*fogK):0.;
  vec3 rim=(amb*18.+fog*.14+fRGB*F*26.+su*LC*14.)*fres*.22*o*(lq>=200.?0.:1.);
  r=mix(c*(amb*o*hemi+l*lamp*(lq>=200.?1.:o)+F*fRGB+(su*LC+pt*o)*(lq>=200.?0.:1.))+specSum+rim,fog,fk);}
 if(ao>0.&&lqCur<200.&&krt<.5){vec3 blm=vec3(0.);float bsc=max(1.,R.y/230.),a0=h1(P+3.1)*6.28318;for(int i=0;i<8;i++){float ang=a0+float(i)*.785398;float rad=((i&1)==0?2.4:5.4)*bsc;ivec2 np=clamp(p+ivec2(cos(ang)*rad,sin(ang)*rad),ivec2(0),ivec2(R)-1);float nlq=texelFetch(L,np,0).g*255.;if(nlq>=195.){float wgt=(i&1)==0?1.:.55;blm+=texelFetch(C,np,0).rgb*255.*(nlq*.0028)*wgt;}}r+=blm*lamp*.11;}
 if(vol>0.){float g=0.;float zz=min(z,7.);float j=h1(P+seed*17.);for(int i=0;i<7;i++){float t=zz*(float(i)+j)/7.;if(t<.25)continue;vec3 q=v/v.z*t;g+=vis(sm(q),1./t)/(1.+.3*t+.12*t*t);}r+=fRGB*fl*vol*g*zz/7.*pow(max(cm-.025,0.),1.4)*20.;}
 if(rain>0.){float col=floor(P.x);float sl=floor((P.y+h1(vec2(col,floor(seed*131.)))*R.y)/max(4.,R.y/15.));float hit=step(1.-rain*.045,h1(vec2(col,sl+floor(seed*293.))));r+=vec3(1.,1.,1.15)*hit*(12.+50.*cm*fl);}
 float m=dot(r,vec3(.35,.5,.15));r+=(m-r)*gray;r=r*(1.-vig*min(1.,vd*vd*1.15));
 if(krt>0.){float lum=clamp(dot(r,vec3(.35,.5,.15))/210.,0.,1.);r=mix(r,vec3(212.,203.,174.)*(.62+.38*lum),krt);}
 float visMask=smoothstep(.003,.04,max(tint.r,max(tint.g,tint.b)));
 float gNoise=(h1(P+seed*61.)*2.-1.)*grain*.52*visMask;
 float dith=(bay(p)/7.-.5)*.9*visMask;
 r=r*tint+gNoise;O=vec4(filmicHDR(r,tb,dith),1.);}`;
  function siap() {
    try {
      c = document.createElement('canvas'); c.id = 'cvgl'; c.style.imageRendering = 'auto'; c.style.cssText = 'position:fixed;inset:0;width:100%;height:100%;image-rendering:auto;pointer-events:none;display:none'; document.getElementById('cv').after(c);
      gl = c.getContext('webgl2', { alpha: false, antialias: false, depth: false, powerPreference: 'low-power', failIfMajorPerformanceCaveat: true }); if (!gl) throw 0; rakit(); tersedia = true; hidup = diinginkan;
      c.addEventListener('webglcontextlost', e => { e.preventDefault(); hidup = false; c.style.display = 'none'; });
      c.addEventListener('webglcontextrestored', () => { try { U = {}; bw = bh = 0; rakit(); tersedia = true; hidup = diinginkan; } catch (x) { tersedia = hidup = false; c.style.display = 'none'; } });
    } catch (e) { tersedia = hidup = false; if (c) c.style.display = 'none'; if (e) console.warn('Cahaya GPU tidak dipakai:', e.message || e); }
  }
  function rakit() {
    const mk = (t, s) => { const q = gl.createShader(t); gl.shaderSource(q, s); gl.compileShader(q); if (!gl.getShaderParameter(q, gl.COMPILE_STATUS)) throw new Error(gl.getShaderInfoLog(q)); return q; };
    pr = gl.createProgram(); gl.attachShader(pr, mk(gl.VERTEX_SHADER, VS)); gl.attachShader(pr, mk(gl.FRAGMENT_SHADER, FS)); gl.linkProgram(pr); if (!gl.getProgramParameter(pr, gl.LINK_STATUS)) throw new Error(gl.getProgramInfoLog(pr)); gl.useProgram(pr); gl.bindVertexArray(gl.createVertexArray());
    ['C', 'Z', 'L', 'S', 'T'].forEach((n, i) => { const t = gl.createTexture(); gl.activeTexture(gl.TEXTURE0 + i); gl.bindTexture(gl.TEXTURE_2D, t); for (const k of [gl.TEXTURE_MIN_FILTER, gl.TEXTURE_MAG_FILTER]) gl.texParameteri(gl.TEXTURE_2D, k, gl.NEAREST); for (const k of [gl.TEXTURE_WRAP_S, gl.TEXTURE_WRAP_T]) gl.texParameteri(gl.TEXTURE_2D, k, gl.CLAMP_TO_EDGE); gl.uniform1i(gl.getUniformLocation(pr, n), i); }); gl.pixelStorei(gl.UNPACK_ALIGNMENT, 1);
  }
  const u = n => U[n] ?? (U[n] = gl.getUniformLocation(pr, n)), f1 = (n, v) => gl.uniform1f(u(n), v), f2 = (n, a, b) => gl.uniform2f(u(n), a, b), f3 = (n, v) => gl.uniform3f(u(n), v[0], v[1], v[2]);
  const unggah = (i, dalam, w, h, fmt, tipe, data) => { gl.activeTexture(gl.TEXTURE0 + i); gl.texImage2D(gl.TEXTURE_2D, 0, dalam, w, h, 0, fmt, tipe, data); };
  /* mutu: 2 semua, 1 tanpa debu dan sudut gelap, 0 tanpa bayangan senter. ox < 0.27 (jari-jari tabrakan pemain) agar tidak menembus dinding */
  const X = { mutu: 2, ox: .20, oy: -.22 };
  function resolve(o, B) {
    if (c.style.display) c.style.display = ''; const { W, H, foc, col, colU8, zb, lit, litU8, rek, basis: b } = B, cm = B.cam || Engine.cam; if (bw !== W || bh !== H) { bw = c.width = W; bh = c.height = H; gl.viewport(0, 0, W, H); }
    let ox = X.ox; if (typeof Geo !== 'undefined' && Geo.wallBlocked && Geo.wallBlocked(cm.x, cm.z, cm.x + b[0] * (ox + .04), cm.z + b[2] * (ox + .04))) ox = .06;
    const nyala = o.flash > 0, rl = o.ekstra && o.ekstra.length ? rek.concat(o.ekstra) : rek, dim = Math.max(W, H) > 330 ? 256 : 176, SW = W >= H ? dim : Math.max(64, Math.round(dim * W / H)), SH = W >= H ? Math.max(64, Math.round(dim * H / W)) : dim, SFo = foc * SW / W * .9; let S = nol, sw = 1, sh = 1; if (nyala && X.mutu > 0) { S = B.bayang(rl, ox, X.oy, SW, SH, SFo); sw = SW; sh = SH; }
    unggah(0, gl.RGBA8, W, H, gl.RGBA, gl.UNSIGNED_BYTE, colU8 || new Uint8Array(col.buffer)); unggah(1, gl.R32F, W, H, gl.RED, gl.FLOAT, zb); unggah(2, gl.RG8, W, H, gl.RG, gl.UNSIGNED_BYTE, litU8 || new Uint8Array(lit.buffer)); unggah(3, gl.R32F, sw, sh, gl.RED, gl.FLOAT, S);
    const j = o.jendela; if (j && j.k > .01) { const q = B.peta(rl.filter(([m]) => !m.kaca), j, 224, 168, j.f); unggah(4, gl.R32F, 224, 168, gl.RED, gl.FLOAT, q.z); f3('LP', [j.x, j.y, j.z]); f3('Lr', q.b.slice(0, 3)); f3('Lu', q.b.slice(3, 6)); f3('Lf', q.b.slice(6, 9)); f3('LC', j.rgb.map(v => v * j.k)); gl.uniform4f(u('LW'), j.bid, j.teng, j.sep, j.sb); f2('LS', 224, 168); f1('LF', j.f); } else gl.uniform4f(u('LW'), 0, 0, 0, 0);
    plBuf.fill(0); pcBuf.fill(0); const pls = o.ptLights;
    if (pls && pls.length) {
      const np = Math.min(4, pls.length);
      for (let i = 0; i < np; i++) {
        const q = pls[i]; if (!q || !(q.r > 0) || !(q.i > 0)) continue;
        const k = i * 4, rgb = q.rgb || [1, 1, 1];
        plBuf[k] = q.x; plBuf[k + 1] = q.y; plBuf[k + 2] = q.z; plBuf[k + 3] = q.r;
        pcBuf[k] = rgb[0]; pcBuf[k + 1] = rgb[1]; pcBuf[k + 2] = rgb[2]; pcBuf[k + 3] = q.i;
      }
    }
    gl.uniform4fv(u('PL'), plBuf); gl.uniform4fv(u('PC'), pcBuf);
    const f = o.fade ?? 1, ti = o.tint || [1, 1, 1], penuh = X.mutu > 1, ref = Math.min(W, H); f2('R', W, H); f2('SR', sw, sh); f2('HO', ox, X.oy); f2('M', W / 2 - (o.mx || 0) * ref, H / 2 - (o.my || 0) * ref); f1('FOC', foc); f1('SF', SFo); f1('fl', o.flash || 0); f1('lk', o.lampK ?? 1); f1('gray', o.gray || 0); f1('vig', o.vig || 0); f1('tb', B.terang); f1('seed', Math.random()); f1('grain', o.grain ?? 9); f1('reach', B.reach || 1); f1('fogK', B.fogK || 0); f1('rain', o.rain || 0);
    f1('shade', X.mutu > 0 ? .94 : 0); f1('ao', penuh ? o.ao ?? .5 : 0); f1('vol', nyala && penuh ? .3 : 0); f1('krt', o.kertas || 0); f1('tear', o.tear > .01 ? o.tear : 0); f3('fRGB', o.flashRGB || [1, .96, .84]); f3('amb', o.amb); f3('lamp', o.lampRGB); f3('fog', o.fog); f3('tint', ti.map(q => q * f)); f3('cam', [cm.x, cm.y, cm.z]); f3('rx', b.slice(0, 3)); f3('ux', b.slice(3, 6)); f3('fx', b.slice(6, 9)); gl.drawArrays(gl.TRIANGLES, 0, 3);
  }
  const mati = () => { if (c && !c.style.display) c.style.display = 'none'; };
  /* bila GPU yang kewalahan, turunkan cahayanya dulu, baru resolusinya */
  const turun = () => { if (!hidup || X.mutu === 0) return false; X.mutu--; return true; };
  const resetMutu = () => { X.mutu = 2; };
  return { siap, resolve, mati, turun, resetMutu, X, get tersedia() { return tersedia; }, get hidup() { return hidup; }, set hidup(v) { diinginkan = !!v; hidup = diinginkan && tersedia && !!gl; if (hidup) X.mutu = Math.max(X.mutu, 2); else mati(); }, get kanvas() { return hidup ? c : document.getElementById('cv'); } };
})();
