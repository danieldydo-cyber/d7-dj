/* Super G · DaX Trance Gate (2026-12-07) — original free WebAudio loop, synthesized live in the browser.
   Berlin-techno kick + rolling offbeat bass + 1/16 trance-gated supersaw chords (Am–F–C–G) + hats, 120–130 BPM.
   No samples, no copied audio, no paid AI. Never autoplays; plays exactly one source (pauses other <audio> on start,
   stops itself when another <audio> starts). Routed through SGBus (Nagrywaj LIVE) when available. Card has ⛶ and ✕. */
(function(){
'use strict';
if(window.SGTranceGate)return;
var CHORDS=[[57,60,64],[53,57,60],[48,52,55],[55,59,62]]; /* Am F C G (MIDI) */
var BASS=[45,41,36,43];
var GATES={
  classic:[1,0,1,1,0,1,1,0,1,0,1,1,0,1,1,1],
  berlin:[1,0,0,1,0,0,1,0,1,0,0,1,0,1,0,0],
  kali:[1,1,0,1,0,0,1,1,0,1,0,0,1,0,1,0]
};
var ctx=null,out=null,timer=null,step=0,nextT=0,bpm=126,gate='classic',playing=false,noiseBuf=null;
function mtof(m){return 440*Math.pow(2,(m-69)/12)}
function getCtx(){
  if(window.SGBus&&SGBus.ctx){ctx=SGBus.ctx();return SGBus.out}
  if(!ctx){var AC=window.AudioContext||window.webkitAudioContext;if(!AC)throw new Error('Brak Web Audio');ctx=new AC()}
  if(ctx.state==='suspended'&&ctx.resume)ctx.resume();
  return ctx.destination;
}
function noise(){if(noiseBuf)return noiseBuf;var n=ctx.sampleRate,b=ctx.createBuffer(1,n,n),d=b.getChannelData(0);for(var i=0;i<n;i++)d[i]=Math.random()*2-1;return noiseBuf=b}
function kick(t){var o=ctx.createOscillator(),g=ctx.createGain();o.frequency.setValueAtTime(150,t);o.frequency.exponentialRampToValueAtTime(42,t+0.12);
  g.gain.setValueAtTime(0.95,t);g.gain.exponentialRampToValueAtTime(0.001,t+0.42);o.connect(g);g.connect(out);o.start(t);o.stop(t+0.45)}
function hat(t,open){var s=ctx.createBufferSource(),f=ctx.createBiquadFilter(),g=ctx.createGain();s.buffer=noise();f.type='highpass';f.frequency.value=7500;
  var d=open?0.16:0.04;g.gain.setValueAtTime(open?0.16:0.09,t);g.gain.exponentialRampToValueAtTime(0.001,t+d);s.connect(f);f.connect(g);g.connect(out);s.start(t);s.stop(t+d+0.02)}
function bass(t,m,len){var o=ctx.createOscillator(),f=ctx.createBiquadFilter(),g=ctx.createGain();o.type='sawtooth';o.frequency.value=mtof(m);
  f.type='lowpass';f.frequency.setValueAtTime(900,t);f.frequency.exponentialRampToValueAtTime(180,t+len);f.Q.value=6;
  g.gain.setValueAtTime(0.0001,t);g.gain.linearRampToValueAtTime(0.32,t+0.005);g.gain.exponentialRampToValueAtTime(0.001,t+len);
  o.connect(f);f.connect(g);g.connect(out);o.start(t);o.stop(t+len+0.02)}
function saw(t,notes,len,cut){var f=ctx.createBiquadFilter(),g=ctx.createGain();f.type='lowpass';f.frequency.value=cut;f.Q.value=2;
  g.gain.setValueAtTime(0.0001,t);g.gain.linearRampToValueAtTime(0.075,t+0.004);g.gain.setValueAtTime(0.075,t+len*0.6);g.gain.exponentialRampToValueAtTime(0.001,t+len);
  f.connect(g);g.connect(out);
  notes.forEach(function(m){[-9,0,9].forEach(function(det){var o=ctx.createOscillator();o.type='sawtooth';o.frequency.value=mtof(m+12);o.detune.value=det;o.connect(f);o.start(t);o.stop(t+len+0.02)})})}
function tick(){
  var s16=60/bpm/4;
  while(nextT<ctx.currentTime+0.12){
    var t=nextT,st=step%16,bar=Math.floor(step/16)%4,cut=1400+1800*(0.5+0.5*Math.sin(step/64*Math.PI));
    if(st%4===0)kick(t);
    if(st%4===2){bass(t,BASS[bar],s16*1.6);hat(t,true)}else if(st%2===1)hat(t,false);
    if(st%4===3)bass(t,BASS[bar]+12,s16*0.9);
    if(GATES[gate][st])saw(t,CHORDS[bar],s16*0.9,cut);
    nextT+=s16;step++;
  }
}
function stopOthers(){document.querySelectorAll('audio').forEach(function(a){try{if(!a.paused)a.pause()}catch(e){}})}
function start(){
  try{out=getCtx()}catch(e){status('⚠ '+e.message);return}
  stopOthers();if(playing)return;
  playing=true;step=0;nextT=ctx.currentTime+0.06;tick();timer=setInterval(tick,25);
  status('▶ Gra: DaX Trance Gate · '+bpm+' BPM · '+gate);btn();
}
function stop(){if(timer)clearInterval(timer);timer=null;playing=false;status('⏹ Zatrzymane');btn()}
function status(s){var e=document.getElementById('sgtg-st');if(e)e.textContent=s}
function btn(){var b=document.getElementById('sgtg-play');if(b)b.textContent=playing?'⏹ Stop':'▶ Graj loop'}
document.addEventListener('play',function(e){if(playing&&e.target&&e.target.tagName==='AUDIO')stop()},true);
function card(){
  if(document.getElementById('sgTranceGate'))return;
  var c=document.createElement('div');c.className='c';c.id='sgTranceGate';
  c.innerHTML='<div class="sg-winbar"><button type="button" class="g tool" data-sgtg="fs" title="Pełny ekran">⛶</button><button type="button" class="g tool" data-sgtg="close" title="Zamknij">✕</button></div>'+
  '<h2>🌌 DaX Trance Gate 126</h2>'+
  '<p class="k">Nowy, oryginalny loop DJ DaX syntezowany na żywo (Web Audio, za darmo, bez sampli i bez płatnego AI): Berlin kick 4/4, rolling bas offbeat, supersaw Am–F–C–G cięty bramką 1/16, hi-haty. Gra tylko on — inne odtwarzanie się zatrzymuje. Nagrasz go przyciskiem „Nagrywaj LIVE”.</p>'+
  '<div class="row" style="margin:8px 0;gap:8px;flex-wrap:wrap;align-items:center"><button type="button" class="btn" id="sgtg-play">▶ Graj loop</button>'+
  '<label class="k">BPM <input id="sgtg-bpm" type="range" min="120" max="130" value="126" style="vertical-align:middle"> <b id="sgtg-bv">126</b></label>'+
  '<label class="k">Bramka <select id="sgtg-gate"><option value="classic">Trance classic</option><option value="berlin">Berlin sparse</option><option value="kali">Kali bounce</option></select></label></div>'+
  '<div class="k" id="sgtg-st">Gotowe — kliknij ▶ (bez autostartu).</div>';
  var anchor=document.getElementById('queenVibeFeat')||document.getElementById('berlinXmasFeat')||document.getElementById('store');
  if(anchor&&anchor.parentNode){anchor.parentNode.insertBefore(c,anchor.nextSibling)}else{(document.querySelector('main')||document.body).appendChild(c)}
  document.getElementById('sgtg-play').onclick=function(){playing?stop():start()};
  document.getElementById('sgtg-bpm').oninput=function(){bpm=+this.value;document.getElementById('sgtg-bv').textContent=bpm;if(playing)status('▶ Gra: DaX Trance Gate · '+bpm+' BPM · '+gate)};
  document.getElementById('sgtg-gate').onchange=function(){gate=this.value;if(playing)status('▶ Gra: DaX Trance Gate · '+bpm+' BPM · '+gate)};
  c.addEventListener('click',function(e){var b=e.target.closest&&e.target.closest('[data-sgtg]');if(!b)return;
    if(b.getAttribute('data-sgtg')==='close'){stop();if(document.fullscreenElement){var x=document.exitFullscreen||document.webkitExitFullscreen;x&&x.call(document)}c.style.display='none';return}
    if(document.fullscreenElement||document.webkitFullscreenElement){var ex=document.exitFullscreen||document.webkitExitFullscreen;ex&&ex.call(document)}
    else{var f=c.requestFullscreen||c.webkitRequestFullscreen;f&&f.call(c)}});
}
if(document.readyState==='loading')document.addEventListener('DOMContentLoaded',card);else card();
window.SGTranceGate={version:'1.0.0',start:start,stop:stop,isPlaying:function(){return playing},open:function(){card();var c=document.getElementById('sgTranceGate');c.style.display='';c.scrollIntoView({behavior:'smooth'})}};
})();
