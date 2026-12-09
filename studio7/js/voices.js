// Super Studio 7 · voices.js — syntetyczne "sample" (one-shoty) generowane matematycznie, bez plików audio.
// Każdy tor 1-7 ma bufor audio, który odtwarzamy jak sampler (Tune/Start/Length/Slope jak w Circuit Rhythm).
function mk(ctx, sec, fn) {
  const sr = ctx.sampleRate, n = Math.floor(sr * sec), b = ctx.createBuffer(1, n, sr), d = b.getChannelData(0);
  const st = { ph: 0, ph2: 0, y: 0, x1: 0, y2: 0 };
  for (let i = 0; i < n; i++) d[i] = fn(i / sr, st, sr);
  let pk = 0; for (let i = 0; i < n; i++) pk = Math.max(pk, Math.abs(d[i]));
  if (pk > 0) for (let i = 0; i < n; i++) d[i] *= 0.9 / pk;
  return b;
}
const TAU = Math.PI * 2, R = () => Math.random() * 2 - 1;
const saw = p => 2 * (p - Math.floor(p)) - 1, tri = p => 1 - 4 * Math.abs((p - Math.floor(p)) - 0.5);

export const VOICES = [
  { id: 'kick', name: 'Kick', base: null, sec: 0.55, fn: (t, s, sr) => {
      const f = 44 + 110 * Math.exp(-t * 30); s.ph += f / sr;
      const a = Math.exp(-t * 6.5) * (t < 0.002 ? t / 0.002 : 1);
      return Math.sin(TAU * s.ph) * a + (t < 0.004 ? R() * 0.35 * (1 - t / 0.004) : 0);
    } },
  { id: 'hats', name: 'Hats', base: null, sec: 0.16, fn: (t, s) => {
      const x = R(); const y = x - s.x1; s.x1 = x; return y * Math.exp(-t * 48);
    } },
  { id: 'perc', name: 'Perc Click', base: null, sec: 0.12, fn: (t) =>
      Math.sin(TAU * 1700 * t) * Math.exp(-t * 60) + 0.5 * Math.sin(TAU * 820 * t) * Math.exp(-t * 35) + R() * Math.exp(-t * 140) * 0.3 },
  { id: 'bass', name: 'Rolling Sub', base: 33, sec: 0.4, fn: (t, s, sr) => {
      s.ph += 55 / sr; const a = Math.min(1, t / 0.003) * Math.exp(-t * 7);
      return Math.tanh(1.6 * (Math.sin(TAU * s.ph) + 0.25 * Math.sin(TAU * 2 * s.ph))) * a;
    } },
  { id: 'stab', name: 'Dub Stab', base: 57, sec: 0.55, fn: (t, s, sr) => {
      const fs = [220, 261.63, 329.63, 392]; let x = 0;
      for (const f of fs) x += saw(f * t) + saw(f * 1.006 * t);
      const fc = 300 + 3200 * Math.exp(-t * 14), k = 1 - Math.exp(-TAU * fc / sr);
      s.y += k * (x / 8 - s.y); return s.y * Math.min(1, t / 0.002) * Math.exp(-t * 8);
    } },
  { id: 'pad', name: 'Pad', base: 57, sec: 3.2, fn: (t, s, sr) => {
      const fs = [110, 220, 261.63, 329.63, 493.88]; let x = 0;
      for (const f of fs) x += tri(f * t) + tri(f * 1.004 * t + 0.3);
      const k = 1 - Math.exp(-TAU * 1400 / sr); s.y += k * (x / 10 - s.y);
      return s.y * Math.min(1, t / 0.7) * Math.min(1, (3.2 - t) / 1.2);
    } },
  { id: 'noise', name: 'Noise FX', base: null, sec: 1.8, fn: (t, s, sr) => {
      const fc = 200 + 7000 * (t / 1.8) ** 2, k = 1 - Math.exp(-TAU * fc / sr);
      s.y += k * (R() - s.y); s.y2 += k * (s.y - s.y2);
      return (s.y - s.y2) * Math.min(1, t / 1.2) * Math.min(1, (1.8 - t) / 0.15);
    } },
];

export function buildBuffers(ctx) { return VOICES.map(v => mk(ctx, v.sec, v.fn)); }

export function impulse(ctx, sec = 2.6) {
  const sr = ctx.sampleRate, n = Math.floor(sr * sec), b = ctx.createBuffer(2, n, sr);
  for (let c = 0; c < 2; c++) { const d = b.getChannelData(c); for (let i = 0; i < n; i++) d[i] = R() * Math.pow(1 - i / n, 3.2); }
  return b;
}
