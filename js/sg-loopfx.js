/* Super G · Loop FX (DaX) — real-time Web Audio loop FX station. Free, no paid AI, no third-party audio.
   Window rules: one window at a time, ✕ ⛶ Esc. Never autoplays. Exposes window.SGLoopFX (engine + offline render for tests). */
(function(){
'use strict';
var VERSION='1.0.0';
var SAMPLES='dloop/samples/';
var clamp=function(v,a,b){return Math.max(a,Math.min(b,v))};

/* ---------------- FX definitions ---------------- */
var DIVS={'1/4':1,'1/8':0.5,'1/8d':0.75,'1/8t':1/3,'1/16':0.25,'1/16t':1/6};
var STUT_DIVS={'1/4':1,'1/8':0.5,'1/16':0.25,'1/32':0.125};
function fHz(v){return v>=1000?(v/1000).toFixed(1)+' kHz':Math.round(v)+' Hz'}
var FXDEFS=[
 {id:'lp',name:'Filtr LP',emoji:'🔽',mix:'x',wet:1,params:[{k:'freq',label:'Cutoff',min:60,max:18000,log:1,def:18000,fmt:fHz},{k:'q',label:'Rezonans',min:0,max:24,def:6,fmt:function(v){return v.toFixed(1)+' dB'}}]},
 {id:'hp',name:'Filtr HP',emoji:'🔼',mix:'x',wet:1,params:[{k:'freq',label:'Cutoff',min:20,max:8000,log:1,def:20,fmt:fHz},{k:'q',label:'Rezonans',min:0,max:24,def:6,fmt:function(v){return v.toFixed(1)+' dB'}}]},
 {id:'dly',name:'Delay (sync BPM)',emoji:'🔁',mix:'s',wet:0.35,params:[{k:'div',label:'Podział',sel:Object.keys(DIVS),def:'1/8d'},{k:'fb',label:'Feedback',min:0,max:0.95,def:0.45,fmt:function(v){return Math.round(v*100)+'%'}}]},
 {id:'rev',name:'Reverb',emoji:'🌌',mix:'s',wet:0.3,params:[{k:'size',label:'Długość',min:0.4,max:6,def:2.2,fmt:function(v){return v.toFixed(1)+' s'}}]},
 {id:'dist',name:'Distortion',emoji:'🔥',mix:'x',wet:1,params:[{k:'drive',label:'Drive',min:0,max:1,def:0.5,fmt:function(v){return Math.round(v*100)+'%'}}]},
 {id:'crush',name:'Bitcrusher',emoji:'👾',mix:'x',wet:1,params:[{k:'bits',label:'Bity',min:3,max:16,step:1,def:6,fmt:function(v){return Math.round(v)+' bit'}},{k:'down',label:'Sample-rate ÷',min:1,max:40,step:1,def:6,fmt:function(v){return '÷'+Math.round(v)}}]},
 {id:'flg',name:'Flanger',emoji:'🌀',mix:'s',wet:0.6,params:[{k:'rate',label:'Tempo LFO',min:0.05,max:5,log:1,def:0.35,fmt:function(v){return v.toFixed(2)+' Hz'}},{k:'depth',label:'Głębia',min:0,max:1,def:0.6,fmt:function(v){return Math.round(v*100)+'%'}},{k:'fb',label:'Feedback',min:0,max:0.9,def:0.5,fmt:function(v){return Math.round(v*100)+'%'}}]},
 {id:'phs',name:'Phaser',emoji:'🎡',mix:'s',wet:0.6,params:[{k:'rate',label:'Tempo LFO',min:0.05,max:6,log:1,def:0.4,fmt:function(v){return v.toFixed(2)+' Hz'}},{k:'depth',label:'Głębia',min:0,max:1,def:0.7,fmt:function(v){return Math.round(v*100)+'%'}}]},
 {id:'stut',name:'Stutter / beat-repeat',emoji:'⚡',mix:'a',wet:1,params:[{k:'div',label:'Podział',sel:Object.keys(STUT_DIVS),def:'1/16'}]},
 {id:'tape',name:'Tape stop',emoji:'📼',mix:'a',wet:1,params:[{k:'time',label:'Czas',min:0.2,max:3,def:0.8,fmt:function(v){return v.toFixed(1)+' s'}}]}
];
var FXBY={}; FXDEFS.forEach(function(d){FXBY[d.id]=d});
function defaultFx(){var o={};FXDEFS.forEach(function(d){var p={on:0,wet:d.wet};d.params.forEach(function(q){p[q.k]=q.def});o[d.id]=p});return o}

/* ---------------- FX chain presets ---------------- */
var PRESETS=[
 {id:'clean',name:'Clean (reset)',fx:{}},
 {id:'dub',name:'Dub Echo',fx:{hp:{on:1,freq:220,q:2,wet:1},dly:{on:1,div:'1/8d',fb:0.62,wet:0.5},rev:{on:1,size:2.8,wet:0.25}}},
 {id:'sweepdown',name:'Filter Sweep (LP zamknięty)',fx:{lp:{on:1,freq:650,q:14,wet:1}}},
 {id:'riser',name:'Hi-Pass Riser',fx:{hp:{on:1,freq:1800,q:8,wet:1},dly:{on:1,div:'1/16',fb:0.5,wet:0.3},rev:{on:1,size:3.2,wet:0.3}}},
 {id:'trapstut',name:'Trap Stutter 1/16',fx:{stut:{on:1,div:'1/16',wet:1},dist:{on:1,drive:0.25,wet:0.4}}},
 {id:'glitch32',name:'Glitch 1/32 + Crush',fx:{stut:{on:1,div:'1/32',wet:1},crush:{on:1,bits:7,down:5,wet:0.7}}},
 {id:'lofi',name:'Lo-Fi Tape',fx:{crush:{on:1,bits:10,down:3,wet:0.6},lp:{on:1,freq:4200,q:2,wet:1},flg:{on:1,rate:0.18,depth:0.25,fb:0.15,wet:0.35}}},
 {id:'crush8',name:'8-bit Crush',fx:{crush:{on:1,bits:4,down:12,wet:1}}},
 {id:'flanger',name:'Space Flanger',fx:{flg:{on:1,rate:0.25,depth:0.85,fb:0.65,wet:0.85},rev:{on:1,size:3.5,wet:0.3}}},
 {id:'phaser',name:'Phase Dream',fx:{phs:{on:1,rate:0.2,depth:0.9,wet:0.85},dly:{on:1,div:'1/8',fb:0.4,wet:0.25},rev:{on:1,size:2.4,wet:0.25}}},
 {id:'queen',name:'Queen Crown (DaX)',fx:{hp:{on:1,freq:120,q:3,wet:1},dly:{on:1,div:'1/8d',fb:0.5,wet:0.35},rev:{on:1,size:3,wet:0.35},dist:{on:1,drive:0.2,wet:0.3}}},
 {id:'warehouse',name:'Berlin Warehouse',fx:{lp:{on:1,freq:2200,q:9,wet:1},rev:{on:1,size:2,wet:0.4},dist:{on:1,drive:0.35,wet:0.5}}},
 {id:'tapedrop',name:'Tape Stop Drop (1,5 s)',fx:{tape:{on:1,time:1.5,wet:1},rev:{on:1,size:1.8,wet:0.2}}}
];

/* ---------------- Bitcrusher worklet ---------------- */
var CRUSH_SRC="class SGCrush extends AudioWorkletProcessor{static get parameterDescriptors(){return[{name:'bits',defaultValue:8,minValue:1,maxValue:16,automationRate:'k-rate'},{name:'down',defaultValue:1,minValue:1,maxValue:64,automationRate:'k-rate'}]}constructor(){super();this.h=[0,0];this.c=[0,0]}process(i,o,p){var a=i[0],b=o[0];if(!b||!b.length)return true;var q=Math.pow(2,Math.round(p.bits[0])-1),d=Math.max(1,Math.round(p.down[0]));for(var ch=0;ch<b.length;ch++){var x=(a&&a.length)?(a[ch]||a[0]):null,y=b[ch],h=this.h[ch],c=this.c[ch];for(var n=0;n<y.length;n++){if(c<=0){h=x?Math.round(x[n]*q)/q:0;c=d}c--;y[n]=h}this.h[ch]=h;this.c[ch]=c}return true}}registerProcessor('sg-crush',SGCrush);";

/* ---------------- Engine ---------------- */
function makeEngine(ctx){
  var E={ctx:ctx,fx:defaultFx(),bars:4,reverse:false,speed:1,semis:0,buf:null,info:null,work:null,main:null,mainGain:null,
    stut:null,stutGain:null,stutDiv:null,playing:false,anchorT:0,anchorPos:0,anchorRate:1,tapeOn:false,crushMode:'none'};
  var g=function(v){var n=ctx.createGain();n.gain.value=v==null?1:v;return n};
  E.bus=g(1); E.tapeG=g(1); E.tapeG.connect(E.bus); E.master=g(0.9);
  /* wrapper: mix 'x' crossfade, 's' send (dry stays) */
  function wrap(mode,fxIn,fxOut){
    var inp=g(1),out=g(1),dry=g(1),wet=g(0);
    inp.connect(dry);dry.connect(out);inp.connect(fxIn);fxOut.connect(wet);wet.connect(out);
    return {input:inp,output:out,dry:dry,wet:wet,mode:mode,set:function(w){w=clamp(w,0,1);var t=ctx.currentTime;wet.gain.setTargetAtTime(w,t,0.01);dry.gain.setTargetAtTime(mode==='x'?1-w:1,t,0.01)}};
  }
  var N={};
  /* crush */
  N.crushIn=g(1);N.crushOut=g(1);
  N.crushQ=ctx.createWaveShaper();
  (function(){var c=new Float32Array(2048);for(var i=0;i<2048;i++){c[i]=(i/1023.5)-1}N.crushQ.curve=c})();
  N.crushQ.connect(N.crushOut);
  N.crushIn.connect(N.crushQ); /* replaced by worklet when ready */
  N.crush=wrap('x',N.crushIn,N.crushOut);
  /* dist */
  N.ds=ctx.createWaveShaper();N.ds.oversample='2x';N.dsOut=g(0.75);N.ds.connect(N.dsOut);
  function distCurve(drive){var k=1+drive*60,c=new Float32Array(2049);for(var i=0;i<2049;i++){var x=(i/1024)-1;c[i]=Math.tanh(k*x)/Math.tanh(k*0.9)*0.9}return c}
  N.ds.curve=distCurve(0.5);
  N.dist=wrap('x',N.ds,N.dsOut);
  /* lp / hp */
  N.lpf=ctx.createBiquadFilter();N.lpf.type='lowpass';N.lpf.frequency.value=18000;N.lpf.Q.value=6;
  N.lp=wrap('x',N.lpf,N.lpf);
  N.hpf=ctx.createBiquadFilter();N.hpf.type='highpass';N.hpf.frequency.value=20;N.hpf.Q.value=6;
  N.hp=wrap('x',N.hpf,N.hpf);
  /* flanger */
  N.fd=ctx.createDelay(0.05);N.fd.delayTime.value=0.003;N.ffb=g(0.5);N.fd.connect(N.ffb);N.ffb.connect(N.fd);
  N.flfo=ctx.createOscillator();N.flfo.frequency.value=0.35;N.fdepth=g(0.0018);N.flfo.connect(N.fdepth);N.fdepth.connect(N.fd.delayTime);N.flfo.start();
  N.flg=wrap('s',N.fd,N.fd);
  /* phaser */
  N.pIn=g(1);N.pOut=g(1);N.pAp=[];N.plfo=ctx.createOscillator();N.plfo.frequency.value=0.4;N.pdepth=g(600);N.plfo.connect(N.pdepth);
  (function(){var prev=N.pIn;for(var i=0;i<6;i++){var a=ctx.createBiquadFilter();a.type='allpass';a.frequency.value=700+i*350;a.Q.value=0.8;N.pdepth.connect(a.frequency);prev.connect(a);prev=a;N.pAp.push(a)}prev.connect(N.pOut)})();
  N.plfo.start();
  N.phs=wrap('s',N.pIn,N.pOut);
  /* delay */
  N.dd=ctx.createDelay(4);N.dfb=g(0.45);N.dlp=ctx.createBiquadFilter();N.dlp.type='lowpass';N.dlp.frequency.value=5200;
  N.dd.connect(N.dlp);N.dlp.connect(N.dfb);N.dfb.connect(N.dd);
  N.dIn=g(1);N.dIn.connect(N.dd);N.dOut=N.dlp;
  N.dly=wrap('s',N.dIn,N.dOut);
  /* reverb */
  N.cv=ctx.createConvolver();N.rIn=g(1);N.rIn.connect(N.cv);N.rev=wrap('s',N.rIn,N.cv);
  function makeIR(sec){var sr=ctx.sampleRate,n=Math.max(1,Math.floor(sr*sec)),b=ctx.createBuffer(2,n,sr);
    for(var c=0;c<2;c++){var d=b.getChannelData(c),lp=0,seed=(c+1)*9301+Math.floor(sec*100);
      for(var i=0;i<n;i++){seed=(seed*1664525+1013904223)>>>0;var r=(seed/4294967296)*2-1;var t=i/n;var a=Math.pow(1-t,2.4);lp+= (r-lp)*(0.55-0.4*t);d[i]=lp*a*(i<sr*0.004?i/(sr*0.004):1)}}
    return b}
  E._makeIR=makeIR;
  N.cv.buffer=makeIR(2.2);
  /* chain */
  var order=[N.crush,N.dist,N.lp,N.hp,N.flg,N.phs,N.dly,N.rev];
  E.bus.connect(order[0].input);
  for(var i=0;i<order.length-1;i++)order[i].output.connect(order[i+1].input);
  order[order.length-1].output.connect(E.master);
  E.analyser=ctx.createAnalyser();E.analyser.fftSize=1024;E.master.connect(E.analyser);
  E.master.connect(ctx.sgOut||ctx.destination);
  E.nodes=N;

  E.init=function(){
    if(!ctx.audioWorklet||typeof AudioWorkletNode==='undefined'){E.crushMode='shaper';return Promise.resolve()}
    var url=URL.createObjectURL(new Blob([CRUSH_SRC],{type:'application/javascript'}));
    return ctx.audioWorklet.addModule(url).then(function(){
      var w=new AudioWorkletNode(ctx,'sg-crush',{numberOfInputs:1,numberOfOutputs:1,outputChannelCount:[2]});
      N.crushIn.disconnect(N.crushQ);N.crushIn.connect(w);w.connect(N.crushOut);N.cw=w;E.crushMode='worklet';
      E.applyFx('crush');
    }).catch(function(){E.crushMode='shaper'}).then(function(){try{URL.revokeObjectURL(url)}catch(e){}});
  };

  /* --- parameter application --- */
  E.rate=function(){return clamp(E.speed*Math.pow(2,E.semis/12),0.25,4)};
  E.effBpm=function(){return ((E.info&&E.info.bpm)||128)*E.rate()};
  function eff(id){var f=E.fx[id];return f.on?f.wet:0}
  var irTimer=null;
  E.applyFx=function(id){
    var f=E.fx[id],t=ctx.currentTime,sm=function(p,v){p.setTargetAtTime(v,t,0.015)};
    if(id==='lp'){N.lp.set(eff('lp'));sm(N.lpf.frequency,f.freq);sm(N.lpf.Q,f.q)}
    else if(id==='hp'){N.hp.set(eff('hp'));sm(N.hpf.frequency,f.freq);sm(N.hpf.Q,f.q)}
    else if(id==='dist'){N.ds.curve=distCurve(f.drive);N.dist.set(eff('dist'))}
    else if(id==='crush'){
      var bits=Math.round(f.bits),dn=Math.round(f.down);
      if(N.cw){N.cw.parameters.get('bits').setValueAtTime(bits,t);N.cw.parameters.get('down').setValueAtTime(dn,t)}
      else{var c=new Float32Array(2048),q=Math.pow(2,bits-1);for(var i=0;i<2048;i++){c[i]=Math.round(((i/1023.5)-1)*q)/q}N.crushQ.curve=c}
      N.crush.set(eff('crush'));
    }
    else if(id==='flg'){N.flg.set(eff('flg'));sm(N.flfo.frequency,f.rate);sm(N.fdepth.gain,0.0018*f.depth);sm(N.ffb.gain,f.fb*0.85)}
    else if(id==='phs'){N.phs.set(eff('phs'));sm(N.plfo.frequency,f.rate);sm(N.pdepth.gain,600*f.depth)}
    else if(id==='dly'){N.dly.set(eff('dly'));E.syncDelay()}
    else if(id==='rev'){N.rev.set(eff('rev'));
      if(E._irSize!==f.size){clearTimeout(irTimer);var go=function(){E._irSize=f.size;N.cv.buffer=makeIR(f.size)};if(ctx.constructor&&ctx.constructor.name==='OfflineAudioContext')go();else irTimer=setTimeout(go,160)}}
    else if(id==='stut'){E.stutterUpdate()}
    else if(id==='tape'){E.tapeUpdate()}
  };
  E.syncDelay=function(){var f=E.fx.dly,beat=60/E.effBpm();var dt=clamp((DIVS[f.div]||0.5)*beat,0.02,3.9);var t=ctx.currentTime;N.dd.delayTime.setTargetAtTime(dt,t,0.03);N.dfb.gain.setTargetAtTime(clamp(f.fb,0,0.95),t,0.02)};
  E.set=function(id,key,val){var f=E.fx[id];if(!f)return;f[key]=val;E.applyFx(id)};
  E.applyAll=function(){FXDEFS.forEach(function(d){E.applyFx(d.id)})};
  E.reset=function(){E.fx=defaultFx();E.tapeOn=false;E.applyAll()};
  E.loadPreset=function(p){E.reset();Object.keys(p.fx||{}).forEach(function(id){var s=p.fx[id];Object.keys(s).forEach(function(k){E.fx[id][k]=s[k]})});E.applyAll()};

  /* --- work buffer: tile/truncate to N bars, optional reverse --- */
  E.makeWork=function(){
    var b=E.buf;if(!b)return null;var nat=(E.info&&E.info.bars)||4,bar=b.length/nat,len=Math.max(64,Math.round(bar*E.bars)),w=ctx.createBuffer(b.numberOfChannels,len,b.sampleRate);
    for(var c=0;c<b.numberOfChannels;c++){var s=b.getChannelData(c),d=w.getChannelData(c);for(var i=0;i<len;i++){d[i]=s[i%b.length]}
      if(E.reverse){d.reverse()}
      var f=Math.min(96,len>>3);for(var j=0;j<f;j++){var k=j/f;d[j]*=k;d[len-1-j]*=k}}
    return w;
  };
  E.pos=function(){if(!E.work||!E.playing)return 0;var dur=E.work.duration,t=ctx.currentTime;return ((E.anchorPos+(t-E.anchorT)*E.anchorRate)%dur+dur)%dur};
  function rebase(){if(!E.work)return;E.anchorPos=E.pos();E.anchorT=ctx.currentTime}
  function mkSrc(work,offset,when){
    var s=ctx.createBufferSource();s.buffer=work;s.loop=true;s.loopStart=0;s.loopEnd=work.duration;s.playbackRate.value=E.rate();
    return s;
  }
  E.start=function(offset,when){
    E.stopSrc(when);
    E.work=E.makeWork();if(!E.work)return;
    var t=when==null?ctx.currentTime:when;
    E.mainGain=g(1);E.main=mkSrc(E.work);E.main.connect(E.mainGain);E.mainGain.connect(E.tapeG);
    E.main.start(t,(offset||0)%E.work.duration);
    E.anchorT=t;E.anchorPos=(offset||0)%E.work.duration;E.anchorRate=E.rate();E.playing=true;
    E.syncDelay();E.stutterUpdate(true);if(E.fx.tape.on)E.tapeUpdate();
  };
  E.stopSrc=function(when){
    var t=when==null?ctx.currentTime:when;
    [E.main,E.stut].forEach(function(s){if(s){try{s.stop(t+0.02)}catch(e){}}});
    var mg=E.mainGain,sg=E.stutGain;setTimeout(function(){try{mg&&mg.disconnect()}catch(e){}try{sg&&sg.disconnect()}catch(e){}},400);
    E.main=null;E.stut=null;E.mainGain=null;E.stutGain=null;E.stutDiv=null;E.playing=false;
  };
  E.stop=function(){E.stopSrc();E.tapeOn=false;E.tapeG.gain.cancelScheduledValues(0);E.tapeG.gain.value=1};
  /* replace the source keeping the position (bars / reverse change) */
  E.restartKeep=function(newPosMap){
    if(!E.playing){return}
    var oldDur=E.work.duration,p=E.pos();E.bars=E.bars;
    var w=E.makeWork(),np=newPosMap?newPosMap(p,oldDur,w.duration):p%w.duration;
    var old=E.main,oldG=E.mainGain,t=ctx.currentTime;
    var oldStut=E.stut;if(oldStut){try{oldStut.stop(t+0.02)}catch(e){}E.stut=null;E.stutDiv=null}
    E.work=w;E.mainGain=g(0);E.main=mkSrc(w);E.main.connect(E.mainGain);E.mainGain.connect(E.tapeG);
    E.main.start(t,np);E.mainGain.gain.setTargetAtTime(1,t,0.006);
    if(old){oldG.gain.setTargetAtTime(0,t,0.006);try{old.stop(t+0.05)}catch(e){}}
    E.anchorT=t;E.anchorPos=np;E.anchorRate=E.rate();
    E.stutterUpdate(true);
  };
  E.setBars=function(n){E.bars=n;E.restartKeep(function(p,od,nd){return p%nd})};
  E.setReverse=function(r){if(E.reverse===!!r)return;E.reverse=!!r;E.restartKeep(function(p,od,nd){return clamp(nd-p,0,nd-0.001)})};
  E.setLoop=function(buf,info,quantize){
    E.buf=buf;E.info=info;
    if(!E.playing){return}
    if(quantize&&E.work){var left=(E.work.duration-E.pos())/Math.max(0.05,E.anchorRate);var when=ctx.currentTime+left;
      var oldMain=E.main,oldGain=E.mainGain,oldStut=E.stut;
      var w=E.makeWork();var ng=g(1),ns=mkSrc(w);ns.connect(ng);ng.connect(E.tapeG);ns.start(when,0);
      oldGain.gain.setValueAtTime(1,when-0.001);oldGain.gain.setValueAtTime(0,when);try{oldMain.stop(when+0.05)}catch(e){}
      if(oldStut){try{oldStut.stop(when+0.05)}catch(e){}}
      var self=E;setTimeout(function(){},0);
      E.work=w;E.main=ns;E.mainGain=ng;E.anchorT=when;E.anchorPos=0;E.anchorRate=E.rate();E.stut=null;E.stutDiv=null;
      E.syncDelay();E.stutterUpdate(true,when);
    }else{E.start(0)}
  };
  /* --- speed / pitch / tape --- */
  E.applyRate=function(rampTime){
    rebase();
    var r=E.rate(),t=ctx.currentTime;
    [E.main,E.stut].forEach(function(s){if(!s)return;var p=s.playbackRate;p.cancelScheduledValues(t);p.setValueAtTime(p.value,t);p.linearRampToValueAtTime(r,t+(rampTime||0.03))});
    E.anchorRate=r;E.syncDelay();
  };
  E.setSpeed=function(v){E.speed=clamp(v,0.25,4);if(!E.tapeOn)E.applyRate(0.03);else E.syncDelay()};
  E.setSemis=function(v){E.semis=clamp(v,-24,24);if(!E.tapeOn)E.applyRate(0.03);else E.syncDelay()};
  E.tapeUpdate=function(){
    var f=E.fx.tape,t=ctx.currentTime;
    if(!E.playing)return;
    rebase();
    if(f.on){
      var floor=clamp(1-f.wet,0,0.95)*E.rate();var tt=Math.max(0.05,f.time);
      [E.main,E.stut].forEach(function(s){if(!s)return;var p=s.playbackRate;p.cancelScheduledValues(t);p.setValueAtTime(p.value,t);p.linearRampToValueAtTime(Math.max(floor,0.0001),t+tt)});
      var tg=E.tapeG.gain;tg.cancelScheduledValues(t);tg.setValueAtTime(1,t);if(floor<0.05){tg.setValueAtTime(1,t+tt*0.7);tg.linearRampToValueAtTime(0,t+tt*0.98)}
      E.tapeOn=true;E.anchorRate=Math.max(floor,0.0001)*0.5+E.rate()*0.5;
    }else if(E.tapeOn){
      E.tapeOn=false;var back=Math.min(0.5,Math.max(0.15,f.time*0.3));var tg2=E.tapeG.gain;tg2.cancelScheduledValues(t);tg2.setValueAtTime(tg2.value,t);tg2.linearRampToValueAtTime(1,t+back*0.6);E.applyRate(back);
    }
  };
  /* --- stutter / beat repeat: re-triggers a slice of the loop --- */
  E.stutterUpdate=function(force,when){
    var f=E.fx.stut,t=when==null?ctx.currentTime:when;
    if(!E.playing||!E.work)return;
    var active=!!E.stut;
    if(f.on){
      var beats=STUT_DIVS[f.div]||0.25,sliceBuf=beats*60/((E.info&&E.info.bpm)||128);
      if(active&&!force&&E.stutDiv===f.div){E.mainGain.gain.setTargetAtTime(1-f.wet,t,0.005);E.stutGain.gain.setTargetAtTime(f.wet,t,0.005);return}
      if(active){try{E.stut.stop(t+0.01)}catch(e){}}
      var p=when==null?E.pos():0,start=Math.floor(p/sliceBuf)*sliceBuf,dur=E.work.duration;
      start=clamp(start,0,Math.max(0,dur-sliceBuf));
      var s=ctx.createBufferSource();s.buffer=E.work;s.loop=true;s.loopStart=start;s.loopEnd=Math.min(dur,start+sliceBuf);s.playbackRate.value=E.main?E.main.playbackRate.value:E.rate();
      var sg=g(0);s.connect(sg);sg.connect(E.tapeG);s.start(t,start);
      sg.gain.setTargetAtTime(f.wet,t,0.003);E.mainGain.gain.setTargetAtTime(1-f.wet,t,0.003);
      E.stut=s;E.stutGain=sg;E.stutDiv=f.div;
    }else if(active){
      var s2=E.stut,sg2=E.stutGain;sg2.gain.setTargetAtTime(0,t,0.004);try{s2.stop(t+0.04)}catch(e){}
      E.mainGain.gain.setTargetAtTime(1,t,0.004);E.stut=null;E.stutGain=null;E.stutDiv=null;
    }
  };
  E.dispose=function(){try{E.stop();E.flfo.stop();E.plfo.stop()}catch(e){}};
  return E;
}

/* ---------------- Offline render helper (used by tests; also usable by app) ---------------- */
function renderOffline(opts){
  /* opts: {buffer(AudioBuffer from any ctx) | channels:[Float32Array...], sampleRate, info:{bpm,bars}, seconds, bars, reverse, speed, semis, preset|fx, setup(eng,ctx)} */
  var sr=opts.sampleRate||48000,secs=opts.seconds||4;
  var oc=new OfflineAudioContext(2,Math.ceil(sr*secs),sr);
  var eng=makeEngine(oc);
  return eng.init().then(function(){
    var b=oc.createBuffer(opts.channels.length,opts.channels[0].length,opts.sampleRate||sr);
    opts.channels.forEach(function(c,i){b.getChannelData(i).set(c)});
    eng.buf=b;eng.info=opts.info||{bpm:128,bars:4};
    if(opts.bars)eng.bars=opts.bars;
    if(opts.reverse)eng.reverse=true;
    if(opts.speed)eng.speed=opts.speed;
    if(opts.semis)eng.semis=opts.semis;
    if(opts.preset){var p=PRESETS.filter(function(x){return x.id===opts.preset})[0];if(p)eng.loadPreset(p)}
    if(opts.fx){Object.keys(opts.fx).forEach(function(id){Object.keys(opts.fx[id]).forEach(function(k){eng.fx[id][k]=opts.fx[id][k]})});eng.applyAll()}
    eng.start(0,0);
    if(opts.setup)opts.setup(eng,oc);
    return oc.startRendering().then(function(r){return {l:r.getChannelData(0),r:r.getChannelData(1),sr:r.sampleRate,mode:eng.crushMode}});
  });
}

/* ---------------- Manifest ---------------- */
var PACKS=[
 {id:'all',n:'Wszystkie pakiety'},
 {id:'genius',n:'🧠 Genius Special Best Sound (DaX)'},
 {id:'queen',n:'👑 Queen Vibe (DaX original)'},
 {id:'neon',n:'🌆 Neon Wave (DaX original)'},
 {id:'moje',n:'🎧 DaX Moje Sample (twoje MP3)'},
 {id:'polrap',n:'🎤 Polski Rap Legenda (DaX)'},
 {id:'street',n:'🚦 Street Set'},
 {id:'xmas',n:'🎄 Berlin Christmas Techno'},
 {id:'dax',n:'DJ DaX'},{id:'techno',n:'Techno'},{id:'trance',n:'Trance'},{id:'jungle',n:'Jungle'},{id:'house',n:'House'},
 {id:'trap',n:'Trap'},{id:'krakow',n:'Kraków'},{id:'dark',n:'Dark / Hood'},{id:'hiphop',n:'Hip-hop'},{id:'birthday',n:'Birthday'}
];
var manifestP=null;
function loadManifest(){
  if(!manifestP)manifestP=fetch(SAMPLES+'manifest.json',{cache:'no-cache'}).then(function(r){if(!r.ok)throw new Error('manifest '+r.status);return r.json()});
  return manifestP;
}

/* ---------------- WAV encode ---------------- */
function encodeWav(chunksL,chunksR,sr){
  var n=0;chunksL.forEach(function(c){n+=c.length});
  var buf=new ArrayBuffer(44+n*4),v=new DataView(buf);
  function ws(o,s){for(var i=0;i<s.length;i++)v.setUint8(o+i,s.charCodeAt(i))}
  ws(0,'RIFF');v.setUint32(4,36+n*4,true);ws(8,'WAVE');ws(12,'fmt ');v.setUint32(16,16,true);v.setUint16(20,1,true);v.setUint16(22,2,true);
  v.setUint32(24,sr,true);v.setUint32(28,sr*4,true);v.setUint16(32,4,true);v.setUint16(34,16,true);ws(36,'data');v.setUint32(40,n*4,true);
  var o=44;
  for(var k=0;k<chunksL.length;k++){var L=chunksL[k],R=chunksR[k];for(var i=0;i<L.length;i++){
    var a=clamp(L[i],-1,1),b=clamp(R[i],-1,1);v.setInt16(o,a<0?a*32768:a*32767,true);v.setInt16(o+2,b<0?b*32768:b*32767,true);o+=4}}
  return new Blob([buf],{type:'audio/wav'});
}

/* ---------------- UI ---------------- */
var CSS=[
'#sgfx-btn{white-space:nowrap}',
'#sgfx-win{display:none;position:fixed;inset:0;z-index:70;background:#050203f2;backdrop-filter:blur(5px);overflow:auto;padding:12px;color:#f1e3df;font:14px/1.4 "Segoe UI",system-ui,sans-serif}',
'#sgfx-win.sg-open{display:block}',
'#sgfx-win .sgfx-in{max-width:1200px;margin:0 auto;background:#140a0ceb;border:1px solid #ff4d00;border-radius:14px;padding:14px;box-shadow:0 0 28px #ff4d0055}',
'#sgfx-win.sg-fs .sgfx-in{max-width:none;min-height:100%;border-radius:0}',
'#sgfx-win .sg-winbar{display:flex;gap:6px;align-items:center;margin:0 0 8px}',
'#sgfx-win .sg-winbar h2{margin:0;flex:1;font-size:15px;letter-spacing:2px;color:#ffc400;text-transform:uppercase}',
'#sgfx-win button,#sgfx-win select,#sgfx-win input[type=search]{font:inherit;background:#24100f;color:#f1e3df;border:1px solid #4a1a16;border-radius:9px;padding:7px 10px;cursor:pointer}',
'#sgfx-win button.on{border-color:#ff4d00;box-shadow:0 0 10px #ff4d0088;background:#3a1408}',
'#sgfx-win button.rec{background:#ff1744;color:#000;font-weight:800}',
'#sgfx-win .sgfx-row{display:flex;gap:6px;flex-wrap:wrap;align-items:center;margin:6px 0}',
'#sgfx-win .sgfx-k{opacity:.65;font-size:12px}',
'#sgfx-list{display:grid;grid-template-columns:repeat(auto-fill,minmax(190px,1fr));gap:5px;max-height:190px;overflow:auto;padding:4px;border:1px solid #3a1414;border-radius:10px;background:#0a0506}',
'#sgfx-list button{text-align:left;font-size:12px;padding:6px 8px;line-height:1.25}',
'#sgfx-list button span{opacity:.6}',
'#sgfx-rack{display:grid;grid-template-columns:repeat(auto-fill,minmax(230px,1fr));gap:8px;margin-top:8px}',
'.sgfx-card{border:1px solid #3a1414;border-radius:11px;padding:8px;background:#0e0607}',
'.sgfx-card.on{border-color:#ff4d00;box-shadow:0 0 12px #ff4d0055}',
'.sgfx-card h3{margin:0 0 6px;font-size:13px;display:flex;gap:6px;align-items:center;justify-content:space-between}',
'.sgfx-card label{display:flex;gap:6px;align-items:center;font-size:12px;margin:3px 0}',
'.sgfx-card label>span:first-child{width:78px;opacity:.75}',
'.sgfx-card input[type=range]{flex:1;min-width:0;accent-color:#ff4d00}',
'.sgfx-card .v{width:56px;text-align:right;opacity:.8;font-size:11px}',
'#sgfx-meter{width:100%;height:34px;background:#000;border-radius:8px;display:block}',
'#sgfx-status{font-size:12px;color:#9fffc8;min-height:18px}',
'@media(max-width:600px){#sgfx-win{padding:6px}#sgfx-win .sgfx-in{padding:9px}}'
].join('');

function UI(){
  var $=function(id){return document.getElementById(id)};
  var st={ctx:null,eng:null,packs:null,loops:[],cur:null,pack:'all',q:'',bufs:{},rec:null,masterBpm:128,selId:null};
  var win=null;

  function build(){
    if(win)return;
    var style=document.createElement('style');style.textContent=CSS;document.head.appendChild(style);
    win=document.createElement('div');win.id='sgfx-win';win.setAttribute('role','dialog');win.setAttribute('aria-label','Loop FX');
    var rack=FXDEFS.map(function(d){
      var rows=d.params.map(function(p){
        if(p.sel)return '<label><span>'+p.label+'</span><select data-fx="'+d.id+'" data-k="'+p.k+'">'+p.sel.map(function(o){return '<option'+(o===p.def?' selected':'')+'>'+o+'</option>'}).join('')+'</select></label>';
        return '<label><span>'+p.label+'</span><input type="range" data-fx="'+d.id+'" data-k="'+p.k+'" min="0" max="1000" value="'+toSlider(p,p.def)+'"><span class="v" id="sgv-'+d.id+'-'+p.k+'">'+p.fmt(p.def)+'</span></label>';
      }).join('');
      var wetLabel=d.mix==='a'?'Wet (głębia)':'Wet / dry';
      return '<div class="sgfx-card" id="sgc-'+d.id+'"><h3><span>'+d.emoji+' '+d.name+'</span><button type="button" data-fxon="'+d.id+'" aria-pressed="false">OFF</button></h3>'+rows+
        '<label><span>'+wetLabel+'</span><input type="range" data-fx="'+d.id+'" data-k="wet" min="0" max="1000" value="'+Math.round(d.wet*1000)+'"><span class="v" id="sgv-'+d.id+'-wet">'+Math.round(d.wet*100)+'%</span></label></div>';
    }).join('');
    win.innerHTML='<div class="sgfx-in">'+
     '<div class="sg-winbar"><h2>🎚 Loop FX · DaX</h2><button type="button" data-sgfx="fs" title="Pełny ekran (⛶)">⛶</button><button type="button" data-sgfx="close" title="Zamknij (✕ / Esc)">✕</button></div>'+
     '<div class="sgfx-k">Wybierz pętlę z dowolnego pakietu (Queen Vibe, Street Set, Berlin Christmas, DaX…), włącz efekty na żywo i nagraj wynik do WAV / WebM. Własna synteza, bez płatnego AI. Nic nie gra samo — start po kliknięciu pętli.</div>'+
     '<div class="sgfx-row"><select id="sgfx-pack" aria-label="Pakiet"></select><input type="search" id="sgfx-q" placeholder="Szukaj pętli…" style="flex:1;min-width:140px"><span class="sgfx-k" id="sgfx-count"></span></div>'+
     '<div id="sgfx-list" role="listbox" aria-label="Pętle"></div>'+
     '<div class="sgfx-row"><button type="button" id="sgfx-play" class="on">▶ Play / ■ Stop</button><b id="sgfx-cur" style="color:#ffc400">— nie wybrano —</b>'+
       '<span class="sgfx-k">Długość:</span>'+[['0.5','½'],['1','1'],['2','2'],['4','4'],['8','8']].map(function(b){return '<button type="button" data-bars="'+b[0]+'"'+(b[0]==='4'?' class="on"':'')+'>'+b[1]+' takt'+(b[0]==='1'?'':'y')+'</button>'}).join('')+
       '<button type="button" id="sgfx-rev" aria-pressed="false">⏪ Reverse</button>'+
       '<label class="sgfx-k"><input type="checkbox" id="sgfx-quant" checked> zmiana pętli na początku taktu</label></div>'+
     '<div class="sgfx-row"><span class="sgfx-k">Prędkość</span><input type="range" id="sgfx-speed" min="0" max="1000" value="500" style="width:150px;accent-color:#ff4d00"><b id="sgfx-speedv" style="width:48px">1.00×</b>'+
       '<span class="sgfx-k">Pitch</span><input type="range" id="sgfx-semi" min="-12" max="12" step="1" value="0" style="width:130px;accent-color:#ff4d00"><b id="sgfx-semiv" style="width:48px">0 st</b>'+
       '<span class="sgfx-k">BPM</span><input type="number" id="sgfx-bpm" min="60" max="200" value="128" style="width:64px;background:#0e0606;color:#f1e3df;border:1px solid #4a1a16;border-radius:8px;padding:6px"><button type="button" id="sgfx-sync">⇄ Sync do BPM</button><span class="sgfx-k" id="sgfx-effbpm"></span></div>'+
     '<div class="sgfx-row"><span class="sgfx-k">Preset łańcucha FX:</span><select id="sgfx-preset">'+PRESETS.map(function(p){return '<option value="'+p.id+'">'+p.name+'</option>'}).join('')+'</select><button type="button" id="sgfx-reset">↺ Reset FX</button>'+
       '<span style="flex:1"></span><button type="button" id="sgfx-rec">⏺ REC</button><span id="sgfx-rect" class="sgfx-k"></span><span id="sgfx-dl"></span></div>'+
     '<canvas id="sgfx-meter" width="600" height="34"></canvas><div id="sgfx-status"></div>'+
     '<div id="sgfx-rack">'+rack+'</div>'+
     '<div class="sgfx-k" style="margin-top:8px">Stutter 1/4–1/32 powtarza wycinek pętli (beat-repeat), Tape stop zwalnia taśmę do zera i wraca po wyłączeniu. Delay/flanger/phaser liczą się od BPM pętli × prędkość. Nagrywanie: WAV 16-bit stereo + WebM (jeśli przeglądarka obsługuje).</div>'+
     '</div>';
    document.body.appendChild(win);
    var ps=$('sgfx-pack');ps.innerHTML=PACKS.map(function(p){return '<option value="'+p.id+'">'+p.n+'</option>'}).join('');
    wire();
  }
  function toSlider(p,v){var a=p.min,b=p.max;var x=p.log?(Math.log(v/a)/Math.log(b/a)):((v-a)/(b-a));return Math.round(clamp(x,0,1)*1000)}
  function fromSlider(p,s){var x=clamp(s/1000,0,1),a=p.min,b=p.max;var v=p.log?a*Math.pow(b/a,x):a+(b-a)*x;if(p.step)v=Math.round(v/p.step)*p.step;return v}

  function status(s,bad){var el=$('sgfx-status');if(el){el.textContent=s;el.style.color=bad?'#ff8a80':'#9fffc8'}}

  function ensureCtx(){
    if(st.ctx){if(st.ctx.state==='suspended')st.ctx.resume();return Promise.resolve(st.eng)}
    var AC=window.AudioContext||window.webkitAudioContext;st.ctx=window.SGBus?SGBus.ctx():new AC({latencyHint:'interactive'});
    st.eng=makeEngine(st.ctx);window.__sgfxEngine=st.eng;
    return st.eng.init().then(function(){syncEngFromUI();startMeter();return st.eng});
  }
  function syncEngFromUI(){
    var e=st.eng;if(!e)return;
    FXDEFS.forEach(function(d){var f=e.fx[d.id];f.on=$('sgc-'+d.id).classList.contains('on')?1:0;
      var w=win.querySelector('input[data-fx="'+d.id+'"][data-k="wet"]');f.wet=w.value/1000;
      d.params.forEach(function(p){var el=win.querySelector('[data-fx="'+d.id+'"][data-k="'+p.k+'"]');f[p.k]=p.sel?el.value:fromSlider(p,+el.value)})});
    e.applyAll();
  }
  function setCardUI(id,on){var c=$('sgc-'+id),b=win.querySelector('[data-fxon="'+id+'"]');c.classList.toggle('on',!!on);b.textContent=on?'ON':'OFF';b.classList.toggle('on',!!on);b.setAttribute('aria-pressed',on?'true':'false')}
  function pushUIFromEngine(){
    var e=st.eng;if(!e)return;
    FXDEFS.forEach(function(d){var f=e.fx[d.id];setCardUI(d.id,f.on);
      var w=win.querySelector('input[data-fx="'+d.id+'"][data-k="wet"]');w.value=Math.round(f.wet*1000);$('sgv-'+d.id+'-wet').textContent=Math.round(f.wet*100)+'%';
      d.params.forEach(function(p){var el=win.querySelector('[data-fx="'+d.id+'"][data-k="'+p.k+'"]');if(p.sel){el.value=f[p.k]}else{el.value=toSlider(p,f[p.k]);$('sgv-'+d.id+'-'+p.k).textContent=p.fmt(f[p.k])}})});
  }
  function fetchBuf(l){
    if(st.bufs[l.id])return Promise.resolve(st.bufs[l.id]);
    return fetch(SAMPLES+l.file).then(function(r){if(!r.ok)throw new Error('HTTP '+r.status+' '+l.file);return r.arrayBuffer()}).then(function(ab){
      return new Promise(function(res,rej){st.ctx.decodeAudioData(ab,res,rej)})}).then(function(b){st.bufs[l.id]=b;return b});
  }
  function pauseOthers(){
    ['kr-a','berlinXmasAudio','queenVibeAudio','streetSetAudio','neonAudio','geniusAudio','mojeAudio','polrapAudio'].forEach(function(id){var a=$(id);if(a&&!a.paused){a.pause();if(id==='kr-a'){var p=$('kr-p');if(p)p.textContent='▶'}}});
    document.querySelectorAll('audio').forEach(function(a){if(!a.paused&&a.id!=='sgfx-none')a.pause()});
  }
  function pick(l){
    st.cur=l;st.selId=l.id;$('sgfx-cur').textContent=l.name.replace('DJ DaX ','')+' · '+l.bpm+' BPM · '+l.bars+'t';
    renderList();status('Ładuję '+l.name+'…');
    return ensureCtx().then(function(){return fetchBuf(l)}).then(function(b){
      if(st.cur!==l)return;pauseOthers();
      var e=st.eng;e.setLoop(b,{bpm:l.bpm,bars:l.bars||4},!!$('sgfx-quant').checked);
      if(!e.playing)e.start(0);
      $('sgfx-bpm').value=Math.round(st.masterBpm=Math.round(l.bpm));updateEff();
      status('Gra: '+l.name+' (1 pętla).');setPlayBtn();
    }).catch(function(err){status('Błąd: '+err.message,true)});
  }
  function setPlayBtn(){var b=$('sgfx-play');if(b){var p=st.eng&&st.eng.playing;b.textContent=p?'■ Stop':'▶ Play';b.classList.toggle('on',!!p)}}
  function updateEff(){var e=st.eng;var el=$('sgfx-effbpm');if(!el)return;var bpm=e?e.effBpm():(st.cur?st.cur.bpm:128);el.textContent='efektywne '+bpm.toFixed(1)+' BPM'}
  function renderList(){
    var q=st.q.toLowerCase(),list=st.loops.filter(function(l){return (st.pack==='all'||l.style===st.pack)&&(!q||(l.name+' '+l.style).toLowerCase().indexOf(q)>=0)});
    $('sgfx-count').textContent=list.length+' pętli';
    $('sgfx-list').innerHTML=list.map(function(l){return '<button type="button" role="option" data-loop="'+l.id+'" aria-selected="'+(l.id===st.selId)+'"'+(l.id===st.selId?' class="on"':'')+'>'+(l.name||l.id).replace('DJ DaX ','').slice(0,40)+'<br><span>'+l.style+' · '+l.bpm+' BPM · '+(l.bars||'?')+'t</span></button>'}).join('');
  }
  function openWin(packId){
    build();
    if(typeof packId==='string')st.pack=packId;
    /* one window at a time: close the other windows (Super G listens to Esc) */
    document.dispatchEvent(new KeyboardEvent('keydown',{key:'Escape',bubbles:true,cancelable:true}));
    var pay=document.getElementById('d7p-m');if(pay)pay.classList.remove('on');
    win.classList.add('sg-open');document.body.style.overflow='hidden';
    if(!st.packs){loadManifest().then(function(m){
      st.loops=(m.loops||[]).map(function(l){return {id:l.id,name:l.name||l.id,file:l.file,bpm:l.bpm||128,bars:l.bars||4,style:l.style||'dax'}});
      var cnt={};st.loops.forEach(function(l){cnt[l.style]=(cnt[l.style]||0)+1});
      $('sgfx-pack').innerHTML=PACKS.filter(function(p){return p.id==='all'||cnt[p.id]}).map(function(p){return '<option value="'+p.id+'">'+p.n+' ('+(p.id==='all'?st.loops.length:cnt[p.id])+')</option>'}).join('');
      st.packs=cnt;if(!cnt[st.pack])st.pack='all';$('sgfx-pack').value=st.pack;renderList();
    }).catch(function(e){status('Nie wczytano manifestu: '+e.message,true)})}
    else{if(typeof packId==='string'&&st.packs&&st.packs[packId]){$('sgfx-pack').value=packId}renderList()}
    var f=$('sgfx-play');if(f)f.focus({preventScroll:true});
  }
  function closeWin(){
    if(!win||!win.classList.contains('sg-open'))return;
    if(document.fullscreenElement===win){try{document.exitFullscreen()}catch(e){}}
    win.classList.remove('sg-open','sg-fs');document.body.style.overflow='';
    if(st.rec)stopRec();
    if(st.eng&&st.eng.playing){st.eng.stop();setPlayBtn()}
    if(st.ctx&&st.ctx.state==='running'&&!window.SGBus)st.ctx.suspend();
    if(location.hash==='#loopfx'){try{history.replaceState(null,'',location.pathname+location.search)}catch(e){}}
  }
  function toggleFs(){
    if(document.fullscreenElement||document.webkitFullscreenElement){var x=document.exitFullscreen||document.webkitExitFullscreen;x&&x.call(document);win.classList.remove('sg-fs');return}
    win.classList.add('sg-fs');var f=win.requestFullscreen||win.webkitRequestFullscreen;if(f)try{var p=f.call(win);p&&p.catch&&p.catch(function(){})}catch(e){}
  }
  document.addEventListener('fullscreenchange',function(){if(win&&!document.fullscreenElement)win.classList.remove('sg-fs')});

  /* recording */
  function startRec(){
    ensureCtx().then(function(e){
      var ctx=st.ctx,L=[],R=[],sp=ctx.createScriptProcessor(4096,2,2),z=ctx.createGain();z.gain.value=0;
      sp.onaudioprocess=function(ev){L.push(new Float32Array(ev.inputBuffer.getChannelData(0)));R.push(new Float32Array(ev.inputBuffer.getChannelData(1)))};
      e.master.connect(sp);sp.connect(z);z.connect(ctx.destination);
      var r={L:L,R:R,sp:sp,z:z,t0:performance.now(),mr:null,chunks:[],mime:''};
      try{var md=ctx.createMediaStreamDestination();e.master.connect(md);r.md=md;
        var types=['audio/webm;codecs=opus','audio/webm','audio/mp4'];var mt=types.filter(function(t){return window.MediaRecorder&&MediaRecorder.isTypeSupported(t)})[0];
        if(mt){r.mime=mt;r.mr=new MediaRecorder(md.stream,{mimeType:mt});r.mr.ondataavailable=function(ev){if(ev.data&&ev.data.size)r.chunks.push(ev.data)};r.mr.start(500)}}catch(err){}
      st.rec=r;var b=$('sgfx-rec');b.textContent='⏹ STOP';b.classList.add('rec');$('sgfx-dl').innerHTML='';
      r.tick=setInterval(function(){$('sgfx-rect').textContent=((performance.now()-r.t0)/1000).toFixed(1)+' s'},200);
      status('Nagrywam wyjście (WAV + WebM)…');
    });
  }
  function stopRec(){
    var r=st.rec;if(!r)return;st.rec=null;clearInterval(r.tick);
    try{st.eng.master.disconnect(r.sp)}catch(e){}try{r.sp.disconnect();r.z.disconnect()}catch(e){}
    var finish=function(){
      var wav=encodeWav(r.L,r.R,st.ctx.sampleRate),stamp=new Date().toISOString().replace(/[:.]/g,'-').slice(0,19);
      var html='<a download="LoopFX-'+stamp+'.wav" href="'+URL.createObjectURL(wav)+'" id="sgfx-dl-wav"><button type="button">⬇ WAV ('+(wav.size/1048576).toFixed(1)+' MB)</button></a>';
      if(r.chunks.length){var ext=/mp4/.test(r.mime)?'m4a':'webm';var wb=new Blob(r.chunks,{type:r.mime});html+=' <a download="LoopFX-'+stamp+'.'+ext+'" href="'+URL.createObjectURL(wb)+'" id="sgfx-dl-webm"><button type="button">⬇ '+ext.toUpperCase()+' ('+(wb.size/1048576).toFixed(1)+' MB)</button></a>'}
      $('sgfx-dl').innerHTML=html;status('Nagranie gotowe — pobierz plik.');
    };
    var b=$('sgfx-rec');b.textContent='⏺ REC';b.classList.remove('rec');
    if(r.mr&&r.mr.state!=='inactive'){r.mr.onstop=finish;try{r.mr.stop()}catch(e){finish()}}else finish();
    try{r.md&&st.eng.master.disconnect(r.md)}catch(e){}
  }

  function startMeter(){
    var c=$('sgfx-meter');if(!c||c._on)return;c._on=1;var x=c.getContext('2d'),a=st.eng.analyser,d=new Uint8Array(a.frequencyBinCount);
    (function fr(){requestAnimationFrame(fr);if(!win.classList.contains('sg-open')||document.hidden)return;
      a.getByteFrequencyData(d);x.fillStyle='#000';x.fillRect(0,0,c.width,c.height);var n=64,w=c.width/n;
      for(var i=0;i<n;i++){var v=d[Math.floor(i*i/n*(d.length/n))]/255;x.fillStyle='hsl('+(20+i*2)+',100%,'+(35+v*30)+'%)';x.fillRect(i*w,c.height*(1-v),w-1,c.height*v)}
      updateEff()})();
  }

  function wire(){
    win.addEventListener('click',function(e){
      var t=e.target.closest('button');if(!t)return;
      var a=t.getAttribute('data-sgfx');
      if(a==='close'){closeWin();return}
      if(a==='fs'){toggleFs();return}
      var lp=t.getAttribute('data-loop');
      if(lp){var l=st.loops.filter(function(x){return x.id===lp})[0];if(l)pick(l);return}
      var br=t.getAttribute('data-bars');
      if(br){win.querySelectorAll('[data-bars]').forEach(function(b){b.classList.toggle('on',b===t)});
        ensureCtx().then(function(en){en.setBars(parseFloat(br))});return}
      var fo=t.getAttribute('data-fxon');
      if(fo){ensureCtx().then(function(en){var on=!en.fx[fo].on;setCardUI(fo,on);en.set(fo,'on',on?1:0)});return}
      if(t.id==='sgfx-play'){ensureCtx().then(function(en){
        if(en.playing){en.stop();status('Stop.')}
        else if(st.cur){pick(st.cur)}
        else{var first=st.loops.filter(function(l){return l.style==='queen'})[0]||st.loops[0];if(first)pick(first);else status('Wybierz pętlę z listy.')}
        setPlayBtn()});return}
      if(t.id==='sgfx-rev'){ensureCtx().then(function(en){var on=!en.reverse;en.setReverse(on);t.classList.toggle('on',on);t.setAttribute('aria-pressed',on?'true':'false')});return}
      if(t.id==='sgfx-reset'){ensureCtx().then(function(en){en.reset();pushUIFromEngine();$('sgfx-preset').value='clean'});return}
      if(t.id==='sgfx-sync'){ensureCtx().then(function(en){var bpm=parseFloat($('sgfx-bpm').value)||128,base=(en.info&&en.info.bpm)||bpm,sp=clamp(bpm/base,0.5,2);
        en.setSpeed(sp);$('sgfx-speed').value=Math.round(Math.log(sp/0.5)/Math.log(4)*1000);$('sgfx-speedv').textContent=sp.toFixed(2)+'×';updateEff()});return}
      if(t.id==='sgfx-rec'){st.rec?stopRec():startRec();return}
    });
    win.addEventListener('input',function(e){
      var t=e.target;
      if(t.id==='sgfx-q'){st.q=t.value;renderList();return}
      if(t.id==='sgfx-speed'){var sp=0.5*Math.pow(4,t.value/1000);if(Math.abs(sp-1)<0.025)sp=1;$('sgfx-speedv').textContent=sp.toFixed(2)+'×';ensureCtx().then(function(en){en.setSpeed(sp)});return}
      if(t.id==='sgfx-semi'){$('sgfx-semiv').textContent=t.value+' st';ensureCtx().then(function(en){en.setSemis(+t.value)});return}
      var id=t.getAttribute('data-fx');
      if(id){var d=FXBY[id],k=t.getAttribute('data-k');
        if(k==='wet'){var w=t.value/1000;$('sgv-'+id+'-wet').textContent=Math.round(w*100)+'%';ensureCtx().then(function(en){en.set(id,'wet',w)})}
        else{var p=d.params.filter(function(q){return q.k===k})[0],v=p.sel?t.value:fromSlider(p,+t.value);if(!p.sel)$('sgv-'+id+'-'+k).textContent=p.fmt(v);ensureCtx().then(function(en){en.set(id,k,v)})}}
    });
    win.addEventListener('change',function(e){
      var t=e.target;
      if(t.id==='sgfx-pack'){st.pack=t.value;renderList();return}
      if(t.id==='sgfx-preset'){var p=PRESETS.filter(function(x){return x.id===t.value})[0];ensureCtx().then(function(en){en.loadPreset(p);pushUIFromEngine();status('Preset: '+p.name)});return}
      if(t.id==='sgfx-bpm'){st.masterBpm=parseFloat(t.value)||128;return}
      var id=t.getAttribute&&t.getAttribute('data-fx');
      if(id&&t.tagName==='SELECT'){ensureCtx().then(function(en){en.set(id,t.getAttribute('data-k'),t.value)})}
    });
  }

  function apply(opts){
    opts=opts||{};
    openWin(opts.pack);
    return ensureCtx().then(function(en){
      if(opts.preset){
        var p=PRESETS.filter(function(x){return x.id===opts.preset})[0];
        if(p){en.loadPreset(p);var s=$('sgfx-preset');if(s)s.value=p.id;pushUIFromEngine();status('Preset: '+p.name)}
      }
      if(opts.reverse){en.setReverse(true);var t=$('sgfx-rev');if(t){t.classList.add('on');t.setAttribute('aria-pressed','true')}}
      if(opts.bpm){var b=$('sgfx-bpm');if(b)b.value=opts.bpm}
    });
  }
  /* entry points */
  function injectButton(){
    if(document.getElementById('sgfx-btn'))return;
    var b=document.createElement('button');b.type='button';b.id='sgfx-btn';b.className='g tool';b.textContent='🎚 Loop FX';b.title='Loop FX — efekty na żywo (#loopfx)';
    var host=document.querySelector('.top .row')||document.querySelector('.top')||document.body;
    host.appendChild(b);
    var card=document.createElement('div');card.className='c';card.id='loopfx';
    card.innerHTML='<h2>🎚 Loop FX · Queen Vibe + Street Set + Berlin Christmas</h2><p class="k">Nowa sekcja: wybierz pętlę z dowolnego pakietu, nałóż filtr LP/HP, delay (sync BPM), reverb, distortion, bitcrusher, flanger, phaser, stutter 1/4–1/32, tape stop, pitch/prędkość i reverse. Nagraj WAV / WebM.</p><div class="row"><button type="button" class="btn" id="sgfx-open2">🎚 Otwórz Loop FX</button><a href="dloop.html#queenVibeFeat"><button type="button" class="g tool">👑 Queen Vibe Pack</button></a></div>';
    var main=document.querySelector('main');var first=main&&main.querySelector('.c');
    if(main&&first&&first.parentNode)first.parentNode.insertBefore(card,first.nextSibling);else document.body.appendChild(card);
    var gear=document.getElementById('gear');
    if(gear)gear.addEventListener('click',function(){closeWin()},true);
  }
  injectButton();
  document.addEventListener('click',function(e){
    var t=e.target.closest&&e.target.closest('#sgfx-btn,#sgfx-open2');if(!t)return;
    if(win&&win.classList.contains('sg-open')){closeWin();return}
    openWin();
  });
  document.addEventListener('keydown',function(e){if((e.key==='Escape'||e.key==='Esc')&&win&&win.classList.contains('sg-open')){closeWin()}},true);
  function checkHash(){if(location.hash==='#loopfx')openWin()}
  window.addEventListener('hashchange',checkHash);
  /* hash deep link: open the window (no audio is started) */
  if(document.readyState==='complete')setTimeout(checkHash,300);else window.addEventListener('load',function(){setTimeout(checkHash,500)});
  return {open:function(id){openWin(id)},close:closeWin,apply:apply,state:st};
}

window.SGLoopFX={version:VERSION,FXDEFS:FXDEFS,PRESETS:PRESETS,makeEngine:makeEngine,renderOffline:renderOffline,loadManifest:loadManifest,encodeWav:encodeWav,STUT_DIVS:STUT_DIVS,DIVS:DIVS};
function boot(){try{var u=UI();window.SGLoopFX.ui=u;window.SGLoopFX.openPack=function(id){u.open(id)}}catch(e){console.warn('SGLoopFX UI',e)}}
if(document.body)boot();else document.addEventListener('DOMContentLoaded',boot);
})();
