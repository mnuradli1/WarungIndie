"use strict";
// A shared depth buffer for contact shade, edge smoothing and distance falloff.
// Low uses the original direct path, without allocating offscreen buffers.
let optics;
function setupOptics() {
  streetHaze();
  torch.shadow.mapSize.set(768, 768);
  torch.shadow.camera.near = 0.22;
  torch.shadow.bias = -0.00045;
  torch.shadow.normalBias = 0.018;
  renderer.shadowMap.type = T.PCFShadowMap;
  scene.traverse((m) => {
    if (
      m.isMesh &&
      !m.isSkinnedMesh &&
      (m.material === cityAsphalt || m.material === litBatch || cityFacades.includes(m.material))
    )
      m.receiveShadow = true;
  });
}
function createOptics(w, h) {
  const depth = new T.DepthTexture(w, h, T.UnsignedIntType);
  const hdr = renderer.extensions.has("EXT_color_buffer_float");
  const target = new T.WebGLRenderTarget(w, h, {
    type: hdr ? T.HalfFloatType : T.UnsignedByteType,
    colorSpace: hdr ? T.NoColorSpace : T.SRGBColorSpace,
    depthTexture: depth,
  });
  const glow = new T.WebGLRenderTarget(Math.ceil(w / 4), Math.ceil(h / 4), { depthBuffer: false });
  const uniforms = {
    frame: { value: target.texture },
    zMap: { value: depth },
    bloom: { value: glow.texture },
    pixel: { value: new T.Vector2(1 / w, 1 / h) },
    clip: { value: new T.Vector2() },
    strength: { value: 0 },
    drizzleTime: { value: new T.Vector2() },
  };
  const lens = new T.OrthographicCamera(-1, 1, 1, -1, 0, 1);
  const plane = new T.PlaneGeometry(2, 2);
  function screen(fragment) {
    const quad = new T.Mesh(
      plane,
      new T.ShaderMaterial({
        uniforms,
        depthTest: false,
        depthWrite: false,
        vertexShader: `varying vec2 st; void main(){st=uv;gl_Position=vec4(position.xy,0.,1.);}`,
        fragmentShader:
          `varying vec2 st;
      uniform sampler2D frame,zMap,bloom;
      uniform vec2 pixel,clip;
      uniform float strength;
      uniform vec2 drizzleTime;
      vec3 tap(vec2 d){return texture2D(frame,st+d*pixel).rgb;}
      float peak(vec3 v){return max(v.r,max(v.g,v.b));}
      ` + fragment,
      }),
    );
    quad.frustumCulled = false;
    return quad;
  }
  const extract = screen(`
    vec3 lights(vec2 d){
      vec3 c=tap(d);
      return min(c,vec3(2.5))*smoothstep(.23,.94,peak(c));
    }
    void main(){
      gl_FragColor=vec4(.25*(lights(vec2(-1,1))+lights(vec2(1,-1))+lights(vec2(-1))+lights(vec2(1))),1.);
    }`);
  const finish = screen(`
    float zAt(vec2 d){
      float z=texture2D(zMap,st+pixel*d).x;
      return clip.x*clip.y/(clip.x+(1.-z)*(clip.y-clip.x));
    }
    float oblique(float d,float scale){
      return smoothstep(.09,.86,d/scale)*(1.-smoothstep(.24,.92,d));
    }
    // Reject continuous slopes by checking the opposite sample.
    float cavity(vec2 delta,float z,float scale){
      float a=z-zAt(delta), b=z-zAt(delta);
      return max(oblique(a,scale),oblique(b,scale))*smoothstep(.08,.69,(a+b)/scale);
    }
    vec3 spill(vec2 d){return texture2D(bloom,st+d*pixel*4.).rgb;}
    float luma(vec3 c){return dot(c,vec3(.25,.64,.11));}
    void main(){
      vec3 c=tap(vec2(0)),u=tap(vec2(0,1)),d=tap(vec2(0,-1)),l=tap(vec2(-1,0)),r=tap(vec2(1,0));
      vec2 grad=vec2(luma(r-l),luma(u-d));
      vec2 axis=vec2(-grad.y,grad.x)/max(.001,length(grad));
      vec3 aa=.5*(tap(axis*.7)+tap(axis*-.7));
      float contour=smoothstep(.026,.18,length(grad));
      c=mix(max(c+.12*(c-.25*(u+d+l+r)),vec3(0)),aa,contour*.69);
      float z=zAt(vec2(0));
      float span=clamp(.081/(pixel.y*z),2.,17.);
      float scale=max(.042,z*span*pixel.y);
      float occ=cavity(vec2(span,0),z,scale)+cavity(vec2(0,span),z,scale)
              +cavity(vec2(.36,-.36)*span,z,scale*.55)+cavity(vec2(.36)*span,z,scale*.55);
      c*=1.-.124*occ*(1.-smoothstep(12.,39.,z));
      vec3 halo=spill(vec2(0))*.16;
      halo+=.14*(spill(vec2(.33,1.2))+spill(vec2(-.33,-1.2))+spill(vec2(1.2,-.33))+spill(vec2(-1.2,.33)));
      halo+=.07*(spill(vec2(2,2))+spill(vec2(-2,2))+spill(vec2(2,-2))+spill(vec2(-2,-2)));
      c+=.142*halo+.032*(spill(vec2(-4,0))+spill(vec2(4,0)));
      float y=luma(c);
      c=mix(vec3(y),c,.84);
      c*=mix(vec3(.91,1.028,1.09),vec3(1.11,1.025,.91),smoothstep(.025,.52,y));
      c*=1.18/(1.+.52*max(0.,peak(c)-.36));
      // Compress hot signs, leave faces readable and separate the cold middle distance.
      float mist=smoothstep(11.,68.,z)*(1.-smoothstep(90.,145.,z));
      c=mix(c,vec3(.039,.064,.073),.17*mist);
      c*=.81+.23*smoothstep(.002,.083,y);
      float grain=fract(52.982*fract(dot(gl_FragCoord.xy,vec2(.06711056,.00583715))));
      c*=.978+.044*grain;
      vec2 lens=st-.5;
      c*=1.-dot(lens,lens)*.48;
      c+=strength*vec3(.03,.22,.19)*smoothstep(.12,.45,dot(lens,lens));
      // Sparse beads of rain along the edge of the lens. Never obscure the reticle.
      if(drizzleTime.y>.01 && dot(lens,lens)>.096) {
        vec2 grid=st*vec2(pixel.y/pixel.x,1.)*10.;
        vec3 hash=fract(vec3(floor(grid).xyx)*vec3(.1031,.103,.0973));
        hash+=dot(hash,hash.yzx+19.19);
        hash=fract((hash.xxy+hash.yzz)*hash.zyx);
        float cycle=fract(drizzleTime.x*.37+hash.z);
        vec2 q=fract(grid)-.24-hash.xy*.52;
        q.y+=.28*cycle*cycle;
        q.y*=.83;
        float sz=.024+hash.y*.089;
        float k=length(q)/sz;
        float mask=(1.-smoothstep(.63,1.03,k))*smoothstep(.01,.16,cycle)*(1.-smoothstep(.33,.92,cycle));
        mask*=drizzleTime.y*smoothstep(.096,.214,dot(lens,lens));
        vec3 bead=tap(-q*86.)*.84+vec3(.18,.23,.27)*smoothstep(.31,.87,-q.y/sz);
        c=mix(c,bead,.68*mask);
      }
      gl_FragColor=vec4(max(vec3(0),c),1.);
      #include <colorspace_fragment>
    }`);
  return {
    w,
    h,
    uniforms,
    target,
    glow,
    lens,
    extract,
    finish,
    dispose() {
      target.dispose();
      glow.dispose();
      plane.dispose();
      extract.material.dispose();
      finish.material.dispose();
    },
  };
}
function drawWorld() {
  const use = opt.quality > 0 && renderer.capabilities.isWebGL2;
  const { width: w, height: h } = renderer.domElement;
  if (optics && (!use || w !== optics.w || h !== optics.h)) {
    optics.dispose();
    optics = null;
  }
  renderer.shadowMap.enabled = torch.castShadow = use;
  if (!use) {
    renderer.clear();
    renderer.render(scene, camera);
    return;
  }
  if (!optics) optics = createOptics(w, h);
  const { target, glow, uniforms, lens, extract, finish } = optics;
  uniforms.clip.value.set(camera.near, camera.far);
  uniforms.drizzleTime.value.set(
    elapsed,
    state === "play" && !opt.calm && !g.room && !g.hiding ? monsoonPhase.value.w : 0,
  );
  uniforms.strength.value =
    !opt.calm && state === "play" ? clamp(((g.counterEnd || 0) - elapsed) * 2.4, 0, 1) : 0;
  renderer.setRenderTarget(target);
  renderer.clear();
  renderer.render(scene, camera);
  renderer.setRenderTarget(glow);
  renderer.render(extract, lens);
  renderer.setRenderTarget(null);
  renderer.render(finish, lens);
}

// A single instanced mesh for light scattered by drizzle under each street lamp.
let streetFog;
const fogPlacement = new THREE.Matrix4();
function streetHaze() {
  if (!lamps.length) return;
  const haze = (streetFog = new T.InstancedMesh(
    new T.CylinderGeometry(0.31, 4.56, 6.41, 16, 1, true),
    new T.ShaderMaterial({
      depthWrite: false,
      transparent: true,
      blending: T.AdditiveBlending,
      vertexShader: `varying vec3 dir,side;varying float h;
        void main(){
          vec4 eye=modelViewMatrix*instanceMatrix*vec4(position,1.);
          dir=-eye.xyz;
          side=normalMatrix*normal;
          h=uv.y;
          gl_Position=projectionMatrix*eye;
        }`,
      fragmentShader: `varying vec3 dir,side;varying float h;
        void main(){
          float edge=clamp(dot(normalize(side),normalize(dir)),0.,1.);
          float fade=smoothstep(.04,.92,edge)*pow(h,2.2)*(1.-smoothstep(19.,42.,dir.z));
          gl_FragColor=vec4(1.,.71,.42,fade*.083);
          #include <colorspace_fragment>
        }`,
    }),
    lamps.length,
  ));
  haze.frustumCulled = false;
  haze.instanceMatrix.setUsage(T.DynamicDrawUsage);
  scene.add(haze);
}
function polishSteel() {
  weaponMetal.onBeforeCompile = (shader) => {
    shader.uniforms.uGunLight=gunLight;
    shader.fragmentShader="uniform vec4 uGunLight;\n"+shader.fragmentShader;
    shader.fragmentShader = shader.fragmentShader.replace(
      "#include <opaque_fragment>",
      `
      vec3 viewDir=normalize(vViewPosition);
      float grazing=pow(1.-clamp(dot(viewDir,normal),0.,1.),3.);
      vec3 env=reflect(-viewDir,normal);
      float softbox=pow(max(0.,dot(env,normalize(vec3(-.24,.78,-.43)))),12.);
      float metalness=smoothstep(-.006,.004,vColor.b-vColor.r);
      float scuff=texture2D(map,vMapUv*2.51).g;
      vec3 rimLight=vec3(.075,.126,.158)*(grazing*.74+softbox);
      outgoingLight=outgoingLight*(.91+.32*scuff)+rimLight*(.28+scuff)*(.26+.74*metalness);
      vec3 beaconDir=normalize(vec3(uGunLight.z,.43,-.38));
      float sheen=pow(max(0.,dot(beaconDir,env)),7.);
      float wrap=max(0.,dot(normal,beaconDir));
      float rub=smoothstep(.54,.79,scuff)*metalness;
      outgoingLight*=uGunLight.y*(1.-.35*uGunLight.w);
      outgoingLight+=vec3(.011,.026,.021)*uGunLight.w*max(normal.y,0.);
      outgoingLight+=vec3(.025,.037,.043)*rub*(.38+grazing);
      outgoingLight+=vec3(.25,.013,.004)*uGunLight.x*(.22*wrap+sheen*.64+grazing*.5)*(.61+rub);
      #include <opaque_fragment>
    `,
    );
  };
}
