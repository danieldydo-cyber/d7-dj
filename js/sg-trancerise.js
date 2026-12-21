/* Super G · DaX Kraków Trance Rise 126 (2026-12-21) — original free WebAudio loop, synthesized live in the browser.
   Uplifting trance x Berlin pulse: 4/4 kick, offbeat rolling bass, open hats, supersaw chord stabs (detuned saws) and an
   original 1/16 arpeggio over Am–F–C–G, with a slow filter rise, 120–130 BPM. No samples, no copied audio, no paid AI.
   Never autoplays; plays exactly one source (pauses other <audio>, stops Trance Gate / Acid Warehouse / FX engine on start,
   stops itself when another <audio> starts). Routed through SGBus (Nagrywaj LIVE) when available. Card has ⛶ and ✕. */
(function(){
'use strict';
if(window.SGTranceRise)return;
var CH=[[57,60,64],[53,57,60],[48,52,55],[55,59,62]]; /* Am F C G */
var ARPS={rise:[0,1,2,1,0,2,1,2,0,1,2,1,2,1,0,2],climb:[0,1,2,3,0,1,2,3,1,2,3,4,1,2,3,4],bounce:[0,2,1,2,0,2,1,3,0,2,1,2,3,2,1,0]};
var ctx=null,out=null,timer=null,step=0,nextT=0,bpm=126,arp='rise',bright=0.6,playing=false,noiseBuf=null;
function mtof(m){return 440*Math.pow(2,(m-69)/12)}
function getCtx(){
  if(window.SGBus&&SGBus.ctx){ctx=SGBus.ctx();return SGBus.out}
  if(!ctx){var AC=window.AudioContext||window.webkitAudioContext;if(!AC)throw new Error('Brak Web Audio');ctx=new AC()}
  if(ctx.state==='suspended'&&ctx.resume)ctx.resume();
  return ctx.destination;
}
function noise(){if(noiseBuf)return noiseBuf;var n=ctx.sampleRate,b=ctx.createBuffer(1,n,n),d=b.getChannelData(0);for(var i=0;i<n;i++)d[i]=Math.random()*2-1;return noiseBuf=b}
function kick(t){var o=ctx.createOscillator(),g=ctx.createGain();o.frequency.setValueAtTime(150,t);o.frequency.exponentialRampToValueAtTime(48,t+0.09);
  g.gain.setValueAtTime(0.95,t);g.gain.exponentialRampToValueAtTime(0.001,t+0.34);o.connect(g);g.connect(out);o.start(t);o.stop(t+0.36)}
function hat(t,open){var s=ctx.createBufferSource(),f=ctx.createBiquadFilter(),g=ctx.createGain();s.buffer=noise();f.type='highpass';f.frequency.value=7500;
  var d=open?0.16:0.03;g.gain.setValueAtTime(open?0.12:0.05,t);g.gain.exponentialRampToValueAtTime(0.001,t+d);s.connect(f);f.connect(g);g.connect(out);s.start(t);s.stop(t+d+0.02)}
function bass(t,m,len){var o=ctx.createOscillator(),f=ctx.createBiquadFilter(),g=ctx.createGain();o.type='sawtooth';o.frequency.value=mtof(m);
  f.type='lowpass';f.frequency.value=380;g.gain.setValueAtTime(0.0001,t);g.gain.linearRampToValueAtTime(0.17,t+0.006);g.gain.exponentialRampToValueAtTime(0.001,t+len);
  o.connect(f);f.connect(g);g.connect(out);o.start(t);o.stop(t+len+0.02)}
function saw(t,m,len,vol,cut){var f=ctx.createBiquadFilter(),g=ctx.createGain();f.type='lowpass';f.frequency.value=cut;f.Q.value=2;
  g.gain.setValueAtTime(0.0001,t);g.gain.linearRampToValueAtTime(vol,t+0.008);g.gain.exponentialRampToValueAtTime(0.001,t+len);f.connect(g);g.connect(out);
  [-9,0,9].forEach(function(dt){var o=ctx.createOscillator();o.type='sawtooth';o.frequency.value=mtof(m);o.detune.value=dt;o.connect(f);o.start(t);o.stop(t+len+0.02)})}
function tick(){
  var s16=60/bpm/4;
  while(nextT<ctx.currentTime+0.12){
    var t=nextT,st=step%16,bar=Math.floor(step/16)%4,c=CH[bar];
    var rise=0.5+0.5*Math.sin(step/128*Math.PI*2-Math.PI/2);
    var cut=600+3400*bright*(0.35+0.65*rise);
    if(st%4===0)kick(t);
    hat(t,st%4===2);
    if(st%4!==0)bass(t,c[0]-24,s16*0.8);
    if(st===0||st===6||st===10)saw(t,c[0],s16*2.2,0.035,cut*0.8),saw(t,c[1],s16*2.2,0.03,cut*0.8),saw(t,c[2],s16*2.2,0.03,cut*0.8);
    var i=ARPS[arp][st],nt=c[i%3]+12*(1+Math.floor(i/3));
    saw(t,nt,s16*0.9,0.045,cut);
    nextT+=s16;step++;
  }
}
function stopOthers(){
  document.querySelectorAll('audio').forEach(function(a){try{if(!a.paused)a.pause()}catch(e){}});
  try{if(window.SGTranceGate&&SGTranceGate.isPlaying())SGTranceGate.stop()}catch(e){}
  try{if(window.SGAcidWarehouse&&SGAcidWarehouse.isPlaying())SGAcidWarehouse.stop()}catch(e){}
  try{var fx=window.__sgfxEngine;if(fx&&fx.playing)fx.stop()}catch(e){}
  var ka=document.getElementById('kr-a'),kp=document.getElementById('kr-p');if(ka&&ka.paused&&kp&&/⏸/.test(kp.textContent))kp.textContent='▶';
}
function start(){
  try{out=getCtx()}catch(e){status('⚠ '+e.message);return}
  stopOthers();if(playing)return;
  playing=true;step=0;nextT=ctx.currentTime+0.06;tick();timer=setInterval(tick,25);
  status('▶ Gra: DaX Kraków Trance Rise · '+bpm+' BPM · '+arp);btn();
}
function stop(){if(timer)clearInterval(timer);timer=null;playing=false;status('⏹ Zatrzymane');btn()}
function status(s){var e=document.getElementById('sgtr-st');if(e)e.textContent=s}
function btn(){var b=document.getElementById('sgtr-play');if(b)b.textContent=playing?'⏹ Stop':'▶ Graj loop'}
document.addEventListener('play',function(e){if(playing&&e.target&&e.target.tagName==='AUDIO')stop()},true);
document.addEventListener('click',function(e){var b=e.target&&e.target.closest&&e.target.closest('#sgtg-play,#sgaw-play');if(b&&playing)stop()},true);
function card(){
  if(document.getElementById('sgTranceRise'))return;
  var c=document.createElement('div');c.className='c';c.id='sgTranceRise';
  c.innerHTML='<div class="sg-winbar"><button type="button" class="g tool" data-sgtr="fs" title="Pełny ekran">⛶</button><button type="button" class="g tool" data-sgtr="close" title="Zamknij">✕</button></div>'+
  '<h2>🌅 DaX Kraków Trance Rise 126</h2>'+
  '<p class="k">Nowy, oryginalny loop DJ DaX syntezowany na żywo (Web Audio, za darmo, bez sampli i bez płatnego AI): trance supersaw (Am–F–C–G), arpeggio 1/16, rolujący bas na offbeat, kick 4/4 i hi-haty z berlińskim pulsem, powolny wznoszący filtr. Gra tylko on — inne odtwarzanie, Trance Gate i Acid Warehouse się zatrzymują. Nagrasz go przyciskiem „Nagrywaj LIVE”.</p>'+
  '<div class="row" style="margin:8px 0;gap:8px;flex-wrap:wrap;align-items:center"><button type="button" class="btn" id="sgtr-play">▶ Graj loop</button>'+
  '<label class="k">BPM <input id="sgtr-bpm" type="range" min="120" max="130" value="126" style="vertical-align:middle"> <b id="sgtr-bv">126</b></label>'+
  '<label class="k">Arp <select id="sgtr-arp"><option value="rise">Rise</option><option value="climb">Climb</option><option value="bounce">Bounce</option></select></label>'+
  '<label class="k">Jasność <input id="sgtr-br" type="range" min="20" max="100" value="60" style="vertical-align:middle"></label></div>'+
  '<div class="k" id="sgtr-st">Gotowe — kliknij ▶ (bez autostartu).</div>';
  var anchor=document.getElementById('sgAcidWarehouse')||document.getElementById('sgTranceGate')||document.getElementById('store');
  if(anchor&&anchor.parentNode){anchor.parentNode.insertBefore(c,anchor.nextSibling)}else{(document.querySelector('main')||document.body).appendChild(c)}
  document.getElementById('sgtr-play').onclick=function(){playing?stop():start()};
  function st(){if(playing)status('▶ Gra: DaX Kraków Trance Rise · '+bpm+' BPM · '+arp)}
  document.getElementById('sgtr-bpm').oninput=function(){bpm=+this.value;document.getElementById('sgtr-bv').textContent=bpm;st()};
  document.getElementById('sgtr-arp').onchange=function(){arp=this.value;st()};
  document.getElementById('sgtr-br').oninput=function(){bright=this.value/100};
  c.addEventListener('click',function(e){var b=e.target.closest&&e.target.closest('[data-sgtr]');if(!b)return;
    if(b.getAttribute('data-sgtr')==='close'){stop();if(document.fullscreenElement){var x=document.exitFullscreen||document.webkitExitFullscreen;x&&x.call(document)}c.style.display='none';return}
    if(document.fullscreenElement||document.webkitFullscreenElement){var ex=document.exitFullscreen||document.webkitExitFullscreen;ex&&ex.call(document)}
    else{var f=c.requestFullscreen||c.webkitRequestFullscreen;f&&f.call(c)}});
}
function init(){setTimeout(function(){setTimeout(card,0)},0)}
if(document.readyState==='loading')document.addEventListener('DOMContentLoaded',init);else init();
window.SGTranceRise={version:'1.0.0',start:start,stop:stop,isPlaying:function(){return playing},open:function(){card();var c=document.getElementById('sgTranceRise');c.style.display='';c.scrollIntoView({behavior:'smooth'})}};
})();
