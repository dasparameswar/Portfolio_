/*
 * The sound of the place, made here rather than played from a file: waves, a low note under
 * everything, and a small bell when a lamp goes out on the water. Silent until someone asks for it.
 */
const PLACES = {
  // how loud the waves are, how open they sound (Hz), and how much of the low note there is
  arrive: { waves: 0.5, open: 620, low: 0.6 },
  dusk: { waves: 0.8, open: 1100, low: 0.35 },
  hall: { waves: 0.34, open: 340, low: 1 },
  gate: { waves: 0.75, open: 950, low: 0.4 },
};
const BELLS = [587.33, 880, 659.25, 987.77, 739.99]; // D A E B F#

let parts = null;
let place = 'dusk';

/* Eight seconds of noise with the hiss taken out, joined end to start without a click. */
function noise(ctx) {
  const n = ctx.sampleRate * 8;
  const buffer = ctx.createBuffer(2, n, ctx.sampleRate);
  for (let c = 0; c < 2; c++) {
    const out = buffer.getChannelData(c);
    let slow = 0;
    for (let i = 0; i < n; i++) {
      slow = 0.985 * slow + 0.015 * (Math.random() * 2 - 1);
      out[i] = slow * 6;
    }
    const join = ctx.sampleRate / 2;
    for (let i = 0; i < join; i++) out[i] = out[i] * (i / join) + out[n - join + i] * (1 - i / join);
  }
  return buffer;
}

function build() {
  const ctx = new AudioContext();
  const all = new GainNode(ctx, { gain: 0 });
  all.connect(ctx.destination);
  const buffer = noise(ctx);

  // two sets of waves, breathing at different speeds
  const waves = new GainNode(ctx, { gain: 0 });
  const open = new BiquadFilterNode(ctx, { type: 'lowpass', frequency: 800, Q: 0.3 });
  waves.connect(open).connect(all);
  for (const [rate, speed, pan] of [[1, 0.085, -0.5], [0.72, 0.057, 0.5]]) {
    const source = new AudioBufferSourceNode(ctx, { buffer, loop: true, loopEnd: 7.5, playbackRate: rate });
    const swell = new GainNode(ctx, { gain: 0.42 });
    const breath = new OscillatorNode(ctx, { frequency: speed });
    breath.connect(new GainNode(ctx, { gain: 0.3 })).connect(swell.gain);
    source.connect(swell).connect(new StereoPannerNode(ctx, { pan })).connect(waves);
    source.start();
    breath.start();
  }

  // the low note: a fifth, very slightly out of tune with itself
  const low = new GainNode(ctx, { gain: 0 });
  low.connect(all);
  for (const [frequency, gain] of [[73.42, 0.05], [73.7, 0.05], [110, 0.028], [146.83, 0.012]]) {
    const note = new OscillatorNode(ctx, { frequency });
    note.connect(new GainNode(ctx, { gain })).connect(low);
    note.start();
  }

  // a long echo for the bells
  const echo = new DelayNode(ctx, { delayTime: 0.41, maxDelayTime: 1 });
  const again = new GainNode(ctx, { gain: 0.42 });
  echo.connect(new BiquadFilterNode(ctx, { type: 'lowpass', frequency: 1900 })).connect(again).connect(echo);
  again.connect(all);
  return { ctx, all, waves, open, low, echo, count: 0 };
}

const glide = (param, to, seconds) => param.setTargetAtTime(to, parts.ctx.currentTime, seconds / 3);

/* The camera has walked somewhere else. */
export function moveTo(name) {
  place = name;
  if (!parts) return;
  const p = PLACES[name];
  glide(parts.waves.gain, p.waves, 2.5);
  glide(parts.open.frequency, p.open, 2);
  glide(parts.low.gain, p.low, 3);
}

export function bell() {
  if (!parts || parts.ctx.state !== 'running') return;
  const { ctx, all, echo } = parts;
  const now = ctx.currentTime;
  const base = BELLS[parts.count++ % BELLS.length];
  for (const [ratio, gain, long] of [[1, 0.07, 2.6], [2.01, 0.028, 1.5], [3.9, 0.012, 0.5]]) {
    const note = new OscillatorNode(ctx, { frequency: base * ratio });
    const ring = new GainNode(ctx, { gain: 0 });
    ring.gain.setValueAtTime(0, now);
    ring.gain.linearRampToValueAtTime(gain, now + 0.012);
    ring.gain.exponentialRampToValueAtTime(0.0001, now + long);
    note.connect(ring);
    ring.connect(all);
    ring.connect(echo);
    note.start(now);
    note.stop(now + long);
  }
}

export function setSound(on) {
  if (!on && !parts) return;
  parts ??= build();
  if (on) parts.ctx.resume();
  moveTo(place);
  glide(parts.all.gain, on ? 0.45 : 0, on ? 1.5 : 0.5);
  clearTimeout(parts.rest);
  if (!on) parts.rest = setTimeout(() => parts.ctx.suspend(), 900);
  parts.on = on;
}

/* Quiet when nobody is looking. */
if (typeof document !== 'undefined') {
  document.addEventListener('visibilitychange', () => {
    if (!parts?.on) return;
    if (document.hidden) parts.ctx.suspend();
    else parts.ctx.resume();
  });
}
