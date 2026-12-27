"use strict";
// Lighting for a single forward pass. Clouds, road film and facade reflections
// share the same small tile and clock. No capture cameras or post-process pass.
let cityAsphalt, cityFacades, citySun;
const monsoonPhase = { value: new T.Vector4() };

// Seamless value noise. R stores low cloud and puddle contours, G fine ripples,
// B broken streaks on glass. Use a private sequence to preserve saved layouts.
function stormTile() {
  const n = 256,
    source = new Float32Array(n * n),
    data = new Uint8Array(n * n * 4);
  let seed = 9043;
  for (let i = 0; i < source.length; i++) {
    seed = (Math.imul(seed, 1664525) + 1013904223) >>> 0;
    source[i] = seed / 4294967296;
  }
  function sample(x, z, s) {
    const a = x & -s,
      b = z & -s,
      c = (a + s) & 255,
      d = (b + s) & 255;
    let f = (x - a) / s,
      g = (z - b) / s;
    f = f * f * (3 - 2 * f);
    g = g * g * (3 - 2 * g);
    return (
      (source[a + 256 * b] * (1 - f) + source[c + 256 * b] * f) * (1 - g) +
      (source[a + 256 * d] * (1 - f) + source[c + 256 * d] * f) * g
    );
  }
  for (let j = 0; j < n; j++)
    for (let i = 0; i < n; i++) {
      const k = (j * n + i) * 4;
      const fine = sample(i, j, 4) * 0.55 + sample(i, j, 2) * 0.29 + source[k / 4] * 0.16;
      data[k] =
        255 *
        (0.37 * sample(i, j, 64) +
          0.26 * sample(i, j, 32) +
          0.19 * sample(i, j, 16) +
          0.11 * sample(i, j, 8) +
          0.07 * fine);
      data[k + 1] = 255 * fine;
      data[k + 2] = 255 * (source[k / 4] * 0.23 + 0.77 * sample(i, (j >> 3) * 2, 4));
      data[k + 3] = 255;
    }
  const tex = new T.DataTexture(data, n, n);
  tex.wrapS = tex.wrapT = T.RepeatWrapping;
  tex.magFilter = T.LinearFilter;
  tex.minFilter = T.LinearMipmapLinearFilter;
  tex.generateMipmaps = tex.needsUpdate = true;
  return tex;
}

// City-scale light mask. Baked once in world space, not per block or frame.
// R measures obstruction of the blue sky. G and B store warm reflected light.
function cityShade() {
  const n = mobile ? 512 : 1024;
  const map = texture(
    n,
    n,
    (c) => {
      c.scale(n / 512, n / 512);
      c.translate(256, 256);
      c.fillStyle = "#ff0000";
      c.fillRect(-256, -256, 512, 512);
      for (const b of buildings) {
        // Occlusion in the two gutters alongside each avenue.
        c.fillStyle = "#0000002e";
        c.fillRect(b.x - 15.2, b.z - 15.2, 30.4, 30.4);
        c.fillStyle = "#0000003d";
        c.fillRect(b.x - 14, b.z - 14, 28, 28);
      }
      for (const w of walls) {
        if (w.base || w.h <= 0 || w.h > 4 || w.fuel?.drum) continue;
        const sx = w.r - w.l,
          sz = w.b - w.t;
        if (sx < 0.22 || sz < 0.22) continue;
        const length = Math.min(w.h, 2.3);
        for (let k = 0; k < 3; k++) {
          c.fillStyle = k ? "#00000052" : "#00000088";
          c.fillRect(w.l - length * k * 0.27 - 0.28, w.t + length * k * 0.31 - 0.2, sx + 0.56, sz + 0.5);
        }
      }
      c.globalCompositeOperation = "lighter";
      const lamp = document.createElement("canvas");
      lamp.width = lamp.height = 48;
      const lc = lamp.getContext("2d");
      for (const [sources, color] of [
        [lamps, "#00db00"],
        [blazes, "#0000f4"],
      ]) {
        const grad = lc.createRadialGradient(24, 24, 0, 24, 24, 24);
        grad.addColorStop(0, color);
        grad.addColorStop(1, color + "00");
        lc.clearRect(0, 0, 48, 48);
        lc.fillStyle = grad;
        lc.fillRect(0, 0, 48, 48);
        for (const a of sources) c.drawImage(lamp, a.x - 5, a.z - 5, 10, 10);
      }
    },
    { willReadFrequently: true },
  );
  map.colorSpace = T.NoColorSpace;
  map.anisotropy = 1;
  return map;
}

function citySurface(material, tile, code, extra = {}) {
  material.onBeforeCompile = (shader) => {
    Object.assign(shader.uniforms, { uStorm: monsoonPhase, uGrain: { value: tile } }, extra);
    shader.uniforms.uRoomClock = roomClock;
    shader.vertexShader =
      "varying vec3 vCity;\n" +
      shader.vertexShader.replace(
        "#include <begin_vertex>",
        "#include <begin_vertex>\n vCity=(modelMatrix*vec4(position,1.)).xyz;",
      );
    shader.fragmentShader =
      "varying vec3 vCity; uniform float uRoomClock; uniform vec4 uStorm; uniform sampler2D uGrain;\n" +
      Object.keys(extra)
        .map((k) => "uniform sampler2D " + k + ";")
        .join("\n") +
      "\n" +
      shader.fragmentShader.replace("#include <opaque_fragment>", code + "\n#include <opaque_fragment>");
  };
  // Three's shader cache uses function source by default. This shared closure
  // must distinguish the sky, windows and road even with identical defines.
  const key =
    material === sky.material
      ? "monsoonSky"
      : material === cityAsphalt
        ? "monsoonStreet"
        : "monsoonWindow";
  material.customProgramCacheKey = () => key;
}

// The room clock only drives silhouettes. Reduced motion freezes the inhabitants.
const roomClock = { value:0 };
function windowMovement(t) {
  return opt.calm ? 0 : t*.13;
}
function setupSinema(sun) {
  citySun = sun;
  const penumbra = shadow.clone();
  penumbra.opacity = 0.65;
  limbShadows = fuelPool(planeG, penumbra, 77);
  const tile = stormTile();
  wetSurfaces(tile);
  citySurface(
    sky.material,
    tile,
    `
    vec3 ray=normalize(vCity-cameraPosition);
    float high=max(ray.y,0.);
    float dawn=uStorm.y;
    vec2 deck=ray.xz/(high+.22);
    vec3 noise=texture2D(uGrain,deck*.128+vec2(.0018,-.0007)*uStorm.x).rgb;
    float lower=texture2D(uGrain,deck*.315+vec2(-.0021,.0006)*uStorm.x).r;
    float density=noise.r*.67 + lower*.33;
    float volume=smoothstep(.29,.73,density);
    float cloudBand=smoothstep(.055,.25,high);
    float veil=smoothstep(.4,.7,density)*cloudBand;
    float silver=1.-smoothstep(.005,.12,abs(density-.46));
    vec3 base=outgoingLight;
    float crater=texture2D(uGrain,vMapUv*vec2(28.,14.)).r;
    base*=1.-smoothstep(.17,.68,base.b)*(.51*crater-.18);
    float moon=dot(max(base-vec3(.12),vec3(0.)),vec3(.4,.4,.2));
    vec3 sunDir=normalize(vec3(.36,.055+dawn*.12,-1.));
    float east=clamp(dot(ray,sunDir),0.,1.);
    float haze=1.-smoothstep(.02,.64,high);
    float skyVisible=smoothstep(.025,.24,high);
    // Warm under-light on the cloud shelf, cold light above it.
    vec3 firstLight=vec3(.33,.108,.063)*haze*(.42+.58*east)
      + vec3(.075,.124,.204)*(.5+high*.5);
    firstLight+=vec3(1.22,.56,.186)*pow(east,23.)*(1.-.65*veil);
    firstLight+=vec3(3.5,2.4,1.15)*smoothstep(.99932,.99957,east)*(1.-veil);
    vec3 cloudTone=vec3(.011,.023,.039)*(1.-volume)+vec3(.012,.019,.024)*silver;
    cloudTone+=vec3(.082,.108,.14)*uStorm.z*silver;
    outgoingLight=base*(1.06-.63*veil)*(1.-dawn*.34)
      +cloudTone*cloudBand*(.34+.68*uStorm.w)
      +dawn*firstLight*(.16+.84*skyVisible)*(1.-.66*volume*cloudBand)
      +dawn*vec3(.19,.081,.047)*silver*skyVisible*haze;
    outgoingLight=max(vec3(.0),outgoingLight-vec3(moon*dawn*.28));
  `,
  );
  for (const mat of cityFacades)
    citySurface(
      mat,
      tile,
      `
    vec3 viewDir=normalize(vCity-cameraPosition);
    vec2 q=mod(vCity.xz,40.)-20.;
    float xFace=step(abs(q.y),abs(q.x));
    vec3 side=vec3(xFace,0.,1.-xFace);
    vec3 bounced=reflect(viewDir,side);
    vec2 skyUv=bounced.xz/(max(.0,bounced.y)+.33)*.115;
    float clouds=texture2D(uGrain,skyUv+uStorm.x*vec2(.0018,-.0007)).r;
    float stripes=texture2D(uGrain,vMapUv*vec2(1.8,.4)).b;
    float edge=pow(1.-abs(dot(viewDir,side)),2.);
    float shade=smoothstep(4.,26.,vCity.y);
    float sun=pow(max(dot(bounced,normalize(vec3(.36,.2,-1.))),0.),8.);
    vec3 ambientGlass=mix(vec3(.015,.044,.064),vec3(.158,.19,.24),uStorm.y);
    vec3 highlight=ambientGlass*(.22+edge*.65)+vec3(.53,.21,.094)*sun*uStorm.y;
    float litWindow=smoothstep(.085,.43,max(outgoingLight.r,outgoingLight.g));
    vec2 floorCell=floor(vCity.xz/40.);
    float outage=fract(dot(floorCell,vec2(.327,.799))+.173);
    float layer=floor(vMapUv.y*6.);
    float pane=floor(vMapUv.x*10.);
    float shuffle=fract((layer*.17+pane*.95+.345)*outage*24.81);
    float emergency=step(.965,shuffle)*litWindow;
    outgoingLight=mix(outgoingLight,outgoingLight*vec3(1.43,.28,.16),emergency);
    float blackout=smoothstep(.22,.47,outage+.07*layer);
    outgoingLight*=.58+.44*shade+litWindow*(.36+.8*blackout)*(1.-.57*uStorm.y);
    outgoingLight+=highlight*clouds*(.57+stripes)*(.21+shade)*(1.-litWindow);
    // Apartment blinds and occasional warm emergency lights break the repeating glass grid.
    vec2 grid=vec2(mix(vCity.x,vCity.z,xFace)*.42,vCity.y*.307);
    vec2 sill=fract(grid);
    float interior=fract(dot(floor(grid),vec2(.7185,.3297))+outage);
    float lamplit=step(.926,interior)*step(6.,vCity.y)*step(.09,sill.x)*step(sill.x,.87)*step(.28,sill.y)*step(sill.y,.92);
    float shadeLine=.62+.38*step(.095,fract(grid.x*5.));
    outgoingLight+=vec3(.39,.183,.054)*lamplit*shadeLine*(.39+stripes)*(.3+clouds)*(1.-uStorm.y*.8);
    // Parallax in the window recesses. Reuse the baked grain for streaks.
    vec2 depthShift=vec2(mix(viewDir.x,viewDir.z,xFace),viewDir.y)*.108;
    vec2 inner=fract(grid)+depthShift;
    float backGlass=smoothstep(.02,.13,min(inner.x,1.-inner.x))*
       smoothstep(.01,.13,min(inner.y,1.-inner.y));
    // A head and two shoulders pass behind the blind, inset from the glass.
    if(lamplit>.0 && interior>.956) {
      float walk=fract(uRoomClock+interior*375.13);
      float centre=.5+.89*sin(6.28318*walk);
      vec2 q=inner-vec2(centre,.46);
      q.x*=.77;
      float head=1.-smoothstep(.052,.079,length(q-vec2(.012,.192)));
      float torso=1.-smoothstep(.084,.125,length(vec2(q.x,q.y*.71)));
      float occupant=max(head,torso);
      outgoingLight*=1.-.84*occupant;
      outgoingLight+=vec3(.036,.014,.006)*step(.94,fract(inner.y*16.));
    }
    float mullion=smoothstep(.013,.038,min(sill.x,1.-sill.x));
    float glass=smoothstep(5.,8.,vCity.y);
    outgoingLight*=mix(1.,(.66+.34*backGlass)*(.7+.3*mullion),glass);
    outgoingLight+=vec3(.026,.043,.059)*glass*(1.-mullion)*(.37+stripes)*edge;
    outgoingLight+=vec3(.056,.096,.13)*uStorm.z*(.2+edge);
  `,
    );

  citySurface(
    cityAsphalt,
    tile,
    `
    vec2 p=vCity.xz;
    vec3 eye=normalize(cameraPosition-vCity);
    float wet=uStorm.w;
    vec3 film=texture2D(uGrain,p*.113).rgb;
    vec3 spray=texture2D(uGrain,p*.51+vec2(.016,-.051)*uStorm.x).rgb;
    vec3 pools=texture2D(uShade,vec2(.5)+vec2(p.x,-p.y)/512.).rgb;
    float puddle=smoothstep(.43,.59,film.r+.038*(spray.g-.5)+wet*.027);
    float gloss=mix(.14,.91,puddle);
    vec3 reflected=vec3(-eye.x,eye.y,-eye.z);
    reflected.y=clamp(reflected.y+(spray.g-.5)*.043+(film.g-.5)*.073,.004,.992);
    vec2 skyUV=vec2(atan(reflected.z,-reflected.x)*.159155+.5,.5+asin(reflected.y)*.31831);
    vec3 skyColor=texture2D(uHorizon,skyUV,1.5).rgb;
    float dawn=uStorm.y;
    skyColor+=vec3(.012,.027,.037)+vec3(.066,.075,.10)*dawn;
    float east=max(0.,dot(reflected,normalize(vec3(.36,.22,-1.))));
    skyColor+=vec3(.56,.155,.062)*dawn*pow(east,10.);
    // The street grid is 40 m wide with a 16 m gap between towers. Intersect
    // a reflected view ray with that block's nearest plane, replacing it
    // with sky over the crossings. No secondary render target is required.
    vec2 block=mod(p+20.,40.)-20.;
    float across=step(abs(block.y),abs(block.x));
    vec2 street=mix(block,block.yx,across);
    vec2 ray=mix(reflected.xz,reflected.zx,across);
    float dist=(8.-street.x*sign(ray.x))/max(.015,abs(ray.x));
    float side=street.y+ray.y*dist;
    float h=reflected.y*dist;
    float body=smoothstep(5.7,9.,abs(mod(side+20.,40.)-20.))*
      (1.-smoothstep(22.,51.,dist))*(1.-smoothstep(22.,39.,h));
    vec2 windowUV=vec2(side/24.,h/20.)+vec2(film.g-.5,spray.b-.5)*.054;
    vec3 windows=texture2D(uOffices,windowUV,1.4).rgb;
    vec3 city=mix(skyColor,windows*vec3(.79,.88,.91)+.14*skyColor,body);
    float grazing=1.-eye.y;
    float mirror=(.135+.69*grazing*grazing)*gloss;
    float sparkle=.67+.61*spray.g;
    vec3 spill=vec3(.089,.041,.008)*pools.g+vec3(.25,.023,.002)*pools.b;
    vec3 asphalt=outgoingLight*(.95-.36*puddle)+spill*(.58+film.b);
    vec3 water=city*mirror*sparkle+vec3(.026,.041,.069)*uStorm.z*gloss;
    // Stretched highlights at street level follow the viewer without a reflection pass.
    vec2 r = p-vec2(-3.52,137.42);
    float falloff=max(0.,1.-length(r)*.132);
    float streak=abs(dot(r,normalize(vec2(-eye.z,eye.x)+.00001))+(spray.g-.5)*.89);
    vec3 siren=vec3(.69,.036,.012)*(.24+.76*max(0.,sin(uStorm.x*5.9)))*falloff*falloff/(.25+streak*streak*3.);
    float grit=texture2D(uGrain,p*1.32).g;
    float rut=abs(abs(street.x)-1.62+.48*(film.r-.5));
    float track=1.-smoothstep(.068,.227,rut);
    float dirt=smoothstep(.51,.74,film.r+.11*(grit-.5));
    float lip=abs(street.x);
    float gutter=smoothstep(5.2,7.85,lip)*smoothstep(6.,9.,abs(street.y));
    asphalt*=mix(.93,.56,gutter)*(.72+grit*.57)*(.97-.33*track);
    // Road lamps reflected in broken strips of water near the player.
    float lightPath=abs(dot(p-vec2(4.65,130.0),normalize(vec2(-eye.z,eye.x)+.00001))+.68*(spray.g-.5));
    float pathfall=1.-smoothstep(.05,13.,length(p-vec2(4.65,130.)));
    vec3 amber=vec3(.46,.174,.047)*pathfall*pathfall/(.31+lightPath*lightPath);
    // Vertical streaks in rainwater under the amber lamp grid. The pool mask
    // prevents a reflected light from appearing under a wall or on dry asphalt.
    float glimmer=smoothstep(.45,.69,spray.b+film.g*.15);
    vec3 streetGlow=vec3(.21,.115,.047)*pools.g+vec3(.28,.027,.004)*pools.b;
    float nearRoad=1.-smoothstep(4.,19.,length(cameraPosition.xz-p));
    float ripple=0.;
    if(nearRoad>.0 && puddle>.05){
      vec2 grid=p*2.85;
      vec2 id=floor(grid);
      float phase=fract(dot(id,vec2(.43731,.711594))+.27*dot(mod(id,7.),id));
      float age=fract(uStorm.x*1.38+phase);
      vec2 center=.26+.48*fract(vec2(phase,phase*13.1)*vec2(4.3,2.1));
      float ring=abs(length(fract(grid)-center)-age*.36);
      ripple=(1.-smoothstep(.004,.024,ring))*age*(1.-age)*nearRoad*puddle*step(.61,phase);
    }
    water+=streetGlow*gloss*glimmer*(.25+grazing);
    water+=ripple*(vec3(.18,.26,.31)+streetGlow);
    water*=.76+spray.g*.49;
    outgoingLight=(asphalt+water*(.93+.77*dirt)+(siren+amber)*gloss*spray.b)*(.19+.81*pools.r);
  `,
    {
      uShade: { value: cityShade() },
      uOffices: { value: cityFacades[1].map },
      uHorizon: { value: sky.material.map },
    },
  );
}

const nightAir = new T.Color(0x8abdd7),
  dayAir = new T.Color(0xf3ddc0);
const moonTint = new T.Color(0xb2d7fb),
  sunriseTint = new T.Color(0xffb077);
const morningMist = new T.Color(0x987471);
let lastRun = null;

function sinemaFrame(t, p, strike, dark) {
  const phase = monsoonPhase.value;
  const time = g?.time || 0,
    stage = g?.stage || 0;
  // Free play and timed runs have no story chapters. Give each its own light.
  const mode = g?.runMode;
  const clock =
    mode === "roam"
      ? 0.5 - 0.5 * Math.cos(time / 161)
      : mode === "horde"
        ? 0.125 + 0.06 * Math.sin(time * 0.035)
        : mode === "extraction"
          ? 0.54 + Math.min(0.46, time / 280)
          : smooth01((stage - 2) / 8);
  const dawn = mode === "nightmare" ? clock * 0.56 : clock;
  const wet = clamp(
    0.77 + 0.18 * Math.sin(time * 0.086 + 0.5) + 0.1 * Math.sin(time * 0.27) - dawn * 0.37,
    0.19,
    1,
  );
  if (lastRun !== g) {
    phase.y = dawn;
    phase.w = wet;
    lastRun = g;
  }
  const step = clamp((t - phase.x) * 0.31, 0, 0.08);
  roomClock.value = windowMovement(t);
  phase.x = t;
  phase.z = strike;
  phase.w += (wet - phase.w) * step;
  phase.y += (dawn - phase.y) * step;
  citySun.color.copy(moonTint).lerp(sunriseTint, phase.y);
  citySun.intensity = (1.06 + phase.y * 0.57) * (1 - dark * 0.46);
  citySun.position.set(-0.12 + 0.48 * phase.y, 0.57 - 0.37 * phase.y, -1);
  castLimbShadows(p, phase.y);
  ambient.color.copy(nightAir).lerp(dayAir, phase.y * 0.61);
  ambient.intensity *= 1.04 + phase.y * 0.33;
  scene.fog.color.lerp(morningMist, 0.68 * phase.y * (1 - dark));
  scene.fog.density *= 0.89 + 0.19 * phase.w;
  rainMesh.material.opacity = 0.102 + 0.148 * phase.w;
  rainMesh.geometry.setDrawRange(0, 2 * Math.floor((mobile && autoResolution<.85 ? 480 : 760) * phase.w));
  torch.color.setHex(0xfff1d4);
  torch.penumbra = 0.83;
  torch.intensity *= 0.84;
  roadGlow.material.opacity = 0.42 + 0.19 * phase.w;
  const v = camera.position;
  for (const a of lamps) {
    if ((a.x - v.x) ** 2 + (a.z - v.z) ** 2 > 975) continue;
    reflection(a.x, a.z, 0xe99249, 2.63, 10.7);
  }
  for (const a of blazes) {
    if ((a.x - v.x) ** 2 + (a.z - v.z) ** 2 > 1160) continue;
    reflection(a.x, a.z, 0xdb4517, 4.55, 12.8);
  }
  if (roadGlow.count) {
    roadGlow.visible = true;
    roadGlow.instanceColor.needsUpdate = roadGlow.instanceMatrix.needsUpdate = true;
  }
}

// At street level, project the visible articulated limbs onto the local floor.
// Eleven soft stamps per nearby attacker, batched into one draw. The projection
// follows the torch in front of the player and the low sun near dawn.
let limbShadows;
const shadeFrom = new T.Vector3(),
  shadeTo = new T.Vector3();
function shadeLink(bones, a, b, y, scale, dx, dz, width) {
  const u = shadeFrom.setFromMatrixPosition(bones[a].matrixWorld);
  const v = shadeTo.setFromMatrixPosition(bones[b].matrixWorld);
  u.x += (u.y - y) * dx;
  u.z += (u.y - y) * dz;
  v.x += (v.y - y) * dx;
  v.z += (v.y - y) * dz;
  const size = width * scale;
  fuelInstance(
    limbShadows,
    (u.x + v.x) * 0.5,
    y + 0.034,
    (u.z + v.z) * 0.5,
    size,
    size + 1.32 * Math.hypot(v.x - u.x, v.z - u.z),
    1,
    Math.atan2(v.x - u.x, v.z - u.z),
    -PI / 2,
  );
}
function castLimbShadows(p, dawn) {
  const m = limbShadows;
  m.count = 0;
  if ((state === "play" || state === "bench") && !g.hiding) {
    const limit = opt.quality === 0 ? 3 : mobile ? 4 : 7;
    for (const e of enemies) {
      if (!e.model.visible || e.sleep || e.dead || e.ascent) continue;
      const d = delta(e.x, e.z, p);
      if (d > 15 || d < 0.3) continue;
      const scale = e.model.scale.x;
      const x = (e.x - p.x) / d,
        z = (e.z - p.z) / d;
      const facing = -Math.sin(g.yaw) * x - Math.cos(g.yaw) * z;
      const light =
        g.lamp === false
          ? 0
          : clamp((facing - 0.76) * 5, 0, 1) * clamp(1.3 - d / 11, 0, 1) * (1 - dawn * 0.72);
      const dx = x * light * 1.31 + (0.14 - 0.58 * dawn) * (1 - light);
      const dz = z * light * 1.31 + (0.77 + dawn * 0.7) * (1 - light);
      const skel = e.model.children[0].skeleton.bones;
      const rig = zombies[e.look][0];
      e.model.updateMatrixWorld(true);
      const y = e.floor;
      shadeLink(skel, 0, 1, y, scale, dx, dz, 1.21);
      shadeLink(skel, 1, 2, y, scale, dx, dz, 1.32);
      shadeLink(skel, 2, 2, y, scale, dx, dz, 0.91);
      for (let side = 0; side < 2; side++) {
        const arm = rig.arms[side],
          leg = rig.legs[side];
        shadeLink(skel, arm[0], arm[1], y, scale, dx, dz, 0.51);
        shadeLink(skel, arm[1], arm[2], y, scale, dx, dz, 0.46);
        shadeLink(skel, leg[0], leg[1], y, scale, dx, dz, 0.735);
        shadeLink(skel, leg[1], leg[2], y, scale, dx, dz, 0.577);
      }
      if (m.count >= limit * 11) break;
    }
  }
  m.visible = m.count > 0;
  if (m.visible) m.instanceMatrix.needsUpdate = true;
}
