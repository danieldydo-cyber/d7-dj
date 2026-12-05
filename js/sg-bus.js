/* Super G · SGBus (DaX) — shared audio bus + global "Nagrywaj LIVE" recorder. Free, no paid AI.
   Everything the app plays through Web Audio (Loop FX, Generator Set DJ) and same-origin <audio> previews is routed here,
   so one button records the master output (WAV 16-bit + WebM) with an optional microphone track.
   Not capturable by design: cross-origin radio streams (browser security) — noted in the UI. Never autoplays. */
(function(){
'use strict';
if(window.SGBus)return;
var B=window.SGBus={version:'1.0.0'},ctx=null,hooked=new WeakSet();
var clamp=function(v,a,b){return Math.max(a,Math.min(b,v))};
function g(v){var n=ctx.createGain();n.gain.value=v==null?1:v;return n}
B.ctx=function(){
  if(!ctx){
    var AC=window.AudioContext||window.webkitAudioContext;if(!AC)throw new Error('Brak Web Audio');
    ctx=new AC({latencyHint:'interactive'});
    B.out=g(1);                         /* everything plugs in here */
    B.lim=ctx.createDynamicsCompressor();B.lim.threshold.value=-1.5;B.lim.knee.value=0;B.lim.ratio.value=20;B.lim.attack.value=0.002;B.lim.release.value=0.12;
    B.analyser=ctx.createAnalyser();B.analyser.fftSize=1024;B.analyser.smoothingTimeConstant=0.6;
    B.recBus=g(1);                      /* master + optional mic (mic never goes to the speakers) */
    B.recAn=ctx.createAnalyser();B.recAn.fftSize=1024;
    B.out.connect(B.lim);B.lim.connect(B.analyser);B.analyser.connect(ctx.destination);
    B.lim.connect(B.recBus);B.recBus.connect(B.recAn);
    ctx.sgOut=B.out;B.audioCtx=ctx;
  }
  if(ctx.state==='suspended'&&ctx.resume)ctx.resume();
  return ctx;
};
B.hasCtx=function(){return !!ctx};
/* route a same-origin <audio> element through the bus (cross-origin streams would be silenced by the browser — skip them) */
B.hookAudio=function(el){
  try{
    if(!el||hooked.has(el)||el.id==='kr-a')return false;
    var src=el.currentSrc||el.src||'';
    if(src){var u=new URL(src,location.href);if(u.origin!==location.origin)return false}
    else return false;
    var c=B.ctx();var s=c.createMediaElementSource(el);s.connect(B.out);hooked.add(el);return true;
  }catch(e){return false}
};
document.addEventListener('play',function(e){var t=e.target;if(t&&t.tagName==='AUDIO'&&window.SGBus&&!t.hasAttribute('data-sg-nohook')){B.hookAudio(t)}},true);
B.hookAll=function(){var n=0;document.querySelectorAll('audio').forEach(function(a){if(B.hookAudio(a))n++});return n};

/* ---------- microphone ---------- */
B.micOn=false;
B.mic=function(on){
  if(!on){if(B._micS){try{B._micS.disconnect()}catch(e){}}if(B._micStream){B._micStream.getTracks().forEach(function(t){t.stop()})}B._micS=B._micStream=null;B.micOn=false;return Promise.resolve(false)}
  if(B.micOn)return Promise.resolve(true);
  if(!navigator.mediaDevices||!navigator.mediaDevices.getUserMedia)return Promise.reject(new Error('Mikrofon niedostępny w tej przeglądarce'));
  return navigator.mediaDevices.getUserMedia({audio:{echoCancellation:false,noiseSuppression:false,autoGainControl:false}}).then(function(st){
    var c=B.ctx();B._micStream=st;B._micS=c.createMediaStreamSource(st);B._micG=B._micG||g(1);B._micS.connect(B._micG);B._micG.connect(B.recBus);B.micOn=true;return true});
};

/* ---------- recorder ---------- */
var R=null;
function encodeWav(L,Rr,sr){ /* Int16 chunk arrays (interleaved) */
  var n=0;L.forEach(function(c){n+=c.length});
  var buf=new ArrayBuffer(44+n*2),v=new DataView(buf);
  function ws(o,s){for(var i=0;i<s.length;i++)v.setUint8(o+i,s.charCodeAt(i))}
  ws(0,'RIFF');v.setUint32(4,36+n*2,true);ws(8,'WAVE');ws(12,'fmt ');v.setUint32(16,16,true);v.setUint16(20,1,true);v.setUint16(22,2,true);
  v.setUint32(24,sr,true);v.setUint32(28,sr*4,true);v.setUint16(32,4,true);v.setUint16(34,16,true);ws(36,'data');v.setUint32(40,n*2,true);
  var o=44;L.forEach(function(c){new Int16Array(buf,o,c.length).set(c);o+=c.length*2});
  return new Blob([buf],{type:'audio/wav'});
}
B.isRecording=function(){return !!R};
B.recElapsed=function(){return R?(performance.now()-R.t0)/1000:0};
B.recStart=function(opts){
  opts=opts||{};if(R)return Promise.resolve(R);
  var c=B.ctx();B.hookAll();
  var p=opts.mic?B.mic(true).catch(function(e){B.lastMicError=e.message;return false}):Promise.resolve(false);
  return p.then(function(micOk){
    var sp=c.createScriptProcessor(4096,2,2),z=g(0),chunks=[];
    sp.onaudioprocess=function(ev){
      var a=ev.inputBuffer.getChannelData(0),b=ev.inputBuffer.getChannelData(1),o=new Int16Array(a.length*2);
      for(var i=0;i<a.length;i++){var x=clamp(a[i],-1,1),y=clamp(b[i],-1,1);o[2*i]=x<0?x*32768:x*32767;o[2*i+1]=y<0?y*32768:y*32767}
      chunks.push(o);
      if(chunks.length*4096/c.sampleRate>opts.maxSec&&opts.maxSec&&!R._stopping){R._stopping=1;setTimeout(function(){B.recStop()},0)}
    };
    B.recBus.connect(sp);sp.connect(z);z.connect(c.destination);
    var r={sp:sp,z:z,chunks:chunks,t0:performance.now(),mr:null,mchunks:[],mime:'',mic:micOk,sr:c.sampleRate};
    try{
      var md=c.createMediaStreamDestination();B.recBus.connect(md);r.md=md;
      var mt=['audio/webm;codecs=opus','audio/webm','audio/mp4'].filter(function(t){return window.MediaRecorder&&MediaRecorder.isTypeSupported(t)})[0];
      if(mt){r.mime=mt;r.mr=new MediaRecorder(md.stream,{mimeType:mt});r.mr.ondataavailable=function(ev){if(ev.data&&ev.data.size)r.mchunks.push(ev.data)};r.mr.start(1000)}
    }catch(err){}
    R=r;B._fire('rec',{state:'start',mic:micOk});return r;
  });
};
B.recStop=function(){
  var r=R;if(!r)return Promise.resolve(null);R=null;
  try{B.recBus.disconnect(r.sp)}catch(e){}try{r.sp.disconnect();r.z.disconnect()}catch(e){}
  return new Promise(function(res){
    var finish=function(){
      try{r.md&&B.recBus.disconnect(r.md)}catch(e){}
      var wav=encodeWav(r.chunks,null,r.sr),out={wav:wav,wavMB:wav.size/1048576,sec:(performance.now()-r.t0)/1000,mic:r.mic,sr:r.sr,stamp:new Date().toISOString().replace(/[:.]/g,'-').slice(0,19)};
      if(r.mchunks.length){out.ext=/mp4/.test(r.mime)?'m4a':'webm';out.webm=new Blob(r.mchunks,{type:r.mime});out.webmMB=out.webm.size/1048576}
      B.last=out;B._fire('rec',{state:'stop',out:out});res(out)};
    if(r.mr&&r.mr.state!=='inactive'){r.mr.onstop=finish;try{r.mr.stop()}catch(e){finish()}}else finish();
  });
};
var L={};B.on=function(n,f){(L[n]=L[n]||[]).push(f)};B._fire=function(n,d){(L[n]||[]).forEach(function(f){try{f(d)}catch(e){}})};

/* ---------- UI: floating dock ---------- */
var CSS='#sgrec{position:fixed;left:10px;bottom:10px;z-index:90;font:13px/1.35 "Segoe UI",system-ui,sans-serif;color:#f1e3df;max-width:calc(100vw - 20px)}'+
'#sgrec button{font:inherit;background:#24100f;color:#f1e3df;border:1px solid #4a1a16;border-radius:9px;padding:7px 11px;cursor:pointer}'+
'#sgrec #sgrec-btn.rec{background:#ff1744;color:#000;font-weight:800;border-color:#ff1744;animation:sgrecp 1s infinite}@keyframes sgrecp{50%{opacity:.7}}'+
'#sgrec-p{display:none;margin-top:6px;background:#140a0cf2;border:1px solid #ff4d00;border-radius:12px;padding:10px;width:300px;box-shadow:0 0 22px #ff4d0055}'+
'#sgrec-p.open{display:block}#sgrec-p .r{display:flex;gap:6px;align-items:center;flex-wrap:wrap;margin:5px 0}#sgrec-p canvas{width:100%;height:26px;background:#000;border-radius:6px;display:block}'+
'#sgrec-t{font:700 20px/1 ui-monospace,monospace;color:#ffc400}#sgrec-s{font-size:12px;color:#9fffc8;min-height:16px}#sgrec-dl a{text-decoration:none}';
var ui={};
function $(i){return document.getElementById(i)}
function fmt(s){s=Math.floor(s);var h=Math.floor(s/3600),m=Math.floor(s%3600/60),x=s%60;return (h?h+':':'')+('0'+m).slice(-2)+':'+('0'+x).slice(-2)}
function buildUI(){
  if($('sgrec'))return;
  var st=document.createElement('style');st.textContent=CSS;document.head.appendChild(st);
  var d=document.createElement('div');d.id='sgrec';
  d.innerHTML='<button type="button" id="sgrec-btn" aria-expanded="false" title="Nagrywaj LIVE — nagraj wyjście aplikacji (WAV + WebM)">🔴 Nagrywaj LIVE</button>'+
   '<div id="sgrec-p" role="region" aria-label="Nagrywaj LIVE"><div class="r"><b style="flex:1">🔴 Nagrywaj LIVE</b><button type="button" id="sgrec-x" title="Zwiń panel (nagrywanie trwa dalej)">✕</button></div>'+
   '<div class="r"><span id="sgrec-t">00:00</span><span style="flex:1"></span><button type="button" id="sgrec-go">⏺ START</button></div>'+
   '<canvas id="sgrec-m" width="280" height="26"></canvas>'+
   '<div class="r"><label><input type="checkbox" id="sgrec-mic"> 🎤 dodaj mikrofon (tylko do nagrania, bez głośnika)</label></div>'+
   '<div id="sgrec-s">Nagrywa wszystko, co gra przez Loop FX, Generator Set DJ i pady z tej strony. Radio z internetu (obce serwery) przeglądarka blokuje — nie nagra się.</div><div id="sgrec-dl" class="r"></div></div>';
  document.body.appendChild(d);
  ui.btn=$('sgrec-btn');ui.p=$('sgrec-p');
  ui.btn.addEventListener('click',function(){if(ui.p.classList.contains('open')&&!B.isRecording())ui.p.classList.remove('open');else ui.p.classList.add('open');ui.btn.setAttribute('aria-expanded',ui.p.classList.contains('open'))});
  $('sgrec-x').addEventListener('click',function(){ui.p.classList.remove('open');ui.btn.setAttribute('aria-expanded','false')});
  $('sgrec-go').addEventListener('click',function(){B.isRecording()?B.recStop():B.recStart({mic:$('sgrec-mic').checked,maxSec:5400})});
  B.on('rec',function(e){
    var go=$('sgrec-go');
    if(e.state==='start'){ui.btn.classList.add('rec');ui.btn.textContent='⏹ REC';go.textContent='⏹ STOP';$('sgrec-dl').innerHTML='';
      $('sgrec-s').textContent='Nagrywam wyjście aplikacji'+(e.mic?' + mikrofon':'')+(B.lastMicError&&$('sgrec-mic').checked&&!e.mic?' (mikrofon odmówiony: '+B.lastMicError+')':'')+'…';
      ui.p.classList.add('open');ui.tick=setInterval(function(){$('sgrec-t').textContent=fmt(B.recElapsed())},250);meter()}
    else{clearInterval(ui.tick);ui.btn.classList.remove('rec');ui.btn.textContent='🔴 Nagrywaj LIVE';go.textContent='⏺ START';var o=e.out;$('sgrec-t').textContent=fmt(o.sec);
      var h='<a id="sgrec-wav" download="DaX-LIVE-'+o.stamp+'.wav" href="'+URL.createObjectURL(o.wav)+'"><button type="button">⬇ WAV ('+o.wavMB.toFixed(1)+' MB)</button></a>';
      if(o.webm)h+=' <a id="sgrec-webm" download="DaX-LIVE-'+o.stamp+'.'+o.ext+'" href="'+URL.createObjectURL(o.webm)+'"><button type="button">⬇ '+o.ext.toUpperCase()+' ('+o.webmMB.toFixed(1)+' MB)</button></a>';
      $('sgrec-dl').innerHTML=h;$('sgrec-s').textContent='Gotowe — pobierz plik'+(o.mic?' (z mikrofonem)':'')+'.'}
  });
}
function meter(){
  var c=$('sgrec-m');if(!c||!B.recAn)return;var x=c.getContext('2d'),a=B.recAn,d=new Float32Array(a.fftSize);
  (function fr(){if(!B.isRecording()){x.fillStyle='#000';x.fillRect(0,0,c.width,c.height);return}requestAnimationFrame(fr);
    a.getFloatTimeDomainData(d);var pk=0;for(var i=0;i<d.length;i++){var v=Math.abs(d[i]);if(v>pk)pk=v}
    B.level=pk;x.fillStyle='#000';x.fillRect(0,0,c.width,c.height);var w=c.width*Math.min(1,pk);x.fillStyle=pk>0.95?'#ff1744':pk>0.7?'#ffc400':'#00e676';x.fillRect(0,4,w,c.height-8)})();
}
B.openPanel=function(){buildUI();ui.p.classList.add('open');ui.btn.setAttribute('aria-expanded','true')};
B.toggleRec=function(){buildUI();ui.p.classList.add('open');if(B.isRecording())return B.recStop();return B.recStart({mic:$('sgrec-mic').checked,maxSec:5400})};
if(document.body)buildUI();else document.addEventListener('DOMContentLoaded',buildUI);
})();
