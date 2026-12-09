// Super Studio 7 · params.js — wszystkie parametry jako surowe wartości 0-127 (jak MIDI CC) + przeliczanie.
export const TRACK_PARAMS = ['tune', 'start', 'length', 'slope', 'dist', 'hpf', 'lpf', 'res', 'level', 'pan', 'rev', 'dly'];
export const PARAM_PL = { tune: 'Tune', start: 'Start', length: 'Length', slope: 'Slope', dist: 'Distortion', hpf: 'HPF', lpf: 'LPF', res: 'Resonance', level: 'Poziom', pan: 'Pan', rev: 'Reverb', dly: 'Delay' };
export const TRACK_DEFAULT = { tune: 64, start: 0, length: 127, slope: 64, dist: 0, hpf: 0, lpf: 127, res: 8, level: 100, pan: 64, rev: 8, dly: 0 };
const ex = (v, a, b) => a * Math.pow(b / a, v / 127);
export const clamp = (v, a = 0, b = 127) => Math.max(a, Math.min(b, v));
export function trackVal(name, v) {
  switch (name) {
    case 'tune': return (v - 64) / 64 * 12;            // półtony -12..+12
    case 'start': return v / 127 * 0.9;                // offset startu 0..90% sampla
    case 'length': return 0.03 + 0.97 * v / 127;       // długość 3..100%
    case 'slope': return (v - 64) / 64;                // -1 (krótkie wybrzmienie) .. +1 (miękki atak)
    case 'dist': return v / 127;
    case 'hpf': return v <= 0 ? 10 : ex(v, 20, 8000);
    case 'lpf': return v >= 127 ? 20000 : ex(v, 150, 20000);
    case 'res': return 0.5 + v / 127 * 17;
    case 'level': return Math.pow(v / 127, 1.5);
    case 'pan': return clamp((v - 64) / 63, -1, 1);
    case 'rev': case 'dly': return v / 127;
  }
  return v / 127;
}
export const bpmFromRaw = v => Math.round(79 + v / 127 * 61);
export const rawFromBpm = b => Math.round((b - 79) / 61 * 127);
export function distCurve(amount) {
  if (amount <= 0.001) return null;
  const k = amount * 60, n = 1024, c = new Float32Array(n);
  for (let i = 0; i < n; i++) { const x = i / (n - 1) * 2 - 1; c[i] = (1 + k) * x / (1 + k * Math.abs(x)) / (1 + amount * 0.6); }
  return c;
}
