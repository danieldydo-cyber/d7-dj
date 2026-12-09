// Cosmos Bandit D7 Studio DJ · UI: 77 vis, 77 styles, loop mixer, Pioneer-style FX, DragonMoon set, REC, repair.
import { VERSION, TRACKS, FX, STARS, STAR_FORMULA, STAR_FORMULA_TITLE, MOON, ET_MOTIF_NAME, STYLES, AGENTS, SCALES, hexRgb, pick, styleById } from './data.js';
import { STYLES77, GENRES, findStyle } from './styles77.js';
import { Engine } from './engine.js';
import { Holovis, VIS_FAMILIES, VIS_GENS, VIS_VARIANTS, PALETTES, gensForAgent } from './vis.js';
import { SCENES, sceneById } from './scenes.js';
import { RepairBot } from './repair.js';
import { DragonMoonSet, SET_PARTS } from './setgen.js';
import { ClubSet, CLUB_PHASES } from './clubset.js';

const $ = (s, r = document) => r.querySelector(s);
const $$ = (s, r = document) => [...r.querySelectorAll(s)];
const E = new Engine();
const COLOR_FX = [
  { id: 'filter', name: 'Filter' },
  { id: 'space', name: 'Space' },
  { id: 'noise', name: 'Noise' },
  { id: 'crush', name: 'Crush' },
  { id: 'dub', name: 'Dub Echo' }
];
const BEAT_FX = [
  { id: 'echo', name: 'Echo' },
  { id: 'reverb', name: 'Reverb' },
  { id: 'flanger', name: 'Flanger' },
  { id: 'phaser', name: 'Phaser' },
  { id: 'roll', name: 'Roll' },
  { id: 'trans', name: 'Trans' }
];
const DIVS = ['1/1', '1/2', '1/4', '1/8', '1/16'];

const state = {
  auto: false,
  agent: 0,
  every: 8,
  lastBar: -1,
  followStyle: true,
  line: 'Agents are rule-based, G — not a real AI model. Hood rules, respect first.',
  midiStatus: '🎹 MIDI…',
  genre: 'minimal',
  fam: 8,
  fullMagic: false
};
const visTint = () => hexRgb(AGENTS[state.agent].color);
let vis, repair, dset, club;

function toast(t) {
  const el = $('#toast'); el.textContent = t; el.classList.add('on');
  clearTimeout(el._t); el._t = setTimeout(() => el.classList.remove('on'), 2600);
}

function build() {
  $('#famtab').innerHTML = VIS_FAMILIES.map((f, i) =>
    `<button data-fam="${i}">${f.name}</button>`
  ).join('');
  renderVisPick();

  $('#agents').innerHTML = AGENTS.map((a, i) =>
    `<button class="agent" data-agent="${i}" style="--ac:${a.color}" title="${a.tag}">
      <b>${a.name}</b><small>${styleById(a.style).name.split(' ')[0]} · ${a.tag}</small>
    </button>`
  ).join('');

  $('#genrebar').innerHTML = GENRES.map(g =>
    `<button data-genre="${g.id}">${g.name}</button>`
  ).join('');
  renderStyles77();

  $('#loops').innerHTML = TRACKS.map((t, i) =>
    `<button class="loop" data-loop="${i}" style="--tc:${t.color}">
      <b>${i + 1}. ${t.name.split(' ')[0]}</b><i>A/B ${i < 10 ? 'A' : 'B'}</i>
    </button>`
  ).join('');
  const fad = (key, label) =>
    `<label class="fader" data-f="${key}" title="${label}"><span>${label}</span>
      <input type="range" min="0" max="127" value="64" data-fader="${key}">
      <b data-fv="${key}">64</b></label>`;
  $('#loopfaders').innerHTML = TRACKS.map((t, i) => fad('t' + i, (i + 1) + ' ' + t.name.split(' ')[0])).join('');

  $('#colorfx').innerHTML = COLOR_FX.map(f =>
    `<button class="fxbtn" data-color="${f.id}" data-cfx="${f.id}">${f.name}</button>`
  ).join('');
  $('#beatfx').innerHTML = BEAT_FX.map(f =>
    `<button class="fxbtn" data-color="${f.id}" data-bfx="${f.id}">${f.name}</button>`
  ).join('');
  $('#beatdivs').innerHTML = DIVS.map(d => `<button data-div="${d}">${d}</button>`).join('');

  $('#setparts').innerHTML = SET_PARTS.map((p, i) =>
    `<div class="setp" data-part="${i}"><b>${i + 1}. ${p.name}</b><small>${p.bars} taktów</small></div>`
  ).join('');
  if ($('#clubphases')) {
    $('#clubphases').innerHTML = CLUB_PHASES.map((p, i) =>
      `<div class="clubp" data-cphase="${i}" title="${p.desc}"><b>${i + 1}. ${p.name}</b><small>${p.bars} taktów</small></div>`
    ).join('');
  }

  $('#tracks').innerHTML = TRACKS.map((t, i) =>
    `<div class="trk" data-tr="${i}" style="--tc:${t.color}">
      <div class="th"><button class="tname" data-prev="${i}" title="Podgląd">${i + 1}. ${t.name}</button>
        <span class="ms"><button data-mute="${i}" title="Mute">M</button><button data-solo="${i}" title="Solo">S</button></span>
      </div>
      <div class="steps" data-steps="${i}">${Array.from({ length: 16 }, (_, s) => `<i data-step="${s}"></i>`).join('')}</div>
    </div>`
  ).join('');
  const trackFaders = TRACKS.map((t, i) => fad('t' + i, (i + 1) + ' ' + t.name.split(' ')[0])).join('');
  const fxFaders = FX.map(f => fad('fx.' + f.id, f.name)).join('');
  $('#faders').innerHTML = trackFaders + fad('master', 'MASTER') + fxFaders;

  $('#starsel').innerHTML = '<option value="cycle">Cykl 7 gwiazd (kolejne kroki)</option>' + STARS.map(s =>
    `<option value="${s.id}">${s.name} · ${s.hz} Hz · ${s.teff} K · V ${s.vmag}</option>`
  ).join('');
  $('#starrows').innerHTML = STARS.map(s =>
    `<tr><td>${s.name}</td><td>${s.teff}</td><td>${s.vmag}</td><td>${s.hz} Hz</td><td>${s.harm}</td></tr>`
  ).join('');
  $('#formula').textContent = STAR_FORMULA;
  $('#formtitle').textContent = STAR_FORMULA_TITLE;
  $('#moonf').textContent = MOON.formula + '  E.T. Call: ' + ET_MOTIF_NAME + '.';
}

function renderVisPick() {
  const list = VIS_GENS.filter(g => g.family === state.fam);
  $('#vispick').innerHTML = list.map(g =>
    `<button class="vgen" data-gen="${g.id}" style="--family:${AGENTS[g.variant].color}">${g.name}<small>agent: ${AGENTS[g.variant].name}</small></button>`
  ).join('');
}

function renderStyles77() {
  const list = STYLES77.filter(s => s.genre === state.genre);
  $('#styles77').innerHTML = list.map(s =>
    `<button class="style style77" data-style="${s.id}">${s.name}<small>${s.bpm} BPM</small></button>`
  ).join('');
}

function paint() {
  $$('#famtab [data-fam]').forEach(b => b.classList.toggle('on', +b.dataset.fam === state.fam));
  $$('#vispick [data-gen]').forEach(b => b.classList.toggle('on', +b.dataset.gen === (vis ? vis.genId : -1)));
  $$('#genrebar [data-genre]').forEach(b => b.classList.toggle('on', b.dataset.genre === state.genre));
  $$('#styles77 [data-style]').forEach(b => b.classList.toggle('on', b.dataset.style === E.styleId));
  $$('.agent').forEach(b => b.classList.toggle('on', +b.dataset.agent === state.agent));
  const col = AGENTS[state.agent].color;
  document.documentElement.style.setProperty('--agent', col);
  $$('.trk').forEach((el, i) => {
    el.classList.toggle('mut', E.mute[i]);
    el.classList.toggle('sol', E.solo[i]);
    el.querySelectorAll('i').forEach((cell, s) => {
      const v = E.steps[i][s];
      cell.classList.toggle('on', v > 0.01);
      cell.classList.toggle('acc', v > 0.9);
      cell.classList.toggle('now', E.playing && (E.step % 16) === s);
    });
    const m = el.querySelector('[data-mute]'); if (m) m.classList.toggle('on', E.mute[i]);
    const s = el.querySelector('[data-solo]'); if (s) s.classList.toggle('on', E.solo[i]);
  });
  $$('.loop').forEach((el, i) => {
    el.classList.toggle('on', !!E.loopOn[i]);
    el.classList.toggle('off', !E.loopOn[i]);
  });
  TRACKS.forEach((_, i) => setFader('t' + i, E.levels[i]));
  setFader('master', E.master);
  FX.forEach(f => setFader('fx.' + f.id, E.fx[f.id]));
  $('#xfade').value = E.xfader; $('#xfv').textContent = E.xfader;
  $$('[data-cfx]').forEach(b => b.classList.toggle('on', b.dataset.cfx === E.colorFx));
  $$('[data-bfx]').forEach(b => b.classList.toggle('on', b.dataset.bfx === E.beatFx));
  $$('[data-div]').forEach(b => b.classList.toggle('on', b.dataset.div === E.beatDiv));
  $('#coloramt').value = E.colorAmt; $('#coloramtn').textContent = E.colorAmt;
  $('#beatamt').value = E.beatAmt; $('#beatamtn').textContent = E.beatAmt;
  $('#knobcut').value = E.fx.cutoff; $('#knobcutn').textContent = E.fx.cutoff;
  $('#knobres').value = E.fx.res; $('#knobresn').textContent = E.fx.res;
  $('#bpm').value = E.bpm; $('#bpmn').value = E.bpm;
  $('#play').classList.toggle('on', E.playing);
  $('#play').textContent = E.playing ? '■ STOP' : '▶ GRAJ';
  $('#auto').classList.toggle('on', state.auto);
  $('#visauto').classList.toggle('on', !!(vis && vis.auto));
  $('#rec').classList.toggle('on', E.recOn);
  $('#hybline').textContent = state.line;
  $('#agentst').textContent = state.auto
    ? ('AUTO · ' + AGENTS[state.agent].name + ' · co ' + state.every + ' taktów')
    : 'AUTO off · agenci czekają';
  if (vis) $('#genname').textContent = vis.gen.name;
  $('#pos').textContent = E.playing ? ('takt ' + (Math.floor(E.step / 16) + 1) + ' · krok ' + ((E.step % 16) + 1)) : 'takt – · krok –';
  const st = findStyle(E.styleId);
  $('#preset').textContent = st.name;
  const g = STYLES77.find(s => s.id === E.styleId);
  if (g) state.genre = g.genre;
  $('#starsel').value = E.starId;
  $('#midichip').textContent = state.midiStatus;
  $('#follow').checked = state.followStyle;
  $$('.setp').forEach((el, i) => el.classList.toggle('on', !!(dset && dset.running && dset.part === i)));
  $('#setst').textContent = dset ? dset.status() : 'SET off';
  $('#setgo').classList.toggle('on', !!(dset && dset.running));
  if ($('#magic')) { $('#magic').value = E.magic; $('#magicn').textContent = E.magic; }
  if ($('#fullmagic')) $('#fullmagic').classList.toggle('on', !!state.fullMagic);
  if (vis) {
    vis.magicK = E.magicVis || 1;
    vis.magicT = E.magicSpeed || 1;
    if ($('#visglow')) { $('#visglow').value = Math.round(vis.glow * 127); $('#visglown').textContent = $('#visglow').value; }
    if ($('#visspeed')) { $('#visspeed').value = Math.round(vis.speed * 100); $('#visspeedn').textContent = $('#visspeed').value; }
    if ($('#visorbitspd')) { $('#visorbitspd').value = Math.round(vis.orbitSpeed * 200); $('#visorbitspdn').textContent = $('#visorbitspd').value; }
    if ($('#vissym')) $('#vissym').classList.toggle('on', !!vis.sym);
    if ($('#visflash')) $('#visflash').classList.toggle('on', !!vis.flash);
    if ($('#visorbit')) $('#visorbit').classList.toggle('on', !!vis.orbit);
    if ($('#vislock')) $('#vislock').classList.toggle('on', !!vis.locked);
    $$('#palettes .palbtn').forEach(b => b.classList.toggle('on', b.dataset.pal === vis.pal));
  }
  if ($('#keyroot')) $('#keyroot').value = String(E.root);
  if ($('#keyscale')) $('#keyscale').value = E.scaleId || 'minor';
  if ($('#swing')) { $('#swing').value = E.swing; $('#swingn').textContent = E.swing; }
  if ($('#groove')) { $('#groove').value = E.groove == null ? 48 : E.groove; $('#grooven').textContent = $('#groove').value; }
  const clubOn = !!(club && club.running);
  if ($('#clubgo')) $('#clubgo').classList.toggle('on', clubOn);
  if ($('#clubst')) $('#clubst').textContent = club ? club.status() : 'CLUB SET off';
  if ($('#clubbars')) {
    if (clubOn) $('#clubbars').textContent = 'takt ' + (club.phaseBar() + 1) + ' / ' + club.phase.bars + ' · set ' + (club.relBar() + 1) + '/' + club.totalBars();
    else $('#clubbars').textContent = 'takt – / –';
  }
  if ($('#clubchip')) {
    $('#clubchip').hidden = !clubOn;
    if (clubOn) $('#clubchip').textContent = club.phase.name + ' · ' + (club.phaseBar() + 1) + '/' + club.phase.bars;
  }
  $$('#clubphases .clubp').forEach((el, i) => {
    el.classList.toggle('on', clubOn && club.part === i);
    el.classList.toggle('done', clubOn && i < club.part);
  });
  renderTimes();
  renderKeyNotes();
}
function setFader(key, v) {
  document.querySelectorAll(`[data-fader="${key}"]`).forEach(inp => {
    if (+inp.value !== v) inp.value = v;
  });
  document.querySelectorAll(`[data-fv="${key}"]`).forEach(lab => { lab.textContent = v; });
}

function takeAgent(i, reason) {
  state.agent = ((i % AGENTS.length) + AGENTS.length) % AGENTS.length;
  const a = AGENTS[state.agent];
  if (state.followStyle && a.style !== E.styleId) E.applyStyle(a.style, { keepBpm: false });
  if (vis && !vis.locked) {
    const owned = gensForAgent(state.agent);
    const sameFam = owned.find(g => g.family === vis.gen.family) || owned[0];
    vis.setGen(sameFam.id);
    state.fam = sameFam.family;
    renderVisPick();
  }
  state.line = pick(reason === 'ev' ? a.lines.ev : a.lines.take);
  paint();
}

function onBar(step) {
  if (club && club.running) club.onBar(step);
  if (dset && dset.running) dset.onBar(step);
  if (state.fullMagic && (step % 16 === 0)) {
    const bar = Math.floor(step / 16);
    const wave = 0.5 + 0.5 * Math.sin(bar / 3.5);
    E.setMagic(Math.round(72 + wave * 48));
    if (vis) { vis.magicK = E.magicVis; vis.magicT = E.magicSpeed; }
    if (bar % 7 === 0) {
      const colors = ['filter', 'space', 'dub', 'crush', 'noise'];
      const beats = ['echo', 'reverb', 'flanger', 'phaser', 'roll'];
      E.setColorFx(colors[bar % colors.length], E.colorAmt);
      E.setBeatFx(beats[(bar >> 1) % beats.length], E.beatAmt, E.beatDiv || '1/8');
    }
  }
  if (vis && vis.auto) {
    const changed = vis.onBar(step, state.agent);
    if (changed) { state.fam = changed.family; renderVisPick(); }
  }
  if (!state.auto) { paint(); return; }
  const bar = Math.floor(step / 16), s = step % 16;
  if (s !== 0 || bar <= 0) { paint(); return; }
  if (bar % state.every !== 0) { paint(); return; }
  if (bar === state.lastBar) { paint(); return; }
  state.lastBar = bar;
  const next = (state.agent + 1) % AGENTS.length;
  takeAgent(next, 'take');
  E.mutate(AGENTS[state.agent]);
  state.line = pick(AGENTS[state.agent].lines.ev) + '  ' + state.line;
  paint();
}


function applyClubVisual(p) {
  if (!p || !vis) return;
  vis.setFamilyVariant(p.family, p.variant);
  vis.setPalette(p.pal);
  if (p.glow != null) vis.glow = p.glow;
  if (p.speed != null) vis.speed = p.speed;
  state.fam = p.family;
  renderVisPick();
  const lab = $('#scenelabel');
  if (lab) { lab.hidden = false; lab.textContent = 'Club · ' + p.name; }
}

function bind() {
  $('#play').onclick = async () => {
    try {
      if (E.playing) E.stop();
      else await E.start();
      paint();
    } catch (e) { toast('Audio: ' + (e && e.message || e)); }
  };
  $('#bpm').oninput = e => { E.setBpm(+e.target.value); $('#bpmn').value = E.bpm; renderTimes(); };
  $('#bpmn').onchange = e => { E.setBpm(+e.target.value); $('#bpm').value = E.bpm; paint(); };
  $('#genrebar').onclick = e => {
    const b = e.target.closest('[data-genre]'); if (!b) return;
    state.genre = b.dataset.genre; renderStyles77(); paint();
  };
  $('#styles77').onclick = e => {
    const b = e.target.closest('[data-style]'); if (!b) return;
    E.applyStyle(b.dataset.style); paint();
  };
  $('#agents').onclick = e => {
    const b = e.target.closest('[data-agent]'); if (!b) return;
    takeAgent(+b.dataset.agent, 'take');
  };
  $('#auto').onclick = async () => {
    state.auto = !state.auto;
    if (state.auto) {
      state.lastBar = -1;
      if (!E.playing) await E.start();
      takeAgent(state.agent, 'take');
      state.line = AGENTS[state.agent].name + ' takes the booth. ' + pick(AGENTS[state.agent].lines.take);
    } else {
      state.line = 'AUTO parked, G. Agents standing by — still in the studio.';
    }
    paint();
  };
  $('#every').onchange = e => { state.every = Math.max(1, Math.min(32, +e.target.value || 8)); paint(); };
  $('#visevery').onchange = e => { if (vis) vis.autoEvery = Math.max(1, Math.min(32, +e.target.value || 1)); };
  $('#follow').onchange = e => { state.followStyle = e.target.checked; };
  $('#evolve').onclick = () => { E.mutate(AGENTS[state.agent]); state.line = pick(AGENTS[state.agent].lines.ev); paint(); };
  $('#famtab').onclick = e => {
    const b = e.target.closest('[data-fam]'); if (!b) return;
    state.fam = +b.dataset.fam; renderVisPick(); paint();
  };
  $('#vispick').onclick = e => {
    const b = e.target.closest('[data-gen]'); if (!b) return;
    if (vis) vis.setGen(+b.dataset.gen);
    paint();
  };
  $('#visauto').onclick = () => {
    if (!vis) return;
    vis.auto = !vis.auto;
    vis._lastBar = -1;
    toast(vis.auto ? 'VIS AUTO — 7-core, zmiana co takt' : 'VIS AUTO off');
    paint();
  };
  $('#loops').onclick = e => {
    const b = e.target.closest('[data-loop]'); if (!b) return;
    const i = +b.dataset.loop;
    E.setLoop(i, !E.loopOn[i]);
    paint();
  };
  $('#xfade').oninput = e => { E.setXfade(+e.target.value); $('#xfv').textContent = E.xfader; };
  $('#colorfx').onclick = e => {
    const b = e.target.closest('[data-cfx]'); if (!b) return;
    E.setColorFx(b.dataset.cfx, E.colorAmt || 80);
    paint();
  };
  $('#beatfx').onclick = e => {
    const b = e.target.closest('[data-bfx]'); if (!b) return;
    E.setBeatFx(b.dataset.bfx, E.beatAmt || 80, E.beatDiv);
    paint();
  };
  $('#coloramt').oninput = e => { E.setColorFx(E.colorFx, +e.target.value); $('#coloramtn').textContent = E.colorAmt; };
  $('#beatamt').oninput = e => { E.setBeatFx(E.beatFx, +e.target.value, E.beatDiv); $('#beatamtn').textContent = E.beatAmt; };
  $('#beatdivs').onclick = e => {
    const b = e.target.closest('[data-div]'); if (!b) return;
    E.setBeatFx(E.beatFx, E.beatAmt, b.dataset.div); paint();
  };
  $('#knobcut').oninput = e => { E.setFx('cutoff', +e.target.value); $('#knobcutn').textContent = E.fx.cutoff; setFader('fx.cutoff', E.fx.cutoff); };
  $('#knobres').oninput = e => { E.setFx('res', +e.target.value); $('#knobresn').textContent = E.fx.res; setFader('fx.res', E.fx.res); };
  const syncVisMagic = () => {
    if (vis) { vis.magicK = E.magicVis || 1; vis.magicT = E.magicSpeed || 1; }
  };
  $('#magic').oninput = e => {
    E.setMagic(+e.target.value);
    $('#magicn').textContent = E.magic;
    syncVisMagic();
    paint();
  };
  $('#fullmagic').onclick = async () => {
    try {
      state.fullMagic = !state.fullMagic;
      if (state.fullMagic) {
        state.auto = true;
        state.lastBar = -1;
        if (vis) { vis.auto = true; vis._lastBar = -1; }
        E.setMagic(Math.max(E.magic, 96));
        E.setBeatFx(E.beatFx || 'echo', Math.max(E.beatAmt, 72), E.beatDiv || '1/8');
        E.setColorFx(E.colorFx || 'filter', Math.max(E.colorAmt, 80));
        syncVisMagic();
        if (!E.playing) await E.start();
        dset.start();
        takeAgent(state.agent, 'take');
        state.line = 'FULL MAGIC on, G — agents, vis, DragonMoon set, FX riding the wave.';
        toast('✨ FULL MAGIC');
      } else {
        state.auto = false;
        if (vis) vis.auto = false;
        if (dset && dset.running) dset.stop(true);
        state.line = 'FULL MAGIC parked. Still in the studio, G.';
        toast('FULL MAGIC off');
      }
      paint();
    } catch (e) { toast('MAGIC: ' + (e && e.message || e)); }
  };
  $('#setgo').onclick = async () => {
    try {
      if (!E.playing) await E.start();
      dset.start();
      if (vis) { vis.auto = true; vis.setFamilyVariant(10, 6); state.fam = 10; renderVisPick(); }
      state.line = 'DragonMoon set rolling, G — 7 parts, stay with the moon.';
      toast('DragonMoon Minimal Set — start');
      paint();
    } catch (e) { toast('Set: ' + (e && e.message || e)); }
  };
  $('#setstop').onclick = () => { dset.stop(true); toast('Set stop — wzór przywrócony'); paint(); };
  if ($('#swing')) $('#swing').oninput = e => { E.setSwing(+e.target.value); $('#swingn').textContent = E.swing; };
  if ($('#groove')) $('#groove').oninput = e => { E.setGroove(+e.target.value); $('#grooven').textContent = E.groove; };
  if ($('#clubgo')) $('#clubgo').onclick = async () => {
    try {
      if (club.running) { club.stop(true); toast('Club Set stop'); }
      else {
        if (dset && dset.running) dset.stop(true);
        if (!E.playing) await E.start();
        club.start();
        state.line = 'Real DJ Club Set rolling, G — Special Magic.';
        toast('🪩 Club Set · Special Magic');
      }
      paint();
    } catch (e) { toast('Club Set: ' + (e && e.message || e)); }
  };
  if ($('#clubstop')) $('#clubstop').onclick = () => { if (club) club.stop(true); toast('Club Set stop'); paint(); };
  if ($('#clubnext')) $('#clubnext').onclick = () => {
    if (!club || !club.running) { toast('Najpierw odpal Club Set'); return; }
    const p = club.nextPhase();
    toast(p ? ('Phase · ' + p.name) : 'Set zakończony');
    paint();
  };
  if ($('#clubdrop')) $('#clubdrop').onclick = () => {
    if (!club || !club.running) { toast('Najpierw odpal Club Set'); return; }
    const p = club.dropNow();
    toast(p ? ('💥 ' + p.name) : 'Drop');
    paint();
  };
  if ($('#clubphases')) $('#clubphases').onclick = e => {
    const el = e.target.closest('[data-cphase]'); if (!el || !club) return;
    if (!club.running) return;
    const idx = +el.dataset.cphase;
    if (idx === club.part) return;
    // jump via repeated next/drop-like rebase
    const relNow = Math.floor((E.step || 0) / 16);
    let off = 0;
    for (let i = 0; i < idx; i++) off += club.bars[i];
    club.bar0 = relNow - off;
    club.applyPhase(idx, 'jump');
    paint();
  };
  $('#tracks').addEventListener('click', e => {
    const prev = e.target.closest('[data-prev]');
    if (prev) { E.preview(+prev.dataset.prev); return; }
    const mu = e.target.closest('[data-mute]');
    if (mu) { const i = +mu.dataset.mute; E.mute[i] = !E.mute[i]; paint(); return; }
    const so = e.target.closest('[data-solo]');
    if (so) { const i = +so.dataset.solo; E.solo[i] = !E.solo[i]; paint(); return; }
    const cell = e.target.closest('[data-step]');
    if (cell) {
      const tr = +cell.parentElement.dataset.steps, s = +cell.dataset.step;
      const cur = E.steps[tr][s];
      E.steps[tr][s] = cur < 0.01 ? 0.75 : cur < 0.9 ? 1 : 0;
      paint();
    }
  });
  const onFader = e => {
    const t = e.target, key = t && t.dataset.fader; if (!key) return;
    const v = +t.value;
    if (key === 'master') E.setMaster(v);
    else if (key.startsWith('fx.')) E.setFx(key.slice(3), v);
    else if (key.startsWith('t')) E.setLevel(+key.slice(1), v);
    setFader(key, v);
    if (key === 'fx.cutoff') { $('#knobcut').value = v; $('#knobcutn').textContent = v; }
    if (key === 'fx.res') { $('#knobres').value = v; $('#knobresn').textContent = v; }
  };
  $('#faders').addEventListener('input', onFader);
  $('#loopfaders').addEventListener('input', onFader);
  $('#starsel').onchange = e => { E.setStar(e.target.value); };
  $('#fs').onclick = () => {
    const box = $('#vizbox');
    box.classList.toggle('fs');
    $('#fs').textContent = box.classList.contains('fs') ? '✕ Zamknij' : '⛶ Pełny ekran';
  };
  document.addEventListener('keydown', ev => {
    if (ev.key === 'Escape' && $('#vizbox').classList.contains('fs')) { $('#vizbox').classList.remove('fs'); $('#fs').textContent = '⛶ Pełny ekran'; }
    if ((ev.key === ' ' || ev.code === 'Space') && ev.target === document.body) { ev.preventDefault(); $('#play').click(); }
  });
  $('#rec').onclick = async () => {
    try {
      if (E.recOn) {
        const files = await E.recStop({ download: true });
        const n = (files || []).map(f => f.name + ' ' + Math.round((f.bytes || 0) / 1024) + 'kB').join(' + ');
        if (n) toast('Zapisano: ' + n);
      } else {
        if (!E.playing) await E.start();
        await E.recStart(vis && vis.c);
        toast('REC ON — WebM (wizuał+audio) + WAV po stopie');
      }
      paint();
    } catch (e) { toast('REC: ' + (e && e.message || e)); }
  };
  $('#clkout').onchange = e => {
    const id = e.target.value;
    const acc = window.__midiAcc;
    E.clockOut = null;
    if (id && acc) {
      const out = [...acc.outputs.values()].find(o => o.id === id);
      E.clockOut = out || null;
    }
  };
  $('#notesout').onchange = e => { E.notesOut = e.target.checked; };
  $('#repairnow').onclick = () => repair && repair.check('manual');
}

E.on('step', step => {
  onBar(step);
  const s = ((step % 16) + 16) % 16;
  $$('.steps i.now').forEach(el => el.classList.remove('now'));
  $$('.steps').forEach(row => {
    const cell = row.children[s];
    if (cell) cell.classList.add('now');
  });
  $('#pos').textContent = 'takt ' + (Math.floor(step / 16) + 1) + ' · krok ' + (s + 1);
});
E.on('hit', (i) => {
  if (vis) vis.hit();
  const el = document.querySelector(`[data-tr="${i}"]`);
  if (el) { el.classList.add('hit'); setTimeout(() => el.classList.remove('hit'), 120); }
});
E.on('transport', () => paint());
E.on('style', () => { const g = STYLES77.find(s => s.id === E.styleId); if (g) { state.genre = g.genre; renderStyles77(); } paint(); });
E.on('pattern', () => paint());
E.on('bpm', b => { $('#bpm').value = b; $('#bpmn').value = b; });
E.on('rec', (on, files) => {
  paint();
  if (!on && files && files.length) toast('Zapisano: ' + files.map(f => f.name).join(' + '));
});

async function initMidi() {
  const chip = () => { $('#midichip').textContent = state.midiStatus; };
  const sel = $('#clkout');
  if (!navigator.requestMIDIAccess) {
    state.midiStatus = '🎹 MIDI niedostępne — gra bez MIDI';
    chip(); $('#midist').textContent = 'Brak WebMIDI w tej przeglądarce (użyj Chrome/Edge). Studio gra bez MIDI.';
    return;
  }
  let acc;
  try { acc = await navigator.requestMIDIAccess({ sysex: false }); }
  catch (e) {
    state.midiStatus = '🎹 MIDI zablokowane — gra bez MIDI';
    chip(); $('#midist').textContent = 'Dostęp do MIDI zablokowany (' + (e && e.name || e) + '). Gra bez MIDI.';
    return;
  }
  window.__midiAcc = acc;
  const scan = () => {
    const outs = [...acc.outputs.values()], ins = [...acc.inputs.values()];
    const cur = sel.value;
    sel.innerHTML = '<option value="">Wył.</option>' + outs.map(o => `<option value="${o.id}">${o.name}</option>`).join('');
    const roland = outs.find(o => /mc-?707|roland/i.test(o.name || ''));
    if (roland && !cur) sel.value = roland.id;
    else if (cur) sel.value = cur;
    E.clockOut = sel.value ? outs.find(o => o.id === sel.value) || null : null;
    const names = ins.map(i => i.name).join(', ') || 'brak wejść';
    const onames = outs.map(o => o.name).join(', ') || 'brak wyjść';
    $('#midist').textContent = 'WebMIDI OK. Wejścia: ' + names + '. Wyjścia: ' + onames + '. Zegar OUT (24 PPQN) + opcjonalne nuty na 20 kanałach (tor 1 = ch1, nuta mapowana) — pod MC-707 / dowolny interfejs. Brak urządzenia = gra dalej, bez błędu.';
    state.midiStatus = outs.length || ins.length ? ('🎹 MIDI ' + (ins.length) + ' in / ' + outs.length + ' out') : '🎹 MIDI OK, brak urządzeń';
    chip();
  };
  acc.onstatechange = scan; scan();
}


const NOTES = ['C', 'C#', 'D', 'D#', 'E', 'F', 'F#', 'G', 'G#', 'A', 'A#', 'B'];
const SCALE_LABELS = { minor: 'Minor', dorian: 'Dorian', major: 'Major', penta: 'Pentatonic', mixo: 'Mixolydian', harm: 'Harmonic minor' };
const CHORDS = [
  { id: 'I', name: 'I', deg: [0, 2, 4] },
  { id: 'ii', name: 'ii', deg: [1, 3, 5] },
  { id: 'iii', name: 'iii', deg: [2, 4, 6] },
  { id: 'IV', name: 'IV', deg: [3, 5, 7] },
  { id: 'V', name: 'V', deg: [4, 6, 8] },
  { id: 'vi', name: 'vi', deg: [5, 7, 9] }
];
const PRESET_KEY = 'cosmos-bandit-d7-presets-v1';
const SLOT_N = 7;
const taps = [];

function kosmos() { return (E && E.kosmos) || (window.Kosmos && window.Kosmos.shared) || null; }

function renderPalettes() {
  const el = $('#palettes'); if (!el) return;
  el.innerHTML = PALETTES.map(p => {
    const hex = '#' + p.a.map(x => Math.round(x * 255).toString(16).padStart(2, '0')).join('');
    return `<button type="button" class="palbtn" data-pal="${p.id}" style="border-color:${hex}">${p.name}</button>`;
  }).join('');
}
function renderScenes() {
  const el = $('#scenes'); if (!el) return;
  el.innerHTML = SCENES.map(s =>
    `<button type="button" class="scenecard" data-scene="${s.id}"><b>${s.name}</b><small>${s.tag}</small></button>`
  ).join('');
}
function renderKeyUI() {
  const r = $('#keyroot'), s = $('#keyscale'), c = $('#chords');
  if (r) {
    r.innerHTML = '';
    for (let m = 24; m <= 60; m++) {
      const o = document.createElement('option');
      o.value = m; o.textContent = NOTES[m % 12] + (Math.floor(m / 12) - 1);
      r.appendChild(o);
    }
    r.value = String(E.root || 36);
  }
  if (s) {
    s.innerHTML = Object.keys(SCALES).map(id => `<option value="${id}">${SCALE_LABELS[id] || id}</option>`).join('');
    s.value = E.scaleId || 'minor';
  }
  if (c) {
    c.innerHTML = CHORDS.map(ch => `<button type="button" class="chip" data-chord="${ch.id}">${ch.name}</button>`).join('');
  }
}
function renderKeyNotes() {
  const el = $('#keynotes'); if (!el) return;
  const root = E.root || 36;
  const scale = E.scale || SCALES.minor;
  el.textContent = (E.scaleId || 'minor') + ' · ' + scale.map(d => NOTES[(root + d) % 12]).join('  ');
}
function renderTimes() {
  const tb = $('#bpmms tbody'); if (!tb) return;
  const bpm = E.bpm || 124;
  const rows = [
    ['1/4', 60000 / bpm],
    ['1/8', 30000 / bpm],
    ['1/16', 15000 / bpm]
  ];
  tb.innerHTML = rows.map(([n, ms]) =>
    `<tr><td>${n}</td><td>${ms.toFixed(1)} ms</td><td>${(ms * 1.5).toFixed(1)} ms</td></tr>`
  ).join('');
}
function renderSlots() {
  const el = $('#slot'); if (!el) return;
  const bank = loadBank();
  el.innerHTML = Array.from({ length: SLOT_N }, (_, i) => {
    const s = bank[i];
    return `<option value="${i}">Slot ${i + 1}${s && s.name ? ' — ' + s.name : ' (pusty)'}</option>`;
  }).join('');
}
function loadBank() {
  try {
    const raw = localStorage.getItem(PRESET_KEY);
    const arr = raw ? JSON.parse(raw) : [];
    return Array.from({ length: SLOT_N }, (_, i) => arr[i] || null);
  } catch (e) { return Array(SLOT_N).fill(null); }
}
function saveBank(bank) {
  localStorage.setItem(PRESET_KEY, JSON.stringify(bank));
}
function capturePreset(name) {
  const k = kosmos();
  return {
    v: VERSION,
    name: name || ('Preset ' + new Date().toISOString().slice(0, 16)),
    style: E.styleId,
    bpm: E.bpm,
    swing: E.swing,
    magic: E.magic,
    levels: E.levels.slice(),
    master: E.master,
    mute: E.mute.slice(),
    solo: E.solo.slice(),
    steps: E.steps.map(a => a.slice()),
    degrees: {
      bass: E.degrees.bass.slice(),
      sub: E.degrees.sub.slice(),
      lead: E.degrees.lead.slice(),
      arp: E.degrees.arp.slice()
    },
    loopOn: E.loopOn.slice(),
    swing: E.swing, groove: E.groove,
    xfader: E.xfader,
    colorFx: E.colorFx, colorAmt: E.colorAmt,
    beatFx: E.beatFx, beatAmt: E.beatAmt, beatDiv: E.beatDiv,
    fx: Object.assign({}, E.fx),
    root: E.root, scaleId: E.scaleId, starId: E.starId,
    vis: vis ? {
      genId: vis.gen && vis.gen.id,
      pal: vis.pal, glow: vis.glow, speed: vis.speed,
      sym: vis.sym, flash: vis.flash, orbit: vis.orbit, orbitSpeed: vis.orbitSpeed,
      auto: vis.auto, locked: vis.locked
    } : null,
    kosmos: k && k.getState ? k.getState() : state.pendingKos || null,
    agent: state.agent, every: state.every, followStyle: state.followStyle,
    kosPitch: state.kosPitch || 1, kosFilt: state.kosFilt || 12000
  };
}
async function applyPreset(p) {
  if (!p) { toast('Pusty slot'); return; }
  if (p.style) E.applyStyle(p.style, { keepBpm: true, silent: true });
  if (p.bpm) E.setBpm(p.bpm);
  if (p.swing != null && E.setSwing) E.setSwing(p.swing); else if (p.swing != null) E.swing = p.swing;
  if (p.groove != null && E.setGroove) E.setGroove(p.groove);
  if (p.magic != null) E.setMagic(p.magic);
  if (p.levels) E.levels = p.levels.slice();
  if (p.master != null) E.setMaster ? E.setMaster(p.master) : (E.master = p.master);
  if (p.mute) E.mute = p.mute.slice();
  if (p.solo) E.solo = p.solo.slice();
  if (p.steps) E.steps = p.steps.map(a => a.slice());
  if (p.degrees) {
    E.degrees.bass = (p.degrees.bass || E.degrees.bass).slice();
    E.degrees.sub = (p.degrees.sub || E.degrees.sub).slice();
    E.degrees.lead = (p.degrees.lead || E.degrees.lead).slice();
    E.degrees.arp = (p.degrees.arp || E.degrees.arp).slice();
  }
  if (p.loopOn) E.loopOn = p.loopOn.slice();
  if (p.xfader != null && E.setXfade) E.setXfade(p.xfader);
  if (p.fx) Object.keys(p.fx).forEach(k => E.setFx(k, p.fx[k]));
  if (p.colorFx) E.setColorFx(p.colorFx, p.colorAmt);
  if (p.beatFx) E.setBeatFx(p.beatFx, p.beatAmt, p.beatDiv);
  if (p.root != null || p.scaleId) E.setKey(p.root, p.scaleId);
  if (p.starId && E.setStar) E.setStar(p.starId);
  if (vis && p.vis) {
    if (p.vis.genId != null) vis.setGen(p.vis.genId, true);
    if (p.vis.pal) vis.setPalette(p.vis.pal);
    if (p.vis.glow != null) vis.glow = p.vis.glow;
    if (p.vis.speed != null) vis.speed = p.vis.speed;
    if (p.vis.sym != null) vis.sym = p.vis.sym;
    if (p.vis.flash != null) vis.flash = p.vis.flash;
    if (p.vis.orbit != null) vis.orbit = p.vis.orbit;
    if (p.vis.orbitSpeed != null) vis.orbitSpeed = p.vis.orbitSpeed;
    if (p.vis.auto != null) vis.auto = p.vis.auto;
    if (p.vis.locked != null) vis.locked = p.vis.locked;
    state.fam = vis.gen.family;
    renderVisPick();
  }
  if (p.agent != null) state.agent = p.agent;
  if (p.every != null) state.every = p.every;
  if (p.followStyle != null) state.followStyle = p.followStyle;
  state.pendingKos = p.kosmos || null;
  const k = kosmos();
  if (k && p.kosmos && k.setState) k.setState(p.kosmos);
  const pit = p.kosPitch, fil = p.kosFilt;
  if (pit != null) state.kosPitch = pit;
  if (fil != null) state.kosFilt = fil;
  if (k && k.setTweak) k.setTweak(state.kosPitch || 1, state.kosFilt || 12000);
  paint();
  toast('Preset wczytany: ' + (p.name || 'bez nazwy'));
}
async function applyScene(id) {
  const s = sceneById(id);
  state.line = 'Scene · ' + s.name + ' — ' + s.tag;
  const lab = $('#scenelabel');
  if (lab) { lab.hidden = false; lab.textContent = 'Scene · ' + s.name + ' — ' + s.tag; }
  if (vis) {
    vis.setFamilyVariant(s.family, s.variant);
    vis.setPalette(s.palette);
    vis.glow = s.glow; vis.speed = s.speed; vis.flash = s.flash; vis.sym = s.sym;
    vis.orbit = !!s.orbit;
    state.fam = s.family;
    renderVisPick();
  }
  if (s.fx) Object.keys(s.fx).forEach(k => E.setFx(k, s.fx[k]));
  state.pendingKos = { preset: s.kosPreset, pack: s.kosPack };
  const k = kosmos();
  if (k && k.loadPreset) k.loadPreset(s.kosPreset);
  else if (!E.ctx) {
    try { await E.initAudio(); } catch (e) { /* gesture later */ }
    const k2 = kosmos();
    if (k2 && k2.loadPreset) k2.loadPreset(s.kosPreset);
  }
  $$('#scenes .scenecard').forEach(b => b.classList.toggle('on', b.dataset.scene === s.id));
  paint();
}

function bindVisTools() {
  renderPalettes();
  renderScenes();
  renderKeyUI();
  renderSlots();
  renderTimes();
  const setRange = (id, fn) => { const el = $(id); if (el) el.oninput = e => fn(+e.target.value); };
  setRange('#visglow', v => { if (vis) vis.glow = v / 127; if ($('#visglown')) $('#visglown').textContent = v; });
  setRange('#visspeed', v => { if (vis) vis.speed = v / 100; if ($('#visspeedn')) $('#visspeedn').textContent = v; });
  setRange('#visorbitspd', v => { if (vis) vis.orbitSpeed = v / 200; if ($('#visorbitspdn')) $('#visorbitspdn').textContent = v; });
  if ($('#vissym')) $('#vissym').onclick = () => { if (vis) vis.sym = !vis.sym; paint(); };
  if ($('#visflash')) $('#visflash').onclick = () => { if (vis) vis.flash = !vis.flash; paint(); };
  if ($('#visorbit')) $('#visorbit').onclick = () => { if (vis) vis.orbit = !vis.orbit; paint(); };
  if ($('#vislock')) $('#vislock').onclick = () => { if (vis) vis.locked = !vis.locked; toast(vis.locked ? 'Visual locked' : 'Visual unlocked'); paint(); };
  if ($('#visrand')) $('#visrand').onclick = () => {
    if (!vis) return;
    const g = vis.randomGen();
    if (g) { state.fam = g.family; renderVisPick(); }
    paint();
  };
  if ($('#palettes')) $('#palettes').onclick = e => {
    const b = e.target.closest('[data-pal]'); if (!b || !vis) return;
    vis.setPalette(b.dataset.pal); paint();
  };
  if ($('#scenes')) $('#scenes').onclick = e => {
    const b = e.target.closest('[data-scene]'); if (!b) return;
    applyScene(b.dataset.scene);
  };
  setRange('#kospitch', v => {
    state.kosPitch = v / 100;
    $('#kospitchn').textContent = v + '%';
    const k = kosmos(); if (k && k.setTweak) k.setTweak(state.kosPitch, state.kosFilt);
  });
  setRange('#kosfilt', v => {
    state.kosFilt = 200 + (v / 127) * 15800;
    $('#kosfiltn').textContent = v;
    const k = kosmos(); if (k && k.setTweak) k.setTweak(state.kosPitch, state.kosFilt);
  });

  const toggleMt = (on) => {
    const p = $('#multitool'); if (!p) return;
    const show = on == null ? p.hidden : on;
    p.hidden = !show ? true : false;
    if ($('#multitoolbtn')) $('#multitoolbtn').classList.toggle('on', !p.hidden);
  };
  if ($('#multitoolbtn')) $('#multitoolbtn').onclick = () => toggleMt($('#multitool').hidden);
  if ($('#mtclose')) $('#mtclose').onclick = () => toggleMt(false);

  if ($('#tapbpm')) $('#tapbpm').onclick = () => {
    const now = performance.now();
    if (taps.length && now - taps[taps.length - 1] > 2000) taps.length = 0;
    taps.push(now);
    if (taps.length >= 2) {
      const iv = [];
      for (let i = 1; i < taps.length; i++) iv.push(taps[i] - taps[i - 1]);
      const avg = iv.slice(-7).reduce((a, b) => a + b, 0) / Math.min(7, iv.length);
      const bpm = Math.max(60, Math.min(200, Math.round(60000 / avg)));
      E.setBpm(bpm);
      $('#tapst').textContent = bpm + ' BPM · ' + taps.length + ' tap';
      paint();
    } else {
      $('#tapst').textContent = 'jeszcze ' + (2 - taps.length) + '…';
    }
  };
  if ($('#keyroot')) $('#keyroot').onchange = e => { E.setKey(+e.target.value, E.scaleId); paint(); };
  if ($('#keyscale')) $('#keyscale').onchange = e => { E.setKey(E.root, e.target.value); paint(); };
  if ($('#chords')) $('#chords').onclick = e => {
    const b = e.target.closest('[data-chord]'); if (!b) return;
    const ch = CHORDS.find(c => c.id === b.dataset.chord);
    if (ch) E.previewChord(ch.deg, 0.95);
  };
  if ($('#slotsave')) $('#slotsave').onclick = () => {
    const i = +$('#slot').value;
    const bank = loadBank();
    bank[i] = capturePreset('Slot ' + (i + 1));
    saveBank(bank); renderSlots(); $('#slot').value = String(i);
    toast('Zapisano slot ' + (i + 1));
  };
  if ($('#slotload')) $('#slotload').onclick = () => {
    const i = +$('#slot').value;
    applyPreset(loadBank()[i]);
  };
  if ($('#slotexport')) $('#slotexport').onclick = () => {
    const i = +$('#slot').value;
    const p = loadBank()[i] || capturePreset('Export');
    const blob = new Blob([JSON.stringify(p, null, 2)], { type: 'application/json' });
    const a = document.createElement('a');
    a.href = URL.createObjectURL(blob);
    a.download = 'cosmos-bandit-preset-' + (i + 1) + '.json';
    a.click();
    setTimeout(() => URL.revokeObjectURL(a.href), 1500);
  };
  if ($('#slotimport')) $('#slotimport').onchange = e => {
    const f = e.target.files && e.target.files[0]; if (!f) return;
    const rd = new FileReader();
    rd.onload = () => {
      try {
        const p = JSON.parse(rd.result);
        const i = +$('#slot').value;
        const bank = loadBank();
        bank[i] = p;
        saveBank(bank); renderSlots(); $('#slot').value = String(i);
        applyPreset(p);
      } catch (err) { toast('JSON nieczytelny'); }
    };
    rd.readAsText(f);
    e.target.value = '';
  };
}

function boot() {
  build(); bind();
  vis = new Holovis($('#gfx'), () => E.analyser, visTint);
  bindVisTools();
  dset = new DragonMoonSet(E, {
    onPart: (p, why) => {
      if (!p && why === 'done') { state.line = 'DragonMoon set done, G. Outro faded.'; toast('Set zakończony'); }
      else if (p) state.line = 'SET · ' + p.name + ' — ' + p.desc;
      paint();
    }
  });
  club = new ClubSet(E, {
    onPhase: (p, why) => {
      if (!p && (why === 'done' || why === 'stop')) {
        state.line = why === 'done' ? 'Club Set done, G. Outro faded.' : 'Club Set parked.';
        if (why === 'done') toast('Club Set zakończony');
        const lab = $('#scenelabel'); if (lab && /^Club/.test(lab.textContent || '')) lab.hidden = true;
      } else if (p) {
        state.line = 'CLUB · ' + p.name + ' — ' + p.desc;
        applyClubVisual(p);
      }
      paint();
    }
  });
  repair = new RepairBot({
    getEngine: () => E,
    getVis: () => vis,
    panel: $('#repairpanel')
  });
  repair.start();
  initMidi();
  if ('serviceWorker' in navigator) {
    navigator.serviceWorker.register('./sw.js', { scope: './' }).then(reg => {
      state.sw = (reg.scope || './');
    }).catch(e => { console.warn('SW /holo7/:', e && e.message); });
  }
  paint();
  window.H7 = {
    version: VERSION,
    name: 'Cosmos Bandit D7 Studio DJ',
    engine: E,
    vis,
    repair,
    set: dset,
    club,
    clubPhases: CLUB_PHASES,
    agents: AGENTS,
    styles: STYLES,
    styles77: STYLES77,
    visuals: VIS_GENS,
    families: VIS_FAMILIES,
    variants: VIS_VARIANTS,
    palettes: PALETTES,
    scenes: SCENES,
    applyScene,
    capturePreset,
    applyPreset,
    stars: STARS,
    tracks: TRACKS,
    trackList: TRACKS,
    state
  };
  document.documentElement.dataset.ready = '1';
}

boot();
