// Cosmos Bandit D7 Studio DJ · data: 20 tracks, star-frequency formula, 7 styles, 7 rule-based agents.
export const VERSION = '2.3.0';

export const STAR_FORMULA_TITLE = 'Mapowanie log(Teff) → wysokość (to nie jest częstotliwość światła gwiazdy)';
export const STAR_FORMULA = 'f = 65.406 × 2^(4 × (ln(Teff) − ln(3500)) / (ln(12100) − ln(3500))) Hz. 65.406 Hz = C2. Cztery oktawy między 3500 K (czerwone olbrzymy w tym zestawie) a 12100 K (Rigel). Teff i V to przybliżone, publiczne wartości katalogowe. Jasność V nie zmienia wysokości, tylko udział alikwotów: harm = 0.15 + 0.12 × clamp((−V + 1.5) / 4, 0, 1). To uczciwe mapowanie na zakres słyszalny, nie „prawdziwy dźwięk gwiazdy”.';

export function starHz(teff) {
  const t0 = 3500, t1 = 12100;
  const r = (Math.log(teff) - Math.log(t0)) / (Math.log(t1) - Math.log(t0));
  return 65.406 * Math.pow(2, 4 * Math.max(0, Math.min(1, r)));
}
export function starHarm(vmag) {
  const x = Math.max(0, Math.min(1, (-vmag + 1.5) / 4));
  return 0.15 + 0.12 * x;
}

// Approximate catalog values (effective temperature K, visual magnitude V).
export const STARS = [
  { id: 'sirius',     name: 'Sirius',     teff: 9940, vmag: -1.46 },
  { id: 'vega',       name: 'Vega',       teff: 9602, vmag:  0.03 },
  { id: 'betelgeuse', name: 'Betelgeuse', teff: 3600, vmag:  0.42 },
  { id: 'rigel',      name: 'Rigel',      teff: 12100, vmag: 0.13 },
  { id: 'polaris',    name: 'Polaris',    teff: 6015, vmag:  1.98 },
  { id: 'antares',    name: 'Antares',    teff: 3660, vmag:  0.96 },
  { id: 'aldebaran',  name: 'Aldebaran',  teff: 3910, vmag:  0.85 }
].map(s => Object.assign(s, { hz: +starHz(s.teff).toFixed(2), harm: +starHarm(s.vmag).toFixed(3) }));

// Moon / DragonMoon: days of the month used as a base rate (Hz), then raised into the audible range ×8.
export const MOON = {
  siderealDays: 27.321, synodicDays: 29.530,
  formula: 'Moon: 27.321 Hz (dni miesiąca syderycznego jako Hz) × 8 = 218.57 Hz. DragonMoon: druga fala 29.530 × 8 = 236.24 Hz (miesiąc synodyczny) — dudnienie tych dwóch tonów + szum. To mapowanie kalendarza na wysokość, nie nagranie z Księżyca.',
  moonHz: 27.321 * 8,
  dragonHz: 29.530 * 8
};

// Original 5-tone greeting (NOT the John Williams Close Encounters melody).
export const ET_MOTIF_HZ = [659.25, 523.25, 783.99, 392.0, 587.33];
export const ET_MOTIF_NAME = 'E5–C5–G5–G4–D5 (oryginalny motyw 5-tonowy, styl „wezwania”, nie cytat filmowy)';

export const TRACKS = [
  { id: 'kick',    name: 'Kick',           group: 'drums',  color: '#ff4d6d', def: 100, midi: 36 },
  { id: 'snare',   name: 'Snare',          group: 'drums',  color: '#ff8fa3', def: 92,  midi: 38 },
  { id: 'clap',    name: 'Clap',           group: 'drums',  color: '#ffb4a2', def: 80,  midi: 39 },
  { id: 'chh',     name: 'CHH',            group: 'drums',  color: '#ffe66d', def: 70,  midi: 42 },
  { id: 'ohh',     name: 'OHH',            group: 'drums',  color: '#f7f06d', def: 64,  midi: 46 },
  { id: 'perc',    name: 'Perc',           group: 'drums',  color: '#b8f2e6', def: 72,  midi: 37 },
  { id: 'tom',     name: 'Tom',            group: 'drums',  color: '#83c5be', def: 74,  midi: 45 },
  { id: 'bass',    name: 'Bass',           group: 'bass',   color: '#3a86ff', def: 96,  midi: 36 },
  { id: 'sub',     name: 'Sub',            group: 'bass',   color: '#4361ee', def: 88,  midi: 24 },
  { id: 'lead',    name: 'Lead',           group: 'synth',  color: '#ff006e', def: 78,  midi: 72 },
  { id: 'arp',     name: 'Arp',            group: 'synth',  color: '#fb5607', def: 72,  midi: 60 },
  { id: 'pad',     name: 'Pad',            group: 'synth',  color: '#9b5de5', def: 62,  midi: 48 },
  { id: 'et',      name: 'E.T. Call',      group: 'cosmos', color: '#80ffdb', def: 70,  midi: 76 },
  { id: 'stars',   name: 'Star Tones',     group: 'cosmos', color: '#c0fdfb', def: 68,  midi: 64 },
  { id: 'moon',    name: 'Moon',           group: 'cosmos', color: '#caf0f8', def: 64,  midi: 53 },
  { id: 'dragon',  name: 'DragonMoon',     group: 'cosmos', color: '#2de2ff', def: 70,  midi: 47 },
  { id: 'drone',   name: 'Kosmos Drone',   group: 'kosmos', color: '#7b2cff', def: 58,  midi: 41, kos: 'drone' },
  { id: 'pulsar',  name: 'Pulsar',         group: 'kosmos', color: '#c77dff', def: 74,  midi: 56, kos: 'pulsar' },
  { id: 'signal',  name: 'Kosmos Signal',  group: 'kosmos', color: '#ff2bd6', def: 66,  midi: 68, kos: 'signal' },
  { id: 'launch',  name: 'Launch / Boom',  group: 'kosmos', color: '#ff9e00', def: 80,  midi: 49, kos: 'boom' }
];

export const FX = [
  { id: 'cutoff',  name: 'Filtr',     hint: 'cutoff LP' },
  { id: 'res',     name: 'Rezonans',  hint: 'Q filtra' },
  { id: 'delay',   name: 'Delay',     hint: 'echo 1/8' },
  { id: 'reverb',  name: 'Reverb',    hint: 'przestrzeń' },
  { id: 'dist',    name: 'Disto',     hint: 'falownik' },
  { id: 'crush',   name: 'Bitcrush',  hint: 'bity + rate' },
  { id: 'flanger', name: 'Flanger',   hint: 'phaser/flanger' },
  { id: 'pump',    name: 'Pump',      hint: 'sidechain' }
];

export const SCALES = {
  minor: [0, 2, 3, 5, 7, 8, 10],
  dorian: [0, 2, 3, 5, 7, 9, 10],
  major: [0, 2, 4, 5, 7, 9, 11],
  penta: [0, 3, 5, 7, 10],
  mixo: [0, 2, 4, 5, 7, 9, 10],
  harm: [0, 2, 3, 5, 7, 8, 11]
};

/** Compact 16-step string: X=1 accent, A=0.9, x=0.75, n=0.55, .=0.4, g=0.22 ghost, - =0 */
export function pat(str) {
  const a = [];
  for (let i = 0; i < str.length && a.length < 16; i++) {
    const ch = str[i];
    if (ch === 'X' || ch === 'o') a.push(1);
    else if (ch === 'A') a.push(0.9);
    else if (ch === 'x') a.push(0.75);
    else if (ch === 'n') a.push(0.55);
    else if (ch === '.') a.push(0.4);
    else if (ch === 'g') a.push(0.22);
    else if (ch === '-') a.push(0);
  }
  while (a.length < 16) a.push(0);
  return a;
}

/** Real club groove templates (velocity, not flat 1/0). Used by Engine.applyClubGroove. */
export const CLUB_GROOVES = {
  house: {
    kick:  pat('X---A---X---A---'),
    snare: pat('----X--g----X--g'),
    clap:  pat('----x-------x---'),
    chh:   pat('g-x-g-x-g-x-g-x-'),
    ohh:   pat('------x-------x-'),
    perc:  pat('--n-g--n--g-n--g'),
    tom:   pat('------------n-g-'),
    bass:  pat('X--n--x-X---n-x-'),
    sub:   pat('X-------X-------'),
    lead:  pat('X-----------x---'),
    arp:   pat('n-x-n-x-n-x-n-x-'),
    pad:   pat('X-------x-------')
  },
  techno: {
    kick:  pat('X---X---X---X---'),
    snare: pat('--------X----g--'),
    clap:  pat('--------x-------'),
    chh:   pat('--x---x---x---x-'),
    ohh:   pat('------x-------x-'),
    perc:  pat('x-g--n--x--g--n-'),
    tom:   pat('--------------n-'),
    bass:  pat('X-----n-X-----x-'),
    sub:   pat('X-------X-------'),
    lead:  pat('--x---x---x---x-'),
    arp:   pat('x-x-x-x-x-x-x-x-'),
    pad:   pat('X---------------')
  },
  break: {
    kick:  pat('X--n--X---n--x--'),
    snare: pat('----X--g-g--X--g'),
    clap:  pat('----x-------x---'),
    chh:   pat('x.x.x.xAx.x.x.x.'),
    ohh:   pat('--x---x---x---x-'),
    perc:  pat('g-n-g--n-g-n--x-'),
    tom:   pat('----------n-x-n-'),
    bass:  pat('X-n---x-X--n--x-'),
    sub:   pat('X-------X-------'),
    lead:  pat('--x---n---x---n-'),
    arp:   pat('n-x-n-x-n-x-n-x-'),
    pad:   pat('X-------x-------')
  }
};

/** Scale-locked rolling bass / stab degrees (index into active scale). */
export function clubDegrees(kind, barsHint) {
  if (kind === 'bass') return [0, 0, 0, 3, 0, 0, 5, 3, 0, 0, 7, 5, 3, 0, 5, 7];
  if (kind === 'sub')  return [0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 3, 0, 0, 0, 0, 0];
  if (kind === 'lead') return [7, 0, 5, 0, 3, 0, 7, 0, 5, 0, 3, 0, 8, 7, 5, 0];
  if (kind === 'arp')  return [0, 2, 4, 7, 0, 2, 4, 5, 0, 2, 4, 7, 3, 5, 7, 9];
  return [0, 0, 4, 0, 0, 0, 4, 0, 0, 0, 5, 0, 0, 0, 4, 0];
}
const Z = () => pat('----------------');

export const STYLES = [
  {
    id: 'minimal', name: 'Minimal techno', bpm: 124, swing: 4, scale: 'minor', root: 36,
    kosPreset: 'Pulsar Minimal', kosPack: 'kosmos',
    fx: { cutoff: 100, res: 30, delay: 28, reverb: 22, dist: 8, crush: 0, flanger: 6, pump: 48 },
    degrees: {
      bass:  [0, 0, 0, 0, 0, 0, 3, 0, 0, 0, 5, 0, 3, 0, 0, 0],
      lead:  [7, 0, 0, 0, 5, 0, 0, 0, 3, 0, 0, 0, 0, 0, 5, 0],
      arp:   [0, 3, 5, 7, 0, 3, 5, 7, 0, 3, 5, 7, 0, 3, 5, 10],
      sub:   [0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0]
    },
    steps: {
      kick:   pat('X---X---X---X---'),
      snare:  pat('--------X-------'),
      clap:   Z(),
      chh:    pat('--x---x---x---x-'),
      ohh:    pat('--------x-------'),
      perc:   pat('------------x---'),
      tom:    Z(),
      bass:   pat('X---------x-----'),
      sub:    pat('X---------------'),
      lead:   pat('X-----------x---'),
      arp:    pat('x---x---x---x---'),
      pad:    pat('X---------------'),
      et:     pat('------------X---'),
      stars:  pat('X-------x-------'),
      moon:   pat('X---------------'),
      dragon: Z(),
      drone:  pat('X---------------'),
      pulsar: pat('x---x---x---x---'),
      signal: pat('--------x-------'),
      launch: Z()
    }
  },
  {
    id: 'techno', name: 'Techno', bpm: 130, swing: 2, scale: 'minor', root: 36,
    kosPreset: 'Kosmos Techno', kosPack: 'kosmos',
    fx: { cutoff: 96, res: 38, delay: 36, reverb: 28, dist: 18, crush: 4, flanger: 10, pump: 62 },
    degrees: {
      bass:  [0, 0, 0, 3, 0, 0, 5, 0, 0, 0, 0, 3, 7, 0, 5, 0],
      lead:  [7, 7, 5, 0, 10, 0, 7, 0, 5, 0, 3, 0, 7, 0, 10, 0],
      arp:   [0, 3, 7, 10, 0, 3, 7, 12, 0, 3, 7, 10, 0, 5, 7, 10],
      sub:   [0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0]
    },
    steps: {
      kick:   pat('X---X---X---X---'),
      snare:  pat('----X-------X---'),
      clap:   pat('----x-------x---'),
      chh:    pat('x-x-x-x-x-x-x-x-'),
      ohh:    pat('--x---x---x---x-'),
      perc:   pat('--x-----x-x-----'),
      tom:    pat('------------x-x-'),
      bass:   pat('X-x-X-x-X-x-X-x-'),
      sub:    pat('X---X---X---X---'),
      lead:   pat('x---x---x---x---'),
      arp:    pat('xxxxxxxxxxxxxxxx'),
      pad:    pat('X---------------'),
      et:     pat('--------X-------'),
      stars:  pat('--x---x---x---x-'),
      moon:   pat('X-------x-------'),
      dragon: pat('------------X---'),
      drone:  pat('X---------------'),
      pulsar: pat('x-x-x-x-x-x-x-x-'),
      signal: pat('----x-------x---'),
      launch: pat('------------X---')
    }
  },
  {
    id: 'jungle', name: 'Jungle', bpm: 170, swing: 12, scale: 'dorian', root: 38,
    kosPreset: 'Kosmos Techno', kosPack: 'kosmos',
    fx: { cutoff: 108, res: 28, delay: 22, reverb: 18, dist: 14, crush: 8, flanger: 4, pump: 28 },
    degrees: {
      bass:  [0, 0, 0, 0, 7, 0, 0, 3, 0, 0, 0, 0, 5, 0, 3, 0],
      lead:  [10, 0, 7, 0, 5, 0, 7, 0, 10, 0, 12, 0, 7, 0, 5, 0],
      arp:   [0, 3, 7, 10, 12, 10, 7, 3, 0, 3, 7, 10, 7, 5, 3, 0],
      sub:   [0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0]
    },
    steps: {
      kick:   pat('X-x---x-X-xx--x-'),
      snare:  pat('----X----x--X--x'),
      clap:   pat('----x-------x---'),
      chh:    pat('x.x.x.x.x.x.x.x.'),
      ohh:    pat('--x---x---x---x-'),
      perc:   pat('x--x--x--x-x--x-'),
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
      pulsar: pat('x---x-x-x---x-x-'),
      signal: pat('----x-------x---'),
      launch: pat('------------X---')
    }
  },
  {
    id: 'happy', name: 'Happy / trance', bpm: 138, swing: 2, scale: 'mixo', root: 38,
    kosPreset: 'Kosmos Techno', kosPack: 'kosmos',
    fx: { cutoff: 110, res: 34, delay: 44, reverb: 40, dist: 10, crush: 0, flanger: 18, pump: 58 },
    degrees: {
      bass:  [0, 0, 4, 0, 0, 0, 5, 0, 0, 0, 7, 0, 5, 0, 4, 0],
      lead:  [7, 0, 9, 0, 11, 0, 12, 0, 11, 0, 9, 0, 7, 0, 4, 0],
      arp:   [0, 4, 7, 11, 12, 11, 7, 4, 0, 4, 7, 11, 14, 11, 7, 4],
      sub:   [0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0]
    },
    steps: {
      kick:   pat('X---X---X---X---'),
      snare:  pat('----X-------X---'),
      clap:   pat('----x-------x---'),
      chh:    pat('x-x-x-x-x-x-x-x-'),
      ohh:    pat('--x---x---x---x-'),
      perc:   pat('------x-------x-'),
      tom:    Z(),
      bass:   pat('X-x-X-x-X-x-X-x-'),
      sub:    pat('X---X---X---X---'),
      lead:   pat('x---x---x---x---'),
      arp:    pat('xxxxxxxxxxxxxxxx'),
      pad:    pat('X---------------'),
      et:     pat('X-----------X---'),
      stars:  pat('x---x---x---x---'),
      moon:   pat('X-------x-------'),
      dragon: pat('------------x---'),
      drone:  pat('X---------------'),
      pulsar: pat('--x---x---x---x-'),
      signal: pat('--------X-------'),
      launch: Z()
    }
  },
  {
    id: 'ambient', name: 'Ambient', bpm: 90, swing: 0, scale: 'penta', root: 36,
    kosPreset: 'Deep Space Ambient', kosPack: 'kosmos',
    fx: { cutoff: 82, res: 18, delay: 40, reverb: 78, dist: 4, crush: 0, flanger: 22, pump: 8 },
    degrees: {
      bass:  [0, 0, 0, 0, 3, 0, 0, 0, 0, 0, 0, 0, 5, 0, 0, 0],
      lead:  [7, 0, 0, 0, 5, 0, 0, 0, 3, 0, 0, 0, 10, 0, 0, 0],
      arp:   [0, 0, 3, 0, 5, 0, 7, 0, 5, 0, 3, 0, 0, 0, 5, 0],
      sub:   [0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0]
    },
    steps: {
      kick:   pat('X---------------'),
      snare:  Z(),
      clap:   Z(),
      chh:    pat('----x-------x---'),
      ohh:    pat('--------x-------'),
      perc:   pat('------------x---'),
      tom:    Z(),
      bass:   pat('X-------x-------'),
      sub:    pat('X---------------'),
      lead:   pat('X-----------x---'),
      arp:    pat('x-------x-------'),
      pad:    pat('X-------X-------'),
      et:     pat('--------X-------'),
      stars:  pat('X---x---X---x---'),
      moon:   pat('X-------X-------'),
      dragon: pat('------------X---'),
      drone:  pat('X---------------'),
      pulsar: pat('X-------x-------'),
      signal: pat('----x-------x---'),
      launch: Z()
    }
  },
  {
    id: 'synthwave', name: 'Synthwave / sonic wave', bpm: 110, swing: 6, scale: 'harm', root: 33,
    kosPreset: 'Deep Space Ambient', kosPack: 'kosmos',
    fx: { cutoff: 92, res: 42, delay: 38, reverb: 48, dist: 16, crush: 6, flanger: 28, pump: 44 },
    degrees: {
      bass:  [0, 0, 0, 0, 0, 0, 7, 0, 0, 0, 5, 0, 3, 0, 0, 0],
      lead:  [12, 0, 11, 0, 7, 0, 8, 0, 12, 0, 15, 0, 12, 0, 11, 0],
      arp:   [0, 3, 7, 8, 12, 8, 7, 3, 0, 3, 7, 8, 11, 8, 7, 3],
      sub:   [0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0]
    },
    steps: {
      kick:   pat('X---X---X---X---'),
      snare:  pat('----X-------X---'),
      clap:   pat('----x-------x---'),
      chh:    pat('--x---x---x---x-'),
      ohh:    pat('------x-------x-'),
      perc:   pat('----------x-----'),
      tom:    pat('------------x-x-'),
      bass:   pat('X---x---X---x---'),
      sub:    pat('X-------X-------'),
      lead:   pat('x---x---x---x---'),
      arp:    pat('x-x-x-x-x-x-x-x-'),
      pad:    pat('X---------------'),
      et:     pat('------------X---'),
      stars:  pat('x-------x-------'),
      moon:   pat('X-------x-------'),
      dragon: pat('--------X-------'),
      drone:  pat('X---------------'),
      pulsar: pat('--x---x---x---x-'),
      signal: pat('----x-------X---'),
      launch: Z()
    }
  },
  {
    id: 'boom', name: 'Hip-hop boom bap · mega boom banger', bpm: 90, swing: 18, scale: 'penta', root: 34,
    kosPreset: 'Pulsar Minimal', kosPack: 'kosmos',
    fx: { cutoff: 88, res: 22, delay: 18, reverb: 26, dist: 24, crush: 12, flanger: 4, pump: 36 },
    degrees: {
      bass:  [0, 0, 0, 0, 0, 0, 0, 3, 0, 0, 5, 0, 0, 0, 3, 0],
      lead:  [7, 0, 0, 5, 0, 0, 3, 0, 7, 0, 10, 0, 5, 0, 0, 0],
      arp:   [0, 0, 3, 0, 5, 0, 0, 7, 0, 0, 5, 0, 3, 0, 0, 0],
      sub:   [0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0]
    },
    steps: {
      kick:   pat('X------x--X-----'),
      snare:  pat('----X-------X---'),
      clap:   pat('----x-------x---'),
      chh:    pat('x-x-x-x-x-x-x-x-'),
      ohh:    pat('------x-------x-'),
      perc:   pat('x---------x-----'),
      tom:    pat('------------x---'),
      bass:   pat('X------x--X-----'),
      sub:    pat('X---------X-----'),
      lead:   pat('x-----------x---'),
      arp:    pat('--x---x---x---x-'),
      pad:    pat('X---------------'),
      et:     Z(),
      stars:  pat('--------x-------'),
      moon:   pat('X---------------'),
      dragon: pat('------------X---'),
      drone:  pat('X---------------'),
      pulsar: pat('----x-------x---'),
      signal: pat('----------x-----'),
      launch: pat('X---------------')
    }
  }
];

// 7 agents — rule-based, not a real AI model. Each has a color (visual identity) and taste.
export const AGENTS = [
  {
    id: 'dunit', name: 'D-Unit', color: '#ff2bd6', style: 'minimal', density: 0.38,
    sounds: ['kick', 'bass', 'chh', 'stars', 'drone'],
    tag: 'sparse magic',
    lines: {
      take: ['D-Unit on the boards, G — keep it slim, leave the air in the mix.', 'Space in the pocket, bro. Minimal heat, hood rules.'],
      ev:   ['D-Unit flippin\' a quiet move — less hats, more stars.', 'Slimmin\' the pattern, G. Let the drone breathe.']
    }
  },
  {
    id: 'shorty', name: 'Shorty G', color: '#ffd400', style: 'boom', density: 0.72,
    sounds: ['kick', 'snare', 'sub', 'clap', 'launch'],
    tag: 'mega boom banger',
    lines: {
      take: ['Shorty G in the booth — mega boom banger, sub in the trunk, my G.', 'Yo bro, boom-bap pocket. Kick on the one, snare on the two and four.'],
      ev:   ['Shorty droppin\' a fatter kick, G — boom, leave room to rhyme.', 'Head-nod mutation, bro. Keep that snare dirty.']
    }
  },
  {
    id: 'moondragon', name: 'Moon Dragon 🐲', color: '#2de2ff', style: 'ambient', density: 0.42,
    sounds: ['pad', 'moon', 'dragon', 'stars', 'et'],
    tag: 'dragonmoon signals',
    lines: {
      take: ['Moon Dragon risin\', G — DragonMoon signals, slow and wide.', 'Yo bro, lunar lane. Pads, moon tone, easy on the kick.'],
      ev:   ['DragonMoon murmur on the bar, G — stars aligned.', 'Soft flip, bro. Let the moon and the dragon talk.']
    }
  },
  {
    id: 'spida', name: 'Spida Bot', color: '#00f0ff', style: 'techno', density: 0.78,
    sounds: ['kick', 'chh', 'perc', 'bass', 'pulsar'],
    tag: 'warehouse grid',
    lines: {
      take: ['Spida Bot weavin\' the grid, G — four on the floor, hats tight.', 'Warehouse crawl, bro. Kick punchin\', pulsar on the sixteenth.'],
      ev:   ['Spida rewirin\' the hats, G — stay on the grid.', 'Perc mutation, bro. Keep the kick sacred.']
    }
  },
  {
    id: 'afrikal', name: 'Afrikal SI', color: '#ff7a18', style: 'jungle', density: 0.86,
    sounds: ['kick', 'snare', 'ohh', 'bass', 'perc'],
    tag: 'break science',
    lines: {
      take: ['Afrikal SI steppin\' in — jungle breaks, 170 in the blood, G.', 'Yo bro, chop the amen feel (all synth, no sample). Hats flyin\'.'],
      ev:   ['Afrikal rewindin\' the snare, G — more bounce in the break.', 'Break science, bro. Kick relocates, snare stays mean.']
    }
  },
  {
    id: 'vega7', name: 'Vega 7', color: '#b388ff', style: 'happy', density: 0.7,
    sounds: ['arp', 'lead', 'pad', 'et', 'stars'],
    tag: 'starlight trance',
    lines: {
      take: ['Vega 7 on the rise, G — arps up, E.T. call in the sky.', 'Hands-up lane, bro. Major lights, filter ridin\' easy.'],
      ev:   ['Vega flippin\' the arp degrees, G — brighter hook.', 'Call-home motif on a new bar, bro. Keep the lead singing.']
    }
  },
  {
    id: 'sonic', name: 'Sonic Wave', color: '#ff6b9d', style: 'synthwave', density: 0.62,
    sounds: ['lead', 'bass', 'pad', 'tom', 'signal'],
    tag: 'night drive',
    lines: {
      take: ['Sonic Wave rollin\', G — night-drive lead, analog bass, retro glow.', 'Synthwave lane, bro. Gated kick, long pad, chrome on the edges.'],
      ev:   ['Sonic bendin\' the lead, G — new hook on the horizon.', 'Tom fill incoming, bro. Keep that neon bass locked.']
    }
  }
];

export function styleById(id) { return STYLES.find(s => s.id === id) || STYLES[0]; }
export function agentById(id) { return AGENTS.find(a => a.id === id) || AGENTS[0]; }
export function hexRgb(hex) {
  const h = hex.replace('#', '');
  return [parseInt(h.slice(0, 2), 16) / 255, parseInt(h.slice(2, 4), 16) / 255, parseInt(h.slice(4, 6), 16) / 255];
}
export function pick(arr, seed) {
  if (seed == null) return arr[(Math.random() * arr.length) | 0];
  const x = Math.sin(seed * 999.13) * 10000;
  return arr[(Math.abs(x) | 0) % arr.length];
}
