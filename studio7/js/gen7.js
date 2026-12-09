// Super Studio 7 · gen7.js — "7b Sound Magic Generators": 7 generatywnych wzorów minimal techno.
// Deterministyczne: ten sam seed + takt = ten sam wzór (da się zapisać/odtworzyć). Magia = nowy seed.
export function rng(seed) { let a = seed >>> 0; return () => { a = (a + 0x6D2B79F5) >>> 0; let t = a; t = Math.imul(t ^ (t >>> 15), t | 1); t ^= t + Math.imul(t ^ (t >>> 7), t | 61); return ((t ^ (t >>> 14)) >>> 0) / 4294967296; }; }

// każdy generator: (bar, step, r, g) -> null | {v: velocity 0..1, n: nuta MIDI}
// g.density 0..1, g.variation 0..1 (z suwaków 0-127), r = PRNG dla (seed, bar)
export const GENS = [
  { id: 'kick', name: 'Kick', track: 0, fn(bar, s, r, g, fixed) {
      if (s % 4 === 0) { if (g.density < 0.5 && bar % 8 === 7 && s >= 8) return null; return { v: s === 0 ? 1 : 0.9 }; }
      if (s === 15 && fixed.ghost < g.variation * 0.6 && r() < 0.5) return { v: 0.35 };
      return null; } },
  { id: 'hats', name: 'Hats', track: 1, fn(bar, s, r, g) {
      if (s % 4 === 2) return { v: 0.8 };
      if (s % 2 === 1 && r() < g.variation * 0.35 * g.density) return { v: 0.28 + r() * 0.15 };
      return null; } },
  { id: 'perc', name: 'Perc', track: 2, fn(bar, s, r, g, fixed) {
      if (fixed.perc.includes(s) && r() < 0.55 + g.density * 0.45) return { v: 0.5 + r() * 0.3 };
      if (s % 4 !== 0 && r() < g.variation * 0.07) return { v: 0.35 };
      return null; } },
  { id: 'bass', name: 'Bass', track: 3, fn(bar, s, r, g, fixed) {
      if (s % 4 === 0) return null;
      if (s % 4 === 1 && g.density < 0.7) return null;
      const n = r() < g.variation * 0.25 ? fixed.root + (r() < 0.5 ? 12 : 7) : fixed.root;
      return { v: s % 4 === 2 ? 0.95 : 0.7, n }; } },
  { id: 'stab', name: 'Dub Stab', track: 4, fn(bar, s, r, g, fixed) {
      if (s === fixed.stab && bar % 2 === 0) return { v: 0.75, n: 57 };
      if (s === 11 && bar % 2 === 1 && r() < g.variation * 0.6) return { v: 0.55, n: 57 + (r() < 0.3 ? -2 : 0) };
      return null; } },
  { id: 'pad', name: 'Pad', track: 5, fn(bar, s, r, g) {
      if (s === 0 && bar % 4 === 0 && g.density > 0.1) return { v: 0.55, n: r() < g.variation * 0.3 ? 55 : 57 };
      return null; } },
  { id: 'noise', name: 'Noise FX', track: 6, fn(bar, s, r, g) {
      if (s === 4 && bar % 8 === 7) return { v: 0.65 };
      if (s === 8 && bar % 4 === 1 && r() < g.variation * 0.4) return { v: 0.3 };
      return null; } },
];

export function fixedFor(seed) {
  const r = rng(seed * 7 + 1);
  const pool = [3, 5, 7, 10, 11, 13, 14]; const perc = [];
  while (perc.length < 3) { const p = pool[Math.floor(r() * pool.length)]; if (!perc.includes(p)) perc.push(p); }
  return { perc: perc.sort((a, b) => a - b), stab: [6, 7, 10][Math.floor(r() * 3)], ghost: r(), root: 33 };
}

// Zwraca 16 kroków dla generatora gi w takcie bar.
export function barPattern(gi, gen, bar) {
  const G = GENS[gi], fixed = gen._fixed || (gen._fixed = fixedFor(gen.seed));
  const r = rng(gen.seed * 131 + bar * 977 + gi);
  const g = { density: gen.density / 127, variation: gen.variation / 127 };
  const out = []; for (let s = 0; s < 16; s++) out.push(G.fn(bar, s, r, g, fixed));
  return out;
}

export function defaultGens() { return GENS.map((G, i) => ({ id: G.id, on: true, seed: 7 + i * 11, density: 90, variation: 40 })); }
