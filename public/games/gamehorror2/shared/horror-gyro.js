/* ============================================================================
   shared/horror-gyro.js — Opt-In Mobile Gyroscope Look (DeviceOrientationEvent)
   iOS 13+ requestPermission() safe • Auto-Center Calibration • Smooth Low-Pass
   Zero external dependencies • Clean desktop/iframe fallback
   Exposes window.HorrorGyro
   ============================================================================ */
(function (global) {
  'use strict';

  function clamp(v, lo, hi) {
    return v < lo ? lo : v > hi ? hi : v;
  }

  function createGyroSensor(opts) {
    var o = opts || {};
    var maxDeg = o.maxDeg || 34;       // degrees of tilt for full -1..+1 pan
    var deadzoneDeg = o.deadzone || 1.6;
    var smooth = o.smooth || 0.22;

    var enabled = false;
    var status = 'off'; // 'off' | 'active' | 'denied' | 'unsupported'
    var baseGamma = null;
    var baseBeta = null;
    var rawGamma = 0;
    var rawBeta = 0;
    var normX = 0;      // smoothed -1..+1 horizontal look
    var normY = 0;      // smoothed -1..+1 vertical tilt
    var deltaX = 0;     // per-frame change for continuous turning (2.5D FPS)
    var prevGamma = null;
    var hasEvent = false;

    function isSupported() {
      return typeof global.DeviceOrientationEvent !== 'undefined';
    }

    function onOrientation(ev) {
      if (!enabled) return;
      if (ev.gamma === null || ev.gamma === undefined) return;
      hasEvent = true;
      var g = ev.gamma; // left-right tilt (-90..90) in portrait
      var b = ev.beta === null || ev.beta === undefined ? 45 : ev.beta;

      if (baseGamma === null) {
        baseGamma = g;
        baseBeta = b;
        prevGamma = g;
      }

      rawGamma = g;
      rawBeta = b;

      var dg = g - baseGamma;
      if (Math.abs(dg) < deadzoneDeg) dg = 0;
      else dg = dg > 0 ? dg - deadzoneDeg : dg + deadzoneDeg;

      var db = b - baseBeta;
      if (Math.abs(db) < deadzoneDeg) db = 0;

      var targetX = clamp(dg / maxDeg, -1, 1);
      var targetY = clamp(db / maxDeg, -1, 1);

      normX = normX + (targetX - normX) * smooth;
      normY = normY + (targetY - normY) * smooth;

      var step = g - prevGamma;
      if (Math.abs(step) > 45) step = 0; // ignore wrap glitch
      deltaX += step;
      prevGamma = g;
    }

    function enable() {
      if (enabled) return Promise.resolve({ ok: true, status: 'active' });
      if (!isSupported()) {
        status = 'unsupported';
        return Promise.resolve({ ok: false, status: 'unsupported' });
      }
      var req = global.DeviceOrientationEvent.requestPermission;
      if (typeof req === 'function') {
        return req.call(global.DeviceOrientationEvent).then(function (res) {
          if (res === 'granted') {
            enabled = true;
            baseGamma = null;
            prevGamma = null;
            status = 'active';
            global.addEventListener('deviceorientation', onOrientation);
            return { ok: true, status: 'active' };
          }
          status = 'denied';
          return { ok: false, status: 'denied' };
        }).catch(function () {
          status = 'denied';
          return { ok: false, status: 'denied' };
        });
      }
      // Android / non-iOS browsers
      enabled = true;
      baseGamma = null;
      prevGamma = null;
      status = 'active';
      global.addEventListener('deviceorientation', onOrientation);
      return Promise.resolve({ ok: true, status: 'active' });
    }

    function disable() {
      enabled = false;
      hasEvent = false;
      status = 'off';
      normX = 0;
      normY = 0;
      deltaX = 0;
      global.removeEventListener('deviceorientation', onOrientation);
    }

    function recenter() {
      if (!enabled || !hasEvent) return;
      baseGamma = rawGamma;
      baseBeta = rawBeta;
      prevGamma = rawGamma;
      normX = 0;
      normY = 0;
      deltaX = 0;
    }

    function consumeDeltaX() {
      var d = deltaX;
      deltaX = 0;
      return d;
    }

    return {
      isSupported: isSupported,
      enable: enable,
      disable: disable,
      recenter: recenter,
      isEnabled: function () { return enabled; },
      hasSignal: function () { return enabled && hasEvent; },
      getStatus: function () { return status; },
      getNormX: function () { return normX; },
      getNormY: function () { return normY; },
      consumeDeltaX: consumeDeltaX
    };
  }

  global.HorrorGyro = {
    create: createGyroSensor
  };
})(window);
