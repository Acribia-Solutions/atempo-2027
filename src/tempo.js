// Horloge commune : tout le site bat au tempo choisi dans l'en-tête.
const NAMES = [
  [60, 'Largo'], [76, 'Adagio'], [108, 'Andante'], [120, 'Moderato'], [168, 'Allegro'], [Infinity, 'Presto'],
];

export const tempo = { bpm: 92, phase: 0, click: false };
export const tempoName = (bpm) => NAMES.find(([max]) => bpm < max)[1];

const listeners = new Set();
export const onBeat = (fn) => listeners.add(fn);

let last = 0;
export function tick(now) {
  const dt = Math.min((now - last) / 1000, 0.1);
  last = now;
  const before = Math.floor(tempo.phase);
  tempo.phase += (dt * tempo.bpm) / 60;
  const beat = Math.floor(tempo.phase);
  if (beat !== before) listeners.forEach((fn) => fn(beat));
  return dt;
}
