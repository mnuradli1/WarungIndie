/* ============================================================================
   shared/post3d.js — Zero-Dependency Full-Screen WebGL Post-Processing for THREE
   Provides real-time HDR threshold bloom (glowing headlights, 5W tungsten bulb,
   dashboard needles, embers), cinematic ACES contrast, lens vignette, 35mm film
   grain, and fear-reactive radial chromatic aberration + crimson dread pulse.
   ============================================================================ */
(function (global) {
  'use strict';

  var VERT = [
    'varying vec2 vUv;',
    'void main() {',
    '  vUv = uv;',
    '  gl_Position = vec4(position.xy, 0.0, 1.0);',
    '}'
  ].join('\n');

  var FRAG = [
    'precision highp float;',
    'uniform sampler2D tDiffuse;',
    'uniform vec2 uRes;',
    'uniform float uTime;',
    'uniform float uBloom;',
    'uniform float uVignette;',
    'uniform float uGrain;',
    'uniform float uChroma;',
    'uniform float uDread;',
    'uniform float uFlash;',
    'uniform float uContrast;',
    'varying vec2 vUv;',

    'float hash12(vec2 p) {',
    '  vec3 p3 = fract(vec3(p.xyx) * 0.1031);',
    '  p3 += dot(p3, p3.yzx + 33.33);',
    '  return fract((p3.x + p3.y) * p3.z);',
    '}',

    'vec3 sampleSoftBloom(vec2 uv, vec2 texel) {',
    '  vec3 sum = vec3(0.0);',
    '  vec2 o1 = texel * 3.5;',
    '  vec2 o2 = texel * 8.5;',
    '  vec2 o3 = texel * 16.0;',
    '  vec3 s;',
    '  #define TAP(off, w) s = texture2D(tDiffuse, clamp(uv + off, 0.002, 0.998)).rgb; sum += max(s - vec3(0.42), vec3(0.0)) * w;',
    '  TAP(vec2( o1.x,  o1.y), 0.14)',
    '  TAP(vec2(-o1.x,  o1.y), 0.14)',
    '  TAP(vec2( o1.x, -o1.y), 0.14)',
    '  TAP(vec2(-o1.x, -o1.y), 0.14)',
    '  TAP(vec2( o2.x,  0.0),  0.10)',
    '  TAP(vec2(-o2.x,  0.0),  0.10)',
    '  TAP(vec2( 0.0,  o2.y),  0.10)',
    '  TAP(vec2( 0.0, -o2.y),  0.10)',
    '  TAP(vec2( o3.x,  o3.y), 0.06)',
    '  TAP(vec2(-o3.x, -o3.y), 0.06)',
    '  TAP(vec2(-o3.x,  o3.y), 0.06)',
    '  TAP(vec2( o3.x, -o3.y), 0.06)',
    '  #undef TAP',
    '  return sum;',
    '}',

    'void main() {',
    '  vec2 uv = vUv;',
    '  vec2 d = uv - 0.5;',
    '  float dist = length(d);',
    '  vec2 texel = 1.0 / max(uRes, vec2(1.0));',

    '  // Radial chromatic aberration (subtle optical lens edge + dread spike)',
    '  float ca = (0.0009 + uChroma) * dist;',
    '  vec2 caDir = d * ca;',
    '  vec3 col;',
    '  col.r = texture2D(tDiffuse, clamp(uv + caDir, 0.001, 0.999)).r;',
    '  col.g = texture2D(tDiffuse, uv).g;',
    '  col.b = texture2D(tDiffuse, clamp(uv - caDir, 0.001, 0.999)).b;',

    '  // Soft multi-radius HDR bloom for headlights, 5W tungsten bulb & glowing dials',
    '  if (uBloom > 0.001) {',
    '    col += sampleSoftBloom(uv, texel) * uBloom;',
    '  }',

    '  // The render target holds linear light. Lift wet asphalt and cloth',
    '  // before contrast so practical lights can stay below clipping.',
    '  col = max(col, vec3(0.0));',
    '  col = pow(col * 1.12, vec3(0.69));',
    '  col *= (0.98 + 0.16 / (1.0 + col));',
    '  col = mix(col, col * col * (3.0 - 2.0 * clamp(col, 0.0, 1.0)), uContrast);',
    '  col += vec3(0.003, 0.006, 0.009) * (1.0 - clamp(dot(col, vec3(0.333)), 0.0, 1.0));',

    '  // Lightning / scare flash lift',
    '  col += vec3(0.75, 0.86, 1.0) * uFlash * 0.28;',

    '  // Heavy optical lens vignette + subtle crimson dread rim',
    '  float vig = 1.0 - smoothstep(0.24, 0.95, dist * (1.05 + uVignette * 0.45));',
    '  col *= mix(1.0 - uVignette * 0.78, 1.0, vig);',
    '  float dreadRim = smoothstep(0.32, 0.78, dist) * uDread;',
    '  col = mix(col, col * vec3(1.18, 0.62, 0.62) + vec3(0.14, 0.012, 0.018), dreadRim * 0.52);',

    '  // Organic 35mm cinema grain',
    '  float n = hash12(uv * uRes + vec2(fract(uTime * 17.3) * 251.0, fract(uTime * 11.7) * 197.0)) - 0.5;',
    '  col += vec3(n * uGrain);',

    '  gl_FragColor = vec4(clamp(col, 0.0, 1.0), 1.0);',
    '}'
  ].join('\n');

  function create(renderer, opts) {
    opts = opts || {};
    var T = global.THREE;
    if (!T || !renderer) return null;

    var rt = null;
    var postScene = null;
    var postCam = null;
    var mat = null;
    var lastW = 0, lastH = 0;

    try {
      rt = new T.WebGLRenderTarget(1280, 720, {
        minFilter: T.LinearFilter,
        magFilter: T.LinearFilter,
        format: T.RGBAFormat,
        depthBuffer: true,
        stencilBuffer: false
      });
      postScene = new T.Scene();
      postCam = new T.OrthographicCamera(-1, 1, 1, -1, 0, 1);
      mat = new T.ShaderMaterial({
        uniforms: {
          tDiffuse: { value: rt.texture },
          uRes: { value: new T.Vector2(1280, 720) },
          uTime: { value: 0 },
          uBloom: { value: opts.bloom != null ? opts.bloom : 0.72 },
          uVignette: { value: opts.vignette != null ? opts.vignette : 0.65 },
          uGrain: { value: opts.grain != null ? opts.grain : 0.036 },
          uChroma: { value: 0.002 },
          uDread: { value: 0.0 },
          uFlash: { value: 0.0 },
          uContrast: { value: opts.contrast != null ? opts.contrast : 0.34 }
        },
        vertexShader: VERT,
        fragmentShader: FRAG,
        depthTest: false,
        depthWrite: false
      });
      postScene.add(new T.Mesh(new T.PlaneGeometry(2, 2), mat));
    } catch (e) {
      console.warn('Post3D init fallback:', e);
      return null;
    }

    var szVec = new T.Vector2(), firstSetup = null;

    function render(scene, camera, params) {
      params = params || {};
      renderer.getDrawingBufferSize(szVec);
      var w = Math.max(256, Math.round(szVec.x));
      var h = Math.max(256, Math.round(szVec.y));
      if (w !== lastW || h !== lastH) {
        lastW = w; lastH = h;
        rt.setSize(w, h);
        mat.uniforms.uRes.value.set(w, h);
      }

      mat.uniforms.uTime.value = params.time || 0;
      if (params.bloom != null) mat.uniforms.uBloom.value = params.bloom;
      if (params.vignette != null) mat.uniforms.uVignette.value = params.vignette;
      if (params.grain != null) mat.uniforms.uGrain.value = params.grain;
      mat.uniforms.uChroma.value = params.chroma != null ? params.chroma : 0.002;
      const dim = global.NightOptions?.dim || global.NightOptions?.gentle;
      mat.uniforms.uDread.value = (params.dread || 0) * (dim ? .44 : 1);
      mat.uniforms.uFlash.value = Math.min(params.flash || 0, dim ? .07 : .78);
      if(dim) {
        mat.uniforms.uGrain.value *= .5;
        mat.uniforms.uChroma.value = 0;
        mat.uniforms.uBloom.value *= .58;
      }
      if (params.contrast != null) mat.uniforms.uContrast.value = params.contrast;

      renderer.setRenderTarget(rt);
      try {
        // Off-screen materials need the same light list and output color
        // space here as during play. Preparing against the canvas misses both.
        if(firstSetup){renderer.compile(firstSetup,camera,scene);firstSetup=null;}
        renderer.render(scene, camera);
      } finally {
        renderer.setRenderTarget(null);
      }
      renderer.render(postScene, postCam);
    }

    function dispose() {
      rt.dispose();
      postScene.children[0].geometry.dispose();
      mat.dispose();
    }
    return {render: render, dispose: dispose, prepare:function(object){firstSetup=object;}};
  }

  global.Post3D = { create: create };
})(window);
