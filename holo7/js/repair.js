// Cosmos Bandit D7 · self-check / auto-repair (AudioContext, WebGL, analyser).
export class RepairBot {
  constructor(opts) {
    this.getEngine = opts.getEngine;
    this.getVis = opts.getVis;
    this.panel = opts.panel;
    this.logs = [];
    this.ok = true;
    this.timer = null;
    this._bound = false;
  }
  log(kind, msg) {
    const ts = new Date().toLocaleTimeString('pl-PL', { hour: '2-digit', minute: '2-digit', second: '2-digit', hour12: false });
    const rec = { ts, kind, msg };
    this.logs.push(rec);
    if (this.logs.length > 40) this.logs.shift();
    this.render();
    return rec;
  }
  render() {
    if (!this.panel) return;
    const last = this.logs[this.logs.length - 1];
    this.ok = !this.logs.slice(-5).some(l => l.kind === 'fail');
    const st = this.panel.querySelector('#repairst');
    const list = this.panel.querySelector('#repairlog');
    if (st) {
      st.textContent = this.ok ? 'OK · auto-naprawa czuwa' : 'NAPRAWA · patrz log';
      st.className = 'chip ' + (this.ok ? 'ok' : 'bad');
    }
    if (list) {
      list.innerHTML = this.logs.slice().reverse().map(l =>
        `<li class="${l.kind}"><time>${l.ts}</time> ${esc(l.msg)}</li>`
      ).join('');
    }
  }
  bind() {
    if (this._bound) return;
    this._bound = true;
    const vis = this.getVis && this.getVis();
    const c = vis && vis.c;
    if (c) {
      c.addEventListener('webglcontextlost', ev => {
        ev.preventDefault();
        this.log('warn', 'WebGL context lost — czekam na restored.');
      });
      c.addEventListener('webglcontextrestored', () => {
        try {
          const v = this.getVis();
          if (v && v.rebuild) v.rebuild();
          this.log('fix', 'WebGL odtworzony (shader + bufory).');
        } catch (e) {
          this.log('fail', 'WebGL restore nieudany: ' + (e && e.message || e));
        }
      });
    }
    document.addEventListener('visibilitychange', () => {
      if (!document.hidden) this.check('focus');
    });
  }
  start() {
    this.bind();
    this.check('start');
    clearInterval(this.timer);
    this.timer = setInterval(() => this.check('tick'), 8000);
  }
  stop() { clearInterval(this.timer); this.timer = null; }

  async check(reason) {
    const notes = [];
    const E = this.getEngine && this.getEngine();
    const vis = this.getVis && this.getVis();
    try {
      if (E && E.ensureAudio) {
        const r = await E.ensureAudio({ createIfMissing: reason === 'start' || reason === 'focus' || reason === 'manual' });
        if (r && r !== 'ok' && r !== 'idle') {
          notes.push(r);
          this.log('fix', r);
        }
      } else if (E && E.ctx) {
        if (E.ctx.state === 'suspended') {
          try { await E.ctx.resume(); this.log('fix', 'AudioContext wznowiony (' + reason + ').'); notes.push('resume'); }
          catch (e) { this.log('fail', 'Nie udało się wznowić AudioContext: ' + (e && e.message || e)); }
        }
        if (!E.analyser || (E.analyser.context && E.analyser.context !== E.ctx)) {
          if (E.repairAnalyser) { E.repairAnalyser(); this.log('fix', 'Analyser odtworzony.'); notes.push('analyser'); }
          else this.log('warn', 'Analyser niedostępny.');
        }
      } else if (reason === 'start') {
        this.log('ok', 'Audio jeszcze nie wystartowane — czeka na ▶ GRAJ (wymóg przeglądarki).');
      }
      if (vis) {
        if (!vis.ok && vis.rebuild) {
          try { vis.rebuild(); }
          catch (e) { /* fallback stays */ }
        }
        if (vis.ok) {
          /* healthy */
        } else if (vis.g2) {
          if (reason === 'start') this.log('warn', 'WebGL wyłączony — działa zapasowe Canvas 2D.');
        } else {
          this.log('fail', 'Brak WebGL i 2D — wizualizacja martwa.');
        }
      }
      if (reason === 'start' && !notes.length) this.log('ok', 'Start: nasłuch AudioContext / WebGL / analyser.');
      else if (reason === 'manual' && !notes.length) this.log('ok', 'Ręczny test: wszystko sprawne.');
      else if (reason === 'tick' && !notes.length && this.logs.length && this.logs[this.logs.length - 1].kind === 'fail') {
        this.log('ok', 'Stan wrócił do normy.');
      }
    } catch (e) {
      this.log('fail', 'Check (' + reason + '): ' + (e && e.message || e));
    }
    this.render();
    return notes;
  }
}

function esc(s) {
  return String(s).replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
}
