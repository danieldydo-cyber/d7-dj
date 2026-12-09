// Super Studio 7 · app.js — UI (PL), zapis stanu, klawiatura, wiązanie modułów.
import { Engine, BAR_LENS, TRACK_NAMES } from './engine.js';
import { TRACK_PARAMS, PARAM_PL } from './params.js';
import { GENS, barPattern } from './gen7.js';
import { JUP_PRESETS, JUP_KEYS, JUP_PL, ARP_MODES } from './jupiter.js';
import { MidiRouter, connectMidi, CR_CC } from './midi.js';
import { Gfx, GFX_MODES } from './gfx.js';
import { HMTECHNI } from './presets.js';

export const VERSION = '1.0.0';
const LS = 'studio7.state.v1';
const $ = (s, r = document) => r.querySelector(s), $$ = (s, r = document) => [...r.querySelectorAll(s)];
const E = new Engine(), MR = new MidiRouter(E);
window.S7 = { engine: E, midi: MR, version: VERSION, CR_CC };

const sl = (key, label, max = 127) => `<label class="sl" data-wrap="${key}"><span>${label}</span><input type="range" min="0" max="${max}" step="1" data-key="${key}" value="${E.raw[key] ?? 0}"><b data-val="${key}">${E.raw[key] ?? 0}</b></label>`;

// ---------- budowa UI ----------
function buildTracks() {
  $('#tracks').innerHTML = TRACK_NAMES.map((n, i) => `<div class="trk" data-tr="${i}">
    <div class="th"><b>${i + 1}</b> ${n}<small>MIDI ch${i + 1}</small></div>
    <button class="pad" data-pad="${i}">${i < 7 ? 'PAD ' + (i + 1) : 'JX 8'}</button>
    ${i < 7 ? `<div class="gen"><label><input type="checkbox" data-gen="${i}" ${E.gens[i].on ? 'checked' : ''}> GEN ${GENS[i].name}</label><button class="mini" data-magic="${i}" title="Nowy seed">✨</button></div>
      <div class="steps" data-steps="${i}">${'<i></i>'.repeat(16)}</div>${sl(`gen${i + 1}.density`, 'Gęstość')}${sl(`gen${i + 1}.variation`, 'Wariacja')}` : `<div class="gen"><small>Jupiter x7 — graj klawiaturą niżej / MIDI ch8-16</small></div>`}
    <div class="knobs">${TRACK_PARAMS.map((p, k) => sl(`t${i + 1}.${p}`, `${PARAM_PL[p]}<em>CC${21 + k}</em>`)).join('')}</div></div>`).join('');
}
let bank = 0, sel = 0;
function buildDecks() {
  $('#banks').innerHTML = ['A', 'B', 'C', 'D'].map((b, i) => `<button class="bank ${i === bank ? 'on' : ''}" data-bank="${i}">Bank ${b}</button>`).join('');
  $('#deckgrid').innerHTML = Array.from({ length: 8 }, (_, k) => { const i = bank * 8 + k, d = E.decks[i];
    return `<button class="deck st-${d.state} ${i === sel ? 'sel' : ''} ${d.mute ? 'mut' : ''} ${d.solo ? 'sol' : ''}" data-deck="${i}"><b>${'ABCD'[bank]}${k + 1}</b><small>${d.len} takt${d.len > 1 ? 'y' : ''} · ${d.events.length} nut</small><em>${stName(d.state)}</em></button>`; }).join('');
  const d = E.decks[sel], n = sel + 1;
  $('#deckinfo').innerHTML = `<div class="row"><b>Deck ${'ABCD'[sel >> 3]}${(sel & 7) + 1}</b> <span class="chip">${stName(d.state)}</span>
    <label>Długość <select data-decklen>${BAR_LENS.map(l => `<option ${l === d.len ? 'selected' : ''}>${l}</option>`).join('')}</select> takty</label></div>
    <div class="row"><button data-dact="toggle">${d.state === 'playing' ? '■ Stop (do taktu)' : '▶ Start (do taktu)'}</button><button data-dact="rec" class="rec">● Nagraj</button><button data-dact="cap">⧉ Wzór z GEN</button>
    <button data-dact="mute" class="${d.mute ? 'on' : ''}">Mute</button><button data-dact="solo" class="${d.solo ? 'on' : ''}">Solo</button><button data-dact="clear">Wyczyść</button></div>
    <div class="row">${sl(`deck${n}.vol`, 'Głośność')}${sl(`deck${n}.filt`, 'Filtr LP◀▶HP')}</div>`;
}
const stName = s => ({ empty: 'pusty', stopped: 'stop', queued: 'czeka na takt', playing: 'gra', stopq: 'stop na takt', recq: 'REC od taktu', rec: '● REC' }[s] || s);
function buildJup() {
  $('#jupp').innerHTML = JUP_PRESETS.map((p, i) => `<option value="${i}" ${i === E.jupPreset ? 'selected' : ''}>${p.name}</option>`).join('');
  $('#jupk').innerHTML = JUP_KEYS.map(k => k === 'w1' || k === 'w2' ? sl('jup.' + k, JUP_PL[k] + ' (saw/sqr/tri/sin)', 3) : k === 'arp' ? sl('jup.arp', 'Arp (' + ARP_MODES.join('/') + ')', 4) : k === 'arprate' ? sl('jup.arprate', 'Arp 1/16 ◀▶ 1/8', 1) : k === 'arpoct' ? sl('jup.arpoct', 'Arp oktawy 1-3', 3) : sl('jup.' + k, JUP_PL[k])).join('');
  let h = ''; for (let n = 48; n < 72; n++) { const blk = [1, 3, 6, 8, 10].includes(n % 12); h += `<button class="key ${blk ? 'blk' : ''}" data-note="${n}">${blk ? '' : ['C', '', 'D', '', 'E', 'F', '', 'G', '', 'A', '', 'H'][n % 12] + (n / 12 - 1 | 0)}</button>`; }
  $('#keys').innerHTML = h;
}
function buildMidiTable() {
  $('#ccmap').innerHTML = '<tr><th>CC</th><th>Parametr (tor = kanał 1-8)</th><th>Zakres</th></tr>' + Object.entries(CR_CC).map(([cc, p]) => `<tr><td>${cc}</td><td>${PARAM_PL[p]}</td><td>${{ tune: '±12 półtonów (64=0)', start: '0-90% sampla', length: '3-100%', slope: 'krótko ◀ 64 ▶ miękki atak', dist: '0-100%', hpf: '20 Hz-8 kHz', lpf: '150 Hz-20 kHz', res: 'Q 0.5-17.5', level: 'głośność toru', pan: 'L ◀ 64 ▶ P', rev: 'wysyłka reverb', dly: 'wysyłka dub delay' }[p]}</td></tr>`).join('');
  renderLearn();
}
function renderLearn() { const m = Object.entries(MR.map); $('#learned').innerHTML = m.length ? m.map(([k, t]) => `<span class="chip">ch${k.replace(':', ' CC')} → ${t} <button class="mini" data-unlearn="${k}">✕</button></span>`).join(' ') : '<small>Brak własnych mapowań.</small>'; }
function buildGfx() { $('#gfxm').innerHTML = GFX_MODES.map((m, i) => `<button data-gfx="${i}" class="${i === gfx.mode ? 'on' : ''}">${i + 1}·${m}</button>`).join(''); }

// ---------- stan ----------
let saveT = 0;
function save() { clearTimeout(saveT); saveT = setTimeout(saveNow, 400); }
function saveNow() { try { localStorage.setItem(LS, JSON.stringify(Object.assign(E.getState(), { midiMap: MR.map, gfxMode: gfx.mode, kosmos: window.S7.kosmos && S7.kosmos.getState(), hybrid: window.S7.hybrid && S7.hybrid.getState() }))); $('#saved').textContent = 'zapisano ' + new Date().toLocaleTimeString('pl-PL'); } catch (e) { $('#saved').textContent = 'zapis nieudany: ' + e.message; } }
function loadObj(s) { E.setState(s); MR.map = s.midiMap && typeof s.midiMap === 'object' ? s.midiMap : {}; if (s.gfxMode != null) gfx.mode = s.gfxMode | 0; if (window.S7.kosmos && s.kosmos) S7.kosmos.setState(s.kosmos); if (window.S7.hybrid && s.hybrid) S7.hybrid.setState(s.hybrid); refreshAll(); if (window.S7.buildKosmos) S7.buildKosmos(); }
function refreshAll() { buildTracks(); buildDecks(); buildJup(); buildMidiTable(); buildGfx(); syncTop(); }
function syncTop() { $('#bpm').value = E.bpm; $('#bpmn').value = E.bpm; $('#preset').textContent = E.presetName; $('#genall').checked = E.genOn; }

// ---------- start ----------
const gfx = new Gfx($('#gfx'), () => E.analyser);
window.S7.gfx = gfx; window.S7.save = saveNow;
try { const s = JSON.parse(localStorage.getItem(LS) || 'null'); if (s) loadObj(s); else refreshAll(); } catch (e) { console.warn('stan uszkodzony, ładuję preset', e); E.loadPreset(HMTECHNI); refreshAll(); }

const midiUI = {
  status: (t, k) => { const el = $('#midist'); el.textContent = t; el.className = 'midist ' + k; $('#midichip').textContent = k === 'ok' ? (MR.circuit ? '🎛 Circuit Rhythm' : '🎹 MIDI OK') : '🎹 bez MIDI'; },
  devices: (ins, outs, crOut) => { $('#midiins').textContent = ins.length ? ins.join(', ') : '—';
    $('#clkout').innerHTML = '<option value="">Wył.</option>' + outs.map(o => `<option value="${o.id}" ${o.id === crOut ? 'selected' : ''}>${o.name}</option>`).join('');
    setClockOut($('#clkout').value); },
};
function setClockOut(id) { E.clockOut = id && MR.access ? MR.access.outputs.get(id) || null : null; }
MR.onLog = s => { const l = $('#midilog'); l.textContent = (s + '\n' + l.textContent).slice(0, 1500); };
MR.onLearn = () => { $$('.learnt').forEach(x => x.classList.remove('learnt')); renderLearn(); save(); };
connectMidi(MR, midiUI);

// ---------- zdarzenia silnika ----------
E.on('param', (k, v, src) => { const i = $(`input[data-key="${k}"]`); if (i && src !== 'ui') i.value = v; const b = $(`[data-val="${k}"]`); if (b) b.textContent = v; if (k === 'bpm') syncTop(); if (/^gen/.test(k)) drawSteps(); save(); });
E.on('bpm', b => { $('#bpm').value = b; $('#bpmn').value = b; });
E.on('decks', () => { buildDecks(); save(); });
E.on('gens', () => { buildTracks(); drawSteps(); save(); });
E.on('transport', p => { $('#play').textContent = p ? '■ STOP' : '▶ GRAJ'; $('#play').classList.toggle('on', p); });
E.on('hit', tr => { const p = $(`[data-pad="${tr}"]`); if (p) { p.classList.add('hit'); setTimeout(() => p.classList.remove('hit'), 90); } if (tr === 0) gfx.hit(); });
let lastBar = -1;
E.on('step', st => { const bar = st >> 4, s = st & 15; if (bar !== lastBar) { lastBar = bar; drawSteps(bar); } $$('.steps i.now').forEach(x => x.classList.remove('now')); $$(`.steps i:nth-child(${s + 1})`).forEach(x => x.classList.add('now')); $('#pos').textContent = `takt ${bar + 1} · krok ${s + 1}`; });
function drawSteps(bar = Math.max(0, lastBar)) { E.gens.forEach((g, gi) => { const el = $(`[data-steps="${gi}"]`); if (!el) return; const pat = barPattern(gi, g, bar); [...el.children].forEach((x, s) => { x.className = (pat[s] ? 'on' : '') + (x.classList.contains('now') ? ' now' : ''); x.style.opacity = pat[s] ? 0.4 + pat[s].v * 0.6 : ''; }); }); }
drawSteps(0);

// ---------- obsługa UI ----------
let learnMode = false;
document.addEventListener('input', e => { const k = e.target.dataset.key; if (k) E.setParam(k, e.target.value, 'ui'); });
document.addEventListener('pointerdown', e => { const k = e.target.dataset && e.target.dataset.key; if (learnMode && k) { MR.learn = k; $$('.learnt').forEach(x => x.classList.remove('learnt')); e.target.closest('.sl').classList.add('learnt'); $('#learnst').textContent = 'Kręć gałką na kontrolerze → ' + k; } });
document.addEventListener('change', e => { const t = e.target;
  if (t.dataset.gen != null) { E.gens[+t.dataset.gen].on = t.checked; drawSteps(); save(); }
  if (t.id === 'genall') { E.genOn = t.checked; save(); }
  if (t.dataset.decklen != null) E.deckLen(sel, t.value);
  if (t.id === 'jupp') { E.loadJup(+t.value); buildJup(); save(); }
  if (t.id === 'clkout') setClockOut(t.value);
  if (t.id === 'clkin') MR.clockIn = t.checked;
  if (t.id === 'imp' && t.files[0]) { t.files[0].text().then(x => { loadObj(JSON.parse(x)); saveNow(); toast('Zaimportowano preset ✔'); }).catch(er => toast('Błąd importu: ' + er.message)); t.value = ''; }
});
const padDown = (tr) => { E.initAudio(); if (tr === 7) { E.liveNoteOn(7, 57, 0.85); setTimeout(() => E.liveNoteOff(7, 57), 280); } else E.liveNoteOn(tr, tr === 3 ? 33 : 57, 0.95); };
document.addEventListener('click', e => { const t = e.target.closest('button'); if (!t) return; const d = t.dataset;
  if (t.id === 'play') { E.playing ? E.stop() : E.start(); }
  else if (d.pad != null) padDown(+d.pad);
  else if (d.magic != null) { E.magic(+d.magic); }
  else if (t.id === 'magicall') { E.magicAll(); toast('✨ Nowe wzory 7 generatorów'); }
  else if (d.bank != null) { bank = +d.bank; sel = bank * 8; buildDecks(); }
  else if (d.deck != null) { const i = +d.deck; if (i === sel && E.decks[i].events.length) E.deckToggle(i); sel = i; buildDecks(); }
  else if (d.dact) { const a = d.dact; if (a === 'toggle') E.deckToggle(sel); if (a === 'rec') { E.deckRec(sel); if (!E.playing) toast('Wciśnij ▶ GRAJ — nagrywanie rusza od następnego taktu'); } if (a === 'cap') toast('Złapano ' + E.deckCapture(sel) + ' nut z generatorów'); if (a === 'mute') { E.decks[sel].mute = !E.decks[sel].mute; buildDecks(); save(); } if (a === 'solo') { E.decks[sel].solo = !E.decks[sel].solo; buildDecks(); save(); } if (a === 'clear') E.deckClear(sel); }
  else if (d.gfx != null) { gfx.mode = +d.gfx; buildGfx(); save(); }
  else if (t.id === 'learn') { learnMode = !learnMode; t.classList.toggle('on', learnMode); MR.learn = null; $('#learnst').textContent = learnMode ? 'MIDI LEARN: kliknij suwak, potem ruszy gałkę' : ''; document.body.classList.toggle('learning', learnMode); }
  else if (d.unlearn) { delete MR.map[d.unlearn]; renderLearn(); save(); }
  else if (t.id === 'exp') { const blob = new Blob([JSON.stringify(Object.assign(E.getState(), { midiMap: MR.map, gfxMode: gfx.mode }), null, 1)], { type: 'application/json' }); const a = document.createElement('a'); a.href = URL.createObjectURL(blob); a.download = 'studio7-preset-' + new Date().toISOString().slice(0, 16).replace(/[:T]/g, '-') + '.json'; a.click(); setTimeout(() => URL.revokeObjectURL(a.href), 3000); }
  else if (t.id === 'impb') $('#imp').click();
  else if (t.id === 'reset') { if (confirm('Wczytać czysty preset HMTechni Minimal? (decki zostaną wyczyszczone)')) { localStorage.removeItem(LS); location.reload(); } }
});
// klawisze Jupitera (pointer)
$('#keys').addEventListener('pointerdown', e => { const k = e.target.closest('[data-note]'); if (!k) return; const n = +k.dataset.note + oct * 12; E.liveNoteOn(7, n, 0.85); k.classList.add('dn'); const up = () => { E.liveNoteOff(7, n); k.classList.remove('dn'); window.removeEventListener('pointerup', up); }; window.addEventListener('pointerup', up); });
let oct = 0; $('#octd').onclick = () => { oct = Math.max(-2, oct - 1); $('#octv').textContent = oct; }; $('#octu').onclick = () => { oct = Math.min(2, oct + 1); $('#octv').textContent = oct; };
const KMAP = 'zsxdcvgbhnjm,l.;/'; const down = new Set();
window.addEventListener('keydown', e => { if (e.target.matches('input,select,textarea') || e.repeat || e.ctrlKey || e.metaKey) return; const k = e.key.toLowerCase();
  if (k === ' ') { e.preventDefault(); $('#play').click(); return; }
  if (/^[1-8]$/.test(k)) { padDown(+k - 1); return; }
  const i = KMAP.indexOf(k); if (i >= 0 && !down.has(k)) { down.add(k); E.liveNoteOn(7, 48 + i + oct * 12, 0.85); } });
window.addEventListener('keyup', e => { const k = e.key.toLowerCase(), i = KMAP.indexOf(k); if (i >= 0 && down.has(k)) { down.delete(k); E.liveNoteOff(7, 48 + i + oct * 12); } });
$('#bpm').oninput = e => E.setBpm(+e.target.value); $('#bpmn').onchange = e => E.setBpm(+e.target.value);
function toast(t) { const el = $('#toast'); el.textContent = t; el.classList.add('on'); clearTimeout(el._t); el._t = setTimeout(() => el.classList.remove('on'), 2600); }
window.S7.toast = toast;
E.on('audio', ctx => { $('#audiost').textContent = `audio ${ctx.sampleRate} Hz · ${ctx.state}`; ctx.onstatechange = () => $('#audiost').textContent = `audio ${ctx.sampleRate} Hz · ${ctx.state}`; });

// ---------- Kosmos + Hybrid Magic (procedural, off by default) ----------
(function initKosmos() {
  const API = window.Kosmos;
  if (!API || !API.create) { console.warn('Kosmos Sounds: brak /js/kosmos-sounds.js'); return; }
  const K = API.create(), H = API.createHybrid(E, K);
  window.S7.kosmos = K; window.S7.hybrid = H;
  const divLab = d => d === 1 ? '1 takt' : '1/' + d;
  const kosHit = API.hits;
  function syncKosTop() {
    const on = !!(K.enabled || K.running);
    $('#kosrun').classList.toggle('on', on);
    $('#kosrun').textContent = on ? '🪐 Kosmos ON' : '🪐 Włącz Kosmos';
    $('#kosst').textContent = on ? ('włączony · ' + K.preset + ' · ' + K.bpm + ' BPM') : 'wyłączony';
    $('#koslvl').value = Math.round(K.level * 100);
    $('#koslvlv').textContent = Math.round(K.level * 100);
    $('#kospreset').value = K.preset;
    if ($('#kospack')) $('#kospack').value = K.pack || 'kosmos';
    $('#koson').classList.toggle('on', on);
  }
  function syncHyb() {
    const st = H.getState();
    $('#hybauto').classList.toggle('on', st.auto);
    $('#hybstyle').value = st.style;
    $('#hybenergy').value = st.energy; $('#hybenergyv').textContent = st.energy;
    $('#hybevery').value = st.evolveBars;
    $('#hybsync').checked = st.syncBpm;
    $('#hybst').textContent = st.status + (st.auto ? ' · następna ewolucja co ' + st.evolveBars + ' taktów' : '');
    $('#hybline').textContent = st.flavor || '';
  }
  function paintKosSteps(step) {
    const now = step != null ? ((step % 16) + 16) % 16 : -1;
    K.soundList().forEach(meta => {
      const st = K.sounds[meta.id], el = $(`[data-kossteps="${meta.id}"]`);
      if (!el) return;
      [...el.children].forEach((x, i) => {
        const on = !!(st && st.on && kosHit(i, st.div, st.offset));
        x.className = (on ? 'on' : '') + (i === now ? ' now' : '');
      });
    });
  }
  function buildKosmos() {
    const sel = $('#kospreset');
    sel.innerHTML = Object.keys(API.PRESETS).map(n => `<option value="${n}" ${n === K.preset ? 'selected' : ''}>${n}</option>`).join('');
    if ($('#kospack')) $('#kospack').value = K.pack || 'kosmos';
    $('#koslayers').innerHTML = K.soundList().map(s => {
      const st = K.sounds[s.id];
      return `<button class="kos-pad ${st.on ? 'on' : ''}" data-kos="${s.id}" type="button"><b>${s.pl}</b><small>${s.kind === 'cont' ? 'warstwa ciągła' : 'one-shot'}</small>
        <select data-kosdiv="${s.id}">${[1, 4, 8, 16].map(d => `<option value="${d}" ${st.div === d ? 'selected' : ''}>${divLab(d)}</option>`).join('')}</select>
        <span class="kos-steps" data-kossteps="${s.id}">${'<i></i>'.repeat(16)}</span></button>`;
    }).join('');
    paintKosSteps(); syncKosTop(); syncHyb();
  }
  window.S7.buildKosmos = buildKosmos;
  function ensureAttach() {
    E.initAudio();
    if (E.ctx) K.attach(E.ctx, E.mix || E.ctx.destination);
    K.setBpm(E.bpm);
  }
  function setKosEnabled(on) {
    K.enabled = !!on;
    if (K.enabled) {
      ensureAttach();
      if (E.playing) K.start(false);
    } else {
      K.stop();
      if (H.auto) H.setAuto(false);
    }
    buildKosmos(); save();
  }
  E.on('audio', ctx => { K.attach(ctx, E.mix || ctx.destination); });
  E.on('bpm', b => K.setBpm(b));
  E.on('transport', p => {
    if (p) { if (K.enabled || H.auto) { ensureAttach(); K.setBpm(E.bpm); K.start(false); } }
    else K.stop();
    syncKosTop();
  });
  const _sched = E.scheduleStep.bind(E);
  E.scheduleStep = function (step, t) {
    _sched(step, t);
    try {
      if (K.running) K.schedule(step, t);
      if (H.auto) H.onSchedule(step, t);
    } catch (err) { console.warn(err); }
  };
  K.onStep = function (st) {
    paintKosSteps(st);
    K.soundList().forEach(meta => {
      const s = K.sounds[meta.id];
      if (!s || !s.on) return;
      if (s.everyBars && s.everyBars > 1 && (Math.floor(st / 16) % s.everyBars) !== 0) return;
      if (!kosHit(st, s.div, s.offset)) return;
      const pad = $(`[data-kos="${meta.id}"]`);
      if (pad) { pad.classList.add('hit'); setTimeout(() => pad.classList.remove('hit'), 90); }
    });
  };
  H.onChange = () => { syncHyb(); syncKosTop(); save(); };
  const box = $('#kosmos');
  box.addEventListener('click', e => {
    if (e.target.closest('#kosrun')) { setKosEnabled(!K.enabled); if (K.enabled && !E.playing) toast('Kosmos gotowy — wciśnij ▶ GRAJ, idzie z zegarem studia'); return; }
    if (e.target.closest('#hybauto')) {
      ensureAttach(); H.syncBpm = $('#hybsync').checked; H.setAuto(!H.auto);
      if (H.auto) { K.enabled = true; if (E.playing) K.start(false); else toast('AUTO on — wciśnij ▶ GRAJ'); }
      buildKosmos(); return;
    }
    if (e.target.closest('#hybevolve')) { if (!H.auto) { ensureAttach(); H.setAuto(true); K.enabled = true; } H.evolve(); buildKosmos(); toast('🧬 ' + (H.flavor || 'ewolucja')); return; }
    const pad = e.target.closest('[data-kos]');
    if (pad && e.target.tagName !== 'SELECT') {
      const id = pad.dataset.kos;
      ensureAttach();
      K.setSound(id, { on: !K.sounds[id].on });
      K.trigger(id, null, 0.8);
      buildKosmos(); save();
    }
  });
  box.addEventListener('change', e => {
    const t = e.target;
    if (t.id === 'kospack') { K.setPack(t.value); buildKosmos(); save(); }
    if (t.id === 'kospreset') { K.loadPreset(t.value, { keepBpm: true }); K.setBpm(E.bpm); buildKosmos(); save(); }
    if (t.dataset.kosdiv) { K.setSound(t.dataset.kosdiv, { div: +t.value }); paintKosSteps(); save(); }
    if (t.id === 'hybstyle') { H.setStyle(t.value); buildKosmos(); }
    if (t.id === 'hybsync') { H.syncBpm = t.checked; }
    if (t.id === 'hybevery') { H.setEvolveBars(+t.value); }
  });
  box.addEventListener('input', e => {
    if (e.target.id === 'koslvl') { K.setLevel(+e.target.value / 100); $('#koslvlv').textContent = e.target.value; }
    if (e.target.id === 'hybenergy') { H.setEnergy(+e.target.value); $('#hybenergyv').textContent = e.target.value; }
  });
  $('#koson').addEventListener('click', () => { $('#kosmos').scrollIntoView({ behavior: 'smooth', block: 'start' }); });
  try {
    const s = JSON.parse(localStorage.getItem(LS) || 'null');
    if (s && s.kosmos) K.setState(s.kosmos);
    if (s && s.hybrid) H.setState(s.hybrid);
  } catch (err) { console.warn('kosmos stan', err); }
  buildKosmos();
})();

if ('serviceWorker' in navigator && location.protocol !== 'file:') navigator.serviceWorker.register('./sw.js').catch(() => {});
document.documentElement.dataset.ready = '1';
