// Cosmos Bandit D7 · Kosmos Magic Scenes (visual family + palette + sound preset + FX).
export const SCENES = [
  {
    id: 'raptor', name: 'Raptor Ascent', tag: 'Space X Launch',
    family: 2, variant: 4, palette: 'mars', orbit: true,
    kosPreset: 'Raptor Ascent', kosPack: 'launch',
    glow: 0.8, speed: 1.15, flash: true, sym: false,
    fx: { cutoff: 108, res: 36, delay: 22, reverb: 26, dist: 16, crush: 4, flanger: 8, pump: 58 }
  },
  {
    id: 'warp', name: 'Mars Warp', tag: 'Space X Warp',
    family: 6, variant: 5, palette: 'mars', orbit: true,
    kosPreset: 'Launch Sequence', kosPack: 'launch',
    glow: 0.7, speed: 1.25, flash: true, sym: false,
    fx: { cutoff: 100, res: 28, delay: 28, reverb: 36, dist: 12, crush: 2, flanger: 10, pump: 40 }
  },
  {
    id: 'reentry', name: 'Reentry Plasma', tag: 'Space X Plasma',
    family: 9, variant: 2, palette: 'mars', orbit: true,
    kosPreset: 'Reentry Plasma', kosPack: 'launch',
    glow: 0.85, speed: 0.95, flash: true, sym: false,
    fx: { cutoff: 92, res: 40, delay: 36, reverb: 48, dist: 10, crush: 0, flanger: 16, pump: 22 }
  },
  {
    id: 'orbit', name: 'Orbital Deck 3D', tag: 'Pro 3D',
    family: 5, variant: 0, palette: 'neon', orbit: true,
    kosPreset: 'Orbital Telemetry', kosPack: 'launch',
    glow: 0.75, speed: 1, flash: true, sym: false,
    fx: { cutoff: 104, res: 24, delay: 32, reverb: 40, dist: 6, crush: 0, flanger: 14, pump: 36 }
  },
  {
    id: 'lander', name: 'Lunar Lander', tag: 'Space X',
    family: 8, variant: 6, palette: 'space', orbit: true,
    kosPreset: 'Lunar Lander', kosPack: 'launch',
    glow: 0.6, speed: 0.85, flash: false, sym: false,
    fx: { cutoff: 86, res: 22, delay: 30, reverb: 62, dist: 4, crush: 0, flanger: 12, pump: 16 }
  },
  {
    id: 'halo', name: 'Star Halo', tag: 'Kosmos Magic',
    family: 1, variant: 3, palette: 'dragon', orbit: true,
    kosPreset: 'Deep Space Ambient', kosPack: 'kosmos',
    glow: 0.9, speed: 0.8, flash: false, sym: false,
    fx: { cutoff: 80, res: 18, delay: 40, reverb: 72, dist: 2, crush: 0, flanger: 20, pump: 8 }
  },
  {
    id: 'portal', name: 'Mandala Portal', tag: 'Kosmos Magic',
    family: 7, variant: 6, palette: 'acid', orbit: false,
    kosPreset: 'Pulsar Chord', kosPack: 'kosmos',
    glow: 0.85, speed: 1.05, flash: true, sym: true,
    fx: { cutoff: 102, res: 34, delay: 38, reverb: 44, dist: 8, crush: 2, flanger: 18, pump: 42 }
  },
  {
    id: 'dragon', name: 'Aurora DragonMoon', tag: 'Kosmos Magic',
    family: 10, variant: 6, palette: 'dragon', orbit: true,
    kosPreset: 'Deep Space Ambient', kosPack: 'kosmos',
    glow: 0.7, speed: 0.9, flash: false, sym: false,
    fx: { cutoff: 78, res: 20, delay: 36, reverb: 68, dist: 4, crush: 0, flanger: 18, pump: 10 }
  }
];

export function sceneById(id) { return SCENES.find(s => s.id === id) || SCENES[0]; }
