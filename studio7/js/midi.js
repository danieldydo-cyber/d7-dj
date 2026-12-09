// Super Studio 7 · midi.js — WebMIDI + auto-mapowanie Novation Circuit Rhythm, MIDI learn, zegar MIDI in/out.
// Router jest czysty (bez WebMIDI) — handle(bytes) da się testować symulowanymi wiadomościami.
export const CR_CC = { 21: 'tune', 22: 'start', 23: 'length', 24: 'slope', 25: 'dist', 26: 'hpf', 27: 'lpf', 28: 'res', 29: 'level', 30: 'pan', 31: 'rev', 32: 'dly' };
export const CR_NAME = /circuit\s*rhythm/i;

export class MidiRouter {
  constructor(engine) { this.e = engine; this.map = {}; this.learn = null; this.clockIn = true; this.log = []; this.onLog = null; this.onLearn = null; this.circuit = false; }
  _log(s) { this.log.push(s); if (this.log.length > 40) this.log.shift(); if (this.onLog) this.onLog(s); }
  // data: Uint8Array/Array [status, d1, d2]
  handle(data, ts = performance.now(), src = '') {
    const st = data[0]; if (st == null) return null;
    if (st >= 0xF8) { if (!this.clockIn) return { type: 'rt-ignored' };
      if (st === 0xF8) { this.e.extTick(ts); return { type: 'clock' }; }
      if (st === 0xFA) { this.e.extStart(); this._log('▶ MIDI Start'); return { type: 'start' }; }
      if (st === 0xFB) { this.e.extContinue(); this._log('▶ MIDI Continue'); return { type: 'continue' }; }
      if (st === 0xFC) { this.e.extStop(); this._log('■ MIDI Stop'); return { type: 'stop' }; }
      return { type: 'rt' }; }
    const type = st & 0xF0, ch = (st & 0x0F) + 1, d1 = data[1] | 0, d2 = data[2] | 0;
    // kanały 1-8 = tory sampli 1-8 (tor 8 = Jupiter x7); kanały 9-16 = klawiatura Jupitera
    const tr = ch <= 8 ? ch - 1 : 7;
    if (type === 0x90 && d2 > 0) { this.e.liveNoteOn(tr, d1, d2 / 127); this._log(`ch${ch} nuta ${d1} vel ${d2} → tor ${tr + 1}`); return { type: 'noteon', tr, note: d1, vel: d2 }; }
    if (type === 0x80 || type === 0x90) { this.e.liveNoteOff(tr, d1); return { type: 'noteoff', tr, note: d1 }; }
    if (type === 0xB0) return this.cc(ch, d1, d2);
    return { type: 'other' };
  }
  cc(ch, cc, val) {
    const k = ch + ':' + cc;
    if (this.learn) { const target = this.learn; Object.keys(this.map).forEach(x => { if (this.map[x] === target) delete this.map[x]; }); this.map[k] = target; this.learn = null; this._log(`LEARN: ch${ch} CC${cc} → ${target}`); if (this.onLearn) this.onLearn(target, k); this.e.setParam(target, val, 'midi'); return { type: 'learned', key: k, target }; }
    if (this.map[k]) { this.e.setParam(this.map[k], val, 'midi'); return { type: 'cc', target: this.map[k], val }; }
    if (CR_CC[cc] && ch <= 8) { const target = `t${ch}.${CR_CC[cc]}`; this.e.setParam(target, val, 'midi'); return { type: 'cc', target, val }; }
    this._log(`ch${ch} CC${cc}=${val} (brak mapy — użyj MIDI learn)`); return { type: 'cc-unmapped', ch, cc, val };
  }
}

export async function connectMidi(router, ui) {
  if (!navigator.requestMIDIAccess) { ui.status('Brak WebMIDI w tej przeglądarce. Użyj Chrome / Edge (PC, Mac, Android). Safari na iPhone nie ma WebMIDI — Studio gra bez MIDI.', 'warn'); return null; }
  let acc; try { acc = await navigator.requestMIDIAccess({ sysex: false }); } catch (e) { ui.status('Dostęp do MIDI zablokowany (' + (e && e.name || e) + '). Studio gra bez MIDI.', 'warn'); return null; }
  const scan = () => {
    const ins = [...acc.inputs.values()], outs = [...acc.outputs.values()];
    ins.forEach(i => { i.onmidimessage = (m) => router.handle(m.data, m.timeStamp, i.name); });
    const cr = ins.find(i => CR_NAME.test(i.name || '')); router.circuit = !!cr;
    const crOut = outs.find(o => CR_NAME.test(o.name || ''));
    ui.devices(ins.map(i => i.name), outs.map(o => ({ id: o.id, name: o.name })), crOut ? crOut.id : null);
    if (cr) ui.status('Wykryto Novation Circuit Rhythm: „' + cr.name + '” — auto-mapowanie CC21-32 aktywne, kanały 1-8 = tory 1-8.', 'ok');
    else if (ins.length) ui.status('MIDI: ' + ins.length + ' wejść (' + ins.map(i => i.name).join(', ') + '). Mapa Circuit Rhythm działa na każdym wejściu; inne CC → MIDI learn.', 'ok');
    else ui.status('WebMIDI OK, ale brak podłączonych urządzeń. Podłącz Circuit Rhythm przez USB.', 'warn');
  };
  router.access = acc; acc.onstatechange = scan; scan(); return acc;
}
