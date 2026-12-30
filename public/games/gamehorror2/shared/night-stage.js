// One GL surface per stage. The original 2D canvas remains the game's input
// plane and the fallback renderer, even if the graphics context dies mid-run.
(function (global) {
  'use strict';
  const doc = global.document, html = doc.documentElement;
  const requested = new URLSearchParams(location.search).get('fps') || (() => {
    try { return localStorage.getItem('malam.quality'); } catch (_) { return ''; }
  })() || 'auto';
  const quality = requested === 'detail' ? 'detail' : 'auto';
  const reduced = global.matchMedia?.('(prefers-reduced-motion: reduce)');
  const handheld = global.matchMedia?.('(pointer: coarse)');
  const stages = new Set();
  const sources = new WeakMap();
  let disabled = requested === 'eco' || !global.THREE;
  let current;
  const rules = doc.createElement('style');
  rules.textContent =
    'html[data-night-stage=live] body.night-wide [data-room-side],' +
    'html[data-night-stage=live] body.night-wide [data-room-rig],' +
    'canvas[data-night-3d][hidden]{display:none!important}';
  doc.head.append(rules);

  function disposeScene(scene) {
    if (!scene || !scene.traverse) return;
    const resources = new Set();
    function addTexture(v) { if (v?.isTexture) resources.add(v); }
    addTexture(scene.background); addTexture(scene.environment);
    scene.traverse(obj => {
      if (obj.isInstancedMesh || obj.isLight && obj.dispose) resources.add(obj);
      if (obj.geometry) resources.add(obj.geometry);
      if (!obj.material) return;
      for (const mat of [].concat(obj.material)) {
        if (resources.has(mat)) continue;
        resources.add(mat);
        Object.values(mat).forEach(addTexture);
        if (mat.uniforms) for (const u of Object.values(mat.uniforms)) addTexture(u?.value);
      }
    });
    for (const v of resources) v?.dispose?.();
  }

  // Collapse repeated opaque hardware (slats, bars, floor tiles) into one
  // draw per material and primitive. Never bake animated or skinned actors.
  function batch(root) {
    const T = global.THREE;
    if (!T?.InstancedMesh || !root) return 0;
    const groups = new Map();
    root.updateWorldMatrix(true, true);
    const inv = new T.Matrix4().copy(root.matrixWorld).invert();
    root.traverseVisible(obj => {
      if (obj === root || !obj.isMesh || obj.isSkinnedMesh || obj.isInstancedMesh ||
          obj.morphTargetInfluences || obj.userData?.dynamic || !obj.geometry ||
          !obj.material || Array.isArray(obj.material) || obj.material.transparent ||
          obj.matrixWorld.determinant() <= 0) return;
      const k = [obj.geometry.id, obj.material.id, obj.castShadow, obj.receiveShadow,
        obj.renderOrder, obj.layers.mask].join(':');
      if (!groups.has(k)) groups.set(k, []);
      groups.get(k).push(obj);
    });
    let count = 0;
    const m = new T.Matrix4();
    for (const group of groups.values()) {
      if (group.length < 2 || group.some(o => o.children.length)) continue;
      const first = group[0];
      const mesh = new T.InstancedMesh(first.geometry, first.material, group.length);
      mesh.castShadow = first.castShadow;
      mesh.receiveShadow = first.receiveShadow;
      mesh.renderOrder = first.renderOrder;
      mesh.layers.mask = first.layers.mask;
      group.forEach((src, i) => {
        mesh.setMatrixAt(i, m.multiplyMatrices(inv, src.matrixWorld));
        src.removeFromParent();
      });
      mesh.computeBoundingSphere();
      root.add(mesh);
      count += group.length - 1;
    }
    return count;
  }

  function qualityLimit(frame, scale) {
    const mobile = handheld?.matches || navigator.deviceMemory <= 4;
    const max = quality === 'detail' ? (mobile ? 1400000 : 2260000) : (mobile ? 790000 : 1330000);
    const dpr = Math.min(global.devicePixelRatio || 1, quality === 'detail' ? 2 : 1.55);
    const {cssWidth: w, cssHeight: h} = frame;
    const density = Math.min(dpr, Math.sqrt(max / (w * h)), 2560 / Math.max(w, h)) * scale;
    frame.width = Math.max(1, Math.round(w * density));
    frame.height = Math.max(1, Math.round(h * density));
    frame.aspect = w / h;
  }

  function create(spec) {
    let canvas, renderer, world, gl, anchor, resize, watch;
    let last = 0, dirty = true, failed = false, closed = false;
    let slow = 0, fast = 0, tier = 0, visible = false;
    let samples = 0, late = 0, lag = 0, recovery = 350;
    const scales = [1, .90, .77, .59];
    const frame = {width: 0, height: 0, cssWidth: 0, cssHeight: 0,
      aspect: 1, quality, time: 0, dt: 0, reducedMotion: false, lowFlash: false};
    function invalidate() { dirty = true; }
    function init() {
      if (disabled || failed || closed) return false;
      if (world) return true;
      canvas = doc.createElement('canvas');
      canvas.setAttribute('aria-hidden', 'true');
      canvas.setAttribute('data-night-3d','');
      canvas.hidden = true;
      const attrs = {
        alpha: !!spec.alpha, antialias: spec.antialias ?? (!handheld?.matches || quality === 'detail'),
        stencil: false, depth: true, powerPreference: 'default',
        // WarungIndie's photo command runs in another animation frame.
        // Retain the last public frame instead of forcing CPU readback every tick.
        preserveDrawingBuffer: true, premultipliedAlpha: true
      };
      gl = canvas.getContext('webgl2', attrs) || canvas.getContext('webgl', attrs);
      if (!gl) {
        disabled = true;
        html.dataset.nightFallback = 'webgl';
        return false;
      }
      canvas.addEventListener('webglcontextlost', lost);
      renderer = new global.THREE.WebGLRenderer({canvas, context: gl, ...attrs});
      renderer.setPixelRatio(1);
      renderer.debug.onShaderError = () => { throw new Error('Shader failed to link'); };
      world = spec.build({THREE: global.THREE, renderer, canvas, quality});
      if (!world?.render) throw new TypeError('Stage requires render()');
      return true;
    }
    function lost(event) {
      event.preventDefault();
      // Do not retry a failing context on each draw. All gameplay stays live.
      failed = true;
      html.dataset.nightFallback = 'lost';
      hide();
    }
    function hide() {
      if (canvas && !canvas.hidden) canvas.hidden = true;
      if (current === api) {
        current = null;
        html.removeAttribute('data-night-stage');
      }
      visible = false;
      last = 0;
    }
    function bind(source) {
      if (anchor === source && source.nextElementSibling === canvas) return;
      if (anchor) sources.delete(anchor);
      anchor = source;
      source.after(canvas);
      sources.set(source, api);
      if (global.ResizeObserver) {
        resize ||= new ResizeObserver(invalidate);
        resize.disconnect();
        resize.observe(source);
        if (source.parentElement) resize.observe(source.parentElement);
      }
      watch ||= new MutationObserver(invalidate);
      watch.disconnect();
      watch.observe(source, {attributes:true, attributeFilter:['style','hidden','class']});
      global.addEventListener('resize', invalidate);
      dirty = true;
    }
    function place() {
      const w = anchor.clientWidth, h = anchor.clientHeight;
      if (!w || !h) return false;
      const css = getComputedStyle(anchor);
      frame.cssWidth = w;
      frame.cssHeight = h;
      const props = {
        position: css.position === 'fixed' ? 'fixed' : 'absolute',
        left: (anchor.offsetLeft + anchor.clientLeft) + 'px', top: (anchor.offsetTop + anchor.clientTop) + 'px',
        right:'auto',bottom:'auto',margin:'0',padding:'0',border:'0',
        width:w+'px',height:h+'px','max-width':'none','max-height':'none','min-width':'0','min-height':'0',
        'pointer-events':'none','touch-action':'auto','object-fit':'fill','image-rendering':'auto',
        'z-index':css.zIndex,'transform-origin':css.transformOrigin,transform:css.transform,
        'border-radius':css.borderRadius,'clip-path':css.clipPath,visibility:css.visibility,
        opacity:css.opacity,'mix-blend-mode':css.mixBlendMode,filter:css.filter
      };
      for (const k in props) {
        if (canvas.style.getPropertyValue(k)!==props[k]) canvas.style.setProperty(k,props[k],'important');
      }
      dirty = false;
      return true;
    }
    function render(state, cadenceHz) {
      const now = performance.now();
      const gap = last ? now - last : 0;
      last = now;
      frame.dt = Math.min(.09, Math.max(0, gap / 1000));
      if (!doc.hidden && !global.Malam?.paused) frame.time += frame.dt;
      const opt = global.NightOptions;
      frame.reducedMotion = !!(opt?.gentle || opt?.still || reduced?.matches);
      frame.lowFlash = !!(opt?.dim || opt?.gentle);
      if (requested !== 'full' && global.Malam?.active && !global.Malam.paused && gap > 0 && gap < 175) {
        // In-world monitors and locked phone screens can redraw much less
        // frequently than the player input loop. Respect their own cadence.
        const hz = Number.isFinite(cadenceHz) && cadenceHz>0 ? Math.min(60,cadenceHz) : 60;
        const interval = 1000 / Math.min(hz,global.Malam.fps===30?30:60);
        const budget = Math.max(27, interval+12.75);
        const skipped = gap > budget || global.Malam.lowResolution;
        // A missed refresh every fifth frame feels uneven but never
        // produces a long run of slow frames. Count both patterns.
        slow = skipped ? slow + 1 : Math.max(0, slow - 1);
        samples++;
        late += skipped ? 1 : 0;
        // GPU-bound drawing can run steadily at e.g. 19 ms, which slips
        // past vsync without producing a single 27 ms callback.
        lag += Math.min(1.85, gap / interval) - 1;
        fast = gap < Math.max(20,interval+4.25) && !global.Malam.lowResolution ? fast + 1 : 0;
        if (slow > 11 || (samples >= 42 && (late >= 5 || lag > 3.8))) {
          tier = Math.min(scales.length - 1, tier + (slow > 11 ? 2 : 1));
          slow = fast = samples = late = lag = 0;
        } else if (fast >= recovery && tier > 0) {
          tier--;
          // Allow the new drawing buffer to settle before trying a
          // higher density again. Never change the input plane or HUD.
          recovery = Math.min(1800, recovery * 2);
          slow = fast = samples = late = lag = 0;
        } else if (samples >= 42) {
          samples = late = lag = 0;
        }
      }
      qualityLimit(frame, scales[tier]);
      if (canvas.width !== frame.width || canvas.height !== frame.height) {
        renderer.setSize(frame.width, frame.height, false);
      }
      if (gl.isContextLost()) {
        failed = true;
        html.dataset.nightFallback = 'lost';
        return false;
      }
      return world.render(state, frame) !== false && !failed;
    }
    function reject(error) {
      failed = true;
      html.dataset.nightFallback = 'renderer';
      hide();
      console.warn('NightStage: switching to Canvas 2D.', error);
      return false;
    }
    function present(source, state, cadenceHz) {
      if (!source?.parentElement || !source.isConnected || disabled || failed || closed) return false;
      try {
        if (!init()) return false;
        if (current !== api) {
          current?.hide();
          current = api;
          html.dataset.nightStage = 'live';
          dirty = true;
        }
        bind(source);
        if (dirty && !place() || !render(state,cadenceHz)) {hide(); return false;}
        if (!visible) {
          canvas.hidden = false;
          visible = true;
        }
        return true;
      } catch (e) { return reject(e); }
    }
    function paint(ctx, state, x = 0, y = 0, w, h, cadenceHz) {
      if (!ctx || disabled || failed || closed) return false;
      try {
        if (!init()) return false;
        if (visible) hide();
        const matrix = ctx.getTransform();
        const dx = Math.hypot(matrix.a, matrix.b) || 1, dy = Math.hypot(matrix.c, matrix.d) || 1;
        w ??= ctx.canvas.width / dx;
        h ??= ctx.canvas.height / dy;
        frame.cssWidth = Math.max(1, Math.round(w*dx));
        frame.cssHeight = Math.max(1, Math.round(h*dy));
        if (!render(state,cadenceHz)) return false;
        ctx.drawImage(canvas, x, y, w, h);
        return true;
      } catch (e) { return reject(e); }
    }
    function dispose() {
      if (closed) return;
      closed = true;
      hide();
      resize?.disconnect();
      watch?.disconnect();
      global.removeEventListener('resize', invalidate);
      if (anchor) sources.delete(anchor);
      canvas?.removeEventListener('webglcontextlost', lost);
      canvas?.remove();
      stages.delete(api);
      try { world?.dispose?.(); } finally {
        disposeScene(world?.scene);
        renderer?.dispose();
      }
    }
    const api = {present, paint, hide, dispose, invalidate,
      get live() {return visible && current === api && !failed;},
      get surface() {return api.live ? canvas : null;},
      get available() {return !disabled && !failed && !closed;}
    };
    stages.add(api);
    return api;
  }
  global.addEventListener('pagehide', event => {
    if (!event.persisted) for (const stage of stages) stage.dispose();
  });
  global.NightStage = {
    create, batch, disposeScene,
    hide() {current?.hide();},
    publicSurface(source) {return sources.get(source)?.surface || source;},
    get available() {return !disabled;}, quality
  };
})(window);
