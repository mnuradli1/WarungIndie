/* ============================================================================
   shared/horror-mic.js — Opt-In Mobile Microphone Terror Sensor
   100% Opt-In • Auto-Calibrates Ambient Floor • Graceful Fallback if Denied
   Exposes window.HorrorMic
   ============================================================================ */
(function (global) {
  'use strict';

  function createMicSensor() {
    var stream = null;
    var ac = null;
    var analyser = null;
    var timeData = null;
    var enabled = false;
    var calibratedFloor = 0.025;
    var calibSamples = 0;
    var currentLevel = 0;
    var spikeCooldown = 0;
    var lastStatus = 'off'; // 'off' | 'active' | 'denied' | 'unsupported'

    function isSupported() {
      return !!(navigator.mediaDevices && navigator.mediaDevices.getUserMedia);
    }

    function enable() {
      if (enabled) return Promise.resolve({ ok: true, status: 'active' });
      if (!isSupported()) {
        lastStatus = 'unsupported';
        return Promise.resolve({ ok: false, status: 'unsupported' });
      }
      return navigator.mediaDevices.getUserMedia({
        audio: { echoCancellation: true, noiseSuppression: false, autoGainControl: false }
      }).then(function (s) {
        stream = s;
        var AC = global.AudioContext || global.webkitAudioContext;
        ac = new AC();
        var src = ac.createMediaStreamSource(stream);
        analyser = ac.createAnalyser();
        analyser.fftSize = 256;
        analyser.smoothingTimeConstant = 0.45;
        src.connect(analyser);
        timeData = new Uint8Array(analyser.fftSize);
        enabled = true;
        calibratedFloor = 0.025;
        calibSamples = 0;
        lastStatus = 'active';
        return { ok: true, status: 'active' };
      }).catch(function () {
        lastStatus = 'denied';
        enabled = false;
        return { ok: false, status: 'denied' };
      });
    }

    function disable() {
      enabled = false;
      currentLevel = 0;
      lastStatus = 'off';
      if (stream) {
        try { stream.getTracks().forEach(function (t) { t.stop(); }); } catch (e) {}
        stream = null;
      }
      if (ac) {
        try { ac.close(); } catch (e) {}
        ac = null;
      }
      analyser = null;
      timeData = null;
    }

    /**
     * Call once per frame with dt (sec).
     * Returns { level: 0..1, spiked: boolean }
     */
    function sample(dt) {
      if (!enabled || !analyser || !timeData) {
        return { level: 0, spiked: false };
      }
      var d = Math.min(dt || 0.016, 0.05);
      if (spikeCooldown > 0) spikeCooldown -= d;

      analyser.getByteTimeDomainData(timeData);
      var sumSq = 0;
      for (var i = 0; i < timeData.length; i++) {
        var v = (timeData[i] - 128) / 128;
        sumSq += v * v;
      }
      var rms = Math.sqrt(sumSq / timeData.length);

      // Auto-calibrate ambient room noise floor during first ~60 frames
      if (calibSamples < 60) {
        calibSamples++;
        calibratedFloor = calibratedFloor * 0.92 + rms * 0.08;
      } else {
        // Slowly adapt floor downward/gently upward
        calibratedFloor = calibratedFloor * 0.996 + Math.min(rms, calibratedFloor * 1.4) * 0.004;
      }

      var threshold = Math.max(0.048, calibratedFloor * 2.6 + 0.028);
      var excess = Math.max(0, rms - calibratedFloor);
      var norm = Math.min(1, excess / Math.max(0.06, threshold * 1.6));
      currentLevel = currentLevel * 0.55 + norm * 0.45;

      var spiked = false;
      if (rms > threshold && spikeCooldown <= 0) {
        spiked = true;
        spikeCooldown = 0.85;
      }
      return { level: currentLevel, spiked: spiked };
    }

    return {
      isSupported: isSupported,
      enable: enable,
      disable: disable,
      sample: sample,
      isEnabled: function () { return enabled; },
      getLevel: function () { return currentLevel; },
      getStatus: function () { return lastStatus; }
    };
  }

  global.HorrorMic = {
    create: createMicSensor
  };
})(window);
