/** Suasana warung malam: hujan di terpal, jangkrik, dan sesekali ketukan tukang nasi goreng. Dibuat langsung, tanpa file suara. */
let ctx: AudioContext | null = null;
let master: GainNode | null = null;
let timer = 0;

function noise(ac: AudioContext, seconds: number): AudioBuffer {
  const buf = ac.createBuffer(1, ac.sampleRate * seconds, ac.sampleRate);
  const d = buf.getChannelData(0);
  for (let i = 0; i < d.length; i++) d[i] = Math.random() * 2 - 1;
  return buf;
}

function tone(ac: AudioContext, out: AudioNode, freq: number, at: number, len: number, vol: number, pan: number, type: OscillatorType) {
  const osc = ac.createOscillator();
  const g = ac.createGain();
  const p = ac.createStereoPanner();
  osc.type = type;
  osc.frequency.value = freq;
  p.pan.value = pan;
  g.gain.setValueAtTime(0.0001, at);
  g.gain.exponentialRampToValueAtTime(vol, at + 0.006);
  g.gain.exponentialRampToValueAtTime(0.0001, at + len);
  osc.connect(g).connect(p).connect(out);
  osc.start(at);
  osc.stop(at + len + 0.02);
}

function start() {
  const ac = new AudioContext();
  const out = ac.createGain();
  out.gain.value = 0;
  out.connect(ac.destination);

  const rain = ac.createBufferSource();
  rain.buffer = noise(ac, 5);
  rain.loop = true;
  const low = ac.createBiquadFilter();
  low.type = 'lowpass';
  low.frequency.value = 1500;
  const high = ac.createBiquadFilter();
  high.type = 'highpass';
  high.frequency.value = 250;
  const rainGain = ac.createGain();
  rainGain.gain.value = 0.11;
  const sway = ac.createOscillator();
  const swayGain = ac.createGain();
  sway.frequency.value = 0.07;
  swayGain.gain.value = 0.03;
  sway.connect(swayGain).connect(rainGain.gain);
  rain.connect(low).connect(high).connect(rainGain).connect(out);
  rain.start();
  sway.start();

  let nextKnock = ac.currentTime + 9;
  timer = window.setInterval(() => {
    if (ac.state !== 'running') return;
    const now = ac.currentTime + 0.05;
    if (Math.random() < 0.6) {
      const pan = Math.random() < 0.5 ? -0.6 : 0.5;
      const f = pan < 0 ? 4300 : 4650;
      for (let i = 0; i < 4; i++) tone(ac, out, f, now + i * 0.06, 0.045, 0.014, pan, 'sine');
    }
    if (now > nextKnock) {
      for (const t of [0, 0.22, 0.44, 0.58]) tone(ac, out, 1180, now + t, 0.09, 0.035, 0.75, 'triangle');
      nextKnock = now + 28 + Math.random() * 25;
    }
  }, 900);
  ctx = ac;
  master = out;
}

export function setAmbience(on: boolean) {
  if (on) {
    if (!ctx) start();
    ctx!.resume();
    master!.gain.setTargetAtTime(1, ctx!.currentTime, 0.5);
  } else if (ctx) {
    ctx.close();
    clearInterval(timer);
    ctx = null;
    master = null;
  }
}
