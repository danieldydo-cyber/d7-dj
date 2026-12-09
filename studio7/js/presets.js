// Super Studio 7 · presets.js — preset domyślny "HMTechni Minimal".
import { TRACK_DEFAULT } from './params.js';
import { defaultGens } from './gen7.js';
const T = (o) => Object.assign({}, TRACK_DEFAULT, o);
export const HMTECHNI = {
  name: 'HMTechni Minimal', bpm: 125, swing: 10,
  tracks: [
    T({ length: 92, slope: 44, dist: 14, level: 114, lpf: 120 }),                    // 1 kick — suchy, krótki
    T({ length: 46, hpf: 62, level: 72, pan: 74, rev: 6 }),                           // 2 hats offbeat
    T({ tune: 70, length: 70, level: 74, pan: 48, rev: 34, dly: 22 }),                // 3 perc click
    T({ length: 56, slope: 40, lpf: 74, res: 22, level: 104, dist: 8 }),              // 4 rolling sub
    T({ lpf: 84, res: 34, level: 70, rev: 36, dly: 96, slope: 52 }),                  // 5 dub stab + delay
    T({ lpf: 78, level: 44, rev: 80, dly: 10 }),                                      // 6 pad
    T({ hpf: 44, level: 46, rev: 60, dly: 40, pan: 70 }),                             // 7 noise FX
    T({ level: 82, rev: 30, dly: 50, lpf: 110 }),                                     // 8 Jupiter x7
  ],
  gens: defaultGens().map((g, i) => Object.assign(g, [
    { density: 100, variation: 30 }, { density: 80, variation: 50 }, { density: 70, variation: 45 },
    { density: 60, variation: 35 }, { density: 100, variation: 55 }, { density: 90, variation: 30 }, { density: 100, variation: 40 }][i])),
  jupPreset: 0, master: 100, delayFb: 70, gfxMode: 0,
};
export const PRESETS = [HMTECHNI];
