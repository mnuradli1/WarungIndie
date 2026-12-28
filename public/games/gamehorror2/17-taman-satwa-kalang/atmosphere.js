"use strict";
// Clouds and water sample a single periodic texture. No reflection camera or image assets.
const ecosystem = (() => {
  const sheet = texture(256, 256, (c) => {
    const img = c.createImageData(256, 256),
      a = img.data;
    let rng = 27511;
    const rnd = () =>
      (rng = (Math.imul(1664525, rng) + 1013904223) >>> 0) / 4294967296;
    const field = new Float32Array(65536);
    for (let n = 4; n <= 128; n *= 2) {
      const map = Float32Array.from({ length: n * n }, rnd),
        mask = n - 1;
      for (let y = 0; y < 256; y++) {
        let v = (y * n) / 256,
          j = v | 0;
        v -= j;
        v = v * v * (3 - 2 * v);
        for (let x = 0; x < 256; x++) {
          let u = (x * n) / 256,
            i = u | 0;
          u -= i;
          u = u * u * (3 - 2 * u);
          const r = j * n,
            s = ((j + 1) & mask) * n,
            k = (i + 1) & mask;
          field[y * 256 + x] +=
            (((1 - u) * map[r + i] + u * map[r + k]) * (1 - v) +
              ((1 - u) * map[s + i] + u * map[s + k]) * v -
              0.5) *
            Math.pow(4 / n, 0.72);
        }
      }
    }
    for (let i = 0; i < 65536; i++) {
      a[i * 4] = 128 + field[i] * 185;
      a[i * 4 + 1] = 128 + field[(i + 8191) % 65536] * 185;
      a[i * 4 + 2] = rnd() > 0.995 ? 255 : 0;
      a[i * 4 + 3] = 255;
    }
    c.putImageData(img, 0, 0);
  });
  sheet.wrapS = sheet.wrapT = T.RepeatWrapping;
  sheet.colorSpace = T.NoColorSpace;
  const U = {
    noiseMap: { value: sheet },
    skyTone: { value: scene.background },
    daylight: { value: 0 },
    stormTime: { value: 0 },
    bolt: { value: 0 },
    overcast: { value: 0.4 },
    keyDir: { value: new T.Vector3(0.012, 0.76, -1).normalize() },
  };
  const dome = new T.Mesh(
    new T.SphereGeometry(55, 32, 18),
    new T.ShaderMaterial({
      side: T.BackSide,
      depthWrite: false,
      uniforms: U,
      vertexShader: `varying vec3 ray;
 void main(){ray=position;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);gl_Position.z=gl_Position.w;}`,
      fragmentShader: `varying vec3 ray;
 uniform sampler2D noiseMap;
 uniform vec3 skyTone,keyDir;
 uniform float daylight,stormTime,bolt,overcast;
 void main(){
 vec3 v=normalize(ray);
 float altitude=max(0.,v.y);
 vec2 uv=v.xz/(.26+altitude);
 vec2 drift=vec2(.0028,.0008)*stormTime;
 float clouds=texture2D(noiseMap,uv*.38+drift).r*.62+
 texture2D(noiseMap,uv*.97+drift*1.63).g*.27+
 texture2D(noiseMap,uv*3.4-drift*1.2).r*.11;
 float density=smoothstep(.36,.68,clouds+overcast*.12);
 float r=length(v-keyDir);
 float disc=1.-smoothstep(.048,.052,r);
 vec3 lightColor=mix(vec3(.66,.87,1.),vec3(1.,.87,.58),daylight);
 vec3 zenith=mix(vec3(.002,.005,.015),vec3(.035,.19,.36),daylight);
 vec3 col=mix(skyTone,zenith,smoothstep(.0,.66,altitude));
 float stars=texture2D(noiseMap,uv*.72).b;
 col+=smoothstep(.32,.95,stars)*.24*(1.-daylight);
 col+=lightColor*(.24*exp(-r*6.)+.3*exp(-r*27.));
 float maria=texture2D(noiseMap,v.xy*6.).r;
 col+=disc*lightColor*(.38+maria*.55+daylight*1.28);
 col+=vec3(.85,.37,.089)*daylight*pow(1.-min(1.,altitude),5.)*.42;
 vec3 dark=skyTone*.41+vec3(.0015,.003,.004);
 vec3 vapor=mix(dark,vec3(.11,.16,.21)+daylight*.8,clamp((.78-clouds)*(.42+daylight),0.,1.));
 vapor+=lightColor*exp(-r*4.)*.21;
 float rim=max(0.,clouds-texture2D(noiseMap,uv*.38+drift+keyDir.xz*.027).r);
 vapor+=vec3(1.,.62,.32)*rim*daylight*.56;
 col=mix(col,vapor,density*.91);
 col+=bolt*vec3(.125,.175,.205)*clouds;
 gl_FragColor=vec4(mix(skyTone,col,smoothstep(.015,.24,altitude)),1.);
 #include <colorspace_fragment>
 }`,
    }),
  );
  dome.renderOrder = 999;
  dome.frustumCulled = false;
  scene.add(dome);
  const streams = [],
    waves = Array.from({ length: 3 }, () => new T.Vector4(0, 0, 100, 0));
  const surf = new T.MeshPhongMaterial({
    color: 0x195563,
    specular: 0xadf4ff,
    shininess: 55,
    transparent: true,
    opacity: 0.88,
  });
  function flowing(m) {
    m.onBeforeCompile = (shader) => {
      Object.assign(shader.uniforms, U, { wakes: { value: waves } });
      shader.vertexShader =
        "varying vec3 worldFlow;\n" +
        shader.vertexShader.replace(
          "#include <worldpos_vertex>",
          "#include <worldpos_vertex>\n worldFlow=(modelMatrix*vec4(transformed,1.)).xyz;",
        );
      shader.fragmentShader =
        `uniform sampler2D noiseMap;uniform vec3 skyTone,keyDir;
 uniform float stormTime,daylight,bolt;
 uniform vec4 wakes[3]; varying vec3 worldFlow;
 ` +
        shader.fragmentShader.replace(
          "#include <normal_fragment_maps>",
          `#include <normal_fragment_maps>
 vec2 p=worldFlow.xz;float t=stormTime;
 vec2 n1=texture2D(noiseMap,p*vec2(.23,.54)+vec2(.025,-.062)*t).rg;
 vec2 n2=texture2D(noiseMap,p.yx*vec2(.39,.18)-vec2(.052,.014)*t).gr;
 vec2 slope=(n1+n2-1.)*.36;
 float rings=0.;
 for(int i=0;i<3;i++){
 vec4 w=wakes[i];vec2 delta=p-w.xy;
 float radius=length(delta);
 float crest=(radius-w.z*1.6);
 float amp=max(0.,1.-abs(crest)*2.4)*max(0.,1.-w.z*.62)*w.w;
 float phase=cos(crest*36.)*amp;
 slope+=delta/(radius+.01)*phase*.37;rings+=max(0.,phase);
 }
 vec3 wn=normalize(vec3(slope.x,1.,slope.y));
 normal=mat3(viewMatrix)*wn;
 vec3 reflected=reflect(normalize(worldFlow-cameraPosition),wn);
 float shine=pow(max(0.,dot(reflected,keyDir)),64.);
 float fresnel=pow(1.-abs(dot(wn,normalize(worldFlow-cameraPosition))),3.);
 totalEmissiveRadiance+=skyTone*(.42+fresnel)+vec3(.49,.71,.8)*(shine*.52+rings*.3+bolt*.09);
 `,
        );
    };
  }
  flowing(surf);
  flowing(waterFilm);
  for (const b of pens.values())
    if (b.wet) {
      let pool = new T.Mesh(new T.PlaneGeometry(31.87, 31.87), surf);
      pool.position.set(b.x, 0.119, b.z);
      pool.rotation.x = -pi / 2;
      scene.add(pool);
      streams.push(pool);
    }
  for (const m of [frontierState.pool, frontierState.flood]) {
    flowing(m.material);
    streams.push(m);
  }
  const overflow = new T.Mesh(plane, waterFilm);
  overflow.rotation.x = -pi / 2;
  overflow.visible = false;
  scene.add(overflow);
  const reflections = Array.from({ length: 3 }, () => {
    const m = new T.Mesh(
      plane,
      new T.MeshBasicMaterial({
        transparent: true,
        map: streak,
        depthWrite: false,
        blending: T.AdditiveBlending,
      }),
    );
    m.rotation.order = "YXZ";
    m.rotation.x = -pi / 2;
    m.renderOrder = 2;
    scene.add(m);
    m.visible = false;
    return m;
  });
  let opened = -100,
    tripped = [],
    blackout = -100;
  function spill(q) {
    opened = time;
    overflow.position.set(q.x, 0.024, q.z);
    ripple(q.x, q.z, 2);
  }
  function restore() {
    for (const l of tripped) if (l.aura) l.aura.material.opacity = 0.7;
    tripped = [];
    blackout = -100;
  }
  function surge(q) {
    restore();
    blackout = time;
    tripped = lamps.filter((l) => distance(q, l) < 16);
    ripple(q.x, q.z, 2.5);
  }
  function reset() {
    restore();
    opened = -100;
    overflow.visible = false;
    for (const w of waves) w.z = 100;
  }
  function surfaceLight(t) {
    const eye = cam.position;
    const plane = streams.find(
      (m) =>
        Math.abs(eye.x - m.position.x) <
          m.geometry.parameters.width * 0.5 + 10 &&
        Math.abs(eye.z - m.position.z) <
          m.geometry.parameters.height * 0.5 + 10 &&
        m.position.y > 0.05,
    );
    if (!plane || config.grade < 1) return;
    const h = eye.y - plane.position.y;
    if (h < 0.02) return;
    let j = 0;
    for (let i = 0; i < 12 && j < reflections.length; i++) {
      const l = lamps[i],
        gap = distance(eye, l);
      if (gap > 34 || gap < 3 || l.h < 1 || tripped.includes(l)) continue;
      const k = h / (h + l.h - plane.position.y);
      const x = eye.x + (l.x - eye.x) * k,
        z = eye.z + (l.z - eye.z) * k;
      if (
        Math.abs(x - plane.position.x) >
          plane.geometry.parameters.width * 0.5 - 1 ||
        Math.abs(z - plane.position.z) >
          plane.geometry.parameters.height * 0.5 - 1.6
      )
        continue;
      const m = reflections[j++];
      m.visible = true;
      m.position.set(x, plane.position.y + 0.005, z);
      m.rotation.y = Math.atan2(eye.x - l.x, eye.z - l.z);
      m.material.color.setHex(l.color);
      m.material.opacity =
        (0.32 + Math.sin(t * 5 + i) * 0.066) * Math.min(1, (34 - gap) / 12);
      m.scale.set(
        0.63 + 0.09 * Math.sin(t * 4 + i),
        Math.min(4, gap * 0.26),
        1,
      );
    }
  }
  const last = new T.Vector3(0, -100, 0);
  let cursor = 0,
    lastWet = -99;
  function ripple(x, z, strength = 1) {
    waves[cursor].set(x, z, 0, strength);
    cursor = (cursor + 1) % waves.length;
  }
  function frame(t, menu) {
    dome.position.copy(cam.position);
    U.skyTone.value = scene.background;
    U.daylight.value = Math.min(
      1,
      Math.max(0, (scene.background.r - 0.055) * 4.7),
    );
    U.bolt.value = flashStorm.intensity;
    U.overcast.value = reduce ? 0.41 : 0.39 + 0.34 * Math.sin(t * 0.037);
    const dt = Math.min(0.1, Math.max(0, t - U.stormTime.value));
    U.stormTime.value = t;
    for (const wave of waves) wave.z += dt;
    for (const m of reflections) m.visible = false;
    overflow.visible = !menu && time >= opened && time - opened < 26;
    if (menu || mode !== "play") return;
    if (overflow.visible) {
      const life = time - opened;
      overflow.scale.setScalar(Math.min(6.4, life * 3.1, (26 - life) * 1.53));
      if (life < 4 && Math.floor(t * 5) !== Math.floor((t - dt) * 5))
        ripple(overflow.position.x, overflow.position.z, 1.4);
    }
    if (tripped.length) {
      const age = time - blackout;
      if (age > 6) restore();
      else {
        const intensity = reduce
          ? 0.25
          : age < 4
            ? 0.05
            : 0.5 + 0.47 * Math.sin(age * 15);
        for (const l of tripped)
          if (l.aura) l.aura.material.opacity = 0.7 * intensity;
        for (let i = 0; i < 4; i++)
          if (tripped.includes(lamps[i])) pools[i].intensity *= intensity;
      }
    }
    surfaceLight(t);
    const wet = streams.find(
      (m) =>
        Math.abs(p.x - m.position.x) < m.geometry.parameters.width * 0.5 &&
        Math.abs(p.z - m.position.z) < m.geometry.parameters.height * 0.5 &&
        m.position.y > 0.04,
    );
    const water = schoolDeck17(p.x,p.z)<=.57 && (wet || puddles.find((m) => distance(p, m.position) < 1.96));
    if (
      water &&
      Math.hypot(last.x - p.x, last.z - p.z) > 0.83 &&
      time > lastWet + 0.13
    ) {
      ripple(p.x, p.z);
      last.copy(cam.position);
      lastWet = time;
    }
    if (time < lastWet) lastWet = -99;
    if (
      wet &&
      enclosure?.wet &&
      !enclosure.done &&
      Math.floor(t * 2) !== Math.floor((t - dt) * 2)
    )
      ripple(enclosure.mob.x, enclosure.mob.z, 1.4);
    if (
      !reduce &&
      rain.visible &&
      config.grade > 0 &&
      Math.floor(t * 5) !== Math.floor((t - dt) * 5)
    ) {
      let q = wet || puddles.find((m) => distance(p, m.position) < 8);
      if (q)
        ripple(
          q.position.x + Math.sin(t * 83) * 1.3,
          q.position.z + Math.cos(t * 94),
          0.27,
        );
    }
  }
  return { frame, ripple, spill, surge, reset, sheet };
})();

