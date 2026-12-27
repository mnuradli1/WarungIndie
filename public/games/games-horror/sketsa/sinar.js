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
void main(){ivec2 p=ivec2(gl_FragCoord.x,R.y-gl_FragCoord.y);
 if(tear>0.){float b=floor(float(p.y)/5.);if(h1(vec2(b,floor(seed*997.)))<tear*.16)p.x=clamp(p.x+int((h1(vec2(b,seed*31.))-.5)*R.x*.16*tear),0,int(R.x)-1);}
 vec2 P=vec2(p);float iz=texelFetch(Z,p,0).r;float n=(h1(P+seed*61.)*2.-1.)*grain+bay(p)*.7;vec3 r=fog;
 float z=iz>0.?1./iz:40.;vec3 v=vec3((P.x-R.x*.5)/FOC,(R.y*.5-P.y)/FOC,1.)*z;float cm=coneM(P);
 if(iz>0.){vec3 c=texelFetch(C,p,0).rgb*255.;vec2 q=texelFetch(L,p,0).rg*255.;float lq=q.y;float l=lq>=200.?lq*.01:lq*lk*.01;float zr=z/max(reach,.05);float at=1.55/(1.+.10*zr+.075*zr*zr);
  float sh=1.;if(shade>0.&&fl>0.){vec2 s=sm(v);float a=0.;for(int i=0;i<4;i++)a+=vis(s+vec2(float(i&1),float(i>>1))*1.1-.55,iz);sh=mix(1.,a*.25,shade);}
  float o=1.;if(ao>0.&&lq<200.){float s=0.;float rr=clamp(.3*FOC/z,2.,min(R.x,R.y)*.13);float a0=h1(P)*6.28;for(int i=0;i<8;i++){float a=a0+float(i)*2.4;float d=rr*(float(i)+.7)/8.;vec2 t=P+vec2(cos(a),sin(a))*d;if(t.x<0.||t.y<0.||t.x>=R.x||t.y>=R.y)continue;float z2=1./max(texelFetch(Z,ivec2(t),0).r,.001);
     vec2 t2=P-vec2(cos(a),sin(a))*d;float z3=1./max(texelFetch(Z,ivec2(clamp(t2,vec2(0.),R-1.)),0).r,.001);float dz=z-(z2+z3)*.5;s+=smoothstep(.012,.16,dz)*smoothstep(.62,.12,abs(z-z2));}o=1.-ao*min(1.,s/4.2);}
  float F=cm*q.x*at*fl/256.*sh;float su=0.;vec3 w=cam+rx*v.x+ux*v.y+fx*v.z;
  if(LW.z>0.){vec3 d=w-LP;vec3 k=vec3(dot(d,Lr),dot(d,Lu),dot(d,Lf));if(k.z>.1){bool X=LW.w<.5;float t=X?(LW.x-LP.x)/d.x:(LW.x-LP.z)/d.z;vec3 h=LP+d*t;float dz=(X?h.z:h.x)-LW.y;if(t>0.&&t<1.&&abs(dz)<LW.z&&h.y>.95&&h.y<2.25){float bar=step(.07,abs(dz))*step(.05,abs(fract((dz/LW.z*.5+.5)*7.)-.5)*2.)*step(.03,abs(h.y-1.82));vec2 s=LS*.5+vec2(k.x,-k.y)*LF/k.z;float a=0.;for(int i=0;i<4;i++){ivec2 e=ivec2(s+vec2(float(i&1),float(i>>1))*1.2-.6);a+=(e.x<0||e.y<0||e.x>=int(LS.x)||e.y>=int(LS.y))?0.:texelFetch(T,e,0).r>1./k.z*1.012+.0015?0.:.25;}
     float tepi=smoothstep(LW.z,LW.z*.86,abs(dz))*smoothstep(.95,1.05,h.y)*smoothstep(2.25,2.15,h.y);su=bar*a*tepi*smoothstep(11.,4.,length(w-h));}}}
  vec3 pt=vec3(0.);
  if(lq<200.){for(int i=0;i<4;i++){float rad=PL[i].w;if(rad>0.){vec3 dp=PL[i].xyz-w;float pd2=dot(dp,dp);if(pd2<rad*rad){float pe=1.-sqrt(pd2)/rad;pt+=PC[i].rgb*(PC[i].a*pe*pe/(1.+pd2*.25));}}}}
  float fk=fogK>0.?1.-exp(-z*fogK):0.;
  r=mix(c*(amb*o+l*lamp*o+F*fRGB+(su*LC+pt*o)*(lq>=200.?0.:1.)),fog,fk);}
 if(vol>0.){float g=0.;float zz=min(z,7.);float j=h1(P+seed*17.);for(int i=0;i<7;i++){float t=zz*(float(i)+j)/7.;if(t<.25)continue;vec3 q=v/v.z*t;g+=vis(sm(q),1./t)/(1.+.3*t+.12*t*t);}r+=fRGB*fl*vol*g*zz/7.*pow(max(cm-.025,0.),1.4)*20.;}
 if(rain>0.){float col=floor(P.x);float sl=floor((P.y+h1(vec2(col,floor(seed*131.)))*R.y)/max(4.,R.y/15.));float hit=step(1.-rain*.045,h1(vec2(col,sl+floor(seed*293.))));r+=vec3(1.,1.,1.15)*hit*(12.+50.*cm*fl);}
 float m=dot(r,vec3(.35,.5,.15));r+=(m-r)*gray;vec2 a=P/R*2.-1.;float d=dot(a,a)*.62;r=r*(1.-vig*min(1.,d*d*1.15));
 if(krt>0.){float lum=clamp(dot(r,vec3(.35,.5,.15))/210.,0.,1.);r=mix(r,vec3(212.,203.,174.)*(.62+.38*lum),krt);}
 r=r*tint+n;r=pow(clamp(r,0.,300.)/300.,vec3(1./(.92+.28*tb)))*262.*(.86+.14*tb);r=floor(min(r,255.)/4.)*4.;O=vec4(r/255.,1.);}`;
  function siap() {
    try {
      c = document.createElement('canvas'); c.id = 'cvgl'; c.style.cssText = 'position:fixed;inset:0;width:100%;height:100%;image-rendering:pixelated;pointer-events:none;display:none'; document.getElementById('cv').after(c);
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
