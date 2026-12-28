"use strict";
// The park's scene root is fixed at the origin. Revisit transformed actors
// when they come back into view. A hidden enclosure or cinematic cast should
// not pay for joint and prop matrices every simulation frame.
// Submit programs as a batch so the driver can compile different materials
// in parallel. Limit work to actual first views, never every hidden habitat.
const queued17=new Set();
// In the live menu only, yield while driver programs link. A press on
// Story, Continue or Settings must not have to wait for the 3D backdrop.
// Never defer a capture, scene transition or gameplay frame.
let foyer17=null;
function prepareView17(yieldForMenu){
  const key=(mode==="title"?"title":mode==="film"?"film":"play")+(renderer.getRenderTarget()?"post":"direct");
  if(queued17.has(key))return;
  queued17.add(key);
  if(!renderer.extensions.has("KHR_parallel_shader_compile"))return;
  const batch=new T.Group(),seen=new Set();
  function include(o){
    if(!o.material||!cam.layers.test(o.layers)||seen.has(o.material))return;
    seen.add(o.material);
    // Reference the objects solely for compilation. Their parents and
    // transforms must remain exactly as the rig controllers left them.
    batch.children.push(o);
  }
  scene.traverseVisible(include);
  // The first shot hides the player's arms and near-ground detail. Queue
  // these particular programs early enough for the driver's workers.
  if(mode==="title"||mode==="film"){
    instrument.traverse(include);
    fieldHands.left.traverse(include);
    if(config.grade)include(puddles[0]);
    include(wildlife.skin);
    include(wildlife.lights);
    if(!tapeModel){
      tapeModel=makeCassette();
      tapeModel.visible=false;
    }
    tapeModel.traverse(include);
    gateworks17.drive.traverse(include);
    if(config.grade)include(verge17.plants);
    // Expedition opens at the tower. Submit the three
    // materials about to appear on the road with that first shot. Keep all
    // the other enclosures lazy and do not move the camera or any actor.
    if(mode==="film" && playingShift && film.id==="intro"){
      const b=pens.get(7);
      if(!b.rig){
        b.rig=organism(b);
        b.rig.root.visible=false;
      }
      b.rig.root.traverse(include);
      roadPredators.firstDeer()?.traverse(include);
      include(habitatLife17.prepare(b));
    }
  }
  renderer.compile(batch,cam,scene);
  if(yieldForMenu && mode==="title"){
    const ext=renderer.extensions.get("KHR_parallel_shader_compile");
    const programs=renderer.info.programs?.slice();
    if(programs?.length && ext)foyer17={programs,ext,until:performance.now()+2600};
  }
}
function menuLink17(){
  if(!foyer17)return false;
  const {programs,ext,until}=foyer17,gl=renderer.getContext();
  if(performance.now()<until&&!gl.isContextLost()){
    while(programs.length){
      const program=programs[programs.length-1];
      if(program.program && renderer.info.programs.includes(program) && !gl.getProgramParameter(program.program,ext.COMPLETION_STATUS_KHR))return true;
      programs.pop();
    }
  }
  foyer17=null;
  return false;
}
function drawWorld17(yieldForMenu=false){
  const auto=scene.matrixWorldAutoUpdate,lights=renderer.shadowMap;
  const shadows=lights.autoUpdate;
  try{
    if(auto){
      scene.matrixWorldAutoUpdate=false;
      for(const item of scene.children)if(item.visible)item.updateMatrixWorld();
    }
    // Retain the shadow atlas while the torch is off. This avoids a shadow
    // pass in daylight without changing the shader or its light count.
    if(torch.intensity<=0)lights.autoUpdate=false;
    prepareView17(yieldForMenu);
    if(yieldForMenu && menuLink17())return false;
    foyer17=null;
    renderer.render(scene,cam);
    return true;
  }finally{
    scene.matrixWorldAutoUpdate=auto;
    lights.autoUpdate=shadows;
  }
}
// One world pass. Low-end devices keep the direct path and allocate no buffers.
const cinema17 = (() => {
  const size = new T.Vector2();
  let fx,
    failed = false;
  const vertexShader = `
    varying vec2 v;
    void main(){ v=uv; gl_Position=vec4(position.xy,0.,1.); }`;
  const inputs = `
    varying vec2 v;
    uniform sampler2D frame, depthMap, soft;
    uniform vec2 px, clip;
    uniform mat4 eye, screenSpace;
    uniform sampler2D weather;
    uniform float wind;
    uniform vec3 pos, lamp[2], power[2];
    uniform float focus, night, quality;
    float depthAt(vec2 p){
      float z=texture2D(depthMap,p).r;
      return clip.x*clip.y / (clip.y-z*(clip.y-clip.x));
    }
    vec3 rayAt(vec2 p){return (eye*vec4(2.*p-1.,1.,1.)).xyz;}
    float luma(vec3 c){return dot(c,vec3(.25,.65,.1));}
  `;
  // Integrate a lobe of suspended moisture along each visible camera ray.
  // The depth stop keeps a light behind a wall from bleaching that wall.
  const glow =
    inputs +
    `
    vec3 bright(vec2 p){
      vec3 c=texture2D(frame,p).rgb;
      return c*smoothstep(.22,.8,max(max(c.r,c.g),c.b));
    }
    void main(){
      vec2 d=px*1.05;
      vec3 b=(bright(v-d)+bright(v+d)+bright(v+vec2(d.x,-d.y))+bright(v+vec2(-d.x,d.y)))*.25;
      vec3 ray=rayAt(v);
      float stopZ=depthAt(v)*length(ray);
      ray=normalize(ray);
      for(int i=0;i<2;i++){
        vec3 delta=lamp[i]-pos;
        float t=clamp(dot(delta,ray),0.,stopZ);
        vec3 gap=t*ray-delta;
        float dist2=dot(gap,gap);
        float falloff=exp(-dist2*.27)*(.28+.72/(1.+dist2*2.));
        b+=power[i]*falloff*smoothstep(.4,3.,stopZ)*smoothstep(-.8,1.8,stopZ-dot(delta,ray));
      }
      gl_FragColor=vec4(b,1.);
    }`;
  const diffusion =
    inputs +
    `
    // Two radii with bilinear filtering for broad halation on bright signs.
    vec3 box(vec2 d){
      return texture2D(soft,v+d).rgb+texture2D(soft,v-d).rgb+
        texture2D(soft,v+vec2(-d.x,d.y)).rgb+texture2D(soft,v+vec2(d.x,-d.y)).rgb;
    }
    void main(){
      gl_FragColor=vec4(texture2D(soft,v).rgb*.20+box(px*4.8)*.13+box(px*11.5)*.07,1.);
    }`;
  const finish =
    inputs +
    `
    float horizon(float dz, float r, float z){
      return clamp((dz-.018-.002*z)/r, -1.,1.)*(1.-smoothstep(.32,1.25,abs(dz)));
    }
    // Opposite samples cancel on a sloped surface, including the ground.
    float crease(vec2 d,float r,float z) {
      float a=horizon(z-depthAt(v+d),r,z);
      float b=horizon(z-depthAt(v-d),r,z);
      return max(0.,a+b);
    }
    // The flat wet service roads can reflect moving creatures, fences and
    // warning lights directly from the current frame. No mirrored scene pass.
    vec3 wetRoad(vec3 base, float z) {
      vec3 dir=rayAt(v);
      vec3 floorPos=pos+dir*z;
      if(abs(floorPos.y)>.054 || dir.y>-.065 || abs(floorPos.x)>107. || abs(floorPos.z)>106.)return base;
      vec2 p=floorPos.xz;
      vec2 rip=texture2D(weather,p*.64+vec2(wind*.012,0.)).rg-.5;
      vec2 film=texture2D(weather,p*vec2(.105,.19)).rg;
      float amount=smoothstep(.26,.68,film.r+.17*rip.g);
      if(amount<.024)return base;
      vec3 refl=reflect(dir,vec3(0.,1.,0.));
      vec4 start=screenSpace*vec4(dir*z,1.);
      vec4 stepDir=screenSpace*vec4(refl,0.);
      vec2 wobble=rip*vec2(.009,.018)*(.9-.45*amount);
      vec3 reflection=vec3(.062,.112,.16)*(.7+.3*film.g);
      float strength=.33;
      for(int i=1;i<=14;i++){
        float t=float(i);
        t=t*t*(.031+.0026*t);
        vec4 pt=start+t*stepDir;
        vec2 hit=.5+.5*pt.xy/pt.w+wobble;
        if(min(hit.x,hit.y)<.002 || max(hit.x,hit.y)>.998)break;
        float crossing=pt.w-depthAt(hit);
        if(crossing>-.018 && crossing<.21+t*.28){
          vec3 c=texture2D(frame,hit).rgb;
          reflection=c+texture2D(soft,hit).rgb*.17;
          strength=1.-smoothstep(5.,16.,t);
          break;
        }
      }
      float fresnel=1.-abs(dir.y)/length(dir);
      float mask=amount*(.16+.54*pow(fresnel,3.))*strength;
      return mix(base*(1.-.24*amount),reflection,mask);
    }
    void main(){
      vec3 c=texture2D(frame,v).rgb;
      vec3 n=texture2D(frame,v+vec2(0.,px.y)).rgb;
      vec3 s=texture2D(frame,v-vec2(0.,px.y)).rgb;
      vec3 e=texture2D(frame,v+vec2(px.x,0.)).rgb;
      vec3 w=texture2D(frame,v-vec2(px.x,0.)).rgb;
      vec3 avg=.25*(n+s+e+w);
      // Resolve high contrast diagonal edges along their tangent.
      vec2 gradient=vec2(luma(n-s),luma(w-e));
      float strength=length(gradient);
      if(strength>.055){
        vec2 tangent=px*.52*gradient/strength;
        vec3 aa=.5*(texture2D(frame,v+tangent).rgb+texture2D(frame,v-tangent).rgb);
        c=mix(c,aa,.85);
      } else c+=clamp(.26*(c-avg),-.009,.009);
      float z=depthAt(v);
      if(z<23. && z>.24){
        float radius=clamp(.088/(z*px.y),2.,13.);
        vec2 d=radius*px;
        float ao=crease(d*vec2(.82,.31),.18,z)+crease(d*vec2(-.31,.82),.18,z);
        ao+=crease(d*vec2(.3,-.16),.071,z)+crease(d*vec2(.16,.3),.071,z);
        if(quality>.5) ao+=.53*(crease(d*vec2(-.86,1.),.26,z)+crease(d*vec2(1.,.86),.26,z));
        c*=1.-min(.47,ao*.119)*smoothstep(.24,.64,z)*(1.-smoothstep(12.,23.,z));
      }
      if(quality>.5 && night>.5 && z<22. && z>1.)c=wetRoad(c,z);
      c=max(c,vec3(0.));
      vec3 bloom=texture2D(soft,v).rgb;
      c+=bloom*(.105+.145*night)*(1.-min(c,vec3(1.)));
      gl_FragColor=vec4(c,1.);
      #include <colorspace_fragment>
      c=gl_FragColor.rgb;
      float y=luma(c);
      float rim=smoothstep(.12,.72,length(v-.5));
      // Split tone. Preserve the floor in the toe of the curve for dark LCDs.
      c=mix(vec3(y),c,1.075-focus*.64);
      c+=y*(1.-y)*(.33*(y-.35));
      c+=mix(vec3(-.058,.009,.061),vec3(.085,.026,-.042),smoothstep(.31,.85,y))*y*(1.-y);
      c*=1.-rim*rim*(.125+.49*focus);
      gl_FragColor.rgb=c;
    }`;
  function create() {
    const target = new T.WebGLRenderTarget(1, 1, {
      colorSpace: T.SRGBColorSpace,
    });
    target.depthTexture = new T.DepthTexture(1, 1);
    const a = new T.WebGLRenderTarget(1, 1, { depthBuffer: false });
    const b = a.clone();
    const camera = new T.OrthographicCamera(-1, 1, 1, -1, 0, 1);
    const scene2 = new T.Scene();
    const uniforms = {
      frame: { value: target.texture },
      depthMap: { value: target.depthTexture },
      soft: { value: null },
      px: { value: new T.Vector2() },
      clip: { value: new T.Vector2() },
      eye: { value: new T.Matrix4() },
      screenSpace: { value: new T.Matrix4() },
      weather: { value: ecosystem.sheet },
      wind: { value: 0 },
      pos: { value: cam.position },
      lamp: { value: pools.slice(0, 2).map((l) => l.position) },
      power: { value: [new T.Vector3(), new T.Vector3()] },
      focus: { value: 0 },
      night: { value: 0 },
      quality: { value: 0 },
    };
    const shaders = [glow, diffusion, finish].map(
      (fragmentShader) =>
        new T.ShaderMaterial({
          uniforms,
          vertexShader,
          fragmentShader,
          depthTest: false,
          depthWrite: false,
        }),
    );
    const quad = new T.Mesh(new T.PlaneGeometry(2, 2), shaders[0]);
    quad.frustumCulled = false;
    scene2.add(quad);
    // Link all three post passes alongside the world shaders. Waiting
    // until each fullscreen draw would serialize three driver requests.
    if(renderer.extensions.has("KHR_parallel_shader_compile")){
      const saved=renderer.getRenderTarget();
      try{
        for(let i=0;i<shaders.length;i++){
          quad.material=shaders[i];
          renderer.setRenderTarget(i===0?a:i===1?b:null);
          renderer.compile(scene2,camera);
        }
      }finally{renderer.setRenderTarget(saved)}
    }
    function pass(i, out, source) {
      uniforms.soft.value = source;
      quad.material = shaders[i];
      renderer.setRenderTarget(out);
      renderer.render(scene2, camera);
    }
    function draw(yieldForMenu) {
      renderer.getDrawingBufferSize(size);
      const w = size.x,
        h = size.y;
      if (target.width !== w || target.height !== h) {
        target.setSize(w, h);
        a.setSize(Math.ceil(w / 4), Math.ceil(h / 4));
        b.setSize(a.width, a.height);
        uniforms.px.value.set(1 / w, 1 / h);
      }
      renderer.setRenderTarget(target);
      if(!drawWorld17(yieldForMenu)){
        renderer.setRenderTarget(null);
        return false;
      }
      const u = uniforms,
        night =
          1 - Math.min(1, Math.max(0, (scene.background.r - 0.055) * 4.7));
      u.focus.value = mode === "play" ? senses17.focus : 0;
      u.night.value = night;
      u.quality.value = config.grade === 3 ? 1 : 0;
      u.clip.value.set(cam.near, cam.far);
      u.eye.value
        .extractRotation(cam.matrixWorld)
        .multiply(cam.projectionMatrixInverse);
      if (u.quality.value) u.screenSpace.value.copy(u.eye.value).invert();
      u.wind.value = reduce ? 0 : clock;
      for (let i = 0; i < 2; i++) {
        const l = pools[i];
        u.power.value[i]
          .set(l.color.r, l.color.g, l.color.b)
          .multiplyScalar(l.visible ? Math.min(0.74, l.intensity * 0.015) : 0);
      }
      pass(0, a, null);
      pass(1, b, a.texture);
      pass(2, null, b.texture);
    }
    function dispose() {
      target.dispose();
      a.dispose();
      b.dispose();
      quad.geometry.dispose();
      for (const mat of shaders) mat.dispose();
    }
    return { draw, dispose };
  }
  return {
    draw(yieldForMenu=false) {
      if (
        failed ||
        config.grade < 2 ||
        (compactGPU && resolutionFactor < 0.82) ||
        !renderer.capabilities.isWebGL2
      ) {
        if (fx) {
          fx.dispose();
          fx = null;
        }
        return drawWorld17(yieldForMenu);
      }
      const auto = renderer.info.autoReset;
      renderer.info.autoReset = false;
      renderer.info.reset();
      try {
        return (fx ??= create()).draw(yieldForMenu);
      } catch (e) {
        failed = true;
        renderer.setRenderTarget(null);
        console.warn("Direct render fallback", e);
        drawWorld17();
      } finally {
        renderer.info.autoReset = auto;
      }
    },
    get enabled() {
      return !!fx && !failed;
    },
  };
})();
