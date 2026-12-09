// Holo7 · WebAudio engine: 20-track 16-step sequencer, 29 faders, FX, REC, Kosmos hook.
import { TRACKS, FX, STARS, MOON, ET_MOTIF_HZ, SCALES, STYLES, CLUB_GROOVES, clubDegrees, pat } from './data.js';
import { findStyle } from './styles77.js';

const clamp = (v, a, b) => Math.max(a, Math.min(b, v));
const midiHz = (n) => 440 * Math.pow(2, (n - 69) / 12);
const expScale = (x, a, b) => a * Math.pow(b / a, clamp(x, 0, 1));

function noiseBuf(ctx, sec) {
  const n = Math.floor(ctx.sampleRate * sec);
  const b = ctx.createBuffer(1, n, ctx.sampleRate);
  const d = b.getChannelData(0);
  let b0 = 0, b1 = 0, b2 = 0;
  for (let i = 0; i < n; i++) {
    const w = Math.random() * 2 - 1;
    b0 = 0.99886 * b0 + w * 0.0555179;
    b1 = 0.99332 * b1 + w * 0.0750759;
    b2 = 0.96900 * b2 + w * 0.1538520;
    d[i] = (b0 + b1 + b2 + w * 0.268) * 0.22;
  }
  return b;
}
function impulse(ctx, sec) {
  const n = Math.floor(ctx.sampleRate * sec);
  const b = ctx.createBuffer(2, n, ctx.sampleRate);
  for (let c = 0; c < 2; c++) {
    const d = b.getChannelData(c);
    for (let i = 0; i < n; i++) d[i] = (Math.random() * 2 - 1) * Math.pow(1 - i / n, 2.6);
  }
  return b;
}
function softClipCurve() {
  const n = 1024, c = new Float32Array(n);
  for (let i = 0; i < n; i++) {
    const x = i / (n - 1) * 2 - 1;
    c[i] = Math.tanh(x * 1.15) / Math.tanh(1.15);
  }
  return c;
}
function distCurve(amount) {
  const n = 1024, c = new Float32Array(n);
  if (amount < 0.008) {
    for (let i = 0; i < n; i++) c[i] = i / (n - 1) * 2 - 1;
    return c;
  }
  const k = amount * 36 + 1;
  const den = Math.tanh(k);
  for (let i = 0; i < n; i++) {
    const x = i / (n - 1) * 2 - 1;
    c[i] = Math.tanh(x * k) / den;
  }
  return c;
}

const BITCRUSH_WORKLET = `
class HoloBitcrush extends AudioWorkletProcessor {
  static get parameterDescriptors() {
    return [
      { name: 'bits', defaultValue: 16, minValue: 2, maxValue: 16 },
      { name: 'norm', defaultValue: 0, minValue: 0, maxValue: 1 }
    ];
  }
  constructor() { super(); this.holdL = 0; this.holdR = 0; this.ph = 0; }
  process(inputs, outputs, params) {
    const input = inputs[0], output = outputs[0];
    if (!input || !input[0] || !output || !output[0]) return true;
    const bits = params.bits[0], norm = params.norm[0];
    const step = Math.pow(2, Math.max(2, bits) - 1);
    const holdLen = 1 + Math.floor(norm * 20);
    const chs = output.length;
    for (let c = 0; c < chs; c++) {
      const inp = input[c] || input[0], out = output[c];
      for (let i = 0; i < out.length; i++) {
        if (norm < 0.008) { out[i] = inp[i]; continue; }
        if (i % holdLen === 0) {
          const q = Math.round(inp[i] * step) / step;
          if (c === 0) this.holdL = q; else this.holdR = q;
        }
        out[i] = c === 0 ? this.holdL : this.holdR;
      }
    }
    return true;
  }
}
registerProcessor('holo-bitcrush', HoloBitcrush);
`;

function encodeWav(chunks, sampleRate, channels) {
  let frames = 0;
  for (const c of chunks) frames += c.length;
  const n = frames * channels;
  const buf = new ArrayBuffer(44 + n * 2);
  const v = new DataView(buf);
  const w = (o, s) => { for (let i = 0; i < s.length; i++) v.setUint8(o + i, s.charCodeAt(i)); };
  w(0, 'RIFF'); v.setUint32(4, 36 + n * 2, true); w(8, 'WAVE'); w(12, 'fmt ');
  v.setUint32(16, 16, true); v.setUint16(20, 1, true); v.setUint16(22, channels, true);
  v.setUint32(24, sampleRate, true); v.setUint32(28, sampleRate * channels * 2, true);
  v.setUint16(32, channels * 2, true); v.setUint16(34, 16, true); w(36, 'data'); v.setUint32(40, n * 2, true);
  let p = 44;
  for (const ch of chunks) {
    for (let i = 0; i < ch.length; i++) {
      for (let c = 0; c < channels; c++) {
        const s = Math.max(-1, Math.min(1, ch[i][c] != null ? ch[i][c] : ch[i]));
        v.setInt16(p, s < 0 ? s * 0x8000 : s * 0x7fff, true);
        p += 2;
      }
    }
  }
  return new Blob([buf], { type: 'audio/wav' });
}

export class Engine {
  constructor() {
    this.ctx = null;
    this.playing = false;
    this.bpm = 124;
    this.swing = 4;
    this.groove = 48;
    this.clubAuto = false;
    this.clubChords = false;
    this._fillUntil = -1;
    this.step = 0;
    this.nextTime = 0;
    this.styleId = 'minimal';
    this.starId = 'sirius';
    this.levels = TRACKS.map(t => t.def);
    this.master = 100;
    this.fx = { cutoff: 100, res: 30, delay: 28, reverb: 22, dist: 8, crush: 0, flanger: 6, pump: 48 };
    this.mute = TRACKS.map(() => false);
    this.solo = TRACKS.map(() => false);
    this.steps = TRACKS.map(() => new Array(16).fill(0));
    this.degrees = { bass: new Array(16).fill(0), sub: new Array(16).fill(0), lead: new Array(16).fill(0), arp: new Array(16).fill(0) };
    this.scale = SCALES.minor;
    this.scaleId = 'minor';
    this.root = 36;
    this.listeners = {};
    this.kosmos = null;
    this.clockOut = null;
    this.notesOut = false;
    this.recOn = false;
    this._recChunks = [];
    this._wavChunks = [];
    this._mediaRec = null;
    this.loopOn = TRACKS.map(() => true);
    this.xfader = 64;
    this.colorFx = 'filter';
    this.colorAmt = 0;
    this.beatFx = 'echo';
    this.beatAmt = 0;
    this.beatDiv = '1/4';
    this._recCanvas = null;
    this._recKind = 'audio';
    this.lastRec = [];
    this.magic = 64;
    this.magicVis = 1;
    this.magicSpeed = 1;
    this.magicEnergy = 0.7;
    this.fullMagic = false;
    this._offline = false;
    this.applyStyle('minimal', { silent: true });
  }
  on(ev, fn) { (this.listeners[ev] = this.listeners[ev] || []).push(fn); }
  emit(ev, ...a) { (this.listeners[ev] || []).forEach(f => { try { f(...a); } catch (e) { console.warn(e); } }); }
  get stepDur() { return 60 / this.bpm / 4; }

  async initAudio(existing) {
    if (this.ctx && !existing) {
      if (this.ctx.state !== 'running' && this.ctx.resume) {
        try { await this.ctx.resume(); } catch (e) { /* offline or locked */ }
      }
      return this.ctx;
    }
    const AC = window.AudioContext || window.webkitAudioContext;
    const ctx = this.ctx = existing || new AC({ latencyHint: 'interactive' });
    this._offline = (typeof OfflineAudioContext !== 'undefined' && ctx instanceof OfflineAudioContext);
    this._noise = noiseBuf(ctx, 1.6);

    const masterG = this.masterG = ctx.createGain();
    masterG.gain.value = Math.pow(this.master / 127, 1.15);
    this.analyser = ctx.createAnalyser();
    this.analyser.fftSize = 1024;
    this.analyser.smoothingTimeConstant = 0.78;
    if (!this._offline) this.capture = ctx.createMediaStreamDestination();

    // FX chain: dist -> crush -> filter -> flanger -> (dry + delay + reverb) -> pump split later at tracks
    this.fxBus = ctx.createGain(); this.fxBus.gain.value = 1;
    this.shaper = ctx.createWaveShaper(); this.shaper.oversample = '2x'; this.shaper.curve = distCurve(0);
    this.crushIn = ctx.createGain(); this.crushOut = ctx.createGain();
    this.lp = ctx.createBiquadFilter(); this.lp.type = 'lowpass'; this.lp.frequency.value = 12000; this.lp.Q.value = 0.7;
    this.flDelay = ctx.createDelay(0.05); this.flLfo = ctx.createOscillator(); this.flLfoG = ctx.createGain();
    this.flDelay.delayTime.value = 0.006; this.flLfo.type = 'sine'; this.flLfo.frequency.value = 0.35;
    this.flLfoG.gain.value = 0; this.flLfo.connect(this.flLfoG).connect(this.flDelay.delayTime); this.flLfo.start();
    this.flWet = ctx.createGain(); this.flWet.gain.value = 0;
    this.flFb = ctx.createGain(); this.flFb.gain.value = 0.15;
    this.dry = ctx.createGain(); this.dry.gain.value = 1;

    this.dly = ctx.createDelay(2); this.dlyFb = ctx.createGain(); this.dlyWet = ctx.createGain();
    this.dlyLp = ctx.createBiquadFilter(); this.dlyLp.type = 'lowpass'; this.dlyLp.frequency.value = 2800;
    this.dly.delayTime.value = 0.25; this.dlyFb.gain.value = 0.35; this.dlyWet.gain.value = 0.2;

    this.rev = ctx.createConvolver(); this.rev.buffer = impulse(ctx, 1.9);
    this.revIn = ctx.createGain(); this.revOut = ctx.createGain();
    this.revIn.gain.value = 1; this.revOut.gain.value = 0.2;

    this.pumpG = ctx.createGain(); this.pumpG.gain.value = 1;
    this.kickBus = ctx.createGain(); // bypasses pump

    // Bypass first so playback can start immediately; worklet rewires in when ready.
    this._crushReady = false;
    this.crushIn.connect(this.crushOut);

    this.fxBus.connect(this.shaper).connect(this.crushIn);
    this.crushOut.connect(this.lp);
    this.lp.connect(this.dry);
    this.lp.connect(this.flDelay); this.flDelay.connect(this.flFb).connect(this.flDelay);
    this.flDelay.connect(this.flWet);
    this.dry.connect(this.pumpG); this.flWet.connect(this.pumpG);
    this.lp.connect(this.dly); this.dly.connect(this.dlyLp).connect(this.dlyFb).connect(this.dly);
    this.dlyLp.connect(this.dlyWet).connect(this.pumpG);
    this.lp.connect(this.revIn); this.flWet.connect(this.revIn);
    this.dlyWet.connect(this.revIn);
    this.revIn.connect(this.rev).connect(this.revOut).connect(this.pumpG);

    this.mixBus = ctx.createGain();
    this.pumpG.connect(this.mixBus);
    this.kickBus.connect(this.mixBus);

    this.colorFilter = ctx.createBiquadFilter();
    this.colorFilter.type = 'lowpass';
    this.colorFilter.frequency.value = 16000;
    this.colorFilter.Q.value = 0.7;
    this.colorNoiseG = ctx.createGain(); this.colorNoiseG.gain.value = 0;
    this.colorNoise = ctx.createBufferSource();
    this.colorNoise.buffer = this._noise; this.colorNoise.loop = true;
    const nHp = ctx.createBiquadFilter(); nHp.type = 'highpass'; nHp.frequency.value = 800;
    this.colorNoise.connect(nHp).connect(this.colorNoiseG);

    this.dubDly = ctx.createDelay(2);
    this.dubFb = ctx.createGain(); this.dubWet = ctx.createGain();
    this.dubLp = ctx.createBiquadFilter(); this.dubLp.type = 'lowpass'; this.dubLp.frequency.value = 1800;
    this.dubDly.delayTime.value = 0.375; this.dubFb.gain.value = 0.45; this.dubWet.gain.value = 0;

    this.beatEcho = ctx.createDelay(4);
    this.beatEchoFb = ctx.createGain(); this.beatEchoWet = ctx.createGain();
    this.beatEchoLp = ctx.createBiquadFilter(); this.beatEchoLp.type = 'lowpass'; this.beatEchoLp.frequency.value = 3500;
    this.beatEcho.delayTime.value = 0.5; this.beatEchoFb.gain.value = 0.35; this.beatEchoWet.gain.value = 0;

    this.beatRevIn = ctx.createGain(); this.beatRevOut = ctx.createGain();
    this.beatRev = ctx.createConvolver(); this.beatRev.buffer = impulse(ctx, 1.6);
    this.beatRevIn.gain.value = 1; this.beatRevOut.gain.value = 0;

    this.phaserIn = ctx.createGain(); this.phaserWet = ctx.createGain(); this.phaserWet.gain.value = 0;
    this.phaserAP = [];
    let ph = this.phaserIn;
    for (let i = 0; i < 4; i++) {
      const ap = ctx.createBiquadFilter(); ap.type = 'allpass'; ap.frequency.value = 400 + i * 500; ap.Q.value = 4;
      ph.connect(ap); ph = ap; this.phaserAP.push(ap);
    }
    this.phLfo = ctx.createOscillator(); this.phLfoG = ctx.createGain();
    this.phLfo.type = 'sine'; this.phLfo.frequency.value = 0.25; this.phLfoG.gain.value = 0;
    this.phLfo.connect(this.phLfoG);
    this.phaserAP.forEach(ap => this.phLfoG.connect(ap.frequency));
    this.phLfo.start();
    ph.connect(this.phaserWet);

    this.rollDly = ctx.createDelay(2);
    this.rollFb = ctx.createGain(); this.rollWet = ctx.createGain();
    this.rollDly.delayTime.value = 0.25; this.rollFb.gain.value = 0; this.rollWet.gain.value = 0;

    this.transG = ctx.createGain(); this.transG.gain.value = 1;
    this.spaceG = ctx.createGain(); this.spaceG.gain.value = 0;

    this.mixBus.connect(this.colorFilter);
    this.colorNoiseG.connect(this.colorFilter);
    this.colorFilter.connect(this.transG);
    this.colorFilter.connect(this.dubDly); this.dubDly.connect(this.dubLp).connect(this.dubFb).connect(this.dubDly);
    this.dubLp.connect(this.dubWet).connect(this.transG);
    this.colorFilter.connect(this.beatEcho); this.beatEcho.connect(this.beatEchoLp).connect(this.beatEchoFb).connect(this.beatEcho);
    this.beatEchoLp.connect(this.beatEchoWet).connect(this.transG);
    this.colorFilter.connect(this.beatRevIn); this.beatRevIn.connect(this.beatRev).connect(this.beatRevOut).connect(this.transG);
    this.colorFilter.connect(this.spaceG); this.spaceG.connect(this.revIn);
    this.colorFilter.connect(this.phaserIn); this.phaserWet.connect(this.transG);
    this.colorFilter.connect(this.rollDly); this.rollDly.connect(this.rollFb).connect(this.rollDly);
    this.rollDly.connect(this.rollWet).connect(this.transG);

    this.comp = ctx.createDynamicsCompressor();
    this.comp.threshold.value = -16;
    this.comp.knee.value = 8;
    this.comp.ratio.value = 3.2;
    this.comp.attack.value = 0.008;
    this.comp.release.value = 0.16;
    this.softClip = ctx.createWaveShaper();
    this.softClip.oversample = '2x';
    this.softClip.curve = softClipCurve();
    this.limiter = ctx.createDynamicsCompressor();
    this.limiter.threshold.value = -1.2;
    this.limiter.knee.value = 0.2;
    this.limiter.ratio.value = 20;
    this.limiter.attack.value = 0.002;
    this.limiter.release.value = 0.08;
    this.transG.connect(this.comp);
    this.comp.connect(masterG);
    masterG.connect(this.softClip);
    this.softClip.connect(this.limiter);
    this.outBus = this.limiter;
    this.outBus.connect(this.analyser);
    if (this._offline) {
      this.outBus.connect(ctx.destination);
    } else {
      this.outBus.connect(ctx.destination);
      if (this.capture) this.outBus.connect(this.capture);
    }
    try { this.colorNoise.start(); } catch (e) { /* already started */ }

    // PCM tap for WAV (silent graph) — post-limiter, live contexts only
    if (!this._offline) {
      this._wavProc = ctx.createScriptProcessor(2048, 2, 2);
      const silent = ctx.createGain(); silent.gain.value = 0;
      this.outBus.connect(this._wavProc); this._wavProc.connect(silent).connect(ctx.destination);
      this._wavProc.onaudioprocess = (ev) => {
        if (!this.recOn) return;
        const l = ev.inputBuffer.getChannelData(0), r = ev.inputBuffer.getChannelData(1);
        const frames = [];
        for (let i = 0; i < l.length; i++) frames.push([l[i], r[i]]);
        this._wavChunks.push(frames);
      };
    }

    this.tracks = TRACKS.map((meta, i) => {
      const g = ctx.createGain();
      g.gain.value = Math.pow((this.levels[i] / 127), 1.2) * 0.9;
      const dest = meta.id === 'kick' ? this.kickBus : this.fxBus;
      g.connect(dest);
      return { meta, g };
    });

    if (window.Kosmos && window.Kosmos.create) {
      this.kosmos = window.Kosmos.create();
      this.kosmos.attach(ctx, this.fxBus);
      this.kosmos.setLevel(0.55);
    }
    this.applyFx();
    this.applyMix();
    this.emit('audio', ctx);
    this._installCrush(ctx);
    return ctx;
  }
  async _installCrush(ctx) {
    try {
      const blob = new Blob([BITCRUSH_WORKLET], { type: 'text/javascript' });
      const url = URL.createObjectURL(blob);
      await ctx.audioWorklet.addModule(url);
      URL.revokeObjectURL(url);
      this.crushNode = new AudioWorkletNode(ctx, 'holo-bitcrush');
      this.crushIn.disconnect();
      this.crushIn.connect(this.crushNode).connect(this.crushOut);
      this._crushReady = true;
      this.applyFx();
    } catch (e) {
      this._crushReady = false;
      console.warn('Holo7 bitcrush worklet off — crush fader stays bypassed:', e && e.message);
    }
  }

  applyFx() {
    if (!this.ctx) return;
    const now = this.ctx.currentTime, fx = this.fx;
    const cut = expScale(fx.cutoff / 127, 180, 16000);
    this.lp.frequency.setTargetAtTime(cut, now, 0.03);
    this.lp.Q.setTargetAtTime(0.3 + (fx.res / 127) * 14, now, 0.03);
    this.shaper.curve = distCurve(fx.dist / 127);
    this.dlyWet.gain.setTargetAtTime(fx.delay / 127 * 0.7, now, 0.04);
    this.dly.delayTime.setTargetAtTime(Math.max(0.05, this.stepDur * 2), now, 0.05);
    this.revOut.gain.setTargetAtTime(fx.reverb / 127 * 0.85, now, 0.05);
    this.flWet.gain.setTargetAtTime(fx.flanger / 127 * 0.55, now, 0.04);
    this.flLfoG.gain.setTargetAtTime(0.0008 + (fx.flanger / 127) * 0.0045, now, 0.05);
    this.flLfo.frequency.setTargetAtTime(0.15 + (fx.flanger / 127) * 0.7, now, 0.05);
    if (this._crushReady && this.crushNode) {
      const n = fx.crush / 127;
      this.crushNode.parameters.get('norm').setTargetAtTime(n, now, 0.02);
      this.crushNode.parameters.get('bits').setTargetAtTime(16 - n * 12, now, 0.02);
    }
    this.masterG.gain.setTargetAtTime(Math.pow(this.master / 127, 1.15), now, 0.03);
    this.applyPioneer();
  }
  setLevel(i, v) {
    this.levels[i] = clamp(v | 0, 0, 127);
    this.applyMix();
    this.emit('level', i, this.levels[i]);
  }
  loopGain(i) {
    if (!this.loopOn[i]) return 0;
    const x = this.xfader / 127;
    const xf = (i < 10) ? Math.cos(x * Math.PI / 2) : Math.sin(x * Math.PI / 2);
    return Math.pow(this.levels[i] / 127, 1.2) * 0.9 * xf;
  }
  applyMix() {
    if (!this.ctx || !this.tracks) return;
    const now = this.ctx.currentTime;
    for (let i = 0; i < this.tracks.length; i++) {
      this.tracks[i].g.gain.setTargetAtTime(this.loopGain(i), now, 0.02);
    }
  }
  setLoop(i, on) { this.loopOn[i] = !!on; this.applyMix(); this.emit('loop', i, this.loopOn[i]); }
  setXfade(v) { this.xfader = clamp(v | 0, 0, 127); this.applyMix(); this.emit('xfade', this.xfader); }
  beatDivSec() {
    const map = { '1/1': 4, '1/2': 2, '1/4': 1, '1/8': 0.5, '1/16': 0.25 };
    return (60 / this.bpm) * (map[this.beatDiv] || 1);
  }
  setColorFx(type, amt) {
    if (type) this.colorFx = type;
    if (amt != null) this.colorAmt = clamp(amt | 0, 0, 127);
    if (this.ctx) this.applyPioneer();
    this.emit('colorfx', this.colorFx, this.colorAmt);
  }
  setBeatFx(type, amt, div) {
    if (type) this.beatFx = type;
    if (amt != null) this.beatAmt = clamp(amt | 0, 0, 127);
    if (div) this.beatDiv = div;
    if (this.ctx) this.applyPioneer();
    this.emit('beatfx', this.beatFx, this.beatAmt, this.beatDiv);
  }
  applyPioneer() {
    if (!this.ctx || !this.colorFilter) return;
    const now = this.ctx.currentTime;
    const ca = this.colorAmt / 127;
    const ba = this.beatAmt / 127;
    const typ = this.colorFx;
    this.colorNoiseG.gain.setTargetAtTime(typ === 'noise' ? ca * 0.28 : 0, now, 0.04);
    this.spaceG.gain.setTargetAtTime(typ === 'space' ? ca * 0.9 : 0, now, 0.05);
    this.dubWet.gain.setTargetAtTime(typ === 'dub' ? ca * 0.7 : 0, now, 0.05);
    if (typ === 'dub') {
      this.dubDly.delayTime.setTargetAtTime(Math.max(0.08, this.beatDivSec()), now, 0.05);
      this.dubFb.gain.setTargetAtTime(0.35 + ca * 0.5, now, 0.05);
    }
    if (typ === 'filter' && ca > 0.01) {
      if (ca < 0.5) {
        const x = ca / 0.5;
        this.colorFilter.type = 'lowpass';
        this.colorFilter.frequency.setTargetAtTime(expScale(x, 180, 16000), now, 0.03);
        this.colorFilter.Q.setTargetAtTime(0.5 + (1 - x) * 6, now, 0.03);
      } else {
        const x = (ca - 0.5) / 0.5;
        this.colorFilter.type = 'highpass';
        this.colorFilter.frequency.setTargetAtTime(expScale(x, 40, 4000), now, 0.03);
        this.colorFilter.Q.setTargetAtTime(0.5 + x * 4, now, 0.03);
      }
    } else {
      this.colorFilter.type = 'lowpass';
      this.colorFilter.frequency.setTargetAtTime(16000, now, 0.03);
      this.colorFilter.Q.setTargetAtTime(0.7, now, 0.03);
    }
    if (typ === 'crush' && this._crushReady && this.crushNode) {
      const n = Math.max(this.fx.crush / 127, ca);
      this.crushNode.parameters.get('norm').setTargetAtTime(n, now, 0.02);
      this.crushNode.parameters.get('bits').setTargetAtTime(16 - n * 12, now, 0.02);
    }
    const div = Math.max(0.03, this.beatDivSec());
    this.beatEchoWet.gain.setTargetAtTime(this.beatFx === 'echo' ? ba * 0.7 : 0, now, 0.04);
    if (this.beatFx === 'echo') {
      this.beatEcho.delayTime.setTargetAtTime(div, now, 0.05);
      this.beatEchoFb.gain.setTargetAtTime(0.25 + ba * 0.45, now, 0.04);
    }
    this.beatRevOut.gain.setTargetAtTime(this.beatFx === 'reverb' ? ba * 0.85 : 0, now, 0.05);
    if (this.beatFx === 'flanger') {
      this.flWet.gain.setTargetAtTime(Math.max(this.fx.flanger / 127 * 0.55, ba * 0.7), now, 0.04);
    }
    this.phaserWet.gain.setTargetAtTime(this.beatFx === 'phaser' ? ba * 0.7 : 0, now, 0.04);
    if (this.beatFx === 'phaser') {
      this.phLfo.frequency.setTargetAtTime(0.1 + ba * 1.2, now, 0.05);
      this.phLfoG.gain.setTargetAtTime(200 + ba * 800, now, 0.05);
    } else if (this.phLfoG) {
      this.phLfoG.gain.setTargetAtTime(0, now, 0.05);
    }
    this.rollWet.gain.setTargetAtTime(this.beatFx === 'roll' ? ba : 0, now, 0.03);
    this.rollFb.gain.setTargetAtTime(this.beatFx === 'roll' ? 0.7 + ba * 0.28 : 0, now, 0.03);
    if (this.beatFx === 'roll') this.rollDly.delayTime.setTargetAtTime(div, now, 0.02);
    if (this.beatFx !== 'trans') {
      try { this.transG.gain.cancelAndHoldAtTime(now); } catch (e) { this.transG.gain.cancelScheduledValues(now); }
      this.transG.gain.setTargetAtTime(1, now, 0.02);
    }
  }
  _scheduleTrans(t) {
    if (this.beatFx !== 'trans' || this.beatAmt < 4 || !this.transG) return;
    const depth = this.beatAmt / 127;
    const g = this.transG.gain;
    const on = 1, off = 1 - depth * 0.95, half = this.beatDivSec() * 0.45;
    try { g.cancelAndHoldAtTime(t); } catch (e) { g.cancelScheduledValues(t); }
    g.setValueAtTime(on, t);
    g.setValueAtTime(off, t + 0.004);
    g.setValueAtTime(on, t + Math.max(0.02, half));
  }
  setMaster(v) { this.master = clamp(v | 0, 0, 127); if (this.ctx) this.applyFx(); this.emit('master', this.master); }
  setFx(id, v) { this.fx[id] = clamp(v | 0, 0, 127); if (this.ctx) this.applyFx(); this.emit('fx', id, this.fx[id]); }
  setBpm(b) { this.bpm = clamp(Math.round(b), 60, 200); if (this.kosmos) this.kosmos.setBpm(this.bpm); if (this.ctx) this.applyFx(); this.emit('bpm', this.bpm); }
  setSwing(v) { this.swing = clamp(v | 0, 0, 127); this.emit('swing', this.swing); return this.swing; }
  setGroove(v) { this.groove = clamp(v | 0, 0, 127); this.emit('groove', this.groove); return this.groove; }
  setStar(id) { if (id === 'cycle' || STARS.some(s => s.id === id)) this.starId = id; this.emit('star', this.starId); }

  applyStyle(id, opt) {
    opt = opt || {};
    const st = findStyle(id);
    this.styleId = st.id;
    this.swing = st.swing;
    this.scale = SCALES[st.scale] || SCALES.minor;
    this.scaleId = st.scale || 'minor';
    this.root = st.root;
    this.steps = TRACKS.map(t => (st.steps[t.id] || new Array(16).fill(0)).slice());
    this.degrees = {
      bass: (st.degrees.bass || new Array(16).fill(0)).slice(),
      sub: (st.degrees.sub || new Array(16).fill(0)).slice(),
      lead: (st.degrees.lead || new Array(16).fill(0)).slice(),
      arp: (st.degrees.arp || new Array(16).fill(0)).slice()
    };
    Object.keys(st.fx).forEach(k => { this.fx[k] = st.fx[k]; });
    if (!opt.keepBpm) this.setBpm(st.bpm);
    if (!opt.keepLoops) this.loopOn = TRACKS.map(() => true);
    if (this.ctx) { this.applyFx(); this.applyMix(); }
    if (this.kosmos && st.kosPreset) {
      this.kosmos.loadPreset(st.kosPreset, { keepBpm: true });
      if (st.kosPack) this.kosmos.setPack(st.kosPack);
      this.kosmos.setBpm(this.bpm);
    }
    if (!opt.silent) this.emit('style', st.id);
    this.emit('pattern');
  }

  audible(i) {
    if (this.mute[i] || (this.loopOn && !this.loopOn[i])) return false;
    const anySolo = this.solo.some(Boolean);
    if (anySolo && !this.solo[i]) return false;
    return true;
  }

  async start() {
    await this.initAudio();
    if (this.playing) return;
    if (this.ctx.state !== 'running') await this.ctx.resume();
    this.playing = true;
    this.step = 0;
    this.nextTime = this.ctx.currentTime + 0.08;
    if (this.kosmos) {
      this.kosmos.setBpm(this.bpm);
      this.kosmos.syncOrigin(this.nextTime);
      this.kosmos.running = true; this.kosmos.enabled = true;
    }
    this.timer = setInterval(() => this.pump(), 20);
    this.pump();
    this.midiSend([0xFA], this.nextTime);
    this.emit('transport', true);
  }
  stop() {
    this.playing = false;
    clearInterval(this.timer); this.timer = null;
    this.midiSend([0xFC]);
    if (this.kosmos) this.kosmos.stop();
    this.emit('transport', false);
  }
  pump() {
    if (!this.playing || !this.ctx) return;
    const ahead = 0.12;
    while (this.nextTime < this.ctx.currentTime + ahead) {
      const sw = (this.step % 2) ? this.stepDur * (this.swing / 127) * 0.55 : 0;
      this.scheduleStep(this.step, this.nextTime + sw);
      this.nextTime += this.stepDur;
      this.step++;
    }
  }
  scheduleStep(step, t) {
    const s = ((step % 16) + 16) % 16;
    for (let i = 0; i < TRACKS.length; i++) {
      if (!this.audible(i)) continue;
      let vel = this.steps[i][s];
      if (vel > 0.01) {
        vel = this._grooveVel(i, s, vel);
        this.trigger(i, vel, t, s);
      }
    }
    if (this.clubAuto) this._clubOrnaments(step, t, s);
    if (!this.clockOut) { /* still emit */ }
    else for (let k = 0; k < 6; k++) this.midiSend([0xF8], t + k * this.stepDur / 6);
    const stepsPerDiv = { '1/16': 1, '1/8': 2, '1/4': 4, '1/2': 8, '1/1': 16 }[this.beatDiv] || 4;
    if (this.beatFx === 'trans' && (step % stepsPerDiv === 0)) this._scheduleTrans(t);
    const st = step;
    if (!this._offline) {
      const d = Math.max(0, (t - this.ctx.currentTime) * 1000);
      setTimeout(() => this.emit('step', st), d);
    }
  }

  trigger(i, vel, t, s) {
    if (!this.ctx) return;
    const id = TRACKS[i].id;
    t = t == null ? this.ctx.currentTime : t;
    const dest = this.tracks[i].g;
    const v = clamp(vel, 0, 1);
    this._voice(id, v, t, s == null ? 0 : s, dest);
    if (id === 'kick') this._pump(t);
    const d = Math.max(0, (t - this.ctx.currentTime) * 1000);
    setTimeout(() => this.emit('hit', i, id), d);
    if (this.notesOut && this.clockOut) {
      const note = TRACKS[i].midi;
      this.midiSend([0x90 | (i % 16), note, Math.round(v * 110) + 17], t);
      this.midiSend([0x80 | (i % 16), note, 0], t + this.stepDur * 0.85);
    }
  }
  _pump(t) {
    if (!this.ctx) return;
    const depth = this.fx.pump / 127;
    if (depth < 0.02) return;
    const g = this.pumpG.gain;
    try { g.cancelAndHoldAtTime(t); } catch (e) { g.cancelScheduledValues(t); }
    // tight club sidechain: deep duck, snappy hold, clean release (less mud)
    g.setValueAtTime(Math.max(0.14, 1 - depth * 0.72), t);
    g.linearRampToValueAtTime(Math.max(0.22, 1 - depth * 0.55), t + 0.028);
    g.setTargetAtTime(1, t + 0.04, 0.038 + (1 - depth) * 0.04);
  }

  _osc(type, freq, t, dest, gain, a, h, rel) {
    const ctx = this.ctx, o = ctx.createOscillator(), g = ctx.createGain();
    o.type = type; o.frequency.setValueAtTime(freq, t);
    g.gain.setValueAtTime(0.0001, t);
    g.gain.exponentialRampToValueAtTime(Math.max(0.0002, gain), t + a);
    g.gain.exponentialRampToValueAtTime(Math.max(0.0002, gain * 0.7), t + a + h);
    g.gain.exponentialRampToValueAtTime(0.0001, t + a + h + rel);
    o.connect(g).connect(dest); o.start(t); o.stop(t + a + h + rel + 0.03);
    return o;
  }
  _noiseShot(t, dest, gain, hpHz, lpHz, dur, q) {
    const ctx = this.ctx, src = ctx.createBufferSource(); src.buffer = this._noise;
    const hp = ctx.createBiquadFilter(); hp.type = 'highpass'; hp.frequency.value = hpHz; hp.Q.value = q || 0.7;
    const lp = ctx.createBiquadFilter(); lp.type = 'lowpass'; lp.frequency.value = lpHz; lp.Q.value = q || 0.7;
    const g = ctx.createGain();
    g.gain.setValueAtTime(0.0001, t);
    g.gain.exponentialRampToValueAtTime(Math.max(0.0002, gain), t + 0.002);
    g.gain.exponentialRampToValueAtTime(0.0001, t + dur);
    src.connect(hp).connect(lp).connect(g).connect(dest);
    src.start(t); src.stop(t + dur + 0.02);
  }
  _degreeHz(kind, s, oct) {
    const degs = this.degrees[kind] || this.degrees.bass;
    const deg = degs[s % 16] || 0;
    const scale = this.scale, span = scale.length;
    const octOff = Math.floor(deg / span);
    const pc = scale[((deg % span) + span) % span];
    return midiHz(this.root + (oct || 0) + pc + octOff * 12);
  }

  _voice(id, v, t, s, dest) {
    const ctx = this.ctx;
    if (id === 'kick') {
      const o = ctx.createOscillator(), o2 = ctx.createOscillator(), o3 = ctx.createOscillator();
      const g = ctx.createGain(), g2 = ctx.createGain(), g3 = ctx.createGain();
      // punchy body: faster pitch drop, shorter tail so the low end stays clean
      o.type = 'sine';
      o.frequency.setValueAtTime(168, t);
      o.frequency.exponentialRampToValueAtTime(58, t + 0.042);
      o.frequency.exponentialRampToValueAtTime(42, t + 0.22);
      g.gain.setValueAtTime(0.0001, t);
      g.gain.exponentialRampToValueAtTime(0.9 * v, t + 0.0024);
      g.gain.exponentialRampToValueAtTime(0.2 * v, t + 0.07);
      g.gain.exponentialRampToValueAtTime(0.0001, t + 0.28);
      o.connect(g).connect(dest); o.start(t); o.stop(t + 0.32);
      o2.type = 'sine'; o2.frequency.setValueAtTime(92, t); o2.frequency.exponentialRampToValueAtTime(48, t + 0.12);
      g2.gain.setValueAtTime(0.0001, t); g2.gain.exponentialRampToValueAtTime(0.32 * v, t + 0.004); g2.gain.exponentialRampToValueAtTime(0.0001, t + 0.18);
      o2.connect(g2).connect(dest); o2.start(t); o2.stop(t + 0.2);
      o3.type = 'sine'; o3.frequency.setValueAtTime(240, t); o3.frequency.exponentialRampToValueAtTime(90, t + 0.018);
      g3.gain.setValueAtTime(0.0001, t); g3.gain.exponentialRampToValueAtTime(0.22 * v, t + 0.0012); g3.gain.exponentialRampToValueAtTime(0.0001, t + 0.03);
      o3.connect(g3).connect(dest); o3.start(t); o3.stop(t + 0.04);
      this._noiseShot(t, dest, 0.14 * v, 1800, 7000, 0.016, 0.45);
    } else if (id === 'snare') {
      this._noiseShot(t, dest, 0.85 * v, 800, 7500, 0.18, 0.8);
      this._osc('triangle', 196, t, dest, 0.28 * v, 0.002, 0.02, 0.12);
    } else if (id === 'clap') {
      for (let k = 0; k < 3; k++) this._noiseShot(t + k * 0.012, dest, 0.45 * v, 900, 6500, 0.09, 0.6);
    } else if (id === 'chh') {
      this._noiseShot(t, dest, 0.42 * v, 6000, 14000, 0.045, 0.6);
    } else if (id === 'ohh') {
      this._noiseShot(t, dest, 0.38 * v, 5000, 13000, 0.28, 0.7);
    } else if (id === 'perc') {
      this._osc('square', 540 + (s % 4) * 80, t, dest, 0.16 * v, 0.001, 0.01, 0.08);
      this._noiseShot(t, dest, 0.25 * v, 2000, 8000, 0.06, 1.2);
    } else if (id === 'tom') {
      const o = ctx.createOscillator(), g = ctx.createGain();
      const f0 = 180 - (s % 3) * 30;
      o.type = 'sine'; o.frequency.setValueAtTime(f0, t); o.frequency.exponentialRampToValueAtTime(f0 * 0.55, t + 0.16);
      g.gain.setValueAtTime(0.0001, t); g.gain.exponentialRampToValueAtTime(0.7 * v, t + 0.004); g.gain.exponentialRampToValueAtTime(0.0001, t + 0.28);
      o.connect(g).connect(dest); o.start(t); o.stop(t + 0.3);
    } else if (id === 'bass') {
      const hz = this._degreeHz('bass', s, 0);
      const o = ctx.createOscillator(), o2 = ctx.createOscillator(), f = ctx.createBiquadFilter(), hp = ctx.createBiquadFilter(), g = ctx.createGain();
      o.type = 'sawtooth'; o.frequency.setValueAtTime(hz, t);
      o2.type = 'triangle'; o2.frequency.setValueAtTime(hz * 0.5, t);
      hp.type = 'highpass'; hp.frequency.value = 38; hp.Q.value = 0.7;
      f.type = 'lowpass'; f.frequency.setValueAtTime(200 + v * 380, t); f.frequency.exponentialRampToValueAtTime(140 + v * 200, t + this.stepDur * 0.85); f.Q.value = 2.4;
      const dur = this.stepDur * 1.65;
      g.gain.setValueAtTime(0.0001, t); g.gain.exponentialRampToValueAtTime(0.26 * v, t + 0.008); g.gain.setValueAtTime(0.18 * v, t + dur * 0.4); g.gain.exponentialRampToValueAtTime(0.0001, t + dur);
      o.connect(hp); o2.connect(hp); hp.connect(f); f.connect(g).connect(dest); o.start(t); o2.start(t);
      o.stop(t + dur + 0.03); o2.stop(t + dur + 0.03);
    } else if (id === 'sub') {
      const hz = this._degreeHz('bass', s, -12);
      this._osc('sine', hz, t, dest, 0.62 * v, 0.008, this.stepDur * 1.05, 0.09);
    } else if (id === 'lead') {
      const hz = this._degreeHz('lead', s, 24);
      const o = ctx.createOscillator(), o2 = ctx.createOscillator(), f = ctx.createBiquadFilter(), g = ctx.createGain();
      o.type = 'sawtooth'; o.frequency.setValueAtTime(hz, t);
      o2.type = 'sawtooth'; o2.frequency.setValueAtTime(hz * 1.007, t);
      f.type = 'lowpass'; f.frequency.setValueAtTime(1800, t); f.frequency.exponentialRampToValueAtTime(900, t + 0.3); f.Q.value = 5;
      g.gain.setValueAtTime(0.0001, t); g.gain.exponentialRampToValueAtTime(0.22 * v, t + 0.02); g.gain.exponentialRampToValueAtTime(0.0001, t + this.stepDur * 2.2);
      o.connect(f); o2.connect(f); f.connect(g).connect(dest); o.start(t); o2.start(t);
      const dur = this.stepDur * 2.4; o.stop(t + dur); o2.stop(t + dur);
    } else if (id === 'arp') {
      const hz = this._degreeHz('arp', s, 24);
      this._osc('square', hz, t, dest, 0.16 * v, 0.004, 0.03, 0.12);
      this._osc('sine', hz * 2, t, dest, 0.05 * v, 0.004, 0.02, 0.1);
    } else if (id === 'pad') {
      if (this.clubChords) this._chordStab(t, v, dest, (s % 8 === 0) ? [0, 2, 4] : [3, 5, 7]);
      else {
        const hz = midiHz(this.root + 12 + (this.degrees.lead[s] || 0));
        const dur = this.stepDur * 5.2;
        [1, 1.498, 2].forEach((m, k) => {
          const o = ctx.createOscillator(), g = ctx.createGain();
          o.type = k ? 'sine' : 'triangle';
          o.frequency.setValueAtTime(hz * m * (k === 1 ? 1.002 : 1), t);
          g.gain.setValueAtTime(0.0001, t);
          g.gain.linearRampToValueAtTime((0.07 * v) / m, t + 0.22);
          g.gain.linearRampToValueAtTime((0.055 * v) / m, t + dur * 0.55);
          g.gain.exponentialRampToValueAtTime(0.0001, t + dur);
          o.connect(g).connect(dest); o.start(t); o.stop(t + dur + 0.05);
        });
      }
    } else if (id === 'et') {
      this._et(t, v, dest);
    } else if (id === 'stars') {
      this._star(t, v, dest, s);
    } else if (id === 'moon') {
      const hz = MOON.moonHz;
      const o = ctx.createOscillator(), g = ctx.createGain(), lfo = ctx.createOscillator(), lg = ctx.createGain();
      o.type = 'sine'; o.frequency.setValueAtTime(hz, t);
      lfo.frequency.setValueAtTime(27.321 / 8, t); lg.gain.value = 0.18 * v;
      lfo.connect(lg).connect(o.frequency);
      g.gain.setValueAtTime(0.0001, t); g.gain.linearRampToValueAtTime(0.28 * v, t + 0.08); g.gain.exponentialRampToValueAtTime(0.0001, t + this.stepDur * 3);
      o.connect(g).connect(dest); o.start(t); lfo.start(t); o.stop(t + this.stepDur * 3.2); lfo.stop(t + this.stepDur * 3.2);
    } else if (id === 'dragon') {
      const o1 = ctx.createOscillator(), o2 = ctx.createOscillator(), g = ctx.createGain(), f = ctx.createBiquadFilter();
      o1.type = 'sine'; o2.type = 'sawtooth';
      o1.frequency.setValueAtTime(MOON.moonHz, t);
      o2.frequency.setValueAtTime(MOON.dragonHz, t);
      f.type = 'lowpass'; f.frequency.setValueAtTime(600, t); f.Q.value = 8;
      g.gain.setValueAtTime(0.0001, t); g.gain.linearRampToValueAtTime(0.22 * v, t + 0.1); g.gain.exponentialRampToValueAtTime(0.0001, t + this.stepDur * 3.5);
      o1.connect(f); o2.connect(f); f.connect(g).connect(dest);
      this._noiseShot(t, dest, 0.12 * v, 200, 1200, this.stepDur * 2, 0.7);
      o1.start(t); o2.start(t); o1.stop(t + this.stepDur * 3.6); o2.stop(t + this.stepDur * 3.6);
    } else if (id === 'drone' || id === 'pulsar' || id === 'signal' || id === 'launch') {
      this._kosmosHit(id, t, v, s, dest);
    }
  }

  _et(t, v, dest) {
    const ctx = this.ctx, motif = ET_MOTIF_HZ, noteDur = Math.max(0.11, this.stepDur * 0.7);
    const o = ctx.createOscillator(), g = ctx.createGain(), vib = ctx.createOscillator(), vg = ctx.createGain();
    const dly = ctx.createDelay(0.6), fb = ctx.createGain(), wet = ctx.createGain();
    o.type = 'sine'; o.frequency.setValueAtTime(motif[0], t);
    for (let i = 1; i < motif.length; i++) {
      const ti = t + i * noteDur;
      o.frequency.setValueAtTime(motif[i - 1], ti - 0.02);
      o.frequency.linearRampToValueAtTime(motif[i], ti);
    }
    vib.frequency.value = 5.2; vg.gain.value = 6;
    vib.connect(vg).connect(o.frequency);
    const total = motif.length * noteDur + 0.2;
    g.gain.setValueAtTime(0.0001, t); g.gain.linearRampToValueAtTime(0.22 * v, t + 0.04);
    g.gain.setValueAtTime(0.2 * v, t + total - 0.15); g.gain.exponentialRampToValueAtTime(0.0001, t + total);
    dly.delayTime.value = 0.22; fb.gain.value = 0.35; wet.gain.value = 0.35;
    o.connect(g); g.connect(dest); g.connect(wet).connect(dly); dly.connect(fb).connect(dly); dly.connect(dest);
    o.start(t); vib.start(t); o.stop(t + total + 0.05); vib.stop(t + total + 0.05);
  }
  _star(t, v, dest, s) {
    const star = STARS[(this.starId === 'cycle' ? s % STARS.length : Math.max(0, STARS.findIndex(x => x.id === this.starId)))] || STARS[s % STARS.length];
    const hz = star.hz, harm = star.harm;
    [1, 2, 3].forEach((m, k) => {
      const gain = v * (k === 0 ? 0.22 : harm * 0.55 / m);
      this._osc(k === 2 ? 'triangle' : 'sine', hz * m, t, dest, gain, 0.03, this.stepDur * 1.4, 0.25);
    });
  }
  _kosmosHit(id, t, v, s, dest) {
    if (this.kosmos) {
      const map = { drone: 'drone', pulsar: 'pulsar', signal: 'signal', launch: (s % 16 === 0 ? 'ignite' : (s % 8 === 0 ? 'boom' : 'count')) };
      const kid = map[id];
      if (id === 'drone') {
        this.kosmos.setSound('drone', { on: true, level: v });
        this.kosmos.trigger('drone', t, v);
        this.kosmos.trigger('wind', t, v * 0.5);
      } else if (id === 'signal') {
        this.kosmos.trigger(s % 2 ? 'sweep' : 'signal', t, v);
      } else if (id === 'launch') {
        this.kosmos.trigger(kid, t, v);
        if (s === 0) this.kosmos.trigger('roar', t, v * 0.7);
      } else {
        this.kosmos.trigger(kid, t, v);
        if (s === 0) this.kosmos.trigger('hole', t, v * 0.6);
      }
      return;
    }
    // fallback if kosmos.js missing
    if (id === 'drone') this._osc('sine', 41.2, t, dest, 0.2 * v, 0.2, this.stepDur * 4, 0.3);
    else if (id === 'pulsar') this._osc('sine', 880, t, dest, 0.2 * v, 0.001, 0.01, 0.05);
    else if (id === 'signal') this._osc('square', 440 + (s % 5) * 40, t, dest, 0.12 * v, 0.01, 0.08, 0.1);
    else this._noiseShot(t, dest, 0.4 * v, 80, 600, 0.4, 0.8);
  }

  _grooveVel(i, s, vel) {
    const amt = (this.groove == null ? 48 : this.groove) / 127;
    const id = TRACKS[i].id;
    let v = vel;
    if (id === 'kick' && s % 4 === 0) v = Math.min(1, v * (1 + 0.12 * amt));
    else if (id === 'kick') v *= 0.92;
    if (id === 'chh' && s % 2 === 1) v = Math.min(1, v * (1 + 0.18 * amt));
    if (id === 'snare' && vel <= 0.3) v = Math.max(0.16, v * (0.7 + 0.3 * amt)); // keep ghosts quiet
    if (s % 16 === 0) v = Math.min(1, v * (1 + 0.06 * amt));
    const human = 1 + (Math.sin((s + 1) * 1.7 + i) * 0.04 * amt);
    return clamp(v * human, 0, 1);
  }
  _idx(id) { return TRACKS.findIndex(t => t.id === id); }
  _dest(id) {
    const i = this._idx(id);
    return (i >= 0 && this.tracks && this.tracks[i]) ? this.tracks[i].g : (this.fxBus || this.outBus);
  }
  _chordStab(t, v, dest, degs) {
    const scale = this.scale, span = scale.length;
    (degs || [0, 2, 4]).forEach((d, k) => {
      const octOff = Math.floor(d / span);
      const pc = scale[((d % span) + span) % span];
      const hz = midiHz(this.root + 12 + pc + octOff * 12);
      this._osc(k ? 'sine' : 'triangle', hz, t, dest, (0.09 * v) / (k + 1), 0.018, this.stepDur * 1.4, 0.28);
    });
  }
  applyClubGroove(kind) {
    const g = CLUB_GROOVES[kind] || CLUB_GROOVES.house;
    const map = kind === 'break' || kind === 'breakbeat' || kind === 'jungle' || kind === 'dnb' ? CLUB_GROOVES.break
      : (kind === 'techno' || kind === 'psy' || kind === 'minimal' ? CLUB_GROOVES.techno : CLUB_GROOVES.house);
    const src = (kind && CLUB_GROOVES[kind]) ? CLUB_GROOVES[kind] : map;
    TRACKS.forEach((tr, i) => {
      if (src[tr.id]) this.steps[i] = src[tr.id].slice();
    });
    this.degrees.bass = clubDegrees('bass').slice();
    this.degrees.sub = clubDegrees('sub').slice();
    this.degrees.lead = clubDegrees('lead').slice();
    this.degrees.arp = clubDegrees('arp').slice();
    this.clubChords = true;
    this.emit('pattern');
    return src;
  }
  playFill(t, bars) {
    if (!this.ctx) return;
    t = t == null ? this.ctx.currentTime : t;
    const sn = this._dest('snare'), tm = this._dest('tom'), pc = this._dest('perc');
    const n = bars >= 8 ? 16 : 8;
    for (let k = 0; k < n; k++) {
      const tt = t + k * this.stepDur * (n === 16 ? 0.5 : 0.5);
      const vel = 0.28 + (k / n) * 0.55;
      this._voice('snare', vel * (k % 2 ? 0.7 : 1), tt, k, sn);
      if (k >= n - 4) this._voice('tom', 0.45 + 0.1 * (k % 3), tt, k, tm);
      if (k % 3 === 0) this._voice('perc', 0.35, tt, k, pc);
    }
    this._noiseShot(t + n * this.stepDur * 0.5, this._dest('clap') || sn, 0.55, 400, 9000, 0.35, 0.6);
    this._fillUntil = (this.step || 0) + 4;
    this.emit('fill', n);
  }
  playRiser(t, beats) {
    if (!this.ctx) return;
    t = t == null ? this.ctx.currentTime : t;
    const dur = Math.max(0.4, (beats || 8) * this.stepDur);
    const ctx = this.ctx, src = ctx.createBufferSource(); src.buffer = this._noise;
    const hp = ctx.createBiquadFilter(); hp.type = 'highpass'; hp.frequency.setValueAtTime(180, t); hp.frequency.exponentialRampToValueAtTime(6000, t + dur);
    const lp = ctx.createBiquadFilter(); lp.type = 'lowpass'; lp.frequency.setValueAtTime(800, t); lp.frequency.exponentialRampToValueAtTime(12000, t + dur); lp.Q.value = 1.2;
    const g = ctx.createGain();
    g.gain.setValueAtTime(0.0001, t);
    g.gain.linearRampToValueAtTime(0.22, t + dur * 0.85);
    g.gain.exponentialRampToValueAtTime(0.0001, t + dur + 0.05);
    const dest = this.fxBus || this.outBus;
    src.connect(hp).connect(lp).connect(g).connect(dest);
    src.start(t); src.stop(t + dur + 0.08);
    // filter ride on the master color FX
    const cut0 = this.fx.cutoff, cut1 = Math.min(127, cut0 + 36);
    if (this.lp && this.lp.frequency) {
      try {
        this.lp.frequency.setTargetAtTime(200 + (cut1 / 127) * 10000, t, 0.08);
      } catch (e) { /* offline timing */ }
    }
    this.emit('riser', beats);
  }
  _clubOrnaments(step, t, s) {
    const bar = Math.floor(step / 16);
    const inBar = s;
    // 4-bar fill: last two beats of every 4th bar; 8-bar fill is heavier
    if (inBar === 0 && bar > 0 && bar % 8 === 0) this.playFill(t, 8);
    else if (inBar === 0 && bar > 0 && bar % 4 === 0) this.playFill(t, 4);
    // chord stabs already via pad; extra stab on downbeat of odd bars when clubChords
    if (this.clubChords && inBar === 0 && (bar % 2 === 1) && this.audible(this._idx('lead'))) {
      this._chordStab(t, 0.7, this._dest('lead'), [4, 6, 8]);
    }
  }

  setKey(rootMidi, scaleId) {
    if (rootMidi != null) this.root = clamp(rootMidi | 0, 24, 60);
    if (scaleId && SCALES[scaleId]) this.scale = SCALES[scaleId];
    this.scaleId = scaleId || this.scaleId;
    this.emit('key', this.root, scaleId);
  }
  async previewChord(degs, vel) {
    await this.initAudio();
    const t = this.ctx.currentTime;
    const dest = this.fxBus || this.outBus || this.masterG;
    const v = vel == null ? 0.9 : vel;
    (degs || [0, 2, 4]).forEach((d) => {
      const scale = this.scale, span = scale.length;
      const octOff = Math.floor(d / span);
      const pc = scale[((d % span) + span) % span];
      const hz = midiHz(this.root + 12 + pc + octOff * 12);
      this._osc('sine', hz, t, dest, 0.12 * v, 0.02, 0.28, 0.35);
      this._osc('triangle', hz * 2, t, dest, 0.04 * v, 0.03, 0.2, 0.3);
    });
  }
  preview(i) { this.initAudio().then(() => this.trigger(i, 0.9, this.ctx.currentTime, this.step % 16)); }

  midiSend(bytes, t) {
    const o = this.clockOut; if (!o) return;
    try {
      const ts = (t == null || !this.ctx) ? undefined : performance.now() + Math.max(0, (t - this.ctx.currentTime) * 1000);
      o.send(bytes, ts);
    } catch (e) { /* device may have vanished */ }
  }

  async recStart(canvas) {
    await this.initAudio();
    this._wavChunks = []; this._recChunks = []; this.recOn = true;
    this._recCanvas = canvas || null;
    this._recKind = 'audio';
    this._visStream = null;
    let stream = this.capture.stream;
    if (canvas && typeof canvas.captureStream === 'function') {
      try {
        this._visStream = canvas.captureStream(30);
        const vt = this._visStream.getVideoTracks();
        const at = this.capture.stream.getAudioTracks();
        if (vt.length && at.length) {
          stream = new MediaStream([...vt, ...at]);
          this._recKind = 'video';
        }
      } catch (e) {
        console.warn('canvas.captureStream failed, audio-only REC:', e && e.message);
      }
    }
    const videoTypes = ['video/webm;codecs=vp9,opus', 'video/webm;codecs=vp8,opus', 'video/webm;codecs=vp8', 'video/webm'];
    const audioTypes = ['audio/webm;codecs=opus', 'audio/webm', 'audio/ogg;codecs=opus', 'audio/ogg'];
    const types = this._recKind === 'video' ? videoTypes.concat(audioTypes) : audioTypes;
    let mime = '';
    if (window.MediaRecorder) {
      mime = types.find(tp => MediaRecorder.isTypeSupported(tp)) || '';
      const tryRec = (s, m) => {
        const rec = m ? new MediaRecorder(s, { mimeType: m, audioBitsPerSecond: 192000, videoBitsPerSecond: 2_000_000 }) : new MediaRecorder(s);
        rec.ondataavailable = ev => { if (ev.data && ev.data.size) this._recChunks.push(ev.data); };
        rec.start(200);
        return rec;
      };
      try {
        this._mediaRec = tryRec(stream, mime);
        if (this._mediaRec.mimeType && this._mediaRec.mimeType.indexOf('video') < 0 && this._recKind === 'video') {
          this._recKind = 'audio';
        }
      } catch (e) {
        try {
          this._recKind = 'audio';
          this._mediaRec = tryRec(this.capture.stream, audioTypes.find(tp => MediaRecorder.isTypeSupported(tp)) || '');
        } catch (e2) {
          this._mediaRec = null;
          console.warn('MediaRecorder unavailable, WAV-only:', e2 && e2.message);
        }
      }
    }
    this.lastRec = [];
    this.emit('rec', true, null, this._recKind);
  }
  recStop(opt) {
    opt = opt || {};
    const download = opt.download !== false;
    this.recOn = false;
    const stamp = new Date().toISOString().replace(/[:.]/g, '-').slice(0, 19);
    const downloads = [];
    return new Promise((resolve) => {
      let settled = false;
      const finish = () => {
        if (settled) return;
        settled = true;
        if (this._wavChunks.length && this.ctx) {
          try {
            const wav = encodeWav(this._wavChunks, this.ctx.sampleRate, 2);
            let frames = 0; for (const ch of this._wavChunks) frames += ch.length;
            const duration = frames / this.ctx.sampleRate;
            downloads.push({ blob: wav, name: 'cosmos-bandit-D7-' + stamp + '.wav', mime: 'audio/wav', kind: 'wav', bytes: wav.size, duration, sampleRate: this.ctx.sampleRate, channels: 2 });
          } catch (e) { console.warn('WAV encode failed', e); }
        }
        this.lastRec = downloads.slice();
        this.emit('rec', false, downloads);
        if (download) {
          downloads.forEach(d => {
            const a = document.createElement('a');
            a.href = URL.createObjectURL(d.blob); a.download = d.name; a.click();
            setTimeout(() => URL.revokeObjectURL(a.href), 8000);
          });
        }
        resolve(downloads);
      };
      const watchdog = setTimeout(() => { console.warn('REC stop timed out, finishing with what we have'); finish(); }, 4000);
      const done = () => { clearTimeout(watchdog); finish(); };
      if (this._mediaRec && this._mediaRec.state !== 'inactive') {
        this._mediaRec.onstop = () => {
          if (this._recChunks.length) {
            const type = this._mediaRec.mimeType || 'audio/webm';
            const isVid = (type || '').indexOf('video') >= 0 || this._recKind === 'video';
            const ext2 = type.indexOf('ogg') >= 0 && !isVid ? 'ogg' : 'webm';
            const blob = new Blob(this._recChunks, { type: type || (isVid ? 'video/webm' : 'audio/webm') });
            downloads.push({ blob, name: 'cosmos-bandit-D7-' + stamp + (isVid ? '-live' : '') + '.' + ext2, mime: blob.type, kind: isVid ? 'webm-video' : 'webm-audio', bytes: blob.size, duration: null });
          }
          this._mediaRec = null;
          try { if (this._visStream) this._visStream.getTracks().forEach(tr => tr.stop()); } catch (e2) {}
          this._visStream = null;
          done();
        };
        try {
          if (this._mediaRec.requestData) this._mediaRec.requestData();
          this._mediaRec.stop();
        } catch (e) { this._mediaRec = null; done(); }
      } else done();
    });
  }

  setMagic(v) {
    this.magic = clamp(v | 0, 0, 127);
    const x = this.magic / 127;
    this.setFx('cutoff', Math.round(46 + x * 78));
    this.setFx('res', Math.round(16 + x * 30));
    this.setFx('delay', Math.round(10 + x * 72));
    this.setFx('reverb', Math.round(14 + x * 82));
    this.setFx('flanger', Math.round(4 + x * 34));
    this.setFx('pump', Math.round(14 + x * 58));
    if (x > 0.2) {
      this.setColorFx(this.colorFx || 'filter', Math.round(20 + x * 90));
      this.setBeatFx(this.beatFx || 'echo', Math.round(16 + x * 70), this.beatDiv || '1/8');
    } else {
      this.setColorFx(this.colorFx || 'filter', Math.round(x * 80));
      this.setBeatFx(this.beatFx || 'echo', Math.round(x * 40), this.beatDiv || '1/8');
    }
    this.magicVis = 0.55 + x * 1.25;
    this.magicSpeed = 0.65 + x * 1.15;
    this.magicEnergy = 0.4 + x * 0.85;
    this.emit('magic', this.magic);
    return this.magic;
  }

  async renderOffline(seconds, opt) {
    opt = opt || {};
    const sr = opt.sampleRate || 44100;
    const sec = Math.max(0.5, +seconds || 4);
    const off = new OfflineAudioContext(2, Math.ceil(sr * sec), sr);
    const e = new Engine();
    e.applyStyle(opt.styleId || this.styleId, { silent: true, keepBpm: true });
    e.setBpm(opt.bpm || this.bpm);
    e.master = this.master;
    e.levels = this.levels.slice();
    e.steps = this.steps.map(a => a.slice());
    e.degrees = {
      bass: this.degrees.bass.slice(),
      sub: this.degrees.sub.slice(),
      lead: this.degrees.lead.slice(),
      arp: this.degrees.arp.slice()
    };
    e.fx = Object.assign({}, this.fx);
    e.swing = this.swing;
    e.scale = this.scale;
    e.root = this.root;
    e.loopOn = this.loopOn.slice();
    e.mute = this.mute.slice();
    e.solo = this.solo.slice();
    e.xfader = this.xfader;
    e.magic = this.magic;
    e.magicEnergy = this.magicEnergy;
    e.colorFx = this.colorFx; e.colorAmt = this.colorAmt;
    e.beatFx = this.beatFx; e.beatAmt = this.beatAmt; e.beatDiv = this.beatDiv;
    await e.initAudio(off);
    if (e.applyMix) e.applyMix();
    if (e.applyFx) e.applyFx();
    e.playing = true;
    e.step = 0;
    e.nextTime = 0;
    const ahead = sec + 0.2;
    while (e.nextTime < ahead) {
      const sw = (e.step % 2) ? e.stepDur * (e.swing / 127) * 0.55 : 0;
      e.scheduleStep(e.step, e.nextTime + sw);
      e.nextTime += e.stepDur;
      e.step++;
    }
    const buf = await off.startRendering();
    let peak = 0, sum = 0, n = 0;
    for (let c = 0; c < buf.numberOfChannels; c++) {
      const d = buf.getChannelData(c);
      for (let i = 0; i < d.length; i++) {
        const a = Math.abs(d[i]);
        if (a > peak) peak = a;
        sum += d[i] * d[i];
        n++;
      }
    }
    const rms = n ? Math.sqrt(sum / n) : 0;
    const db = (x) => x > 0 ? +(20 * Math.log10(x)).toFixed(2) : -Infinity;
    return {
      seconds: sec,
      sampleRate: sr,
      frames: buf.length,
      channels: buf.numberOfChannels,
      peak: +peak.toFixed(5),
      peakDb: db(peak),
      rms: +rms.toFixed(5),
      rmsDb: db(rms),
      clipped: peak > 1.0,
      ok: peak <= 1.0 && rms > 0.01 && rms < 0.5
    };
  }

  async ensureAudio(opt) {
    opt = opt || {};
    if (!this.ctx) return 'idle';
    if (this.ctx.state === 'closed') {
      this.ctx = null;
      this.tracks = null;
      await this.initAudio();
      return 'AudioContext był zamknięty — odtworzono graf.';
    }
    if (this.ctx.state === 'suspended') {
      try {
        await this.ctx.resume();
        return this.ctx.state === 'running' ? 'AudioContext wznowiony.' : 'AudioContext nadal zawieszony (wymaga gestu ▶ GRAJ).';
      } catch (e) {
        return 'AudioContext resume nieudany: ' + (e && e.message || e);
      }
    }
    if (!this.analyser || this.analyser.context !== this.ctx) {
      this.repairAnalyser();
      return 'Analyser odtworzony.';
    }
    return 'ok';
  }
  repairAnalyser() {
    if (!this.ctx || !this.masterG) return;
    try { if (this.analyser) this.analyser.disconnect(); } catch (e) {}
    this.analyser = this.ctx.createAnalyser();
    this.analyser.fftSize = 1024;
    this.analyser.smoothingTimeConstant = 0.78;
    try { (this.outBus || this.masterG).connect(this.analyser); } catch (e) {}
  }

  mutate(agent) {
    const dens = (agent && agent.density != null ? agent.density : 0.55) * (this.magicEnergy != null ? this.magicEnergy : 1);
    const prefer = new Set((agent && agent.sounds) || []);
    for (let i = 0; i < TRACKS.length; i++) {
      const id = TRACKS[i].id;
      const fav = prefer.has(id);
      const keep = fav ? 0.18 : 0.08 + dens * 0.08;
      const add = fav ? 0.12 + dens * 0.15 : 0.04 * dens;
      for (let s = 0; s < 16; s++) {
        if (this.steps[i][s] > 0 && Math.random() < keep * 0.5) {
          if (Math.random() < 0.35 && !fav) this.steps[i][s] = 0;
          else this.steps[i][s] = Math.random() < 0.3 ? 1 : 0.75;
        } else if (this.steps[i][s] === 0 && Math.random() < add) {
          this.steps[i][s] = fav ? (Math.random() < 0.4 ? 1 : 0.75) : 0.6;
        }
      }
    }
    ['bass', 'lead', 'arp'].forEach(kind => {
      if (Math.random() < 0.6) {
        const arr = this.degrees[kind];
        const j = (Math.random() * 16) | 0;
        arr[j] = (arr[j] + [0, 2, 3, 5, 7][(Math.random() * 5) | 0]) % 14;
      }
    });
    this.emit('pattern');
  }
}
function wavInfo(blob) {
  return blob.arrayBuffer ? null : null;
}
function parseWavHeader(bytes) {
  const v = new DataView(bytes.buffer, bytes.byteOffset, bytes.byteLength);
  const channels = v.getUint16(22, true);
  const sampleRate = v.getUint32(24, true);
  const bits = v.getUint16(34, true);
  const dataBytes = v.getUint32(40, true);
  const frames = dataBytes / (channels * (bits / 8));
  return { channels, sampleRate, bits, frames, duration: sampleRate ? frames / sampleRate : 0 };
}
function wavInfoSync(u8) { return parseWavHeader(u8); }

export { TRACKS, FX, encodeWav, parseWavHeader, wavInfoSync, softClipCurve };
