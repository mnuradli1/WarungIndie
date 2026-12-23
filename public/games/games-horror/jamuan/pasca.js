/* JAMUAN - pengolahan gambar akhir: silau siang, udara bergetar, pucat, kelopak mata */
'use strict';
class Pasca {
  constructor(r) {
    this.r = r; this.kam = new THREE.OrthographicCamera(-1, 1, 1, -1, 0, 1); this.segi = new THREE.Mesh(new THREE.PlaneGeometry(2, 2)); this.sc = new THREE.Scene(); this.sc.add(this.segi); this.segi.frustumCulled = false; const vs = 'varying vec2 v; void main(){ v=uv; gl_Position=vec4(position.xy,0.,1.); }';
    const S = (fs, u) => new THREE.ShaderMaterial({ vertexShader: vs, fragmentShader: fs, uniforms: u, depthTest: false, depthWrite: false });
    this.terang = S('varying vec2 v; uniform sampler2D t; uniform vec2 px; void main(){ vec3 c=vec3(0.); for(int i=0;i<4;i++){ vec2 o=vec2(float(i-(i/2)*2)-.5,float(i/2)-.5)*2.*px; c+=min(texture2D(t,v+o).rgb,vec3(6.)); } c*=.25; float l=max(c.r,max(c.g,c.b)); gl_FragColor=vec4(c*smoothstep(1.25,2.6,l),1.); }', { t: { value: null }, px: { value: new THREE.Vector2() } });
    this.kabur = S('varying vec2 v; uniform sampler2D t; uniform vec2 d; void main(){ vec3 c=texture2D(t,v).rgb*.227; c+=(texture2D(t,v+d*1.385).rgb+texture2D(t,v-d*1.385).rgb)*.316; c+=(texture2D(t,v+d*3.23).rgb+texture2D(t,v-d*3.23).rgb)*.0703; gl_FragColor=vec4(c,1.); }', { t: { value: null }, d: { value: new THREE.Vector2() } });
    this.u = { t: { value: null }, b: { value: null }, w: { value: 0 }, asp: { value: 1 }, uTelan: { value: 0 }, uTegang: { value: 0 }, uKelopak: { value: 0 }, uPanas: { value: 1 }, uTerang: { value: 1 }, uBisu: { value: 0 }, uPutih: { value: 0 }, uHitam: { value: 0 }, uButir: { value: 1 }, uSore: { value: 0 }, uTekan: { value: 0 }, uSuram: { value: 0 }, uRona: { value: new V3(1, 1, 1) } };
    this.akhir = S(`varying vec2 v; uniform sampler2D t,b; uniform float w,asp,uTelan,uTegang,uKelopak,uPanas,uTerang,uBisu,uPutih,uHitam,uButir,uSore,uTekan,uSuram; uniform vec3 uRona;
      float h(vec2 p){ p=fract(p*vec2(123.34,456.21)); p+=dot(p,p+45.32); return fract(p.x*p.y); }
      float n(vec2 p){ vec2 i=floor(p),f=fract(p); f=f*f*(3.-2.*f); return mix(mix(h(i),h(i+vec2(1,0)),f.x),mix(h(i+vec2(0,1)),h(i+vec2(1,1)),f.x),f.y); }
      vec3 aces(vec3 x){ return clamp((x*(2.51*x+.03))/(x*(2.43*x+.59)+.14),0.,1.); }
      void main(){ vec2 p=v, q=p-.5; float r=length(q*vec2(asp,1.)*vec2(.82,1.));
        /* udara panas: paling terasa di garis cakrawala */
        float pn=uPanas*.0016*(n(vec2(p.x*26.,p.y*34.-w*2.6))-.5)*smoothstep(.25,.55,p.y)*smoothstep(.95,.6,p.y); p+=vec2(pn,pn*1.6);
        p=.5+(p-.5)*(1.-uTekan*.05-uBisu*.02*sin(w*1.3)); p.x+=uTelan*.0022*sin(p.y*7.+w*.9); p.y+=uTelan*.0022*sin(p.x*6.+w*.7);
        float ca=(.0008+.0022*uTegang+.0024*uTelan)*r; vec3 c=vec3(texture2D(t,p+q*ca).r,texture2D(t,p).g,texture2D(t,p-q*ca).b);
        c+=texture2D(b,p).rgb*vec3(1.,.72,.46)*(.55-.25*uBisu); c*=uTerang*1.02; c=aces(c*.92);
        float l=dot(c,vec3(.3,.58,.12)); vec3 pk=mix(vec3(1.04,1.,.90),vec3(1.10,.94,.78),uSore); c*=pk; c=mix(vec3(l)*pk,c,.94-.42*uSuram); c*=mix(vec3(1.),vec3(.93,.965,.92),uSuram)*uRona; c=mix(c,c*c*(3.-2.*c),.45*uSuram);
        c=mix(c,vec3(l)*vec3(.95,.98,.93),clamp(uTelan*.78+uBisu*.55,0.,.94)); c=mix(c,smoothstep(.02,.96,c),.62+.20*uBisu);
        float vg=smoothstep(1.12-.24*uSuram-.36*uTegang-.26*uTelan-.14*uBisu,.36,r); c*=mix(.62-.16*uSuram-.50*uTegang-.2*uTelan,1.,vg);
        float ur=uTelan*smoothstep(.34,.86,r)*smoothstep(.52,.62,n(q*9.+vec2(w*.03,0.))+.16*n(q*31.)); c=mix(c,c*vec3(.35,.33,.30),ur*.7);
        c=pow(max(c,0.),vec3(1./2.2)); c+=(h(p*917.+fract(w*7.))-.5)*.032*uButir*(1.1-l*.55);
        float ky=abs(q.y+.04*q.x*q.x)*2., bk=1.-uKelopak; c*=mix(1.,smoothstep(bk+.02,bk-.22,ky+.10*r*uKelopak),step(.001,uKelopak));
        c=mix(c,vec3(1.,.985,.94),uPutih); c*=1.-uHitam; gl_FragColor=vec4(c,1.); }`, this.u);
    this.tKecil = [0, 1, 2, 3].map(() => new THREE.WebGLRenderTarget(4, 4, { type: THREE.HalfFloatType, depthBuffer: false }));
  }
  ukuran(w, h, aa) { if (this.rt) this.rt.dispose(); this.rt = new THREE.WebGLRenderTarget(w, h, { type: THREE.HalfFloatType, samples: aa, depthBuffer: true }); this.w = w; this.h = h; const a = Math.max(2, w >> 2), b = Math.max(2, h >> 2); this.tKecil[0].setSize(a, b); this.tKecil[1].setSize(a, b); this.tKecil[2].setSize(a >> 1, b >> 1); this.tKecil[3].setSize(a >> 1, b >> 1); this.u.asp.value = w / h; }
  /* pasangan bahan dan sasaran, untuk disusun lebih dulu saat memuat */
  daftar() { return [[this.terang, this.tKecil[0]], [this.kabur, this.tKecil[1]], [this.akhir, null]]; }
  _isi(m, ke) { this.segi.material = m; this.r.setRenderTarget(ke); this.r.render(this.sc, this.kam); }
  gambar(adegan, kamera, w) {
    const r = this.r, T = this.tKecil; r.setRenderTarget(this.rt); r.clear(); r.render(adegan, kamera); const sm = r.shadowMap.autoUpdate; r.shadowMap.autoUpdate = false;
    this.terang.uniforms.t.value = this.rt.texture; this.terang.uniforms.px.value.set(1 / this.w, 1 / this.h); this._isi(this.terang, T[0]); const k = this.kabur.uniforms;
    k.t.value = T[0].texture; k.d.value.set(1.4 / T[0].width, 0); this._isi(this.kabur, T[1]); k.t.value = T[1].texture; k.d.value.set(0, 1.4 / T[0].height); this._isi(this.kabur, T[0]);
    k.t.value = T[0].texture; k.d.value.set(2.2 / T[2].width, 0); this._isi(this.kabur, T[2]); k.t.value = T[2].texture; k.d.value.set(0, 2.2 / T[2].height); this._isi(this.kabur, T[3]);
    k.t.value = T[3].texture; k.d.value.set(4.2 / T[2].width, 0); this._isi(this.kabur, T[2]); k.t.value = T[2].texture; k.d.value.set(0, 4.2 / T[2].height); this._isi(this.kabur, T[3]);
    this.u.t.value = this.rt.texture; this.u.b.value = T[3].texture; this.u.w.value = w % 100; this._isi(this.akhir, null); r.shadowMap.autoUpdate = sm;
  }
}
