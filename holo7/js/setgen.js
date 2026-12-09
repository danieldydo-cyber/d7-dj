// Cosmos Bandit D7 · DragonMoon Minimal Set — evolving 7-part arrangement (rules, not an AI model).
import { TRACKS } from './data.js';

export const SET_PARTS = [
  { id: 'intro',  name: 'Intro',      bars: 8, desc: 'rzadki kick, drone i Moon, filtr przymknięty' },
  { id: 'build',  name: 'Build',      bars: 8, desc: 'hi-haty, pulsar, filtr się otwiera' },
  { id: 'drop',   name: 'Drop',       bars: 8, desc: 'pełne bębny, bas, pump' },
  { id: 'break',  name: 'Break',      bars: 8, desc: 'bębny schodzą, E.T. + gwiazdy + pad' },
  { id: 'peak',   name: 'Peak',       bars: 8, desc: 'wszystko otwarte, Launch boom' },
  { id: 'down',   name: 'Breakdown',  bars: 8, desc: 'połowa energii, DragonMoon' },
  { id: 'outro',  name: 'Outro',      bars: 8, desc: 'wygaszanie, ambient' }
];

const MASKS = {
  intro:  { on: ['kick', 'sub', 'drone', 'moon', 'pad'],                         accent: ['stars'] },
  build:  { on: ['kick', 'chh', 'ohh', 'sub', 'bass', 'drone', 'pulsar', 'moon'], accent: ['perc', 'stars'] },
  drop:   { on: ['kick', 'snare', 'chh', 'ohh', 'perc', 'bass', 'sub', 'arp', 'drone', 'pulsar'], accent: ['clap', 'lead'] },
  break:  { on: ['pad', 'et', 'stars', 'moon', 'drone', 'sub'],                   accent: ['kick', 'chh'] },
  peak:   { on: ['kick', 'snare', 'clap', 'chh', 'ohh', 'perc', 'tom', 'bass', 'sub', 'lead', 'arp', 'pad', 'pulsar', 'launch', 'stars'], accent: ['et', 'signal'] },
  down:   { on: ['kick', 'chh', 'bass', 'sub', 'pad', 'moon', 'dragon', 'drone', 'stars'], accent: ['snare', 'et'] },
  outro:  { on: ['drone', 'moon', 'dragon', 'pad', 'stars'],                       accent: ['kick', 'sub'] }
};

const FX_FOR = {
  intro: { cutoff: 62, res: 22, delay: 24, reverb: 48, dist: 4,  crush: 0,  flanger: 8,  pump: 16 },
  build: { cutoff: 88, res: 34, delay: 32, reverb: 36, dist: 8,  crush: 0,  flanger: 12, pump: 36 },
  drop:  { cutoff: 104,res: 30, delay: 28, reverb: 22, dist: 12, crush: 4,  flanger: 8,  pump: 62 },
  break: { cutoff: 78, res: 18, delay: 44, reverb: 70, dist: 4,  crush: 0,  flanger: 20, pump: 10 },
  peak:  { cutoff: 116,res: 36, delay: 36, reverb: 32, dist: 16, crush: 6,  flanger: 14, pump: 70 },
  down:  { cutoff: 84, res: 28, delay: 36, reverb: 54, dist: 8,  crush: 2,  flanger: 16, pump: 28 },
  outro: { cutoff: 58, res: 14, delay: 40, reverb: 78, dist: 2,  crush: 0,  flanger: 18, pump: 6 }
};

export class DragonMoonSet {
  constructor(engine, opts) {
    this.E = engine;
    this.onPart = opts && opts.onPart;
    this.running = false;
    this.part = 0;
    this.bar0 = 0;
    this.bars = SET_PARTS.map(p => p.bars);
    this.styleId = 'minimal-dragonmoon';
    this._saved = null;
  }
  status() {
    if (!this.running) return 'SET off';
    const p = SET_PARTS[this.part];
    return 'SET · ' + p.name + ' · ' + p.bars + ' taktów';
  }
  start() {
    const E = this.E;
    this._saved = {
      styleId: E.styleId,
      steps: E.steps.map(a => a.slice()),
      mute: E.mute.slice(),
      loopOn: E.loopOn ? E.loopOn.slice() : null,
      fx: Object.assign({}, E.fx),
      bpm: E.bpm
    };
    this.running = true;
    this.part = 0;
    this.bar0 = Math.floor((E.step || 0) / 16);
    if (E.applyStyle) E.applyStyle(this.styleId, { keepBpm: false });
    this.applyPart(0, true);
  }
  stop(restore) {
    this.running = false;
    if (restore && this._saved) {
      const S = this._saved, E = this.E;
      if (S.styleId) E.applyStyle(S.styleId, { keepBpm: true });
      if (S.steps) E.steps = S.steps.map(a => a.slice());
      if (S.mute) S.mute.forEach((m, i) => { E.mute[i] = m; });
      if (S.loopOn && E.loopOn) S.loopOn.forEach((v, i) => { E.loopOn[i] = v; });
      if (S.fx) Object.keys(S.fx).forEach(k => E.setFx(k, S.fx[k]));
      if (E.applyMix) E.applyMix();
    }
    this._saved = null;
    if (this.onPart) this.onPart(null);
  }
  onBar(step) {
    if (!this.running) return;
    if (step % 16 !== 0) return;
    const bar = Math.floor(step / 16);
    const total = this.bars.reduce((a, b) => a + b, 0);
    const rel = Math.max(0, bar - this.bar0);
    if (rel >= total) {
      this.stop(false);
      if (this.onPart) this.onPart(null, 'done');
      return;
    }
    let off = 0, idx = 0;
    for (let i = 0; i < this.bars.length; i++) {
      if (rel < off + this.bars[i]) { idx = i; break; }
      off += this.bars[i];
    }
    if (idx !== this.part) this.applyPart(idx, false);
  }
  simulate(opt) {
    opt = opt || {};
    const origBars = this.bars.slice();
    if (opt.bars) this.bars = this.bars.map(() => Math.max(1, opt.bars | 0));
    const seen = [];
    this.start();
    const b0 = this.bar0;
    const total = this.bars.reduce((a, b) => a + b, 0);
    const snap = (rel) => {
      const running = this.running;
      const id = running ? SET_PARTS[this.part].id : 'done';
      const name = running ? SET_PARTS[this.part].name : 'done';
      if (!seen.length || seen[seen.length - 1].id !== id) {
        seen.push({ rel, part: running ? this.part : -1, id, name, running });
      }
    };
    snap(0);
    for (let rel = 1; rel <= total; rel++) {
      this.onBar((b0 + rel) * 16);
      snap(rel);
    }
    this.bars = origBars;
    const ids = seen.map(s => s.id);
    const allParts = SET_PARTS.every(p => ids.indexOf(p.id) >= 0);
    return { parts: seen, ids, bars: total, ok: allParts && ids[ids.length - 1] === 'done' };
  }
  applyPart(idx, first) {
    this.part = idx;
    const p = SET_PARTS[idx];
    const E = this.E;
    const mask = MASKS[p.id];
    const fx = FX_FOR[p.id];
    for (let i = 0; i < TRACKS.length; i++) {
      const id = TRACKS[i].id;
      const on = mask.on.indexOf(id) >= 0 || mask.accent.indexOf(id) >= 0;
      if (E.loopOn) E.loopOn[i] = on;
      E.mute[i] = !on;
    }
    if (fx && E.setFx) Object.keys(fx).forEach(k => E.setFx(k, fx[k]));
    if (E.applyMix) E.applyMix();
    if (this.onPart) this.onPart(p, first ? 'start' : 'next');
  }
}
