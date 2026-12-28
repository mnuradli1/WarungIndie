/* JAMUAN - pengolahan gambar akhir: silau siang, udara bergetar, pucat, tatapan, dan kelopak mata */
'use strict';
class Pasca {
  constructor(r) {
    this.r = r; this.pakaiEfek = true;
    const hf = r && r.extensions && (r.extensions.has('EXT_color_buffer_half_float') || r.extensions.has('EXT_color_buffer_float'));
    this.tipe = hf ? THREE.HalfFloatType : THREE.UnsignedByteType;
    this.kam = new THREE.OrthographicCamera(-1, 1, 1, -1, 0, 1); this.segi = new THREE.Mesh(new THREE.PlaneGeometry(2, 2)); this.sc = new THREE.Scene(); this.sc.add(this.segi); this.segi.frustumCulled = false; const vs = 'varying vec2 v; void main(){ v=uv; gl_Position=vec4(position.xy,0.,1.); }';
    const S = (fs, u) => new THREE.ShaderMaterial({ vertexShader: vs, fragmentShader: fs, uniforms: u, depthTest: false, depthWrite: false });
    this.terang = S('varying vec2 v; uniform sampler2D t; uniform vec2 px; void main(){ vec3 c=vec3(0.); for(int i=0;i<4;i++){ vec2 o=vec2(float(i-(i/2)*2)-.5,float(i/2)-.5)*2.*px; c+=min(texture2D(t,v+o).rgb,vec3(6.)); } c*=.25; float l=max(c.r,max(c.g,c.b)); gl_FragColor=vec4(c*smoothstep(1.22,2.55,l),1.); }', { t: { value: null }, px: { value: new THREE.Vector2() } });
    this.kabur = S('varying vec2 v; uniform sampler2D t; uniform vec2 d; void main(){ vec3 c=texture2D(t,v).rgb*.227; c+=(texture2D(t,v+d*1.385).rgb+texture2D(t,v-d*1.385).rgb)*.316; c+=(texture2D(t,v+d*3.23).rgb+texture2D(t,v-d*3.23).rgb)*.0703; gl_FragColor=vec4(c,1.); }', { t: { value: null }, d: { value: new THREE.Vector2() } });
    this.u = { t: { value: null }, b: { value: null }, w: { value: 0 }, asp: { value: 1 }, uTelan: { value: 0 }, uTegang: { value: 0 }, uTatap: { value: 0 }, uKelopak: { value: 0 }, uPanas: { value: 1 }, uWaktuPanas: { value: 0 }, uTerang: { value: 1 }, uBisu: { value: 0 }, uPutih: { value: 0 }, uHitam: { value: 0 }, uButir: { value: 1 }, uSore: { value: 0 }, uTekan: { value: 0 }, uSuram: { value: 0 }, uLembut: { value: 0 }, uEfek: { value: 1 }, uRona: { value: new V3(1, 1, 1) } };
    this.akhir = S(`varying vec2 v; uniform sampler2D t,b; uniform float w,asp,uTelan,uTegang,uTatap,uKelopak,uPanas,uWaktuPanas,uTerang,uBisu,uPutih,uHitam,uButir,uSore,uTekan,uSuram,uLembut,uEfek; uniform vec3 uRona;
      float h(vec2 p){ p=fract(p*vec2(123.34,456.21)); p+=dot(p,p+45.32); return fract(p.x*p.y); }
      float n(vec2 p){ vec2 i=floor(p),f=fract(p); f=f*f*(3.-2.*f); return mix(mix(h(i),h(i+vec2(1,0)),f.x),mix(h(i+vec2(0,1)),h(i+vec2(1,1)),f.x),f.y); }
      vec3 aces(vec3 x){ return clamp((x*(2.51*x+.03))/(x*(2.43*x+.59)+.14),0.,1.); }
      void main(){ vec2 p=v, q=p-.5; float r=length(q*vec2(asp,1.)*vec2(.82,1.)); float lm=1.-.62*uLembut;
        /* udara panas siang bolong: riak organik lambat (<0.5 Hz) di garis cakrawala halaman; mati saat lembut/tanpa pasca & membeku bersama debu saat hening */
        float aktifPanas=uEfek*(1.-step(.5,uLembut))*clamp(uPanas,0.,1.);
        float pita=smoothstep(.34,.62,p.y)*smoothstep(.98,.66,p.y);
        float g1=n(vec2(p.x*18.+sin(uWaktuPanas*.78+p.y*5.)*.32,p.y*24.-uWaktuPanas*1.15))-.5;
        float g2=n(vec2(p.x*34.-uWaktuPanas*.42,p.y*42.-uWaktuPanas*1.48))-.5;
        p+=vec2((g1*.72+g2*.28)*.0018,(g1*.65-g2*.35)*.0022)*aktifPanas*pita;
        p=.5+(p-.5)*(1.-uTekan*.042*lm-uBisu*.016*lm*sin(w*1.1)); p.x+=uEfek*uTelan*lm*.0018*sin(p.y*7.+w*.8); p.y+=uEfek*uTelan*lm*.0018*sin(p.x*6.+w*.65);
        float ca=uEfek*lm*(.0007+.0018*uTegang+.0016*uTatap+.0020*uTelan)*r; vec3 c=vec3(texture2D(t,p+q*ca).r,texture2D(t,p).g,texture2D(t,p-q*ca).b);
        /* ketegangan tepi optik halus saat banyak kepala mulai menoleh (tanpa mengaburkan tengah) */
        if(uEfek>.5&&uTatap>.08){
          float pr=smoothstep(.38,1.02,r)*clamp(uTatap,0.,1.)*.42*lm;
          vec2 po=q*.0032;
          vec3 soft=(texture2D(t,p+po).rgb+texture2D(t,p-po).rgb)*.5;
          c=mix(c,soft,pr);
        }
        if(uEfek>.5) c+=texture2D(b,p).rgb*mix(vec3(1.,.78,.52),vec3(1.06,.72,.42),uSore)*(.56-.22*uBisu);
        c*=uTerang*1.03; c=aces(c*.92);
        float l=dot(c,vec3(.3,.58,.12)); vec3 pk=mix(vec3(1.045,1.0,.895),vec3(1.10,.94,.78),uSore); c*=pk;
        /* makin banyak kepala menoleh, siang makin kering dan terasa pengap tanpa berubah gelap */
        float tp=clamp(uTatap,0.,1.); float pudar=clamp(.40*uSuram+.24*tp*smoothstep(.18,.95,r),0.,.72);
        c=mix(vec3(l)*pk,c,.95-pudar); c*=mix(vec3(1.),vec3(.93,.965,.92),uSuram)*uRona; c=mix(c,c*c*(3.-2.*c),.42*uSuram);
        c=mix(c,vec3(l)*vec3(.95,.98,.93),clamp(uTelan*.78+uBisu*.52,0.,.94)); c=mix(c,smoothstep(.02,.96,c),.60+.18*uBisu);
        float vg=smoothstep(1.14-.22*uSuram-.30*uTegang-.24*tp-.24*uTelan-.12*uBisu,.34,r); c*=mix(.64-.14*uSuram-.42*uTegang-.18*tp-.18*uTelan,1.,vg);
        float ur=uEfek*uTelan*smoothstep(.34,.86,r)*smoothstep(.52,.62,n(q*9.+vec2(w*.03,0.))+.16*n(q*31.)); c=mix(c,c*vec3(.35,.33,.30),ur*.7);
        c=pow(max(c,0.),vec3(1./2.2));
        /* butir film siang segitiga (anti-banding langit terang) yang halus, tidak berkedip */
        float gn=(h(p*917.+fract(w*2.4))+h(p*541.+fract(w*1.7))-1.)*.015*uButir*uEfek*(1.05-l*.52);
        c+=gn;
        float ky=abs(q.y+.04*q.x*q.x)*2., bk=1.-uKelopak; c*=mix(1.,smoothstep(bk+.02,bk-.22,ky+.10*r*uKelopak),step(.001,uKelopak));
        c=mix(c,vec3(1.,.985,.94),uPutih); c*=1.-uHitam; gl_FragColor=vec4(c,1.); }`, this.u);
    this.tKecil = [0, 1, 2, 3].map(() => new THREE.WebGLRenderTarget(4, 4, { type: this.tipe, depthBuffer: false }));
  }
  setEfek(v) { this.pakaiEfek = !!v; this.u.uEfek.value = this.pakaiEfek ? 1 : 0; }
  ukuran(w, h, aa) { if (this.rt) this.rt.dispose(); const sm = this.pakaiEfek ? aa : 0; this.rt = new THREE.WebGLRenderTarget(w, h, { type: this.tipe, samples: sm, depthBuffer: true }); this.w = w; this.h = h; const a = Math.max(2, w >> 2), b = Math.max(2, h >> 2); this.tKecil[0].setSize(a, b); this.tKecil[1].setSize(a, b); this.tKecil[2].setSize(Math.max(2, a >> 1), Math.max(2, b >> 1)); this.tKecil[3].setSize(Math.max(2, a >> 1), Math.max(2, b >> 1)); this.u.asp.value = w / h; }
  /* pasangan bahan dan sasaran, untuk disusun lebih dulu saat memuat */
  daftar() { return [[this.terang, this.tKecil[0]], [this.kabur, this.tKecil[1]], [this.akhir, null]]; }
  _isi(m, ke) { this.segi.material = m; this.r.setRenderTarget(ke); this.r.render(this.sc, this.kam); }
  gambar(adegan, kamera, w, wPanas) {
    const r = this.r, T = this.tKecil; r.setRenderTarget(this.rt); r.clear(); r.render(adegan, kamera); const sm = r.shadowMap.autoUpdate; r.shadowMap.autoUpdate = false;
    if (this.pakaiEfek) {
      this.terang.uniforms.t.value = this.rt.texture; this.terang.uniforms.px.value.set(1 / this.w, 1 / this.h); this._isi(this.terang, T[0]); const k = this.kabur.uniforms;
      k.t.value = T[0].texture; k.d.value.set(1.4 / T[0].width, 0); this._isi(this.kabur, T[1]); k.t.value = T[1].texture; k.d.value.set(0, 1.4 / T[0].height); this._isi(this.kabur, T[0]);
      k.t.value = T[0].texture; k.d.value.set(2.2 / T[2].width, 0); this._isi(this.kabur, T[2]); k.t.value = T[2].texture; k.d.value.set(0, 2.2 / T[2].height); this._isi(this.kabur, T[3]);
      k.t.value = T[3].texture; k.d.value.set(4.2 / T[2].width, 0); this._isi(this.kabur, T[2]); k.t.value = T[2].texture; k.d.value.set(0, 4.2 / T[2].height); this._isi(this.kabur, T[3]);
    }
    this.u.t.value = this.rt.texture; this.u.b.value = T[3].texture; this.u.w.value = w % 100; if (wPanas !== undefined) this.u.uWaktuPanas.value = wPanas % 200; this._isi(this.akhir, null); r.shadowMap.autoUpdate = sm;
  }
}
