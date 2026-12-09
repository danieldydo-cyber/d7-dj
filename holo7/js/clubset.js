// Cosmos Bandit D7 · Real DJ Club Set · Special Magic (rules, not an AI model).
import { TRACKS } from './data.js';

export const CLUB_PHASES = [
  { id: 'warmup',  name: 'Warm-Up',         bars: 8,  pal: 'space',  family: 8, variant: 0, glow: 0.48, speed: 0.85, magic: 40,
    fx: { cutoff: 54, res: 18, delay: 22, reverb: 44, dist: 4, crush: 0, flanger: 8, pump: 18 },
    groove: 'house', desc: 'miękki kick, filtr przymknięty, rozgrzewka parkietu' },
  { id: 'groove',  name: 'Groove',          bars: 16, pal: 'neon',   family: 5, variant: 1, glow: 0.68, speed: 1.0, magic: 64,
    fx: { cutoff: 98, res: 28, delay: 28, reverb: 24, dist: 8, crush: 0, flanger: 10, pump: 56 },
    groove: 'house', desc: 'four-on-the-floor, offbeat haty, rolling bass' },
  { id: 'tension', name: 'Tension / Build', bars: 8,  pal: 'mars',   family: 2, variant: 4, glow: 0.82, speed: 1.15, magic: 90,
    fx: { cutoff: 72, res: 42, delay: 36, reverb: 38, dist: 10, crush: 2, flanger: 16, pump: 40 },
    groove: 'techno', riser: true, desc: 'riser, filtr się otwiera, fill przed dropem' },
  { id: 'drop',    name: 'Main Drop',       bars: 16, pal: 'neon',   family: 5, variant: 4, glow: 0.88, speed: 1.1, magic: 104,
    fx: { cutoff: 114, res: 32, delay: 24, reverb: 20, dist: 14, crush: 4, flanger: 8, pump: 74 },
    groove: 'house', desc: 'pełny drop, pump, bas w skali' },
  { id: 'peak',    name: 'Peak',            bars: 16, pal: 'acid',   family: 6, variant: 5, glow: 0.96, speed: 1.2, magic: 118,
    fx: { cutoff: 120, res: 36, delay: 30, reverb: 26, dist: 16, crush: 6, flanger: 14, pump: 80 },
    groove: 'techno', desc: 'najwyższa energia, warpy, akcenty' },
  { id: 'break',   name: 'Breakdown',       bars: 8,  pal: 'dragon', family: 10, variant: 3, glow: 0.55, speed: 0.8, magic: 58,
    fx: { cutoff: 46, res: 16, delay: 44, reverb: 88, dist: 4, crush: 0, flanger: 20, pump: 12 },
    groove: 'house', sweep: true, desc: 'filter sweep + długi reverb, oddech' },
  { id: 'mega',    name: 'Mega Drop 2',     bars: 16, pal: 'mars',   family: 9, variant: 6, glow: 1.0, speed: 1.25, magic: 124,
    fx: { cutoff: 122, res: 38, delay: 26, reverb: 22, dist: 18, crush: 6, flanger: 12, pump: 84 },
    groove: 'break', desc: 'drugi drop, breakbeat + pełny low end' },
  { id: 'outro',   name: 'Outro',           bars: 8,  pal: 'space',  family: 1, variant: 2, glow: 0.4, speed: 0.75, magic: 30,
    fx: { cutoff: 50, res: 14, delay: 40, reverb: 80, dist: 2, crush: 0, flanger: 16, pump: 8 },
    groove: 'house', desc: 'wygaszanie, ambient, fade' }
];

const MASKS = {
  warmup:  { on: ['kick', 'chh', 'sub', 'pad', 'drone', 'moon'], accent: ['ohh', 'stars'] },
  groove:  { on: ['kick', 'snare', 'chh', 'ohh', 'perc', 'bass', 'sub', 'arp', 'pad'], accent: ['clap', 'lead'] },
  tension: { on: ['kick', 'chh', 'ohh', 'perc', 'sub', 'bass', 'arp', 'drone', 'pulsar'], accent: ['snare', 'tom', 'signal'] },
  drop:    { on: ['kick', 'snare', 'clap', 'chh', 'ohh', 'perc', 'bass', 'sub', 'lead', 'arp', 'pad'], accent: ['tom', 'pulsar'] },
  peak:    { on: ['kick', 'snare', 'clap', 'chh', 'ohh', 'perc', 'tom', 'bass', 'sub', 'lead', 'arp', 'pad', 'pulsar', 'launch'], accent: ['et', 'stars'] },
  break:   { on: ['pad', 'sub', 'drone', 'moon', 'stars', 'chh'], accent: ['kick', 'bass', 'et'] },
  mega:    { on: ['kick', 'snare', 'clap', 'chh', 'ohh', 'perc', 'tom', 'bass', 'sub', 'lead', 'arp', 'pad', 'pulsar', 'launch', 'signal'], accent: ['dragon', 'et'] },
  outro:   { on: ['drone', 'pad', 'moon', 'stars', 'sub'], accent: ['kick', 'chh'] }
};

export class ClubSet {
  constructor(engine, opts) {
    this.E = engine;
    this.onPhase = opts && opts.onPhase;
    this.running = false;
    this.part = 0;
    this.bar0 = 0;
    this.bars = CLUB_PHASES.map(p => p.bars);
    this._saved = null;
    this._riserDone = false;
  }
  get phase() { return CLUB_PHASES[this.part] || CLUB_PHASES[0]; }
  relBar() {
    if (!this.running) return 0;
    return Math.max(0, Math.floor((this.E.step || 0) / 16) - this.bar0);
  }
  phaseBar() {
    const rel = this.relBar();
    let off = 0;
    for (let i = 0; i < this.part; i++) off += this.bars[i];
    return Math.max(0, rel - off);
  }
  totalBars() { return this.bars.reduce((a, b) => a + b, 0); }
  status() {
    if (!this.running) return 'CLUB SET off';
    const p = this.phase;
    return 'CLUB · ' + p.name + ' · takt ' + (this.phaseBar() + 1) + '/' + p.bars + ' · set ' + (this.relBar() + 1) + '/' + this.totalBars();
  }
  start() {
    const E = this.E;
    this._saved = {
      styleId: E.styleId,
      steps: E.steps.map(a => a.slice()),
      mute: E.mute.slice(),
      loopOn: E.loopOn ? E.loopOn.slice() : null,
      fx: Object.assign({}, E.fx),
      bpm: E.bpm,
      swing: E.swing,
      magic: E.magic,
      clubChords: !!E.clubChords,
      clubAuto: !!E.clubAuto
    };
    this.running = true;
    this.part = 0;
    this.bar0 = Math.floor((E.step || 0) / 16);
    this._riserDone = false;
    E.clubAuto = true;
    E.clubChords = true;
    if (E.setSwing && E.swing < 8) E.setSwing(12);
    if (E.setGroove && (E.groove == null || E.groove < 32)) E.setGroove(64);
    this.applyPhase(0, 'start');
  }
  stop(restore) {
    this.running = false;
    const E = this.E;
    E.clubAuto = false;
    if (restore && this._saved) {
      const S = this._saved;
      if (S.styleId) E.applyStyle(S.styleId, { keepBpm: true });
      if (S.steps) E.steps = S.steps.map(a => a.slice());
      if (S.mute) S.mute.forEach((m, i) => { E.mute[i] = m; });
      if (S.loopOn && E.loopOn) S.loopOn.forEach((v, i) => { E.loopOn[i] = v; });
      if (S.fx) Object.keys(S.fx).forEach(k => E.setFx(k, S.fx[k]));
      if (S.magic != null && E.setMagic) E.setMagic(S.magic);
      E.clubChords = !!S.clubChords;
      E.clubAuto = !!S.clubAuto;
      if (E.applyMix) E.applyMix();
    }
    this._saved = null;
    if (this.onPhase) this.onPhase(null, 'stop');
  }
  nextPhase() {
    if (!this.running) return null;
    if (this.part >= CLUB_PHASES.length - 1) {
      this.stop(false);
      if (this.onPhase) this.onPhase(null, 'done');
      return null;
    }
    const next = this.part + 1;
    // rebase bar0 so the new phase starts "now"
    const rel = this.relBar();
    let off = 0;
    for (let i = 0; i < next; i++) off += this.bars[i];
    this.bar0 = Math.floor((this.E.step || 0) / 16) - off;
    this.applyPhase(next, 'next');
    return CLUB_PHASES[next];
  }
  dropNow() {
    if (!this.running) return null;
    const drop = CLUB_PHASES.findIndex(p => p.id === 'drop');
    const mega = CLUB_PHASES.findIndex(p => p.id === 'mega');
    const target = this.part < drop ? drop : (this.part < mega ? mega : mega);
    if (target === this.part) return this.phase;
    const relNow = Math.floor((this.E.step || 0) / 16);
    let off = 0;
    for (let i = 0; i < target; i++) off += this.bars[i];
    this.bar0 = relNow - off;
    this.applyPhase(target, 'drop');
    return CLUB_PHASES[target];
  }
  onBar(step) {
    if (!this.running) return;
    if (step % 16 !== 0) return;
    const bar = Math.floor(step / 16);
    const total = this.totalBars();
    const rel = Math.max(0, bar - this.bar0);
    if (rel >= total) {
      this.stop(false);
      if (this.onPhase) this.onPhase(null, 'done');
      return;
    }
    let off = 0, idx = 0;
    for (let i = 0; i < this.bars.length; i++) {
      if (rel < off + this.bars[i]) { idx = i; break; }
      off += this.bars[i];
    }
    if (idx !== this.part) {
      this._riserDone = false;
      this.applyPhase(idx, 'auto');
    } else {
      this._automate(idx, rel - off, step);
    }
  }
  _automate(idx, phaseBar, step) {
    const p = CLUB_PHASES[idx], E = this.E;
    const bars = p.bars, t = (E.ctx && E.ctx.currentTime) || 0;
    if (p.riser) {
      const x = phaseBar / Math.max(1, bars - 1);
      const cut = Math.round(62 + x * 58);
      E.setFx('cutoff', cut);
      E.setFx('res', Math.round(28 + x * 20));
      E.setFx('pump', Math.round(32 + x * 28));
      if (!this._riserDone && phaseBar >= bars - 2) {
        if (E.playRiser) E.playRiser(t, 8);
        this._riserDone = true;
      }
    }
    if (p.sweep) {
      const x = phaseBar / Math.max(1, bars - 1);
      E.setFx('cutoff', Math.round(88 - x * 46));
      E.setFx('reverb', Math.round(60 + x * 28));
    }
    // fill at end of 4/8 inside the phase (engine also does this when clubAuto)
    if (phaseBar > 0 && phaseBar % 4 === 0 && E.playFill && phaseBar < bars) {
      // engine._clubOrnaments already fires on bar start when clubAuto
    }
  }
  applyPhase(idx, why) {
    this.part = idx;
    const p = CLUB_PHASES[idx];
    const E = this.E;
    const mask = MASKS[p.id];
    if (E.applyClubGroove) E.applyClubGroove(p.groove || 'house');
    for (let i = 0; i < TRACKS.length; i++) {
      const id = TRACKS[i].id;
      const on = mask.on.indexOf(id) >= 0 || mask.accent.indexOf(id) >= 0;
      if (E.loopOn) E.loopOn[i] = on;
      E.mute[i] = !on;
    }
    if (p.fx && E.setFx) Object.keys(p.fx).forEach(k => E.setFx(k, p.fx[k]));
    if (p.magic != null && E.setMagic) E.setMagic(p.magic);
    if (E.applyMix) E.applyMix();
    if (why === 'drop' && E.playFill) {
      try { E.playFill(E.ctx && E.ctx.currentTime, 4); } catch (e) { /* no audio yet */ }
    }
    if (this.onPhase) this.onPhase(p, why || 'next');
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
      const id = running ? CLUB_PHASES[this.part].id : 'done';
      const name = running ? CLUB_PHASES[this.part].name : 'done';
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
    const allParts = CLUB_PHASES.every(p => ids.indexOf(p.id) >= 0);
    return { parts: seen, ids, bars: total, ok: allParts && ids[ids.length - 1] === 'done' };
  }
}
