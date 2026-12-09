// Super Studio 7 · jupiter.js — "Jupiter x7": polifoniczny syntezator WebAudio INSPIROWANY klasycznymi
// polysynthami Rolanda (Jupiter). To NIE jest emulacja ani produkt Rolanda — własna, prosta synteza.
// 2 oscylatory + sub + szum → HPF → LPF (rezonans, obwiednia) → ADSR → chorus → tor 8.
const WAVES = ['sawtooth', 'square', 'triangle', 'sine'];
const ex = (v, a, b) => a * Math.pow(b / a, v / 127);
export const JUP_KEYS = ['w1', 'w2', 'det', 'mix2', 'sub', 'noise', 'hpf', 'cutoff', 'res', 'env', 'a', 'd', 's', 'r', 'chorus', 'arp', 'arprate', 'arpoct'];
export const JUP_PL = { w1: 'Osc 1', w2: 'Osc 2', det: 'Detune', mix2: 'Osc 2 mix', sub: 'Sub', noise: 'Szum', hpf: 'HPF', cutoff: 'Cutoff', res: 'Rezonans', env: 'Env→Filtr', a: 'Attack', d: 'Decay', s: 'Sustain', r: 'Release', chorus: 'Chorus', arp: 'Arp', arprate: 'Arp tempo', arpoct: 'Arp oktawy' };
export const ARP_MODES = ['wył.', 'góra', 'dół', 'góra-dół', 'losowo'];
const P = (name, o) => ({ name, p: Object.assign({ w1: 0, w2: 0, det: 18, mix2: 90, sub: 30, noise: 0, hpf: 10, cutoff: 70, res: 20, env: 50, a: 2, d: 40, s: 60, r: 30, chorus: 50, arp: 0, arprate: 0, arpoct: 1 }, o) });
export const JUP_PRESETS = [
  P('JX·1 Minimal Dub Stab', { w2: 1, cutoff: 52, res: 40, env: 70, a: 0, d: 30, s: 0, r: 22, chorus: 40, sub: 10 }),
  P('JX·2 Sub Bass', { w1: 1, w2: 3, det: 4, mix2: 40, sub: 100, cutoff: 40, res: 30, env: 30, a: 0, d: 45, s: 40, r: 12, chorus: 0 }),
  P('JX·3 Chorus Pad', { w2: 0, det: 30, cutoff: 64, res: 10, env: 20, a: 70, d: 70, s: 100, r: 80, chorus: 110, sub: 0 }),
  P('JX·4 Brass 8', { det: 22, cutoff: 50, res: 16, env: 85, a: 18, d: 55, s: 80, r: 35, chorus: 70 }),
  P('JX·5 Arp Pluck', { w1: 1, w2: 1, det: 12, cutoff: 46, res: 55, env: 75, a: 0, d: 28, s: 0, r: 25, chorus: 45, arp: 3, arprate: 0, arpoct: 2 }),
  P('JX·6 Hoover-ish Lead', { det: 60, mix2: 127, cutoff: 74, res: 25, env: 40, a: 6, d: 60, s: 90, r: 40, chorus: 127, sub: 60 }),
  P('JX·7 Noise Sweep', { w1: 2, w2: 3, mix2: 30, noise: 110, sub: 0, hpf: 50, cutoff: 60, res: 80, env: 100, a: 40, d: 90, s: 30, r: 70, chorus: 60 }),
];
export function jupVal(k, v) {
  switch (k) {
    case 'w1': case 'w2': return WAVES[Math.max(0, Math.min(3, v | 0))];
    case 'det': return v / 127 * 50;
    case 'hpf': return ex(v, 20, 2000);
    case 'cutoff': return ex(v, 80, 16000);
    case 'res': return 0.5 + v / 127 * 19;
    case 'env': return v / 127 * 8000;
    case 'a': return 0.001 + (v / 127) ** 2 * 3;
    case 'd': return 0.01 + (v / 127) ** 2 * 3;
    case 'r': return 0.01 + (v / 127) ** 2 * 4;
    default: return v / 127;
  }
}
export class Jupiter {
  constructor(ctx, out) {
    this.ctx = ctx; this.p = Object.assign({}, JUP_PRESETS[0].p); this.voices = []; this.held = []; this.arpI = 0;
    this.in = ctx.createGain(); this.dry = ctx.createGain(); this.wet = ctx.createGain();
    this.in.connect(this.dry).connect(out);
    const lfo = ctx.createOscillator(); lfo.frequency.value = 0.5; this.lfo = lfo;
    const merger = ctx.createChannelMerger(2);
    [0, 1].forEach(c => { const d = ctx.createDelay(0.05); d.delayTime.value = 0.012 + c * 0.006; const lg = ctx.createGain(); lg.gain.value = c ? -0.003 : 0.003; lfo.connect(lg).connect(d.delayTime); this.in.connect(d).connect(merger, 0, c); });
    merger.connect(this.wet).connect(out); lfo.start();
    const n = ctx.sampleRate * 2, nb = ctx.createBuffer(1, n, ctx.sampleRate), nd = nb.getChannelData(0); for (let i = 0; i < n; i++) nd[i] = Math.random() * 2 - 1; this.noiseBuf = nb;
    this.apply();
  }
  set(k, v) { this.p[k] = v; if (k === 'chorus') this.apply(); }
  load(p) { Object.assign(this.p, p); this.apply(); }
  apply() { const c = this.p.chorus / 127; this.wet.gain.value = c * 0.7; this.dry.gain.value = 1 - c * 0.35; }
  v(k) { return jupVal(k, this.p[k]); }
  noteOn(note, vel = 0.8, t = this.ctx.currentTime, dest = null) {
    const ctx = this.ctx, f = 440 * Math.pow(2, (note - 69) / 12), A = this.v('a'), D = this.v('d'), S = this.v('s');
    if (this.voices.length >= 8) this._kill(this.voices.shift(), t);
    const mix = ctx.createGain(), hp = ctx.createBiquadFilter(), lp = ctx.createBiquadFilter(), amp = ctx.createGain();
    hp.type = 'highpass'; hp.frequency.value = this.v('hpf'); lp.type = 'lowpass'; lp.Q.value = this.v('res');
    const srcs = [];
    const osc = (type, freq, det, gain) => { const o = ctx.createOscillator(); o.type = type; o.frequency.value = freq; o.detune.value = det; const g = ctx.createGain(); g.gain.value = gain; o.connect(g).connect(mix); o.start(t); srcs.push(o); };
    osc(this.v('w1'), f, -this.v('det') / 2, 0.35); osc(this.v('w2'), f, this.v('det') / 2, 0.35 * this.v('mix2'));
    if (this.p.sub > 0) osc('square', f / 2, 0, 0.3 * this.v('sub'));
    if (this.p.noise > 0) { const ns = ctx.createBufferSource(); ns.buffer = this.noiseBuf; ns.loop = true; const g = ctx.createGain(); g.gain.value = 0.3 * this.v('noise'); ns.connect(g).connect(mix); ns.start(t); srcs.push(ns); }
    mix.connect(hp).connect(lp).connect(amp).connect(dest || this.in);
    const co = this.v('cutoff'), ea = this.v('env') * vel, top = Math.min(18000, co + ea);
    lp.frequency.setValueAtTime(co, t); lp.frequency.linearRampToValueAtTime(top, t + A); lp.frequency.setTargetAtTime(co + ea * S, t + A, D / 3 + 0.001);
    amp.gain.setValueAtTime(0, t); amp.gain.linearRampToValueAtTime(vel, t + A); amp.gain.setTargetAtTime(vel * S, t + A, D / 3 + 0.001);
    const vo = { note, srcs, amp, lp, t0: t }; this.voices.push(vo); return vo;
  }
  noteOff(note, t = this.ctx.currentTime) { const i = this.voices.findIndex(v => v.note === note && !v.off); if (i < 0) return; const vo = this.voices[i]; vo.off = true; this._release(vo, t); setTimeout(() => { const j = this.voices.indexOf(vo); if (j >= 0) this.voices.splice(j, 1); }, (t - this.ctx.currentTime + this.v('r') * 2 + 0.3) * 1000); }
  _release(vo, t) { const R = this.v('r'); const g = vo.amp.gain; if (g.cancelAndHoldAtTime) g.cancelAndHoldAtTime(t); else { g.cancelScheduledValues(t); } g.setTargetAtTime(0, t, R / 4 + 0.002); vo.lp.frequency.setTargetAtTime(this.v('cutoff'), t, R / 4 + 0.002); vo.srcs.forEach(s => { try { s.stop(t + R * 1.6 + 0.1); } catch (e) {} }); }
  _kill(vo, t) { vo.off = true; vo.amp.gain.setTargetAtTime(0, t, 0.005); vo.srcs.forEach(s => { try { s.stop(t + 0.05); } catch (e) {} }); }
  playNote(note, vel, t, dur, dest) { const vo = this.noteOn(note, vel, t, dest); vo.off = true; this._release(vo, t + Math.max(0.03, dur)); setTimeout(() => { const j = this.voices.indexOf(vo); if (j >= 0) this.voices.splice(j, 1); }, (t - this.ctx.currentTime + dur + this.v('r') * 2 + 0.3) * 1000); }
  hold(note, on) { if (on) { if (!this.held.includes(note)) this.held.push(note); } else this.held = this.held.filter(n => n !== note); }
  get arpOn() { return this.p.arp > 0; }
  arpStep(step, t, stepDur, dest) {
    if (!this.arpOn || !this.held.length) return null;
    if (this.p.arprate == 1 && step % 2) return null;
    const oct = Math.max(1, Math.min(3, this.p.arpoct | 0)), base = [...this.held].sort((a, b) => a - b), seq = [];
    for (let o = 0; o < oct; o++) base.forEach(n => seq.push(n + 12 * o));
    let n; const m = this.p.arp | 0, L = seq.length;
    if (m === 1) n = seq[this.arpI % L]; else if (m === 2) n = seq[L - 1 - (this.arpI % L)];
    else if (m === 3) { const cyc = Math.max(1, L * 2 - 2), k = this.arpI % cyc; n = seq[k < L ? k : cyc - k]; } else n = seq[Math.floor(Math.random() * L)];
    this.arpI++; this.playNote(n, 0.75, t, stepDur * (this.p.arprate == 1 ? 1.6 : 0.8), dest); return n;
  }
}
