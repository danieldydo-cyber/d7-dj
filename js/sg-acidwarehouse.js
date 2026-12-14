/* Super G · DaX Acid Warehouse 128 (2026-12-14) — original free WebAudio loop, synthesized live in the browser.
   Berlin warehouse techno: 4/4 kick, rumble sub, clap on 2/4, 16th hats, and an original 303-style acid line
   (saw/square + resonant low-pass with accent + slide) with a slow filter sweep, 120–130 BPM. No samples, no copied
   audio, no paid AI. Never autoplays; plays exactly one source (pauses other <audio>, stops Trance Gate / FX engine
   on start, stops itself when another <audio> or Trance Gate starts). Routed through SGBus (Nagrywaj LIVE) when available.
   Card has ⛶ and ✕. */
(function(){
'use strict';
if(window.SGAcidWarehouse)return;
/* step: [semitone offset from root or null, accent, slide] — original pattern by DJ DaX bot */
var PATS={
  warehouse:[[0,1,0],[0,0,0],[12,0,1],[0,0,0],[3,1,0],[null],[0,0,0],[10,0,1],[0,1,0],[7,0,0],[null],[0,0,1],[15,1,0],[12,0,0],[3,0,1],[5,0,0]],
  hypno:[[0,1,0],[null],[0,0,0],[0,0,1],[12,0,0],[null],[0,1,0],[null],[0,0,0],[3,0,1],[0,0,0],[null],[7,1,0],[null],[0,0,1],[12,0,0]],
  kali:[[0,1,0],[0,0,0],[null],[3,0,1],[5,1,0],[null],[3,0,0],[0,0,1],[null],[0,1,0],[10,0,0],[null],[7,0,1],[5,1,0],[3,0,0],[null]]
};
var ROOTS=[33,33,36,31]; /* A1 A1 C2 G1 per bar */
var ctx=null,out=null,timer=null,step=0,nextT=0,bpm=128,pat='warehouse',wave='sawtooth',reso=14,playing=false,noiseBuf=null;
var acid=null; /* persistent acid voice for slides */
function mtof(m){return 440*Math.pow(2,(m-69)/12)}
function getCtx(){
  if(window.SGBus&&SGBus.ctx){ctx=SGBus.ctx();return SGBus.out}
  if(!ctx){var AC=window.AudioContext||window.webkitAudioContext;if(!AC)throw new Error('Brak Web Audio');ctx=new AC()}
  if(ctx.state==='suspended'&&ctx.resume)ctx.resume();
  return ctx.destination;
}
function noise(){if(noiseBuf)return noiseBuf;var n=ctx.sampleRate,b=ctx.createBuffer(1,n,n),d=b.getChannelData(0);for(var i=0;i<n;i++)d[i]=Math.random()*2-1;return noiseBuf=b}
function kick(t){var o=ctx.createOscillator(),g=ctx.createGain();o.frequency.setValueAtTime(160,t);o.frequency.exponentialRampToValueAtTime(45,t+0.1);
  g.gain.setValueAtTime(1.0,t);g.gain.exponentialRampToValueAtTime(0.001,t+0.38);o.connect(g);g.connect(out);o.start(t);o.stop(t+0.4)}
function rumble(t,len){var o=ctx.createOscillator(),f=ctx.createBiquadFilter(),g=ctx.createGain();o.type='triangle';o.frequency.value=mtof(ROOTS[Math.floor(step/16)%4]-12+12);
  f.type='lowpass';f.frequency.value=120;g.gain.setValueAtTime(0.0001,t);g.gain.linearRampToValueAtTime(0.22,t+0.03);g.gain.exponentialRampToValueAtTime(0.001,t+len);
  o.connect(f);f.connect(g);g.connect(out);o.start(t);o.stop(t+len+0.02)}
function clap(t){[0,0.011,0.022].forEach(function(o){var s=ctx.createBufferSource(),f=ctx.createBiquadFilter(),g=ctx.createGain();s.buffer=noise();f.type='bandpass';f.frequency.value=1500;f.Q.value=1.2;
  g.gain.setValueAtTime(0.22,t+o);g.gain.exponentialRampToValueAtTime(0.001,t+o+0.13);s.connect(f);f.connect(g);g.connect(out);s.start(t+o);s.stop(t+o+0.16)})}
function hat(t,open){var s=ctx.createBufferSource(),f=ctx.createBiquadFilter(),g=ctx.createGain();s.buffer=noise();f.type='highpass';f.frequency.value=8000;
  var d=open?0.14:0.035;g.gain.setValueAtTime(open?0.13:0.07,t);g.gain.exponentialRampToValueAtTime(0.001,t+d);s.connect(f);f.connect(g);g.connect(out);s.start(t);s.stop(t+d+0.02)}
function acidVoice(){
  if(acid)return acid;
  var o=ctx.createOscillator(),f=ctx.createBiquadFilter(),d=ctx.createWaveShaper(),g=ctx.createGain();
  var c=new Float32Array(256);for(var i=0;i<256;i++){var x=i/128-1;c[i]=Math.tanh(2.2*x)}d.curve=c;
  o.type=wave;f.type='lowpass';f.Q.value=reso;f.frequency.value=300;g.gain.value=0;
  o.connect(f);f.connect(d);d.connect(g);g.connect(out);o.start();
  return acid={o:o,f:f,g:g};
}
function killAcid(){if(!acid)return;var a=acid;acid=null;try{var t=ctx.currentTime;a.g.gain.cancelScheduledValues(t);a.g.gain.setTargetAtTime(0,t,0.01);a.o.stop(t+0.08)}catch(e){}}
function acidNote(t,s16,n,prevSlide){
  var v=acidVoice(),fr=mtof(ROOTS[Math.floor(step/16)%4]+24+n[0]);
  var sweep=500+1600*(0.5+0.5*Math.sin(step/96*Math.PI*2));
  var acc=n[1]?1:0, peak=sweep*(acc?2.6:1.7);
  v.o.type=wave;v.f.Q.setValueAtTime(reso+(acc?4:0),t);
  if(prevSlide)v.o.frequency.setTargetAtTime(fr,t,0.03);else v.o.frequency.setValueAtTime(fr,t);
  v.f.frequency.cancelScheduledValues(t);v.f.frequency.setValueAtTime(peak,t);v.f.frequency.exponentialRampToValueAtTime(Math.max(120,sweep*0.35),t+s16*(acc?1.2:0.8));
  if(!prevSlide){v.g.gain.cancelScheduledValues(t);v.g.gain.setValueAtTime(0.0001,t);v.g.gain.linearRampToValueAtTime(acc?0.16:0.11,t+0.004)}
  var len=n[2]?s16*1.02:s16*0.7;
  v.g.gain.setTargetAtTime(n[2]?(acc?0.16:0.11):0.0001,t+len,0.012);
}
function tick(){
  var s16=60/bpm/4,P=PATS[pat];
  while(nextT<ctx.currentTime+0.12){
    var t=nextT,st=step%16,n=P[st],prev=P[(st+15)%16];
    if(st%4===0)kick(t);
    if(st%4===2)rumble(t,s16*1.5);
    if(st===4||st===12)clap(t);
    if(st%4===2)hat(t,true);else hat(t,false);
    if(n&&n[0]!==null&&n[0]!==undefined)acidNote(t,s16,n,!!(prev&&prev[0]!=null&&prev[2]));
    nextT+=s16;step++;
  }
}
function stopOthers(){
  document.querySelectorAll('audio').forEach(function(a){try{if(!a.paused)a.pause()}catch(e){}});
  try{if(window.SGTranceGate&&SGTranceGate.isPlaying())SGTranceGate.stop()}catch(e){}
  try{var fx=window.__sgfxEngine;if(fx&&fx.playing)fx.stop()}catch(e){}
  var ka=document.getElementById('kr-a'),kp=document.getElementById('kr-p');if(ka&&ka.paused&&kp&&/⏸/.test(kp.textContent))kp.textContent='▶';
}
function start(){
  try{out=getCtx()}catch(e){status('⚠ '+e.message);return}
  stopOthers();if(playing)return;
  playing=true;step=0;nextT=ctx.currentTime+0.06;tick();timer=setInterval(tick,25);
  status('▶ Gra: DaX Acid Warehouse · '+bpm+' BPM · '+pat);btn();
}
function stop(){if(timer)clearInterval(timer);timer=null;if(playing)killAcid();playing=false;status('⏹ Zatrzymane');btn()}
function status(s){var e=document.getElementById('sgaw-st');if(e)e.textContent=s}
function btn(){var b=document.getElementById('sgaw-play');if(b)b.textContent=playing?'⏹ Stop':'▶ Graj loop'}
document.addEventListener('play',function(e){if(playing&&e.target&&e.target.tagName==='AUDIO')stop()},true);
document.addEventListener('click',function(e){var b=e.target&&e.target.closest&&e.target.closest('#sgtg-play');if(b&&playing)stop()},true);
function card(){
  if(document.getElementById('sgAcidWarehouse'))return;
  var c=document.createElement('div');c.className='c';c.id='sgAcidWarehouse';
  c.innerHTML='<div class="sg-winbar"><button type="button" class="g tool" data-sgaw="fs" title="Pełny ekran">⛶</button><button type="button" class="g tool" data-sgaw="close" title="Zamknij">✕</button></div>'+
  '<h2>🧪 DaX Acid Warehouse 128</h2>'+
  '<p class="k">Nowy, oryginalny loop DJ DaX syntezowany na żywo (Web Audio, za darmo, bez sampli i bez płatnego AI): Berlin warehouse kick 4/4, rumble sub, clap, hi-haty 1/16 i własna linia acid w stylu 303 (rezonansowy filtr, akcenty, slide, powolny sweep). Gra tylko on — inne odtwarzanie i Trance Gate się zatrzymują. Nagrasz go przyciskiem „Nagrywaj LIVE”.</p>'+
  '<div class="row" style="margin:8px 0;gap:8px;flex-wrap:wrap;align-items:center"><button type="button" class="btn" id="sgaw-play">▶ Graj loop</button>'+
  '<label class="k">BPM <input id="sgaw-bpm" type="range" min="120" max="130" value="128" style="vertical-align:middle"> <b id="sgaw-bv">128</b></label>'+
  '<label class="k">Wzór <select id="sgaw-pat"><option value="warehouse">Warehouse</option><option value="hypno">Hypno</option><option value="kali">Kali bounce</option></select></label>'+
  '<label class="k">Fala <select id="sgaw-wave"><option value="sawtooth">Saw</option><option value="square">Square</option></select></label>'+
  '<label class="k">Rezonans <input id="sgaw-res" type="range" min="4" max="24" value="14" style="vertical-align:middle"></label></div>'+
  '<div class="k" id="sgaw-st">Gotowe — kliknij ▶ (bez autostartu).</div>';
  var anchor=document.getElementById('sgTranceGate')||document.getElementById('queenVibeFeat')||document.getElementById('berlinXmasFeat')||document.getElementById('store');
  if(anchor&&anchor.parentNode){anchor.parentNode.insertBefore(c,anchor.nextSibling)}else{(document.querySelector('main')||document.body).appendChild(c)}
  document.getElementById('sgaw-play').onclick=function(){playing?stop():start()};
  function st(){if(playing)status('▶ Gra: DaX Acid Warehouse · '+bpm+' BPM · '+pat)}
  document.getElementById('sgaw-bpm').oninput=function(){bpm=+this.value;document.getElementById('sgaw-bv').textContent=bpm;st()};
  document.getElementById('sgaw-pat').onchange=function(){pat=this.value;st()};
  document.getElementById('sgaw-wave').onchange=function(){wave=this.value};
  document.getElementById('sgaw-res').oninput=function(){reso=+this.value};
  c.addEventListener('click',function(e){var b=e.target.closest&&e.target.closest('[data-sgaw]');if(!b)return;
    if(b.getAttribute('data-sgaw')==='close'){stop();if(document.fullscreenElement){var x=document.exitFullscreen||document.webkitExitFullscreen;x&&x.call(document)}c.style.display='none';return}
    if(document.fullscreenElement||document.webkitFullscreenElement){var ex=document.exitFullscreen||document.webkitExitFullscreen;ex&&ex.call(document)}
    else{var f=c.requestFullscreen||c.webkitRequestFullscreen;f&&f.call(c)}});
}
/* load after Trance Gate card so it sits right below it */
function init(){setTimeout(card,0)}
if(document.readyState==='loading')document.addEventListener('DOMContentLoaded',init);else init();
window.SGAcidWarehouse={version:'1.0.0',start:start,stop:stop,isPlaying:function(){return playing},open:function(){card();var c=document.getElementById('sgAcidWarehouse');c.style.display='';c.scrollIntoView({behavior:'smooth'})}};
})();
