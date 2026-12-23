/* HP HILANG: KAMAR NO. 7 - Web Audio Engine */
/* ==========================================================================
HP HILANG: KAMAR NO. 7 — Procedural Web Audio Engine (Zero External Files)
========================================================================== */
(function () {
'use strict';
const PELOG_HZ = [261.6, 287.0, 315.5, 408.0, 442.5, 520.0, 568.0];
const MUTE_KEY = 'hp_hilang_k07_muted';
class HorrorAudioEngine {
constructor() {
this.ctx = null;
this.master = null;
this.noiseBuf = null;
this.muted = false;
try { this.muted = localStorage.getItem(MUTE_KEY) === '1'; } catch (_) {}
this.started = false;
this.droneOsc1 = null;
this.droneOsc2 = null;
this.droneGain = null;
this.rainGain = null;
this.tension = 0.1;
this.cricketsOn = true;
this.cricketTimer = null;
this.heartTimer = null;
this.ringTimer = null;
this.voiceLevel = 0; // exposed for live waveform canvas
this.pro = null;
}
attachPro(proEngine) {
this.pro = proEngine || null;
if (this.pro) {
this.pro.setMuted(this.muted);
if (this.ctx) this.pro.ensure(this.ctx);
}
}
init() {
if (this.started && this.ctx) {
if (this.ctx.state === 'suspended') this.ctx.resume();
if (this.pro) {
this.pro.ensure(this.ctx);
this.pro.setMuted(this.muted);
}
return;
}
const AC = window.AudioContext || window.webkitAudioContext;
if (!AC) return;
this.ctx = new AC();
this.master = this.ctx.createGain();
this.master.gain.value = this.muted ? 0 : 0.85;
this.master.connect(this.ctx.destination);
this.noiseBuf = this._createNoiseBuffer(2.0);
this._startAmbience();
this._scheduleCricket();
this._scheduleHeartbeat();
if (this.pro) {
this.pro.ensure(this.ctx);
this.pro.setMuted(this.muted);
}
this.started = true;
}
_createNoiseBuffer(seconds) {
const rate = this.ctx.sampleRate;
const len = Math.floor(rate * seconds);
const buf = this.ctx.createBuffer(1, len, rate);
const data = buf.getChannelData(0);
let b0 = 0, b1 = 0, b2 = 0;
for (let i = 0; i < len; i++) {
const white = Math.random() * 2 - 1;
b0 = 0.997 * b0 + white * 0.029;
b1 = 0.985 * b1 + white * 0.032;
b2 = 0.950 * b2 + white * 0.048;
data[i] = Math.max(-1, Math.min(1, (b0 + b1 + b2 + white * 0.35)));
}
return buf;
}
_createPanner(panVal) {
if (typeof this.ctx.createStereoPanner === 'function') {
const p = this.ctx.createStereoPanner();
p.pan.value = Math.max(-1, Math.min(1, panVal || 0));
return p;
}
return this.ctx.createGain();
}
_startAmbience() {
const droneFilter = this.ctx.createBiquadFilter();
droneFilter.type = 'lowpass';
droneFilter.frequency.value = 115;
this.droneGain = this.ctx.createGain();
this.droneGain.gain.value = 0.05;
this.droneOsc1 = this.ctx.createOscillator();
this.droneOsc1.type = 'sine';
this.droneOsc1.frequency.value = 44;
this.droneOsc2 = this.ctx.createOscillator();
this.droneOsc2.type = 'triangle';
this.droneOsc2.frequency.value = 46.4;
this.droneOsc1.connect(droneFilter);
this.droneOsc2.connect(droneFilter);
droneFilter.connect(this.droneGain);
this.droneGain.connect(this.master);
this.droneOsc1.start();
this.droneOsc2.start();
const rainSrc = this.ctx.createBufferSource();
rainSrc.buffer = this.noiseBuf;
rainSrc.loop = true;
const rainFilter = this.ctx.createBiquadFilter();
rainFilter.type = 'bandpass';
rainFilter.frequency.value = 820;
rainFilter.Q.value = 0.6;
this.rainGain = this.ctx.createGain();
this.rainGain.gain.value = 0.032;
rainSrc.connect(rainFilter);
rainFilter.connect(this.rainGain);
this.rainGain.connect(this.master);
rainSrc.start();
}
toggleMute() {
this.muted = !this.muted;
try { localStorage.setItem(MUTE_KEY, this.muted ? '1' : '0'); } catch (_) {}
if (this.master && this.ctx) {
this.master.gain.setTargetAtTime(this.muted ? 0 : 0.85, this.ctx.currentTime, 0.04);
}
if (this.pro) {
this.pro.setMuted(this.muted);
}
return this.muted;
}
setTension(val) {
this.tension = Math.max(0, Math.min(1, val));
if (!this.ctx || !this.droneGain) return;
const now = this.ctx.currentTime;
const targetDrone = 0.04 + this.tension * 0.16;
this.droneGain.gain.setTargetAtTime(targetDrone, now, 0.35);
if (this.rainGain) {
this.rainGain.gain.setTargetAtTime(this.cricketsOn ? 0.032 : 0.012, now, 0.25);
}
}
setCrickets(enabled) {
this.cricketsOn = !!enabled;
if (this.ctx && this.rainGain) {
this.rainGain.gain.setTargetAtTime(this.cricketsOn ? 0.032 : 0.01, this.ctx.currentTime, 0.18);
}
}
_scheduleCricket() {
clearTimeout(this.cricketTimer);
const nextMs = 1100 + Math.random() * 1700;
this.cricketTimer = setTimeout(() => {
if (this.ctx && this.ctx.state === 'running' && this.cricketsOn && !this.muted) {
this._playCricketChirp();
}
this._scheduleCricket();
}, nextMs);
}
_playCricketChirp() {
const now = this.ctx.currentTime;
const pulses = 3 + Math.floor(Math.random() * 3);
const pan = (Math.random() * 1.6) - 0.8;
const panner = this._createPanner(pan);
panner.connect(this.master);
for (let i = 0; i < pulses; i++) {
const t = now + i * 0.065;
const osc = this.ctx.createOscillator();
const g = this.ctx.createGain();
osc.type = 'sine';
osc.frequency.setValueAtTime(4250 + Math.random() * 180, t);
g.gain.setValueAtTime(0.0001, t);
g.gain.linearRampToValueAtTime(0.014, t + 0.012);
g.gain.exponentialRampToValueAtTime(0.0001, t + 0.05);
osc.connect(g);
g.connect(panner);
osc.start(t);
osc.stop(t + 0.055);
}
}
_scheduleHeartbeat() {
clearTimeout(this.heartTimer);
const interval = Math.max(430, 1250 - this.tension * 760);
this.heartTimer = setTimeout(() => {
if (this.ctx && this.ctx.state === 'running' && this.tension > 0.25 && !this.muted) {
this.playHeartbeat(0.08 + this.tension * 0.26);
}
this._scheduleHeartbeat();
}, interval);
}
playHeartbeat(vol = 0.22) {
if (!this.ctx) return;
const now = this.ctx.currentTime;
const beat = (offset, freq, amp) => {
const osc = this.ctx.createOscillator();
const g = this.ctx.createGain();
osc.type = 'sine';
osc.frequency.setValueAtTime(freq, now + offset);
osc.frequency.exponentialRampToValueAtTime(28, now + offset + 0.14);
g.gain.setValueAtTime(0.001, now + offset);
g.gain.linearRampToValueAtTime(amp, now + offset + 0.02);
g.gain.exponentialRampToValueAtTime(0.0008, now + offset + 0.17);
osc.connect(g);
g.connect(this.master);
osc.start(now + offset);
osc.stop(now + offset + 0.18);
};
beat(0, 68, vol);
beat(0.18, 56, vol * 0.72);
}
playClick(pitch = 680) {
if (!this.ctx) return;
const now = this.ctx.currentTime;
const osc = this.ctx.createOscillator();
const g = this.ctx.createGain();
osc.type = 'triangle';
osc.frequency.setValueAtTime(pitch, now);
osc.frequency.exponentialRampToValueAtTime(220, now + 0.03);
g.gain.setValueAtTime(0.07, now);
g.gain.exponentialRampToValueAtTime(0.001, now + 0.035);
osc.connect(g);
g.connect(this.master);
osc.start(now);
osc.stop(now + 0.04);
}
playPinKey(digit) {
const base = 420 + (Number(digit) || 0) * 42;
this.playClick(base);
}
playError() {
if (!this.ctx) return;
const now = this.ctx.currentTime;
const osc = this.ctx.createOscillator();
const g = this.ctx.createGain();
osc.type = 'sawtooth';
osc.frequency.setValueAtTime(155, now);
osc.frequency.setValueAtTime(128, now + 0.09);
g.gain.setValueAtTime(0.12, now);
g.gain.exponentialRampToValueAtTime(0.001, now + 0.22);
osc.connect(g);
g.connect(this.master);
osc.start(now);
osc.stop(now + 0.24);
}
playUnlock() {
if (!this.ctx) return;
const now = this.ctx.currentTime;
[523.25, 659.25, 783.99].forEach((hz, idx) => {
const t = now + idx * 0.065;
const osc = this.ctx.createOscillator();
const g = this.ctx.createGain();
osc.type = 'sine';
osc.frequency.setValueAtTime(hz, t);
g.gain.setValueAtTime(0.09, t);
g.gain.exponentialRampToValueAtTime(0.001, t + 0.22);
osc.connect(g);
g.connect(this.master);
osc.start(t);
osc.stop(t + 0.24);
});
}
playNotif(distorted = false) {
if (!this.ctx) return;
const now = this.ctx.currentTime;
const notes = distorted ? [610, 448] : [740, 988];
notes.forEach((hz, i) => {
const t = now + i * 0.095;
const osc = this.ctx.createOscillator();
const g = this.ctx.createGain();
osc.type = distorted ? 'sawtooth' : 'sine';
osc.frequency.setValueAtTime(hz, t);
if (distorted) {
osc.frequency.exponentialRampToValueAtTime(hz * 0.72, t + 0.28);
}
g.gain.setValueAtTime(distorted ? 0.11 : 0.1, t);
g.gain.exponentialRampToValueAtTime(0.001, t + (distorted ? 0.3 : 0.22));
osc.connect(g);
g.connect(this.master);
osc.start(t);
osc.stop(t + 0.32);
});
}
startRingtone() {
this.stopRingtone();
const playPhrase = () => {
if (!this.ctx) return;
const now = this.ctx.currentTime;
const seq = [587, 523, 466, 392, 466, 370];
seq.forEach((hz, i) => {
const t = now + i * 0.16;
const osc = this.ctx.createOscillator();
const g = this.ctx.createGain();
osc.type = 'triangle';
osc.frequency.setValueAtTime(hz, t);
osc.frequency.linearRampToValueAtTime(hz * 0.96, t + 0.14);
g.gain.setValueAtTime(0.14, t);
g.gain.exponentialRampToValueAtTime(0.001, t + 0.15);
osc.connect(g);
g.connect(this.master);
osc.start(t);
osc.stop(t + 0.16);
});
this.vibrate([320, 140, 320], 'light');
};
playPhrase();
this.ringTimer = setInterval(playPhrase, 2100);
}
stopRingtone() {
if (this.ringTimer) {
clearInterval(this.ringTimer);
this.ringTimer = null;
}
}
playKnock(pan = 0, count = 3, gap = 0.28) {
if (!this.ctx) return;
const now = this.ctx.currentTime;
const panner = this._createPanner(pan);
panner.connect(this.master);
for (let i = 0; i < count; i++) {
const t = now + i * gap + (Math.random() * 0.02);
const osc = this.ctx.createOscillator();
const og = this.ctx.createGain();
osc.type = 'triangle';
osc.frequency.setValueAtTime(165 + Math.random() * 25, t);
osc.frequency.exponentialRampToValueAtTime(62, t + 0.08);
og.gain.setValueAtTime(0.42, t);
og.gain.exponentialRampToValueAtTime(0.001, t + 0.095);
osc.connect(og);
og.connect(panner);
osc.start(t);
osc.stop(t + 0.11);
const ns = this.ctx.createBufferSource();
ns.buffer = this.noiseBuf;
const bp = this.ctx.createBiquadFilter();
bp.type = 'bandpass';
bp.frequency.value = 740;
bp.Q.value = 2.4;
const ng = this.ctx.createGain();
ng.gain.setValueAtTime(0.28, t);
ng.gain.exponentialRampToValueAtTime(0.001, t + 0.05);
ns.connect(bp);
bp.connect(ng);
ng.connect(panner);
ns.start(t);
ns.stop(t + 0.06);
}
this.voiceLevel = 0.9;
}
playFootstep(pan = 0, vol = 0.22) {
if (!this.ctx) return;
const now = this.ctx.currentTime;
const panner = this._createPanner(pan);
panner.connect(this.master);
const ns = this.ctx.createBufferSource();
ns.buffer = this.noiseBuf;
const lp = this.ctx.createBiquadFilter();
lp.type = 'lowpass';
lp.frequency.value = 340;
const g = this.ctx.createGain();
g.gain.setValueAtTime(vol, now);
g.gain.exponentialRampToValueAtTime(0.001, now + 0.13);
ns.connect(lp);
lp.connect(g);
g.connect(panner);
ns.start(now);
ns.stop(now + 0.15);
this.voiceLevel = Math.max(this.voiceLevel, 0.55);
}
playWhisper(pan = 0, duration = 1.1) {
if (!this.ctx) return;
const now = this.ctx.currentTime;
const panner = this._createPanner(pan);
panner.connect(this.master);
const ns = this.ctx.createBufferSource();
ns.buffer = this.noiseBuf;
ns.loop = true;
const bp = this.ctx.createBiquadFilter();
bp.type = 'bandpass';
bp.frequency.setValueAtTime(1400, now);
bp.frequency.linearRampToValueAtTime(2200, now + duration * 0.45);
bp.frequency.linearRampToValueAtTime(1100, now + duration);
bp.Q.value = 5.5;
const g = this.ctx.createGain();
g.gain.setValueAtTime(0.001, now);
g.gain.linearRampToValueAtTime(0.18, now + duration * 0.25);
g.gain.exponentialRampToValueAtTime(0.001, now + duration);
ns.connect(bp);
bp.connect(g);
g.connect(panner);
ns.start(now);
ns.stop(now + duration + 0.05);
this.voiceLevel = 0.72;
}
playPelog(noteIdx = 0, pan = 0, vol = 0.14) {
if (!this.ctx) return;
const now = this.ctx.currentTime;
const base = PELOG_HZ[noteIdx % PELOG_HZ.length] * (0.985 + Math.random() * 0.025);
const panner = this._createPanner(pan);
panner.connect(this.master);
const carrier = this.ctx.createOscillator();
const mod = this.ctx.createOscillator();
const modGain = this.ctx.createGain();
const env = this.ctx.createGain();
carrier.type = 'sine';
carrier.frequency.setValueAtTime(base, now);
mod.type = 'sine';
mod.frequency.setValueAtTime(base * 2.76, now);
modGain.gain.setValueAtTime(base * 0.9, now);
modGain.gain.exponentialRampToValueAtTime(1, now + 0.45);
env.gain.setValueAtTime(0.001, now);
env.gain.linearRampToValueAtTime(vol, now + 0.015);
env.gain.exponentialRampToValueAtTime(0.0008, now + 2.4);
mod.connect(modGain);
modGain.connect(carrier.frequency);
carrier.connect(env);
env.connect(panner);
carrier.start(now);
mod.start(now);
carrier.stop(now + 2.5);
mod.stop(now + 2.5);
this.voiceLevel = 0.8;
}
playStatic(duration = 0.35, vol = 0.18) {
if (!this.ctx) return;
const now = this.ctx.currentTime;
const ns = this.ctx.createBufferSource();
ns.buffer = this.noiseBuf;
ns.loop = true;
const hp = this.ctx.createBiquadFilter();
hp.type = 'highpass';
hp.frequency.value = 1100;
const g = this.ctx.createGain();
g.gain.setValueAtTime(vol, now);
g.gain.exponentialRampToValueAtTime(0.001, now + duration);
ns.connect(hp);
hp.connect(g);
g.connect(this.master);
ns.start(now);
ns.stop(now + duration + 0.02);
this.voiceLevel = 0.95;
}
playFlash() {
if (!this.ctx) return;
const now = this.ctx.currentTime;
const ns = this.ctx.createBufferSource();
ns.buffer = this.noiseBuf;
const bp = this.ctx.createBiquadFilter();
bp.type = 'bandpass';
bp.frequency.value = 2400;
const ng = this.ctx.createGain();
ng.gain.setValueAtTime(0.45, now);
ng.gain.exponentialRampToValueAtTime(0.001, now + 0.075);
ns.connect(bp);
bp.connect(ng);
ng.connect(this.master);
ns.start(now);
ns.stop(now + 0.09);
const osc = this.ctx.createOscillator();
const wg = this.ctx.createGain();
osc.type = 'sine';
osc.frequency.setValueAtTime(1900, now + 0.06);
osc.frequency.exponentialRampToValueAtTime(6400, now + 1.15);
wg.gain.setValueAtTime(0.001, now + 0.06);
wg.gain.linearRampToValueAtTime(0.045, now + 0.18);
wg.gain.exponentialRampToValueAtTime(0.0005, now + 1.25);
osc.connect(wg);
wg.connect(this.master);
osc.start(now + 0.06);
osc.stop(now + 1.28);
}
playRecoil() {
if (!this.ctx) return;
const now = this.ctx.currentTime;
const osc = this.ctx.createOscillator();
const g = this.ctx.createGain();
osc.type = 'sawtooth';
osc.frequency.setValueAtTime(920, now);
osc.frequency.exponentialRampToValueAtTime(190, now + 0.55);
const bp = this.ctx.createBiquadFilter();
bp.type = 'bandpass';
bp.frequency.value = 1200;
bp.Q.value = 3;
g.gain.setValueAtTime(0.22, now);
g.gain.exponentialRampToValueAtTime(0.001, now + 0.58);
osc.connect(bp);
bp.connect(g);
g.connect(this.master);
osc.start(now);
osc.stop(now + 0.6);
}
playStinger() {
if (!this.ctx) return;
const now = this.ctx.currentTime;
[110, 116.5, 466, 622].forEach((hz) => {
const osc = this.ctx.createOscillator();
const g = this.ctx.createGain();
osc.type = 'sawtooth';
osc.frequency.setValueAtTime(hz, now);
osc.frequency.exponentialRampToValueAtTime(hz * 0.88, now + 0.85);
g.gain.setValueAtTime(0.16, now);
g.gain.exponentialRampToValueAtTime(0.001, now + 0.9);
osc.connect(g);
g.connect(this.master);
osc.start(now);
osc.stop(now + 0.92);
});
this.playStatic(0.45, 0.3);
this.vibrate([120, 40, 260], 'hard');
}
playDawnChord() {
if (!this.ctx) return;
const now = this.ctx.currentTime;
[261.6, 329.6, 392.0, 523.25].forEach((hz) => {
const osc = this.ctx.createOscillator();
const g = this.ctx.createGain();
osc.type = 'sine';
osc.frequency.setValueAtTime(hz, now);
g.gain.setValueAtTime(0.001, now);
g.gain.linearRampToValueAtTime(0.075, now + 0.8);
g.gain.exponentialRampToValueAtTime(0.0008, now + 3.4);
osc.connect(g);
g.connect(this.master);
osc.start(now);
osc.stop(now + 3.5);
});
}
playDogHowl(pan = -0.65) {
if (!this.ctx) return;
const now = this.ctx.currentTime;
const panner = this._createPanner(pan);
panner.connect(this.master);
const osc = this.ctx.createOscillator();
const vib = this.ctx.createOscillator();
const vibG = this.ctx.createGain();
const bp = this.ctx.createBiquadFilter();
const g = this.ctx.createGain();
osc.type = 'triangle';
osc.frequency.setValueAtTime(245, now);
osc.frequency.linearRampToValueAtTime(495, now + 0.72);
osc.frequency.linearRampToValueAtTime(465, now + 1.55);
osc.frequency.exponentialRampToValueAtTime(285, now + 2.55);
vib.type = 'sine';
vib.frequency.value = 5.4;
vibG.gain.value = 11;
vib.connect(vibG);
vibG.connect(osc.frequency);
bp.type = 'bandpass';
bp.frequency.setValueAtTime(640, now);
bp.Q.value = 2.8;
g.gain.setValueAtTime(0.001, now);
g.gain.linearRampToValueAtTime(0.12, now + 0.65);
g.gain.setValueAtTime(0.11, now + 1.45);
g.gain.exponentialRampToValueAtTime(0.0008, now + 2.65);
osc.connect(bp);
bp.connect(g);
g.connect(panner);
osc.start(now);
vib.start(now);
osc.stop(now + 2.7);
vib.stop(now + 2.7);
this.voiceLevel = Math.max(this.voiceLevel, 0.78);
}
playDoorScratch(pan = 0) {
if (!this.ctx) return;
const now = this.ctx.currentTime;
const panner = this._createPanner(pan);
panner.connect(this.master);
for (let i = 0; i < 3; i++) {
const t = now + i * 0.24;
const ns = this.ctx.createBufferSource();
ns.buffer = this.noiseBuf;
ns.loop = true;
const bp = this.ctx.createBiquadFilter();
bp.type = 'bandpass';
bp.frequency.setValueAtTime(620 + i * 110, t);
bp.frequency.exponentialRampToValueAtTime(1950, t + 0.19);
bp.Q.value = 6.5;
const g = this.ctx.createGain();
g.gain.setValueAtTime(0.001, t);
g.gain.linearRampToValueAtTime(0.24, t + 0.04);
g.gain.exponentialRampToValueAtTime(0.001, t + 0.21);
ns.connect(bp);
bp.connect(g);
g.connect(panner);
ns.start(t);
ns.stop(t + 0.22);
// Hollow wood resonance behind claw stroke
const wood = this.ctx.createOscillator();
const wg = this.ctx.createGain();
wood.type = 'triangle';
wood.frequency.setValueAtTime(195, t);
wood.frequency.linearRampToValueAtTime(140, t + 0.18);
wg.gain.setValueAtTime(0.075, t);
wg.gain.exponentialRampToValueAtTime(0.001, t + 0.19);
wood.connect(wg);
wg.connect(panner);
wood.start(t);
wood.stop(t + 0.2);
}
this.voiceLevel = 0.88;
}
playBedCreak(pan = 0.45) {
if (!this.ctx) return;
const now = this.ctx.currentTime;
const panner = this._createPanner(pan);
panner.connect(this.master);
const osc = this.ctx.createOscillator();
const am = this.ctx.createOscillator();
const amG = this.ctx.createGain();
const bp = this.ctx.createBiquadFilter();
const g = this.ctx.createGain();
osc.type = 'sawtooth';
osc.frequency.setValueAtTime(290, now);
osc.frequency.linearRampToValueAtTime(530, now + 0.42);
osc.frequency.linearRampToValueAtTime(245, now + 0.95);
am.type = 'square';
am.frequency.value = 26;
amG.gain.value = 0.06;
bp.type = 'bandpass';
bp.frequency.value = 920;
bp.Q.value = 4.2;
g.gain.setValueAtTime(0.001, now);
g.gain.linearRampToValueAtTime(0.13, now + 0.12);
g.gain.exponentialRampToValueAtTime(0.0008, now + 1.0);
am.connect(amG);
amG.connect(g.gain);
osc.connect(bp);
bp.connect(g);
g.connect(panner);
osc.start(now);
am.start(now);
osc.stop(now + 1.04);
am.stop(now + 1.04);
this.voiceLevel = Math.max(this.voiceLevel, 0.74);
}
playMusicBox(pan = 0) {
if (!this.ctx) return;
const now = this.ctx.currentTime;
const panner = this._createPanner(pan);
panner.connect(this.master);
const notes = [659.2, 622.2, 523.2, 415.3];
notes.forEach((hz, i) => {
const t = now + i * 0.52;
const osc = this.ctx.createOscillator();
const over = this.ctx.createOscillator();
const g = this.ctx.createGain();
osc.type = 'sine';
over.type = 'triangle';
// Eerie flat droop like a winding dying music box
osc.frequency.setValueAtTime(hz, t);
osc.frequency.linearRampToValueAtTime(hz * 0.968, t + 1.15);
over.frequency.setValueAtTime(hz * 2.98, t);
g.gain.setValueAtTime(0.001, t);
g.gain.linearRampToValueAtTime(0.095, t + 0.012);
g.gain.exponentialRampToValueAtTime(0.0006, t + 1.35);
osc.connect(g);
over.connect(g);
g.connect(panner);
osc.start(t);
over.start(t);
osc.stop(t + 1.4);
over.stop(t + 1.4);
});
this.voiceLevel = Math.max(this.voiceLevel, 0.8);
}
playLowBattery() {
if (!this.ctx) return;
const now = this.ctx.currentTime;
[880, 622].forEach((hz, i) => {
const t = now + i * 0.14;
const osc = this.ctx.createOscillator();
const g = this.ctx.createGain();
osc.type = 'sine';
osc.frequency.setValueAtTime(hz, t);
osc.frequency.linearRampToValueAtTime(hz * 0.92, t + 0.12);
g.gain.setValueAtTime(0.09, t);
g.gain.exponentialRampToValueAtTime(0.001, t + 0.15);
osc.connect(g);
g.connect(this.master);
osc.start(t);
osc.stop(t + 0.16);
});
this.playPhoneBuzz('triple');
}
playPhoneBuzz(mode = 'double') {
const patterns = {
single: [95],
double: [90, 65, 110],
triple: [70, 55, 70, 55, 140],
call: [280, 120, 280, 140, 180]
};
const pat = patterns[mode] || patterns.double;
this.vibrate(pat, mode === 'call' ? 'light' : undefined);
if (!this.ctx) return;
const now = this.ctx.currentTime;
let offset = 0;
pat.forEach((ms, idx) => {
if (idx % 2 === 0) {
const dur = ms / 1000;
const osc = this.ctx.createOscillator();
const g = this.ctx.createGain();
osc.type = 'sawtooth';
osc.frequency.setValueAtTime(118, now + offset);
const lp = this.ctx.createBiquadFilter();
lp.type = 'lowpass';
lp.frequency.value = 260;
g.gain.setValueAtTime(0.045, now + offset);
g.gain.exponentialRampToValueAtTime(0.001, now + offset + dur);
osc.connect(lp);
lp.connect(g);
g.connect(this.master);
osc.start(now + offset);
osc.stop(now + offset + dur + 0.01);
}
offset += ms / 1000;
});
}
vibrate(pattern, shakeMode) {
try {
if (navigator.vibrate) {
navigator.vibrate(pattern);
}
} catch (_) {}
if (shakeMode) {
const frame = document.getElementById('phone-frame');
if (frame) {
const cls = shakeMode === 'hard' ? 'shake-hard' : 'shake-light';
frame.classList.remove('shake-light', 'shake-hard');
void frame.offsetWidth;
frame.classList.add(cls);
setTimeout(() => frame.classList.remove(cls), 480);
}
}
}
}
window.HorrorAudio = new HorrorAudioEngine();
})();
