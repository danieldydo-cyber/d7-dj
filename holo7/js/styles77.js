// Cosmos Bandit D7 · 77 loop styles (11 genres × 7 variants). Generated templates, not sampled.
import { TRACKS, STYLES, SCALES, pat, styleById } from './data.js';

export const GENRES = [
  { id: 'minimal',   name: 'Minimal',    baseId: 'minimal',    bpm: 124, swing: 4,  scale: 'minor', root: 36 },
  { id: 'techno',    name: 'Techno',     baseId: 'techno',     bpm: 130, swing: 2,  scale: 'minor', root: 36 },
  { id: 'jungle',    name: 'Jungle',     baseId: 'jungle',     bpm: 170, swing: 12, scale: 'dorian', root: 38 },
  { id: 'dnb',       name: 'DnB',        baseId: null,         bpm: 174, swing: 8,  scale: 'dorian', root: 38 },
  { id: 'trance',    name: 'Trance',     baseId: 'happy',      bpm: 138, swing: 2,  scale: 'mixo',  root: 38 },
  { id: 'ambient',   name: 'Ambient',    baseId: 'ambient',    bpm: 90,  swing: 0,  scale: 'penta', root: 36 },
  { id: 'synthwave', name: 'Synthwave',  baseId: 'synthwave',  bpm: 110, swing: 6,  scale: 'harm',  root: 33 },
  { id: 'hiphop',    name: 'Hip-hop',    baseId: 'boom',       bpm: 90,  swing: 18, scale: 'penta', root: 34 },
  { id: 'breakbeat', name: 'Breakbeat',  baseId: null,         bpm: 132, swing: 14, scale: 'dorian', root: 36 },
  { id: 'house',     name: 'House',      baseId: null,         bpm: 124, swing: 8,  scale: 'major', root: 36 },
  { id: 'psy',       name: 'Psy',        baseId: null,         bpm: 145, swing: 3,  scale: 'minor', root: 37 }
];

export const VARIANT_NAMES = ['Deep', 'Peak', 'Dark', 'Bright', 'Raw', 'Cosmic', 'DragonMoon'];

const Z = () => pat('----------------');

const EXTRA = {
  dnb: {
    kosPreset: 'Kosmos Techno', kosPack: 'kosmos',
    fx: { cutoff: 104, res: 26, delay: 20, reverb: 16, dist: 16, crush: 6, flanger: 6, pump: 24 },
    degrees: {
      bass: [0, 0, 0, 0, 7, 0, 0, 3, 0, 0, 5, 0, 7, 0, 3, 0],
      lead: [10, 0, 7, 0, 5, 0, 7, 0, 12, 0, 10, 0, 7, 0, 5, 0],
      arp:  [0, 3, 7, 10, 12, 10, 7, 3, 0, 3, 7, 10, 7, 5, 3, 0],
      sub:  [0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0]
    },
    steps: {
      kick:   pat('X--x--x-X---x---'),
      snare:  pat('----X----x--X--x'),
      clap:   pat('----x-------x---'),
      chh:    pat('xxxxxxxxxxxxxxxx'),
      ohh:    pat('--x---x---x---x-'),
      perc:   pat('x-x--x-x--x--x--'),
      tom:    pat('----------xx--x-'),
      bass:   pat('X-----x-X---x---'),
      sub:    pat('X-------X-------'),
      lead:   pat('--x---x---x---x-'),
      arp:    pat('x-x-x-x-x-x-x-x-'),
      pad:    pat('X-------x-------'),
      et:     pat('------------X---'),
      stars:  pat('--x-------x-----'),
      moon:   pat('X---------------'),
      dragon: pat('--------X-------'),
      drone:  pat('X---------------'),
      pulsar: pat('x-x-x-x-x-x-x-x-'),
      signal: pat('----x-------x---'),
      launch: pat('------------X---')
    }
  },
  breakbeat: {
    kosPreset: 'Pulsar Minimal', kosPack: 'kosmos',
    fx: { cutoff: 100, res: 30, delay: 24, reverb: 20, dist: 18, crush: 8, flanger: 8, pump: 32 },
    degrees: {
      bass: [0, 0, 3, 0, 0, 5, 0, 0, 0, 0, 7, 0, 3, 0, 0, 0],
      lead: [7, 0, 5, 0, 3, 0, 7, 0, 10, 0, 5, 0, 7, 0, 3, 0],
      arp:  [0, 3, 5, 7, 0, 3, 5, 7, 0, 3, 5, 7, 10, 7, 5, 3],
      sub:  [0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0]
    },
    steps: {
      kick:   pat('X-x---X---x--x--'),
      snare:  pat('----X--x----X---'),
      clap:   pat('----x-------x---'),
      chh:    pat('x.x.x.x.x.x.x.x.'),
      ohh:    pat('------x-------x-'),
      perc:   pat('--x--x----x--x--'),
      tom:    pat('------------x-x-'),
      bass:   pat('X-----x-X-------'),
      sub:    pat('X---------X-----'),
      lead:   pat('x-----x-----x---'),
      arp:    pat('--x---x---x---x-'),
      pad:    pat('X---------------'),
      et:     pat('--------X-------'),
      stars:  pat('x-------x-------'),
      moon:   pat('X---------------'),
      dragon: pat('------------X---'),
      drone:  pat('X---------------'),
      pulsar: pat('--x---x---x---x-'),
      signal: pat('----x-------x---'),
      launch: pat('------------X---')
    }
  },
  house: {
    kosPreset: 'Kosmos Techno', kosPack: 'kosmos',
    fx: { cutoff: 108, res: 28, delay: 32, reverb: 30, dist: 8, crush: 0, flanger: 12, pump: 40 },
    degrees: {
      bass: [0, 0, 4, 0, 0, 0, 5, 0, 0, 0, 7, 0, 5, 0, 4, 0],
      lead: [4, 0, 7, 0, 9, 0, 11, 0, 9, 0, 7, 0, 4, 0, 2, 0],
      arp:  [0, 4, 7, 11, 12, 11, 7, 4, 0, 4, 7, 11, 14, 11, 7, 4],
      sub:  [0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0]
    },
    steps: {
      kick:   pat('X---X---X---X---'),
      snare:  pat('----X-------X---'),
      clap:   pat('----x-------x---'),
      chh:    pat('--x---x---x---x-'),
      ohh:    pat('--x---x---x---x-'),
      perc:   pat('------x-------x-'),
      tom:    Z(),
      bass:   pat('X-x-X-x-X-x-X-x-'),
      sub:    pat('X---X---X---X---'),
      lead:   pat('x-------x-------'),
      arp:    pat('x-x-x-x-x-x-x-x-'),
      pad:    pat('X---------------'),
      et:     pat('------------X---'),
      stars:  pat('x-------x-------'),
      moon:   pat('X-------x-------'),
      dragon: Z(),
      drone:  pat('X---------------'),
      pulsar: pat('--x---x---x---x-'),
      signal: pat('--------x-------'),
      launch: Z()
    }
  },
  psy: {
    kosPreset: 'Kosmos Techno', kosPack: 'kosmos',
    fx: { cutoff: 106, res: 44, delay: 40, reverb: 36, dist: 14, crush: 4, flanger: 20, pump: 50 },
    degrees: {
      bass: [0, 0, 0, 3, 0, 0, 7, 0, 0, 0, 5, 0, 3, 0, 10, 0],
      lead: [7, 7, 10, 0, 12, 0, 10, 0, 7, 0, 5, 0, 10, 0, 12, 0],
      arp:  [0, 3, 7, 10, 0, 3, 7, 12, 0, 3, 7, 10, 0, 5, 10, 14],
      sub:  [0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0]
    },
    steps: {
      kick:   pat('X---X---X---X---'),
      snare:  pat('----x-------x---'),
      clap:   Z(),
      chh:    pat('x-x-x-x-x-x-x-x-'),
      ohh:    pat('--x---x---x---x-'),
      perc:   pat('x-x--x-x-x-x--x-'),
      tom:    pat('------------x---'),
      bass:   pat('XxXxXxXxXxXxXxXx'),
      sub:    pat('X---X---X---X---'),
      lead:   pat('x---x---x---x---'),
      arp:    pat('xxxxxxxxxxxxxxxx'),
      pad:    pat('X---------------'),
      et:     pat('--------X-------'),
      stars:  pat('x---x---x---x---'),
      moon:   pat('X-------x-------'),
      dragon: pat('------------X---'),
      drone:  pat('X---------------'),
      pulsar: pat('xxxxxxxxxxxxxxxx'),
      signal: pat('----x-------x---'),
      launch: pat('------------X---')
    }
  }
};

function cloneStyle(st) {
  return {
    id: st.id,
    name: st.name,
    bpm: st.bpm,
    swing: st.swing,
    scale: st.scale,
    root: st.root,
    kosPreset: st.kosPreset,
    kosPack: st.kosPack,
    fx: Object.assign({}, st.fx),
    degrees: {
      bass: (st.degrees.bass || []).slice(),
      sub: (st.degrees.sub || []).slice(),
      lead: (st.degrees.lead || []).slice(),
      arp: (st.degrees.arp || []).slice()
    },
    steps: Object.fromEntries(TRACKS.map(t => [t.id, (st.steps[t.id] || new Array(16).fill(0)).slice()]))
  };
}

function baseFor(genre) {
  if (genre.baseId) return cloneStyle(styleById(genre.baseId));
  const ex = EXTRA[genre.id];
  return cloneStyle(Object.assign({
    id: genre.id, name: genre.name, bpm: genre.bpm, swing: genre.swing,
    scale: genre.scale, root: genre.root
  }, ex));
}

function rng(seed) {
  let s = (seed + 1) * 1103515245 + 12345;
  return () => { s = (s * 1664525 + 1013904223) >>> 0; return (s >>> 8) / 16777216; };
}

function tweakSteps(steps, pred, r, pAdd, pDrop, accent) {
  TRACKS.forEach(t => {
    if (!pred(t.id)) return;
    const a = steps[t.id];
    for (let i = 0; i < 16; i++) {
      if (a[i] > 0.01 && r() < pDrop) a[i] = 0;
      else if (a[i] < 0.01 && r() < pAdd) a[i] = accent && r() < 0.3 ? 1 : 0.7;
    }
  });
}

function applyVariant(st, vi, genre) {
  const name = VARIANT_NAMES[vi];
  const r = rng(vi * 77 + genre.id.length * 13 + (genre.bpm | 0));
  const drums = id => /kick|snare|clap|chh|ohh|perc|tom/.test(id);
  const cosmos = id => /et|stars|moon|dragon|drone|pulsar|signal|launch/.test(id);
  const fx = st.fx;
  if (vi === 0) { // Deep
    st.bpm = Math.max(60, st.bpm - 4);
    fx.cutoff = Math.max(40, fx.cutoff - 18);
    fx.reverb += 8; fx.pump = Math.max(8, fx.pump - 8);
    tweakSteps(st.steps, drums, r, 0.02, 0.18, false);
    tweakSteps(st.steps, id => id === 'sub' || id === 'drone' || id === 'pad', r, 0.12, 0.02, false);
  } else if (vi === 1) { // Peak
    st.bpm = Math.min(200, st.bpm + 4);
    fx.cutoff = Math.min(127, fx.cutoff + 12);
    fx.pump = Math.min(127, fx.pump + 14);
    tweakSteps(st.steps, drums, r, 0.14, 0.04, true);
    tweakSteps(st.steps, id => id === 'lead' || id === 'arp' || id === 'launch', r, 0.16, 0.02, true);
  } else if (vi === 2) { // Dark
    fx.cutoff = Math.max(36, fx.cutoff - 24);
    fx.res = Math.min(127, fx.res + 16);
    fx.dist = Math.min(127, fx.dist + 10);
    st.root = Math.max(24, st.root - 2);
    tweakSteps(st.steps, id => id === 'dragon' || id === 'signal' || id === 'drone', r, 0.2, 0.02, false);
    tweakSteps(st.steps, id => id === 'et' || id === 'arp', r, 0.02, 0.2, false);
  } else if (vi === 3) { // Bright
    fx.cutoff = Math.min(127, fx.cutoff + 18);
    fx.res = Math.max(8, fx.res - 8);
    fx.reverb = Math.min(127, fx.reverb + 6);
    tweakSteps(st.steps, id => id === 'et' || id === 'stars' || id === 'arp' || id === 'lead', r, 0.2, 0.02, true);
  } else if (vi === 4) { // Raw
    fx.dist = Math.min(127, fx.dist + 22);
    fx.crush = Math.min(127, fx.crush + 16);
    fx.reverb = Math.max(4, fx.reverb - 16);
    fx.delay = Math.max(4, fx.delay - 8);
    tweakSteps(st.steps, id => id === 'perc' || id === 'snare' || id === 'clap', r, 0.18, 0.04, true);
  } else if (vi === 5) { // Cosmic
    fx.reverb = Math.min(127, fx.reverb + 22);
    fx.delay = Math.min(127, fx.delay + 16);
    fx.flanger = Math.min(127, fx.flanger + 12);
    tweakSteps(st.steps, cosmos, r, 0.22, 0.02, false);
  } else { // DragonMoon
    fx.reverb = Math.min(127, fx.reverb + 14);
    fx.flanger = Math.min(127, fx.flanger + 10);
    fx.res = Math.min(127, fx.res + 8);
    st.swing = Math.min(24, st.swing + 4);
    const moon = st.steps.moon, drag = st.steps.dragon;
    for (let i = 0; i < 16; i += 8) { moon[i] = 1; drag[(i + 4) % 16] = 0.8; }
    st.steps.et[12] = Math.max(st.steps.et[12], 0.85);
    tweakSteps(st.steps, id => id === 'stars' || id === 'drone', r, 0.15, 0.04, false);
  }
  // keep values in range
  Object.keys(fx).forEach(k => { fx[k] = Math.max(0, Math.min(127, fx[k] | 0)); });
  st.variant = vi;
  st.variantName = name;
  st.genre = genre.id;
  st.genreName = genre.name;
  st.id = genre.id + '-' + name.toLowerCase();
  st.name = genre.name + ' · ' + name;
  st.bpm = Math.max(60, Math.min(200, st.bpm | 0));
  return st;
}

export const STYLES77 = [];
GENRES.forEach(g => {
  for (let v = 0; v < 7; v++) STYLES77.push(applyVariant(baseFor(g), v, g));
});

export function findStyle(id) {
  return STYLES77.find(s => s.id === id) || STYLES.find(s => s.id === id) || STYLES[0];
}

export function stylesByGenre(gid) {
  return STYLES77.filter(s => s.genre === gid);
}
