/* ============================================================================
   shared/hd-stage.js — Native-DPR HD 2.5D + WebGL2 GPU Post-Processing Engine
   Replaces 240x380 CPU getImageData pixel loops with full-viewport crisp HD
   rendering + 60 FPS GPU lighting, bloom, filmic tonemapping, grain & dread.
   Zero dependencies • Works http:// & file:// • Graceful Canvas2D fallback
   ============================================================================ */
(function (global) {
  'use strict';

  var VERT = [
    'attribute vec2 a_pos;',
    'varying vec2 v_uv;',
    'void main() {',
    '  v_uv = a_pos * 0.5 + 0.5;',
    '  v_uv.y = 1.0 - v_uv.y;',
    '  gl_Position = vec4(a_pos, 0.0, 1.0);',
    '}'
  ].join('\n');

  var FRAG = [
    'precision highp float;',
    'varying vec2 v_uv;',
    'uniform sampler2D u_tex;',
    'uniform vec2 u_res;',
    'uniform float u_time;',
    'uniform vec2 u_lightPos;',
    'uniform float u_lightRadius;',
    'uniform float u_lightPower;',
    'uniform vec3 u_lightColor;',
    'uniform float u_ambient;',
    'uniform float u_dread;',
    'uniform float u_chroma;',
    'uniform float u_vignette;',
    'uniform float u_grain;',
    'uniform float u_flash;',
    'uniform float u_dawn;',
    'uniform float u_bloom;',

    'float hash(vec2 p) {',
    '  vec3 p3 = fract(vec3(p.xyx) * 0.1031);',
    '  p3 += dot(p3, p3.yzx + 33.33);',
    '  return fract((p3.x + p3.y) * p3.z);',
    '}',

    'vec3 aces(vec3 x) {',
    '  const float a = 2.51;',
    '  const float b = 0.03;',
    '  const float c = 2.43;',
    '  const float d = 0.59;',
    '  const float e = 0.14;',
    '  return clamp((x * (a * x + b)) / (x * (c * x + d) + e), 0.0, 1.0);',
    '}',

    'void main() {',
    '  vec2 uv = v_uv;',
    '  vec2 aspect = vec2(u_res.x / max(1.0, u_res.y), 1.0);',
    '  vec2 center = uv - 0.5;',
    '  float distC = length(center * aspect);',

    '  // Radial chromatic aberration scaled by dread & screen edge',
    '  float ca = (0.0007 + u_chroma * 0.0065) * (0.35 + distC * 1.1);',
    '  vec2 caDir = center * ca;',
    '  float r = texture2D(u_tex, clamp(uv + caDir, 0.001, 0.999)).r;',
    '  float g = texture2D(u_tex, uv).g;',
    '  float b = texture2D(u_tex, clamp(uv - caDir, 0.001, 0.999)).b;',
    '  vec3 col = vec3(r, g, b);',

    '  // Soft 5-tap warm bloom on bright highlights (bulb, embers, eyes)',
    '  if (u_bloom > 0.01) {',
    '    vec2 px = (2.4 / u_res);',
    '    vec3 bSum = vec3(0.0);',
    '    bSum += max(vec3(0.0), texture2D(u_tex, clamp(uv + vec2(px.x, 0.0), 0.001, 0.999)).rgb - 0.58);',
    '    bSum += max(vec3(0.0), texture2D(u_tex, clamp(uv - vec2(px.x, 0.0), 0.001, 0.999)).rgb - 0.58);',
    '    bSum += max(vec3(0.0), texture2D(u_tex, clamp(uv + vec2(0.0, px.y), 0.001, 0.999)).rgb - 0.58);',
    '    bSum += max(vec3(0.0), texture2D(u_tex, clamp(uv - vec2(0.0, px.y), 0.001, 0.999)).rgb - 0.58);',
    '    bSum += max(vec3(0.0), texture2D(u_tex, clamp(uv + px * 1.8, 0.001, 0.999)).rgb - 0.62);',
    '    bSum += max(vec3(0.0), texture2D(u_tex, clamp(uv - px * 1.8, 0.001, 0.999)).rgb - 0.62);',
    '    col += bSum * (0.24 * u_bloom);',
    '  }',

    '  // Dynamic aspect-correct volumetric light cone / lantern pool',
    '  vec2 dL = (uv - u_lightPos) * aspect;',
    '  float ld = length(dL) / max(0.08, u_lightRadius);',
    '  float inner = smoothstep(1.0, 0.0, ld);',
    '  float core = smoothstep(0.55, 0.0, ld);',
    '  float lightAmt = u_ambient + (inner * inner * 0.85 + core * core * 0.45) * u_lightPower;',
    '  vec3 tint = mix(vec3(0.68, 0.78, 0.90), u_lightColor, clamp(inner * 0.92 + u_dawn * 0.25, 0.0, 1.0));',
    '  col *= lightAmt * tint;',

    '  // Volumetric lantern haze glow right around light source',
    '  col += u_lightColor * (core * core * 0.09 * u_lightPower);',

    '  // Dawn cool-amber atmospheric lift',
    '  col = mix(col, col * vec3(1.05, 1.04, 1.12) + vec3(0.04, 0.05, 0.08), u_dawn * 0.65);',

    '  // Subtle crimson dread rim pulse',
    '  float vig = smoothstep(1.22, 0.28, distC * (0.85 + u_vignette * 0.55));',
    '  col *= mix(1.0 - u_vignette * 0.62, 1.0, vig);',
    '  float rimBlood = smoothstep(0.45, 1.05, distC) * u_dread * (0.22 + 0.08 * sin(u_time * 5.2));',
    '  col += vec3(0.55, 0.04, 0.06) * rimBlood;',

    '  // Camera / lightning flash boost',
    '  col += vec3(1.0, 0.94, 0.86) * u_flash;',

    '  // Filmic ACES tonemap + subtle crisp cinema 35mm grain',
    '  col = aces(col * 1.14);',
    '  float n = (hash(floor(uv * u_res * 0.75) + fract(u_time * 37.3) * 100.0) - 0.5) * u_grain;',
    '  col = clamp(col + n, 0.0, 1.0);',
    '  gl_FragColor = vec4(col, 1.0);',
    '}'
  ].join('\n');

  function compile(gl, type, src) {
    var sh = gl.createShader(type);
    gl.shaderSource(sh, src);
    gl.compileShader(sh);
    if (!gl.getShaderParameter(sh, gl.COMPILE_STATUS)) {
      console.warn('HDStage shader error:', gl.getShaderInfoLog(sh));
      gl.deleteShader(sh);
      return null;
    }
    return sh;
  }

  function create(displayCanvas, opts) {
    opts = opts || {};
    var maxPixels = opts.maxPixels || 1920 * 1080;
    var maxDpr = opts.maxDpr || 2;

    var sceneCanvas = document.createElement('canvas');
    var sctx = sceneCanvas.getContext('2d', { alpha: false });

    // Try WebGL2 / WebGL1 on displayCanvas
    var gl = null;
    var prog = null;
    var tex = null;
    var loc = {};
    var fallbackCtx = null;

    if (!opts.force2D) {
      var glOpts = { alpha: false, antialias: false, depth: false, stencil: false, powerPreference: 'high-performance' };
      gl = displayCanvas.getContext('webgl2', glOpts) || displayCanvas.getContext('webgl', glOpts);
    }

    if (gl) {
      var vs = compile(gl, gl.VERTEX_SHADER, VERT);
      var fs = compile(gl, gl.FRAGMENT_SHADER, FRAG);
      if (vs && fs) {
        prog = gl.createProgram();
        gl.attachShader(prog, vs);
        gl.attachShader(prog, fs);
        gl.linkProgram(prog);
        if (!gl.getProgramParameter(prog, gl.LINK_STATUS)) {
          gl = null;
        }
      } else {
        gl = null;
      }
    }

    if (gl) {
      var buf = gl.createBuffer();
      gl.bindBuffer(gl.ARRAY_BUFFER, buf);
      gl.bufferData(gl.ARRAY_BUFFER, new Float32Array([-1, -1, 1, -1, -1, 1, 1, 1]), gl.STATIC_DRAW);
      var aPos = gl.getAttribLocation(prog, 'a_pos');
      gl.enableVertexAttribArray(aPos);
      gl.vertexAttribPointer(aPos, 2, gl.FLOAT, false, 0, 0);

      tex = gl.createTexture();
      gl.bindTexture(gl.TEXTURE_2D, tex);
      gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_S, gl.CLAMP_TO_EDGE);
      gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE);
      gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, gl.LINEAR);
      gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MAG_FILTER, gl.LINEAR);

      var uNames = [
        'u_tex', 'u_res', 'u_time', 'u_lightPos', 'u_lightRadius', 'u_lightPower',
        'u_lightColor', 'u_ambient', 'u_dread', 'u_chroma', 'u_vignette',
        'u_grain', 'u_flash', 'u_dawn', 'u_bloom'
      ];
      for (var i = 0; i < uNames.length; i++) {
        loc[uNames[i]] = gl.getUniformLocation(prog, uNames[i]);
      }
    } else {
      fallbackCtx = displayCanvas.getContext('2d', { alpha: false });
    }

    var state = {
      cssW: 1280,
      cssH: 720,
      width: 1280,
      height: 720,
      dpr: 1,
      isWebGL: !!gl
    };

    function resize() {
      var rect = displayCanvas.getBoundingClientRect();
      var cw = Math.max(300, Math.round(rect.width || global.innerWidth || 1280));
      var ch = Math.max(240, Math.round(rect.height || global.innerHeight || 720));
      var dpr = Math.min(global.devicePixelRatio || 1, maxDpr);
      var w = Math.round(cw * dpr);
      var h = Math.round(ch * dpr);
      if (w * h > maxPixels) {
        var k = Math.sqrt(maxPixels / (w * h));
        w = Math.round(w * k);
        h = Math.round(h * k);
        dpr = w / cw;
      }
      if (displayCanvas.width !== w || displayCanvas.height !== h) {
        displayCanvas.width = w;
        displayCanvas.height = h;
        sceneCanvas.width = w;
        sceneCanvas.height = h;
      }
      state.cssW = cw;
      state.cssH = ch;
      state.width = w;
      state.height = h;
      state.dpr = dpr;
      sctx.setTransform(dpr, 0, 0, dpr, 0, 0);
      return state;
    }

    resize();

    function present(u) {
      u = u || {};
      if (gl) {
        gl.viewport(0, 0, state.width, state.height);
        gl.useProgram(prog);
        gl.activeTexture(gl.TEXTURE0);
        gl.bindTexture(gl.TEXTURE_2D, tex);
        gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA, gl.RGBA, gl.UNSIGNED_BYTE, sceneCanvas);
        gl.uniform1i(loc.u_tex, 0);
        gl.uniform2f(loc.u_res, state.width, state.height);
        gl.uniform1f(loc.u_time, u.time || 0);
        gl.uniform2f(loc.u_lightPos, u.lightX != null ? u.lightX : 0.5, u.lightY != null ? u.lightY : 0.45);
        gl.uniform1f(loc.u_lightRadius, u.lightRadius != null ? u.lightRadius : 0.72);
        gl.uniform1f(loc.u_lightPower, u.lightPower != null ? u.lightPower : 1.0);
        var lc = u.lightColor || [1.08, 0.90, 0.66];
        gl.uniform3f(loc.u_lightColor, lc[0], lc[1], lc[2]);
        gl.uniform1f(loc.u_ambient, u.ambient != null ? u.ambient : 0.34);
        gl.uniform1f(loc.u_dread, u.dread || 0);
        gl.uniform1f(loc.u_chroma, u.chroma || 0);
        gl.uniform1f(loc.u_vignette, u.vignette != null ? u.vignette : 0.62);
        gl.uniform1f(loc.u_grain, u.grain != null ? u.grain : 0.032);
        gl.uniform1f(loc.u_flash, u.flash || 0);
        gl.uniform1f(loc.u_dawn, u.dawn || 0);
        gl.uniform1f(loc.u_bloom, u.bloom != null ? u.bloom : 0.75);
        gl.drawArrays(gl.TRIANGLE_STRIP, 0, 4);
      } else if (fallbackCtx) {
        fallbackCtx.drawImage(sceneCanvas, 0, 0);
      }
    }

    return {
      resize: resize,
      get2D: function () { return sctx; },
      getSceneCanvas: function () { return sceneCanvas; },
      present: present,
      info: state
    };
  }

  global.HDStage = { create: create };
})(window);
