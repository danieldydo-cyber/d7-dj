// Super Studio 7 · engine.js — graf audio, 8 torów (jak Circuit Rhythm), sekwencer/zegar, 32 decki pętli.
import { TRACK_PARAMS, TRACK_DEFAULT, trackVal, distCurve, bpmFromRaw, clamp } from './params.js';
import { VOICES, buildBuffers, impulse } from './voices.js';
import { GENS, barPattern, defaultGens } from './gen7.js';
import { Jupiter, JUP_PRESETS, JUP_KEYS } from './jupiter.js';
import { HMTECHNI } from './presets.js';

export const BAR_LENS = [1, 2, 4, 8, 16];
export const TRACK_NAMES = [...VOICES.map(v => v.name), 'Jupiter x7'];
const ex = (v, a, b) => a * Math.pow(b / a, v / 127);
const newDeck = (i) => ({ id: i, len: 4, events: [], state: 'empty', mute: false, solo: false, startStep: 0, recStart: 0 });

export class Engine {
  constructor() {
    this.ctx = null; this.raw = {}; this.listeners = {}; this.playing = false; this.ext = false;
    this.bpm = 124; this.swing = 0; this.step = 0; this.nextTime = 0; this.tickCount = 0; this.extTicks = [];
    this.gens = defaultGens(); this.genOn = true; this.decks = Array.from({ length: 32 }, (_, i) => newDeck(i));
    this.jupPreset = 0; this.jupP = Object.assign({}, JUP_PRESETS[0].p); this.clockOut = null; this.pendingRec = {};
    this.presetName = ''; this.loadPreset(HMTECHNI);
  }
  on(ev, fn) { (this.listeners[ev] = this.listeners[ev] || []).push(fn); }
  emit(ev, ...a) { (this.listeners[ev] || []).forEach(f => { try { f(...a); } catch (e) { console.warn(e); } }); }
  get stepDur() { return 60 / this.bpm / 4; }

  // ---------- audio ----------
  initAudio() {
    if (this.ctx) { if (this.ctx.state !== 'running') this.ctx.resume(); return this.ctx; }
    const AC = window.AudioContext || window.webkitAudioContext; const ctx = this.ctx = new AC({ latencyHint: 'interactive' });
    this.buffers = buildBuffers(ctx);
    const comp = this.comp = ctx.createDynamicsCompressor(); comp.threshold.value = -14; comp.ratio.value = 3; comp.attack.value = 0.004; comp.release.value = 0.15;
    this.masterG = ctx.createGain(); this.analyser = ctx.createAnalyser(); this.analyser.fftSize = 1024; this.analyser.smoothingTimeConstant = 0.78;
    this.mix = ctx.createGain(); this.mix.gain.value = 0.8; this.mix.connect(comp).connect(this.masterG).connect(this.analyser).connect(ctx.destination);
    this.rec = ctx.createConvolver(); this.rec.buffer = impulse(ctx); this.revIn = ctx.createGain(); this.revOut = ctx.createGain(); this.revOut.gain.value = 0.55;
    this.revIn.connect(this.rec).connect(this.revOut).connect(comp);
    this.dlyIn = ctx.createGain(); this.dly = ctx.createDelay(2); this.fb = ctx.createGain(); const dlp = ctx.createBiquadFilter(), dhp = ctx.createBiquadFilter();
    dlp.type = 'lowpass'; dlp.frequency.value = 2600; dhp.type = 'highpass'; dhp.frequency.value = 280; this.dlyOut = ctx.createGain(); this.dlyOut.gain.value = 0.6;
    this.dlyIn.connect(dhp).connect(this.dly); this.dly.connect(dlp).connect(this.fb).connect(this.dly); dlp.connect(this.dlyOut).connect(comp); dlp.connect(this.revIn);
    this.tracks = TRACK_NAMES.map((n, i) => {
      const t = { input: ctx.createGain(), sh: ctx.createWaveShaper(), hp: ctx.createBiquadFilter(), lp: ctx.createBiquadFilter(), pan: ctx.createStereoPanner(), g: ctx.createGain(), rs: ctx.createGain(), ds: ctx.createGain(), meter: 0 };
      t.hp.type = 'highpass'; t.lp.type = 'lowpass'; t.sh.oversample = '2x';
      t.input.connect(t.sh).connect(t.hp).connect(t.lp).connect(t.pan).connect(t.g).connect(this.mix); t.g.connect(t.rs).connect(this.revIn); t.g.connect(t.ds).connect(this.dlyIn);
      return t;
    });
    this.jup = new Jupiter(ctx, this.tracks[7].input); this.jup.load(this.jupP);
    this.deckStrips = {};
    this.applyAll(); this.emit('audio', ctx); return ctx;
  }
  applyAll() { Object.keys(this.raw).forEach(k => this.applyParam(k, this.raw[k])); this.updateDelay(); }
  updateDelay() { if (!this.ctx) return; this.dly.delayTime.setTargetAtTime(this.stepDur * 3, this.ctx.currentTime, 0.05); this.fb.gain.value = (this.raw['fx.fb'] ?? 70) / 127 * 0.85; }

  // ---------- parametry: klucz -> wartość 0..127 (UI, MIDI CC i MIDI learn używają tego samego) ----------
  setParam(key, v, src = 'ui') {
    v = clamp(Math.round(+v)); this.raw[key] = v;
    const m = /^gen(\d)\.(density|variation)$/.exec(key); if (m) this.gens[m[1] - 1][m[2]] = v;
    if (key === 'bpm') this.setBpm(bpmFromRaw(v), false);
    if (key === 'swing') this.swing = v;
    if (/^jup\./.test(key)) { const k = key.slice(4); this.jupP[k] = v; if (this.jup) this.jup.set(k, v); }
    this.applyParam(key, v); this.emit('param', key, v, src); return v;
  }
  applyParam(key, v) {
    if (!this.ctx) return; const now = this.ctx.currentTime, m = /^t(\d)\.(\w+)$/.exec(key);
    if (m) { const t = this.tracks[m[1] - 1], name = m[2], x = trackVal(name, v); if (!t) return;
      if (name === 'dist') t.sh.curve = distCurve(x);
      else if (name === 'hpf') t.hp.frequency.setTargetAtTime(x, now, 0.01);
      else if (name === 'lpf') t.lp.frequency.setTargetAtTime(x, now, 0.01);
      else if (name === 'res') { t.lp.Q.value = x; t.hp.Q.value = Math.min(8, x / 2); }
      else if (name === 'level') t.g.gain.setTargetAtTime(x, now, 0.01);
      else if (name === 'pan') t.pan.pan.setTargetAtTime(x, now, 0.01);
      else if (name === 'rev') t.rs.gain.setTargetAtTime(x, now, 0.01);
      else if (name === 'dly') t.ds.gain.setTargetAtTime(x, now, 0.01);
      return; }
    if (key === 'master') this.masterG.gain.setTargetAtTime(Math.pow(v / 127, 1.4), now, 0.02);
    if (key === 'fx.fb') this.updateDelay();
    const d = /^deck(\d+)\.(vol|filt)$/.exec(key); if (d) this.applyDeck(d[1] - 1);
  }
  setBpm(b, emit = true) { this.bpm = clamp(Math.round(b), 79, 140); this.raw.bpm = Math.round((this.bpm - 79) / 61 * 127); this.updateDelay(); if (emit) this.emit('bpm', this.bpm); else this.emit('bpm', this.bpm); }
  tv(i, name) { return trackVal(name, this.raw[`t${i + 1}.${name}`] ?? TRACK_DEFAULT[name]); }

  // ---------- granie dźwięku na torze ----------
  // tr 0..6 = sampler (bufory 7 generatorów), tr 7 = Jupiter x7
  trigger(tr, note, vel = 0.9, t = null, opt = {}) {
    if (!this.ctx) return false; const ctx = this.ctx; t = t ?? ctx.currentTime;
    if (opt.live) this.recordEvent(tr, note, vel, t, opt);
    const dest = opt.dest || null;
    if (tr === 7) { if (opt.live && opt.hold) return true; this.jup.playNote(note ?? 57, vel, t, opt.dur ?? this.stepDur * 2, dest); this.flash(tr, t); return true; }
    const b = this.buffers[tr], V = VOICES[tr]; if (!b) return false;
    const tune = this.tv(tr, 'tune'), semis = (V.base != null && note != null) ? note - V.base + tune : tune;
    const rate = Math.pow(2, semis / 12), off = this.tv(tr, 'start') * b.duration, len = Math.max(0.012, (b.duration - off) * this.tv(tr, 'length') / rate), sl = this.tv(tr, 'slope');
    const src = ctx.createBufferSource(); src.buffer = b; src.playbackRate.value = rate; const g = ctx.createGain(), G = g.gain;
    if (sl >= 0) { const a = Math.max(0.0015, sl * len * 0.6); G.setValueAtTime(0, t); G.linearRampToValueAtTime(vel, t + a); G.setValueAtTime(vel, Math.max(t + a, t + len - 0.01)); G.linearRampToValueAtTime(0, t + len); }
    else { const dec = Math.max(0.01, len * (1 + sl) * 0.95); G.setValueAtTime(0, t); G.linearRampToValueAtTime(vel, t + 0.0015); G.exponentialRampToValueAtTime(0.0005, t + Math.min(len, dec)); G.setValueAtTime(0, t + Math.min(len, dec) + 0.001); }
    src.connect(g).connect(dest || this.tracks[tr].input); src.start(t, off); src.stop(t + len + 0.02); this.flash(tr, t); return true;
  }
  flash(tr, t) { const d = Math.max(0, (t - this.ctx.currentTime) * 1000); setTimeout(() => this.emit('hit', tr), d); }
  liveNoteOn(tr, note, vel) { // pady / MIDI / klawiatura
    if (!this.ctx) this.initAudio();
    if (tr === 7) { this.jup.hold(note, true); if (this.jup.arpOn) return; const vo = this.jup.noteOn(note, vel); this.recordEvent(7, note, vel, this.ctx.currentTime, { jupOn: true }); this.emit('hit', 7); return vo; }
    return this.trigger(tr, note, vel, null, { live: true });
  }
  liveNoteOff(tr, note) { if (tr !== 7 || !this.jup) return; this.jup.hold(note, false); this.jup.noteOff(note); const p = this.pendingRec[note]; if (p) { p.forEach(ev => ev.d = Math.max(0.05, this.ctx.currentTime - ev._t0)); delete this.pendingRec[note]; } }

  // ---------- transport ----------
  start() { this.initAudio(); if (this.playing) return; this.playing = true; this.step = 0; this.nextTime = this.ctx.currentTime + 0.08; this.decks.forEach(d => { if (d.state === 'playing') d.state = 'queued'; });
    if (!this.ext) { this.timer = setInterval(() => this.pump(), 20); this.pump(); }
    this.midiSend([0xFA], this.nextTime); this.emit('transport', true); }
  stop() { this.playing = false; clearInterval(this.timer); this.timer = null; this.midiSend([0xFC]); this.decks.forEach(d => { if (d.state === 'queued' || d.state === 'stopq') d.state = d.events.length ? 'stopped' : 'empty'; if (d.state === 'rec' || d.state === 'recq') d.state = d.events.length ? 'stopped' : 'empty'; if (d.state === 'playing') d.state = 'stopped'; }); this.emit('decks'); this.emit('transport', false); }
  pump() { if (!this.playing || this.ext) return; while (this.nextTime < this.ctx.currentTime + 0.12) { const sw = (this.step % 2) ? this.stepDur * (this.swing / 127) * 0.5 : 0; this.scheduleStep(this.step, this.nextTime + sw); this.nextTime += this.stepDur; this.step++; } }
  stepAtTime(t) { return this.step - (this.nextTime - t) / this.stepDur; }
  scheduleStep(step, t) {
    const bar = Math.floor(step / 16), s = step % 16;
    if (s === 0) this.deckBar(step);
    if (this.genOn) this.gens.forEach((g, gi) => { if (!g.on) return; const ev = barPattern(gi, g, bar)[s]; if (ev) this.trigger(GENS[gi].track, ev.n ?? null, ev.v, t); });
    this.deckStep(step, t);
    if (this.jup) this.jup.arpStep(step, t, this.stepDur);
    if (!this.ext) for (let k = 0; k < 6; k++) this.midiSend([0xF8], t + k * this.stepDur / 6);
    const d = Math.max(0, (t - this.ctx.currentTime) * 1000); setTimeout(() => this.emit('step', step), d);
  }
  // zewnętrzny zegar MIDI (24 PPQN): 6 ticków = 1/16
  extStart() { this.initAudio(); this.ext = true; clearInterval(this.timer); this.playing = true; this.step = 0; this.tickCount = 0; this.extTicks = []; this.emit('transport', true); }
  extContinue() { this.initAudio(); this.ext = true; this.playing = true; this.emit('transport', true); }
  extStop() { this.stop(); }
  extTick(ms = performance.now()) {
    this.extTicks.push(ms); if (this.extTicks.length > 25) this.extTicks.shift();
    if (this.extTicks.length >= 13) { const a = this.extTicks, per = (a[a.length - 1] - a[0]) / (a.length - 1); const b = 60000 / (per * 24); if (b > 40 && b < 300 && Math.abs(b - this.bpm) >= 1) this.setBpm(b); }
    if (!this.playing || !this.ext || !this.ctx) return;
    if (this.tickCount % 6 === 0) { const t = this.ctx.currentTime + 0.03; this.nextTime = t + this.stepDur; this.scheduleStep(this.step, t); this.step++; }
    this.tickCount++;
  }
  midiSend(bytes, t = null) { const o = this.clockOut; if (!o) return; try { const ts = t == null || !this.ctx ? undefined : performance.now() + Math.max(0, (t - this.ctx.currentTime) * 1000); o.send(bytes, ts); } catch (e) {} }

  // ---------- 32 decki pętli (4 banki × 8) ----------
  deckBar(step) {
    let ch = false;
    this.decks.forEach(d => {
      const L = d.len * 16;
      if (d.state === 'queued') { d.state = 'playing'; d.startStep = step; ch = true; }
      else if (d.state === 'stopq') { d.state = 'stopped'; ch = true; }
      else if (d.state === 'recq') { d.state = 'rec'; d.recStart = step; d.events = []; ch = true; }
      else if (d.state === 'rec' && step - d.recStart >= L) { d.state = 'playing'; d.startStep = d.recStart; ch = true; }
    });
    if (ch) this.emit('decks');
  }
  deckStep(step, t) {
    const solo = this.decks.some(d => d.solo && d.state === 'playing');
    for (const d of this.decks) {
      if (d.state !== 'playing' && d.state !== 'stopq') continue; if (d.mute || (solo && !d.solo)) continue;
      const pos = ((step - d.startStep) % (d.len * 16) + d.len * 16) % (d.len * 16);
      for (const ev of d.events) if (ev.s === pos) this.trigger(ev.tr, ev.n, ev.v, t, { dest: this.strip(d.id, ev.tr), dur: ev.d });
    }
  }
  strip(di, tr) {
    const k = di + ':' + tr; let s = this.deckStrips[k]; if (s) return s.g;
    const g = this.ctx.createGain(), f = this.ctx.createBiquadFilter(); g.connect(f).connect(tr === 7 ? this.jup.in : this.tracks[tr].input);
    s = this.deckStrips[k] = { g, f, di }; this.applyDeck(di); return g;
  }
  applyDeck(di) {
    if (!this.ctx) return; const vol = this.raw[`deck${di + 1}.vol`] ?? 100, fv = this.raw[`deck${di + 1}.filt`] ?? 64;
    Object.values(this.deckStrips).filter(s => s.di === di).forEach(s => {
      s.g.gain.value = Math.pow(vol / 127, 1.5) * 1.25;
      if (fv < 62) { s.f.type = 'lowpass'; s.f.frequency.value = ex(fv, 120, 18000) ; s.f.Q.value = 2; }
      else if (fv > 66) { s.f.type = 'highpass'; s.f.frequency.value = ex(fv - 64, 20, 6000) * 1; s.f.Q.value = 2; }
      else { s.f.type = 'lowpass'; s.f.frequency.value = 20000; s.f.Q.value = 0.7; }
    });
  }
  recordEvent(tr, note, vel, t, opt = {}) {
    const recs = this.decks.filter(d => d.state === 'rec'); if (!recs.length || !this.ctx) return;
    const q = Math.round(this.stepAtTime(t));
    recs.forEach(d => { const L = d.len * 16, s = ((q - d.recStart) % L + L) % L; const ev = { s, tr, n: note ?? null, v: +vel.toFixed(2) };
      if (tr === 7) { ev.d = this.stepDur * 2; if (opt.jupOn) { ev._t0 = t; (this.pendingRec[note] = this.pendingRec[note] || []).push(ev); } }
      d.events.push(ev); });
    this.emit('decks');
  }
  deckToggle(i) { const d = this.decks[i];
    if (d.state === 'playing') d.state = 'stopq'; else if (d.state === 'queued') d.state = d.events.length ? 'stopped' : 'empty';
    else if (d.state === 'stopq') d.state = 'playing'; else if (d.state === 'stopped') d.state = 'queued';
    else if (d.state === 'rec' || d.state === 'recq') d.state = d.events.length ? 'playing' : 'empty';
    if (!this.playing && d.state === 'stopq') d.state = 'stopped'; this.emit('decks'); }
  deckRec(i) { const d = this.decks[i]; if (d.state === 'rec' || d.state === 'recq') { d.state = d.events.length ? 'playing' : 'empty'; d.startStep = d.recStart; } else d.state = 'recq'; this.emit('decks'); }
  deckCapture(i) { // nagrywa aktualne wzory generatorów do decka (dla jego długości), wyłączanie generatorów robi UI
    const d = this.decks[i], ev = [];
    for (let b = 0; b < d.len; b++) this.gens.forEach((g, gi) => { if (!g.on) return; barPattern(gi, g, b).forEach((e, s) => { if (e) ev.push({ s: b * 16 + s, tr: GENS[gi].track, n: e.n ?? null, v: e.v }); }); });
    d.events = ev; if (d.state === 'empty') d.state = 'stopped'; this.emit('decks'); return ev.length; }
  deckClear(i) { const d = this.decks[i]; Object.assign(d, newDeck(i), { len: d.len }); this.emit('decks'); }
  deckLen(i, len) { const d = this.decks[i]; d.len = BAR_LENS.includes(+len) ? +len : 4; d.events = d.events.filter(e => e.s < d.len * 16); this.emit('decks'); }

  // ---------- generatory ----------
  magic(gi) { const g = this.gens[gi]; g.seed = (Math.random() * 1e9) | 0; delete g._fixed; g.variation = clamp(20 + Math.random() * 70 | 0); this.raw[`gen${gi + 1}.variation`] = g.variation; this.emit('gens'); }
  magicAll() { this.gens.forEach((_, i) => this.magic(i)); }

  // ---------- presety / stan ----------
  loadPreset(p) {
    this.presetName = p.name; this.setBpm(p.bpm); this.swing = p.swing || 0; this.raw.swing = this.swing;
    p.tracks.forEach((t, i) => Object.keys(t).forEach(k => this.setParam(`t${i + 1}.${k}`, t[k], 'preset')));
    this.gens = p.gens.map(g => Object.assign({}, g)); this.gens.forEach((g, i) => { this.raw[`gen${i + 1}.density`] = g.density; this.raw[`gen${i + 1}.variation`] = g.variation; });
    this.loadJup(p.jupPreset || 0); this.setParam('master', p.master ?? 100, 'preset'); this.setParam('fx.fb', p.delayFb ?? 70, 'preset');
    for (let i = 0; i < 32; i++) { this.raw[`deck${i + 1}.vol`] = this.raw[`deck${i + 1}.vol`] ?? 100; this.raw[`deck${i + 1}.filt`] = this.raw[`deck${i + 1}.filt`] ?? 64; }
    this.emit('preset', p.name);
  }
  loadJup(i) { this.jupPreset = i; const p = JUP_PRESETS[i].p; JUP_KEYS.forEach(k => this.setParam('jup.' + k, p[k], 'preset')); }
  getState() {
    return { app: 'Super Studio AI SI DJ 7', v: 1, saved: new Date().toISOString(), preset: this.presetName, bpm: this.bpm, raw: Object.assign({}, this.raw),
      gens: this.gens.map(({ _fixed, ...g }) => g), genOn: this.genOn, jupPreset: this.jupPreset,
      decks: this.decks.map(d => ({ id: d.id, len: d.len, mute: d.mute, solo: d.solo, events: d.events.map(({ _t0, ...e }) => e) })) };
  }
  setState(s) {
    if (!s || s.v !== 1 || !s.raw) throw new Error('Zły format presetu Studio 7');
    this.presetName = s.preset || 'Import'; this.jupPreset = s.jupPreset | 0;
    Object.keys(s.raw).forEach(k => this.setParam(k, s.raw[k], 'load')); this.setBpm(s.bpm || 124);
    if (Array.isArray(s.gens) && s.gens.length === 7) this.gens = s.gens.map(g => Object.assign({}, g));
    this.genOn = s.genOn !== false;
    if (Array.isArray(s.decks)) s.decks.slice(0, 32).forEach((sd, i) => { const d = this.decks[i]; d.len = BAR_LENS.includes(sd.len) ? sd.len : 4; d.mute = !!sd.mute; d.solo = !!sd.solo; d.events = (sd.events || []).filter(e => e && e.s >= 0 && e.s < d.len * 16 && e.tr >= 0 && e.tr < 8); d.state = d.events.length ? 'stopped' : 'empty'; });
    this.emit('preset', this.presetName); this.emit('decks'); this.emit('gens');
  }
}
