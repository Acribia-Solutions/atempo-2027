// Sons synthétisés dans le navigateur, joués seulement après un geste du visiteur.
let ctx, out, noiseBuffer;

function audio() {
  if (!ctx) {
    ctx = new (window.AudioContext || window.webkitAudioContext)();
    const limiter = ctx.createDynamicsCompressor();
    out = ctx.createGain();
    out.gain.value = 0.5;
    out.connect(limiter).connect(ctx.destination);
    noiseBuffer = ctx.createBuffer(1, ctx.sampleRate, ctx.sampleRate);
    const data = noiseBuffer.getChannelData(0);
    for (let i = 0; i < data.length; i++) data[i] = Math.random() * 2 - 1;
  }
  if (ctx.state !== 'running') ctx.resume();
  return ctx;
}
export const unlock = () => { audio(); };

const hz = (midi) => 440 * 2 ** ((midi - 69) / 12);

function envelope(peak, attack, decay) {
  const g = ctx.createGain();
  const t = ctx.currentTime;
  g.gain.setValueAtTime(0.0001, t);
  g.gain.linearRampToValueAtTime(peak, t + attack);
  g.gain.exponentialRampToValueAtTime(0.0001, t + attack + decay);
  g.connect(out);
  return g;
}

function osc(type, freq, dest, dur, detune = 0) {
  const o = ctx.createOscillator();
  o.type = type;
  o.frequency.value = freq;
  o.detune.value = detune;
  o.connect(dest);
  o.start();
  o.stop(ctx.currentTime + dur);
  return o;
}

function noise(filter, freq, peak, decay) {
  const src = ctx.createBufferSource();
  src.buffer = noiseBuffer;
  const f = ctx.createBiquadFilter();
  f.type = filter;
  f.frequency.value = freq;
  src.connect(f).connect(envelope(peak, 0.001, decay));
  src.start();
  src.stop(ctx.currentTime + decay + 0.05);
}

export function piano(midi) {
  audio();
  [[1, 0.5, 1.6], [2, 0.18, 1.1], [3, 0.09, 0.7], [4, 0.04, 0.4]].forEach(([n, peak, decay]) =>
    osc('sine', hz(midi) * n, envelope(peak, 0.004, decay), decay + 0.1));
}

export function accordeon(notes) {
  audio();
  const soft = ctx.createBiquadFilter();
  soft.type = 'lowpass';
  soft.frequency.value = 2600;
  soft.connect(envelope(0.16, 0.06, 1.1));
  notes.forEach((m) => [-9, 0, 9].forEach((d) => osc('sawtooth', hz(m), soft, 1.3, d)));
}

export function tambour(freq, decay = 0.35) {
  audio();
  const o = osc('sine', freq * 1.8, envelope(0.9, 0.002, decay), decay + 0.1);
  o.frequency.exponentialRampToValueAtTime(freq, ctx.currentTime + 0.07);
}

export function caisseClaire() {
  tambour(180, 0.14);
  noise('highpass', 1400, 0.4, 0.18);
}

export const cymbale = (decay) => { audio(); noise('highpass', 6500, 0.3, decay); };

export function clic(accent) {
  audio();
  osc('square', accent ? 1500 : 1000, envelope(0.12, 0.001, 0.04), 0.06);
}
