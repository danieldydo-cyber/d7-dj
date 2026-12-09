/* Super G · Generator Set DJ (DaX) — builds a 10/20/30/60 min DJ set from the pack loops: intro / build / drop / break / outro,
   BPM ramp, bar-synced crossfades, FX transitions driven by the Loop FX engine nodes (HP/LP filter, reverb, delay, flanger),
   tracklist, live play, WAV (offline, parts) and live WebM/WAV recording. Free, no paid AI, no third-party audio.
   Window rules: one window at a time, ✕ ⛶ Esc. Never autoplays. Exposes window.SGSetDJ (plan + render API, used by tests). */
(function(){
'use strict';
var VERSION='1.0.0',SAMPLES='dloop/samples/';
var clamp=function(v,a,b){return Math.max(a,Math.min(b,v))};
function rngMaker(seed){var a=(seed>>>0)||1;return function(){a|=0;a=a+0x6D2B79F5|0;var t=Math.imul(a^a>>>15,1|a);t=t+Math.imul(t^t>>>7,61|t)^t;return((t^t>>>14)>>>0)/4294967296}}
function fmtT(s){s=Math.max(0,Math.round(s));var m=Math.floor(s/60),x=s%60;return m+':'+('0'+x).slice(-2)}

/* ---------------- roles ---------------- */
var PACKNAMES={genius:'🧠 Genius Special Best Sound',queen:'👑 Queen Vibe',neon:'🌆 Neon Wave',moje:'🎧 DaX Moje Sample',polrap:'🎤 Polski Rap Legenda',street:'🚦 Street Set',xmas:'🎄 Berlin Christmas Techno',dax:'DJ DaX',techno:'Techno',trance:'Trance',house:'House',jungle:'Jungle',hiphop:'Hip-hop',trap:'Trap',krakow:'Kraków',dark:'Dark / Hood',birthday:'Birthday'};
var ROLEGAIN={kick:.78,full:.66,bass:.6,hat:.42,perc:.42,mel:.5,pad:.46,fx:.42};
function roleOf(l){
  var n=((l.name||'')+' '+(l.id||'')).toLowerCase();
  if(l.style==='moje'||/moje/.test(n))return 'full';
  if(/riser|sweep|impact|fx_|noise/.test(n))return 'fx';
  if(/full|groove|drums|drive|warehouse|bounce|court|special\b|royal berlin|berlin royal/.test(n)&&!/kick stack|hats|bass/.test(n))return 'full';
  if(/kick/.test(n))return 'kick';
  if(/bass|808|sub |sub_|rumble|acid|pump/.test(n))return 'bass';
  if(/hat|shaker|rolling/.test(n))return 'hat';
  if(/perc|snare|clap|tom|roll\b|ritual/.test(n))return 'perc';
  if(/pad|drone|cosmic|choir|ice|silk/.test(n))return 'pad';
  if(/pluck|arp|stab|bell|lead|hook|chime|melod|keys|carol|jingle|glow/.test(n))return 'mel';
  return 'full';
}

/* ---------------- plan ---------------- */
function planSet(o){
  var loops=o.loops||[],styles=o.styles&&o.styles.length?o.styles:['genius'],seed=o.seed==null?1:o.seed,rnd=rngMaker(seed*7919+13);
  var minutes=clamp(+o.minutes||10,1,120),bmin=clamp(+o.bpmMin||120,80,180),bmax=clamp(+o.bpmMax||130,80,180);if(bmax<bmin){var t=bmin;bmin=bmax;bmax=t}
  var lo=o.rateLo||0.86,hi=o.rateHi||1.17;
  var pool=loops.filter(function(l){return styles.indexOf(l.style)>=0&&l.bpm>0&&(l.duration||1)>0.3}).map(function(l){var c=Object.assign({},l);c.role=roleOf(l);return c});
  if(!pool.length)throw new Error('Brak pętli w wybranych stylach');
  var avg=(bmin+bmax)/2,totalBars=minutes*60*avg/240;
  var nCyc=Math.max(1,Math.round((totalBars-32)/56));
  /* tempo per cycle: ramp up over first ~75%, hold */
  var bpms=[];for(var c=0;c<nCyc;c++){var f=nCyc===1?0.5:Math.min(1,c/Math.max(1,(nCyc-1)*0.75));bpms.push(Math.round((bmin+(bmax-bmin)*f)*2)/2)}
  function rateOk(l,b){var r=b/l.bpm;return r>=lo&&r<=hi}
  var recent={};
  function choose(role,bpm,order,avoid){
    for(var k=0;k<order.length;k++){
      var cand=pool.filter(function(l){return l.style===order[k]&&l.role===role&&rateOk(l,bpm)});
      if(cand.length){var fresh=cand.filter(function(l){return !(avoid&&avoid[l.id])&&!(recent[l.id]>=0&&cycNow-recent[l.id]<2)});var arr=fresh.length?fresh:cand;return arr[Math.floor(rnd()*arr.length)]}
    }
    return null;
  }
  var cycNow=0,sections=[],cycles=[];
  function recipe(type,cy,bpm,L){
    /* L = layer pick by role; returns layers: {loop,from,to,fi,fo,gain,role} (bars relative to section start) */
    var out=[],bars;
    function add(role,from,to,fi,fo,gmul){var l=L[role];if(!l)return;out.push({loop:l,role:role,from:from,to:to,fi:fi,fo:fo,gain:(ROLEGAIN[role]||.5)*(gmul||1)})}
    var kick=L.kick||L.full;
    function addKick(from,to,fi,fo,gm){var l=L.kick||L.full;if(!l)return;out.push({loop:l,role:L.kick?'kick':'full',from:from,to:to,fi:fi,fo:fo,gain:(ROLEGAIN[L.kick?'kick':'full'])*(gm||1)})}
    if(type==='intro'){addKick(0,16,0.5,0,1);add('hat',4,16,2,0);add('perc',8,16,1,0);add('pad',8,16,2,0,.8);if(!L.kick&&!L.hat){add('mel',8,16,2,0,.8)}}
    else if(type==='build'){addKick(0,8,0,0);add('hat',0,8,0.5,0);add('perc',0,8,0.5,0);add('bass',2,8,1,0,.85);add('mel',4,8,1,0,.8);add('fx',0,8,2,0)}
    else if(type==='drop'){addKick(0,'end',0,0);add('bass',0,'end',0,0);add('hat',0,'end',0,0);add('perc',0,'end',0,0);add('mel',0,'end',0,0);if(cy%2===1){add('pad',8,'end',1,0,.7)}}
    else if(type==='break'){add('pad',0,'end',1,0);add('mel',0,'end',0.5,0,.9);add('hat',4,'end',1,0,.6);if(!L.pad&&!L.mel)addKick(0,'end',0,0,.5)}
    else if(type==='outro'){addKick(0,16,0,6);add('hat',0,16,0,6);add('pad',0,16,1,2,.8);add('mel',0,8,0,4,.6)}
    return out;
  }
  function pickLayers(cy,bpm,theme){
    var order=[theme].concat(styles.filter(function(s){return s!==theme}));
    var L={},avoid={};
    ['kick','bass','hat','perc','mel','pad','fx','full'].forEach(function(r){
      var l=choose(r,bpm,r==='kick'||r==='full'?order:order,avoid);if(l){L[r]=l;avoid[l.id]=1;recent[l.id]=cy}
    });
    if(L.full&&!L.kick&&!L.bass&&!L.hat&&!L.perc){ /* full-mix-only packs (e.g. own MP3): stack 2 more different loops as hook + pad */
      var fl=pool.filter(function(l){return l.role==='full'&&!avoid[l.id]&&rateOk(l,bpm)});
      if(fl.length){var m=fl[Math.floor(rnd()*fl.length)];L.mel=m;avoid[m.id]=1;fl=fl.filter(function(x){return x!==m});if(fl.length){L.pad=fl[Math.floor(rnd()*fl.length)]}}
    }
    if(!L.kick&&!L.full){ /* widen rate window as a last resort */
      var any=pool.filter(function(l){return l.role==='kick'||l.role==='full'});
      if(!any.length)any=pool.slice();
      var best=any.slice().sort(function(a,b){return Math.abs(b.bpm-bpm)-Math.abs(a.bpm-bpm)}).pop();L.full=best;
    }
    return L;
  }
  var tcur=0,secs=[],tIdx=0;
  function pushSec(type,bars,cy,bpm,L){var dur=bars*240/bpm;secs.push({type:type,bars:bars,cycle:cy,bpm:bpm,start:tcur,end:tcur+dur,dur:dur,L:L});tcur+=dur}
  var themeIdx=Math.floor(rnd()*styles.length);
  var Lintro=(function(){cycNow=0;return pickLayers(0,bpms[0],styles[themeIdx%styles.length])})();
  pushSec('intro',16,0,bpms[0],Lintro);
  var extra=0;
  /* extra bars to land near the requested length (added to the last drop, multiples of 4) */
  var est=16+nCyc*56+16;extra=Math.round((totalBars-est)/4)*4;
  for(var cy=0;cy<nCyc;cy++){
    cycNow=cy;var bpm=bpms[cy],theme=styles[(themeIdx+cy)%styles.length],L=pickLayers(cy,bpm,theme);
    var L2=pickLayers(cy,bpm,theme);
    /* drop 2 reuses drums/bass of drop 1 but changes the hook/pad */
    L2.kick=L.kick;L2.full=L.full;L2.bass=L.bass;L2.hat=L.hat;
    cycles.push({cycle:cy,bpm:bpm,theme:theme,L:L,L2:L2,start:tcur});
    pushSec('build',8,cy,bpm,L);pushSec('drop',16,cy,bpm,L);pushSec('break',8,cy,bpm,L2);pushSec('build',8,cy,bpm,L2);
    var lastc=cy===nCyc-1;pushSec('drop',16+(lastc?Math.max(-8,extra):0),cy,bpm,L2);
  }
  var lastB=bpms[nCyc-1];cycNow=nCyc;pushSec('outro',16,nCyc-1,lastB,pickLayers(nCyc-1,lastB,styles[(themeIdx+nCyc-1)%styles.length]));
  /* expand recipes into absolute layers, crossfade tails, tempo ramps */
  var layers=[];
  secs.forEach(function(s,i){
    var bar=240/s.bpm,next=secs[i+1],rec=recipe(s.type,s.cycle,s.bpm,s.L);
    s.layers=[];
    rec.forEach(function(r){
      var from=r.from,to=r.to==='end'?s.bars:Math.min(r.to,s.bars);if(to<=from)return;
      var rate=s.bpm/r.loop.bpm,t0=s.start+from*bar,t1=s.start+to*bar,tail=0,nextRate=rate,rampA=0,rampB=0;
      if(to===s.bars&&next&&next.type!=='drop'&&next.type!=='break'){tail=Math.min(2,next.bars)*240/next.bpm;nextRate=next.bpm/r.loop.bpm;rampA=t1;rampB=t1+tail}
      else if(to===s.bars&&next&&next.type==='break'){tail=0.5*240/next.bpm}
      var fiS=Math.max(0.004,r.fi*bar),foS=r.fo>0?r.fo*bar:(tail>0?tail:0.006);
      var Ly={id:r.loop.id,role:r.role,loop:r.loop,section:i,t0:t0,t1:t1+tail,rate:rate,rate2:nextRate,rampA:rampA,rampB:rampB,gain:r.gain,
              gainPts:[[t0,0],[t0+fiS,r.gain],[Math.max(t0+fiS,t1+tail-foS),r.gain],[t1+tail,0]]};
      s.layers.push(Ly);layers.push(Ly);
    });
  });
  /* FX automation points (in set seconds) on the Loop FX engine nodes */
  var fx=[];
  secs.forEach(function(s,i){
    var bar=240/s.bpm,beat=60/s.bpm,t=s.start,e=s.end;
    fx.push({k:'dly',t:t,v:beat*0.75});
    if(s.type==='build'){
      fx.push({k:'hpOn',t:t,v:1});
      var f=[[0,30],[0.4,260],[0.7,1100],[0.95,4200]];f.forEach(function(p){fx.push({k:'hpf',t:t+p[0]*s.dur,v:p[1],ramp:1})});
      fx.push({k:'revW',t:e-2*bar,v:0,ramp:0});fx.push({k:'revW',t:e-0.25*beat,v:0.38,ramp:1});
      fx.push({k:'flgW',t:e-2*bar,v:0,ramp:0});fx.push({k:'flgW',t:e-0.25*beat,v:0.55,ramp:1});
      fx.push({k:'gap',t:e-0.5*beat,v:0.12});fx.push({k:'gap',t:e,v:1});
    }else if(s.type==='drop'){
      fx.push({k:'hpf',t:t,v:20});fx.push({k:'hpOn',t:t+0.02,v:0});
      fx.push({k:'revW',t:t,v:0.38,ramp:0});fx.push({k:'revW',t:t+3*beat,v:0,ramp:1});
      fx.push({k:'flgW',t:t,v:0.55,ramp:0});fx.push({k:'flgW',t:t+2*beat,v:0,ramp:1});
    }else if(s.type==='break'){
      fx.push({k:'lpOn',t:t,v:1});fx.push({k:'lpf',t:t,v:18000,ramp:0});fx.push({k:'lpf',t:t+bar,v:1500,ramp:1});fx.push({k:'lpf',t:e-2*bar,v:1700,ramp:0});fx.push({k:'lpf',t:e,v:18000,ramp:1});fx.push({k:'lpOn',t:e+0.05,v:0});
      fx.push({k:'revW',t:t,v:0.0,ramp:0});fx.push({k:'revW',t:t+bar,v:0.42,ramp:1});fx.push({k:'dlyW',t:t,v:0,ramp:0});fx.push({k:'dlyW',t:t+bar,v:0.3,ramp:1});fx.push({k:'dlyW',t:e,v:0,ramp:1});
    }else if(s.type==='intro'){
      fx.push({k:'lpOn',t:t,v:1});fx.push({k:'lpf',t:t,v:1400,ramp:0});fx.push({k:'lpf',t:t+8*bar,v:18000,ramp:1});fx.push({k:'lpOn',t:t+8*bar+0.05,v:0});
    }else if(s.type==='outro'){
      fx.push({k:'lpOn',t:e-12*bar,v:1});fx.push({k:'lpf',t:e-12*bar,v:18000,ramp:0});fx.push({k:'lpf',t:e-0.1,v:450,ramp:1});
      fx.push({k:'revW',t:e-8*bar,v:0.05,ramp:0});fx.push({k:'revW',t:e-0.1,v:0.3,ramp:1});
    }
  });
  /* tracklist */
  var track=[],names=function(L){return ['kick','full','bass','mel','pad'].map(function(r){return L[r]?L[r].name.replace(/^DJ DaX /,'').replace(/^DaX Moje Sample /,''):null}).filter(function(x,i,a){return x&&a.indexOf(x)===i}).slice(0,3).join(' + ')};
  secs.forEach(function(s,i){
    var lab={intro:'INTRO',build:'BUILD',drop:'DROP',break:'BREAK',outro:'OUTRO'}[s.type];
    var nm=[];['kick','full','bass','mel','pad','perc','hat','fx'].forEach(function(r){s.layers.forEach(function(ly){if(ly.role===r){var n=ly.loop.name.replace(/^DJ DaX /,'').replace(/^DaX Moje Sample /,'');if(nm.indexOf(n)<0)nm.push(n)}})});
    track.push({t:s.start,type:s.type,label:lab,bpm:s.bpm,bars:s.bars,text:nm.slice(0,3).join(' + ')+(nm.length>3?' +'+(nm.length-3):''),cycle:s.cycle,idx:i});
  });
  var total=secs[secs.length-1].end+3;
  var used={};layers.forEach(function(l){used[l.id]=l.loop});
  return {seed:seed,minutes:minutes,bpmMin:bmin,bpmMax:bmax,styles:styles,sections:secs,layers:layers,fx:fx,tracklist:track,total:total,nominal:secs[secs.length-1].end,bpms:bpms,cycles:nCyc,used:Object.keys(used).map(function(k){return used[k]})};
}

/* ---------------- audio graph (live + offline) ---------------- */
function buildGraph(ctx,plan,getBuf,o){
  /* o: {base, w0, w1, engine?} -> {nodes, E, stopAll()} ; getBuf is sync (preloaded) */
  var base=o.base||0,w0=o.w0||0,w1=o.w1==null?plan.total:o.w1;
  var E=window.SGLoopFX.makeEngine(ctx);
  try{E.master.disconnect()}catch(e){}
  var comp=ctx.createDynamicsCompressor();comp.threshold.value=-16;comp.knee.value=14;comp.ratio.value=5;comp.attack.value=0.008;comp.release.value=0.14;
  var sat=ctx.createWaveShaper();(function(){var c=new Float32Array(4097);for(var i=0;i<4097;i++){var x=(i/2048)-1;c[i]=Math.tanh(x*1.15)/Math.tanh(1.15)}sat.curve=c})();sat.oversample='2x';
  var trim=ctx.createGain();trim.gain.value=0.9;
  E.master.connect(comp);comp.connect(sat);sat.connect(trim);trim.connect(ctx.sgOut||ctx.destination);
  var N=E.nodes,T=function(t){return base+(t-w0)};
  /* initial FX state: all off */
  N.hp.dry.gain.value=1;N.hp.wet.gain.value=0;N.lp.dry.gain.value=1;N.lp.wet.gain.value=0;
  N.hpf.frequency.value=20;N.hpf.Q.value=1.2;N.lpf.frequency.value=18000;N.lpf.Q.value=1.4;
  N.rev.wet.gain.value=0;N.dly.wet.gain.value=0;N.flg.wet.gain.value=0;N.dfb.gain.value=0.38;N.cv.buffer=E._makeIR(1.8);
  E.tapeG.gain.value=1;
  var nodes=[],srcs=[];
  /* automation helper */
  function Auto(param,v0){this.p=param;this.v0=v0;this.ev=[]}
  Auto.prototype.add=function(t,v,ramp){this.ev.push({t:t,v:v,r:!!ramp})};
  Auto.prototype.valueAt=function(x){var cur=this.v0,ct=-Infinity;for(var i=0;i<this.ev.length;i++){var e=this.ev[i];if(e.t<=x){cur=e.v;ct=e.t}else{if(e.r&&ct>-Infinity&&e.t>ct)cur=cur+(e.v-cur)*(x-ct)/(e.t-ct);break}}return cur};
  Auto.prototype.flush=function(){
    this.ev.sort(function(a,b){return a.t-b.t});var p=this.p;
    p.cancelScheduledValues(0);p.setValueAtTime(this.valueAt(w0),Math.max(0,base));
    for(var i=0;i<this.ev.length;i++){var e=this.ev[i];if(e.t<=w0||e.t>w1+1)continue;var tt=T(e.t);if(e.r)p.linearRampToValueAtTime(e.v,tt);else p.setValueAtTime(e.v,tt)}
  };
  var A={hpf:new Auto(N.hpf.frequency,20),lpf:new Auto(N.lpf.frequency,18000),hpOnW:new Auto(N.hp.wet.gain,0),hpOnD:new Auto(N.hp.dry.gain,1),lpOnW:new Auto(N.lp.wet.gain,0),lpOnD:new Auto(N.lp.dry.gain,1),
    rev:new Auto(N.rev.wet.gain,0),dlyW:new Auto(N.dly.wet.gain,0),dlyT:new Auto(N.dd.delayTime,0.35),flg:new Auto(N.flg.wet.gain,0),gap:new Auto(E.tapeG.gain,1)};
  plan.fx.forEach(function(f){
    if(f.k==='hpf')A.hpf.add(f.t,f.v,f.ramp);else if(f.k==='lpf')A.lpf.add(f.t,f.v,f.ramp);
    else if(f.k==='hpOn'){A.hpOnW.add(f.t,f.v);A.hpOnD.add(f.t,1-f.v)}
    else if(f.k==='lpOn'){A.lpOnW.add(f.t,f.v);A.lpOnD.add(f.t,1-f.v)}
    else if(f.k==='revW')A.rev.add(f.t,f.v,f.ramp);else if(f.k==='dlyW')A.dlyW.add(f.t,f.v,f.ramp);else if(f.k==='dly')A.dlyT.add(f.t,clamp(f.v,0.05,3.5));
    else if(f.k==='flgW')A.flg.add(f.t,f.v,f.ramp);else if(f.k==='gap')A.gap.add(f.t,f.v);
  });
  Object.keys(A).forEach(function(k){A[k].flush()});
  /* position helper: buffer seconds consumed since layer start at set time x */
  function posAt(L,x){
    var d=x-L.t0;if(d<=0)return 0;
    if(!L.rampB||x<=L.rampA)return d*L.rate;
    var pre=(L.rampA-L.t0)*L.rate,dr=L.rampB-L.rampA,xx=Math.min(x,L.rampB)-L.rampA;
    var p=pre+L.rate*xx+(L.rate2-L.rate)*xx*xx/(2*dr);
    if(x>L.rampB)p+=(x-L.rampB)*L.rate2;return p;
  }
  function rateAt(L,x){if(!L.rampB||x<=L.rampA)return L.rate;if(x>=L.rampB)return L.rate2;return L.rate+(L.rate2-L.rate)*(x-L.rampA)/(L.rampB-L.rampA)}
  var count=0;
  plan.layers.forEach(function(L){
    if(L.t1<=w0||L.t0>=w1)return;
    var buf=getBuf(L.loop);if(!buf)return;
    var Lb=Math.min(buf.duration,(L.loop.bars||4)*240/L.loop.bpm);
    var s=ctx.createBufferSource();s.buffer=buf;s.loop=true;s.loopStart=0;s.loopEnd=Lb;
    var g=ctx.createGain(),startSet=Math.max(L.t0,w0),off=posAt(L,startSet)%Lb;
    s.playbackRate.value=rateAt(L,startSet);
    if(L.rampB&&L.rampB>startSet){var rp=s.playbackRate;rp.setValueAtTime(rateAt(L,startSet),T(startSet));if(L.rampA>startSet)rp.setValueAtTime(L.rate,T(L.rampA));rp.linearRampToValueAtTime(L.rate2,T(L.rampB))}
    var ga=g.gain,pts=L.gainPts;
    var a=new Auto(ga,0);pts.forEach(function(p,i){a.add(p[0],p[1],i>0)});a.flush();
    s.connect(g);g.connect(E.tapeG);
    s.start(T(startSet),off);try{s.stop(T(Math.min(L.t1,w1+0.5)))}catch(e){}
    nodes.push(g);srcs.push(s);count++;
  });
  return {E:E,count:count,nodes:nodes,srcs:srcs,trim:trim,comp:comp,sat:sat,stopAll:function(){srcs.forEach(function(s){try{s.stop()}catch(e){}});setTimeout(function(){try{E.dispose()}catch(e){}[trim,comp,sat].forEach(function(n){try{n.disconnect()}catch(e){}});nodes.forEach(function(n){try{n.disconnect()}catch(e){}})},300)}};
}

/* ---------------- loading / rendering ---------------- */
var cache={};
function decoder(){var oc=new (window.OfflineAudioContext||window.webkitOfflineAudioContext)(2,1,44100);return oc}
function fetchBuf(l,ctxDec){
  if(cache[l.id])return Promise.resolve(cache[l.id]);
  return fetch(SAMPLES+l.file).then(function(r){if(!r.ok)throw new Error('HTTP '+r.status+' '+l.file);return r.arrayBuffer()})
    .then(function(ab){var c=ctxDec||decoder();return new Promise(function(res,rej){c.decodeAudioData(ab,res,rej)})}).then(function(b){cache[l.id]=b;return b});
}
function preload(plan,ctxDec,onProg){
  var list=plan.used.slice(),done=0,i=0,n=list.length;
  return new Promise(function(res,rej){
    if(!n)return res();
    var run=0,failed=null;function next(){
      while(run<4&&i<n){(function(l){run++;fetchBuf(l,ctxDec).then(function(){done++;onProg&&onProg(done,n)},function(e){failed=failed||e}).then(function(){run--;if(failed&&run===0)rej(failed);else if(done>=n)res();else next()})})(list[i++])}
      if(failed&&run===0)rej(failed)}
    next();
  });
}
function renderChunk(plan,w0,w1,sr,pre){
  sr=sr||44100;pre=w0>0?(pre==null?3:pre):0;
  var len=Math.ceil((w1-w0+pre)*sr),OC=window.OfflineAudioContext||window.webkitOfflineAudioContext,oc=new OC(2,len,sr);
  var gr=buildGraph(oc,plan,function(l){return cache[l.id]},{base:0,w0:w0-pre,w1:w1});
  return oc.startRendering().then(function(r){
    var skip=Math.round(pre*sr),n=r.length-skip,L=r.getChannelData(0),R=r.getChannelData(1),o=new Int16Array(n*2),peak=0,clipped=0,sumsq=0;
    for(var i=0;i<n;i++){var a=L[skip+i],b=R[skip+i],pa=Math.abs(a),pb=Math.abs(b);if(pa>peak)peak=pa;if(pb>peak)peak=pb;if(pa>=0.999||pb>=0.999)clipped++;sumsq+=a*a+b*b;
      a=clamp(a,-1,1);b=clamp(b,-1,1);o[2*i]=a<0?a*32768:a*32767;o[2*i+1]=b<0?b*32768:b*32767}
    return {pcm:o,frames:n,peak:peak,clipped:clipped,rms:Math.sqrt(sumsq/(2*n)),layers:gr.count};
  });
}
function wavHeader(frames,sr){var buf=new ArrayBuffer(44),v=new DataView(buf);function ws(o,s){for(var i=0;i<s.length;i++)v.setUint8(o+i,s.charCodeAt(i))}
  ws(0,'RIFF');v.setUint32(4,36+frames*4,true);ws(8,'WAVE');ws(12,'fmt ');v.setUint32(16,16,true);v.setUint16(20,1,true);v.setUint16(22,2,true);v.setUint32(24,sr,true);v.setUint32(28,sr*4,true);v.setUint16(32,4,true);v.setUint16(34,16,true);ws(36,'data');v.setUint32(40,frames*4,true);return buf}
/* offline export: returns array of {blob,name,sec,stats} (parts of partSec) */
function exportWav(plan,opts){
  opts=opts||{};var sr=opts.sr||44100,partSec=opts.partSec||600,chunk=opts.chunk||30,total=plan.total,parts=[],cancel=opts.cancel||{};
  var nParts=Math.ceil(total/partSec),pi=0;
  function doPart(){
    if(pi>=nParts)return Promise.resolve(parts);
    var p0=pi*partSec,p1=Math.min(total,p0+partSec),pcms=[],frames=0,stat={peak:0,clipped:0,sumsq:0,n:0},w=p0;
    function doChunk(){
      if(cancel.on)return Promise.reject(new Error('Anulowano'));
      if(w>=p1)return Promise.resolve();
      var w1=Math.min(p1,w+chunk);
      return renderChunk(plan,w,w1,sr,3).then(function(r){pcms.push(r.pcm);frames+=r.frames;stat.peak=Math.max(stat.peak,r.peak);stat.clipped+=r.clipped;stat.sumsq+=r.rms*r.rms*r.frames;stat.n+=r.frames;
        w=w1;opts.onProg&&opts.onProg(w,total,pi+1,nParts);return doChunk()});
    }
    return doChunk().then(function(){
      var blob=new Blob([wavHeader(frames,sr)].concat(pcms),{type:'audio/wav'});
      parts.push({blob:blob,sec:frames/sr,stats:{peak:stat.peak,clipped:stat.clipped,rms:Math.sqrt(stat.sumsq/Math.max(1,stat.n))},part:pi+1,of:nParts,frames:frames});
      pi++;return doPart()});
  }
  return doPart();
}

/* ---------------- UI ---------------- */
var CSS=[
'#sgset-btn{white-space:nowrap}',
'#sgset-win{display:none;position:fixed;inset:0;z-index:71;overflow:auto;padding:12px;color:#f1e3df;font:14px/1.4 "Segoe UI",system-ui,sans-serif;background:#0b0502 url(img/genius-special-cover.webp) center/cover fixed no-repeat}',
'#sgset-win:before{content:"";position:fixed;inset:0;background:linear-gradient(180deg,#0b0502e6,#1a0b02cc 40%,#0b0502f0);pointer-events:none}',
'#sgset-win.sg-open{display:block}',
'#sgset-win .in{position:relative;max-width:1100px;margin:0 auto;background:#140a0ccc;border:1px solid #ffc400;border-radius:14px;padding:14px;box-shadow:0 0 30px #ffc40044;backdrop-filter:blur(3px)}',
'#sgset-win.sg-fs .in{max-width:none;min-height:100%;border-radius:0}',
'#sgset-win .bar{display:flex;gap:6px;align-items:center;margin:0 0 8px}#sgset-win .bar h2{margin:0;flex:1;font-size:15px;letter-spacing:2px;color:#ffc400;text-transform:uppercase}',
'#sgset-win button,#sgset-win select,#sgset-win input[type=number]{font:inherit;background:#24100f;color:#f1e3df;border:1px solid #5a2a16;border-radius:9px;padding:7px 10px;cursor:pointer}',
'#sgset-win button.on{border-color:#ffc400;box-shadow:0 0 10px #ffc40077;background:#3a2408}#sgset-win button.go{background:#c51622;border-color:#ff4d00;font-weight:800}',
'#sgset-win .row{display:flex;gap:6px;flex-wrap:wrap;align-items:center;margin:7px 0}#sgset-win .k{opacity:.7;font-size:12px}',
'#sgset-styles{display:grid;grid-template-columns:repeat(auto-fill,minmax(210px,1fr));gap:4px;max-height:150px;overflow:auto;border:1px solid #4a2a14;border-radius:10px;padding:6px;background:#0a0506aa}',
'#sgset-styles label{font-size:12px;display:flex;gap:5px;align-items:center}',
'#sgset-track{max-height:300px;overflow:auto;border:1px solid #4a2a14;border-radius:10px;background:#0a0506cc;font:12px/1.5 ui-monospace,Menlo,monospace}',
'#sgset-track div{padding:2px 8px;display:flex;gap:8px}#sgset-track div.cur{background:#5a2a0a;color:#ffe08a}#sgset-track b{width:44px;color:#ffc400}#sgset-track i{width:60px;font-style:normal;color:#ff8a65}#sgset-track span.t{opacity:.75;flex:1}',
'#sgset-prog{width:100%;height:10px;appearance:none;accent-color:#ffc400}',
'#sgset-status{font-size:12px;color:#9fffc8;min-height:18px}',
'@media(max-width:600px){#sgset-win{padding:6px}#sgset-win .in{padding:9px}}'
].join('');

function UI(){
  var $=function(i){return document.getElementById(i)};
  var st={loops:null,styles:{},minutes:10,seed:1,plan:null,live:null,rec:null,cancel:{on:false},sel:['genius']};
  var win=null;
  function status(s,bad){var e=$('sgset-status');if(e){e.textContent=s;e.style.color=bad?'#ff8a80':'#9fffc8'}}
  function build(){
    if(win)return;
    var s=document.createElement('style');s.textContent=CSS;document.head.appendChild(s);
    win=document.createElement('div');win.id='sgset-win';win.setAttribute('role','dialog');win.setAttribute('aria-label','Generator Set DJ');
    win.innerHTML='<div class="in"><div class="bar"><h2>🎛 Generator Set DJ · DaX</h2><button type="button" data-set="fs" title="Pełny ekran (⛶)">⛶</button><button type="button" data-set="close" title="Zamknij (✕ / Esc)">✕</button></div>'+
     '<div class="k">Zbuduj cały set (intro → build → drop → break → outro) z pętli paczek: przejścia zsynchronizowane do taktu, filtry/reverb/delay/flanger z silnika Loop FX, lista utworów, eksport WAV i nagrywanie LIVE. Własna synteza i Twoje MP3 — bez płatnego AI. Nic nie gra samo.</div>'+
     '<div class="row"><span class="k">Długość:</span>'+[10,20,30,60].map(function(m){return '<button type="button" data-min="'+m+'"'+(m===10?' class="on"':'')+'>'+m+' min</button>'}).join('')+
       '<span class="k" style="margin-left:8px">BPM od</span><input type="number" id="sgset-b0" min="90" max="170" value="120" style="width:64px"><span class="k">do</span><input type="number" id="sgset-b1" min="90" max="170" value="130" style="width:64px">'+
       '<button type="button" id="sgset-dice" title="Nowy układ (inny seed)">🎲 Nowy układ</button><span class="k" id="sgset-seed"></span></div>'+
     '<div class="k">Style / paczki (domyślnie Genius Special Best Sound):</div><div id="sgset-styles"></div>'+
     '<div class="row"><button type="button" id="sgset-gen" class="go">⚙ Zbuduj set</button><button type="button" id="sgset-play" disabled>▶ Play</button><button type="button" id="sgset-stop" disabled>■ Stop</button>'+
       '<span id="sgset-time" class="k" style="min-width:110px"></span><input type="range" id="sgset-prog" min="0" max="1000" value="0" disabled aria-label="Postęp setu"></div>'+
     '<div id="sgset-info" class="k"></div><div id="sgset-track" role="list" aria-label="Lista utworów"></div>'+
     '<div class="row"><button type="button" id="sgset-wav" disabled>⬇ Eksport WAV (offline, części po 10 min)</button><button type="button" id="sgset-cancel" style="display:none">✖ Anuluj</button>'+
       '<button type="button" id="sgset-live" disabled>⏺ Nagraj set na żywo (WebM + WAV)</button><button type="button" id="sgset-rec">🔴 Nagrywaj LIVE (panel + mikrofon)</button><button type="button" id="sgset-txt" disabled>📋 Tracklista .txt</button><button type="button" data-set="sun">☀️ Wizualizacja Słońce Księżyc Jeleń</button></div>'+
     '<div class="row" id="sgset-dl"></div><div id="sgset-status"></div>'+
     '<div class="k">Eksport offline renderuje set w kawałkach po 30 s (z 3-s pre-rollem efektów) i składa WAV 16-bit 44,1 kHz; dłuższe sety dzielą się na części po 10 min. Przy 60 min najlepiej nagrać na żywo do WebM. Radio z internetu nie wchodzi do setu ani do nagrania (blokada przeglądarki).</div></div>';
    document.body.appendChild(win);wire();
  }
  function loadLoops(){
    if(st.loops)return Promise.resolve(st.loops);
    return window.SGLoopFX.loadManifest().then(function(m){
      st.loops=(m.loops||[]).map(function(l){return {id:l.id,name:l.name||l.id,file:l.file,bpm:l.bpm||128,bars:l.bars||4,style:l.style||'dax',duration:l.duration,key:l.key||''}});
      var cnt={};st.loops.forEach(function(l){cnt[l.style]=(cnt[l.style]||0)+1});st.styles=cnt;renderStyles();return st.loops});
  }
  function renderStyles(){
    var order=['genius','queen','neon','moje','polrap','street','xmas'].concat(Object.keys(st.styles).filter(function(k){return ['genius','queen','neon','moje','polrap','street','xmas'].indexOf(k)<0}));
    $('sgset-styles').innerHTML=order.filter(function(k){return st.styles[k]}).map(function(k){return '<label><input type="checkbox" data-style="'+k+'"'+(st.sel.indexOf(k)>=0?' checked':'')+'> '+(PACKNAMES[k]||k)+' ('+st.styles[k]+')</label>'}).join('');
  }
  function readOpts(){
    var sel=[].slice.call(win.querySelectorAll('[data-style]:checked')).map(function(c){return c.getAttribute('data-style')});
    if(!sel.length)sel=['genius'];st.sel=sel;
    return {minutes:st.minutes,bpmMin:+$('sgset-b0').value||120,bpmMax:+$('sgset-b1').value||130,styles:sel,seed:st.seed,loops:st.loops};
  }
  function genPlan(){
    return loadLoops().then(function(){
      var p=planSet(readOpts());st.plan=p;showPlan();return p});
  }
  function showPlan(){
    var p=st.plan;if(!p)return;
    $('sgset-seed').textContent='seed '+st.seed;
    $('sgset-info').textContent='Set '+fmtT(p.nominal)+' · '+p.sections.length+' sekcji · '+p.cycles+' cykli · BPM '+p.bpms[0]+'→'+p.bpms[p.bpms.length-1]+' · '+p.used.length+' pętli · style: '+p.styles.join(', ');
    $('sgset-track').innerHTML=p.tracklist.map(function(t,i){return '<div data-i="'+i+'" role="listitem"><b>'+fmtT(t.t)+'</b><i>'+t.label+'</i><span class="t">'+t.bpm+' BPM · '+t.bars+'t · '+t.text+'</span></div>'}).join('');
    ['sgset-play','sgset-wav','sgset-live','sgset-txt'].forEach(function(i){$(i).disabled=false});
    $('sgset-dl').innerHTML='';
  }
  function setBtns(playing){$('sgset-play').disabled=playing||!st.plan;$('sgset-stop').disabled=!playing}
  function stopPlay(){
    var L=st.live;if(!L)return;st.live=null;clearInterval(L.tick);try{L.gr.stopAll()}catch(e){}
    setBtns(false);$('sgset-prog').value=0;$('sgset-time').textContent='';status('Stop.');
    if(L.autoRec&&window.SGBus&&SGBus.isRecording())SGBus.recStop();
  }
  function play(autoRec){
    if(!st.plan)return Promise.resolve();
    stopPlay();var plan=st.plan;
    status('Ładuję pętle…');
    var ctx=SGBus.ctx();
    document.querySelectorAll('audio').forEach(function(a){if(!a.paused)a.pause()});
    if(window.__sgfxEngine&&window.__sgfxEngine.playing)window.__sgfxEngine.stop();
    return preload(plan,ctx,function(d,n){status('Ładuję pętle '+d+'/'+n+'…')}).then(function(){
      var base=ctx.currentTime+0.3,gr=buildGraph(ctx,plan,function(l){return cache[l.id]},{base:base,w0:0,w1:plan.total});
      var L={gr:gr,base:base,ctx:ctx,autoRec:!!autoRec};st.live=L;
      L.tick=setInterval(function(){
        var t=ctx.currentTime-base;if(t<0)t=0;
        $('sgset-time').textContent=fmtT(t)+' / '+fmtT(plan.nominal);$('sgset-prog').value=Math.round(clamp(t/plan.total,0,1)*1000);
        var idx=0;for(var i=0;i<plan.sections.length;i++){if(t>=plan.sections[i].start)idx=i}
        var rows=$('sgset-track').children;for(var j=0;j<rows.length;j++)rows[j].classList.toggle('cur',j===idx);
        if(rows[idx]&&!win._noscroll){var r=rows[idx],tr=$('sgset-track');if(r.offsetTop<tr.scrollTop||r.offsetTop>tr.scrollTop+tr.clientHeight-30)tr.scrollTop=r.offsetTop-40}
        if(t>=plan.total){stopPlay();status('Set zakończony.')}
      },250);
      setBtns(true);status('Gra set ('+gr.count+' warstw). ▶');
      return L;
    }).catch(function(e){status('Błąd: '+e.message,true)});
  }
  function liveRecord(){
    if(!st.plan)return;
    SGBus.recStart({mic:false,maxSec:st.plan.total+30}).then(function(){return play(true)}).then(function(){
      status('Nagrywam set na żywo — zakończy się samo po '+fmtT(st.plan.nominal)+'.');
    });
  }
  function doExport(){
    if(!st.plan)return;var plan=st.plan;st.cancel={on:false};
    $('sgset-wav').disabled=true;$('sgset-cancel').style.display='';$('sgset-dl').innerHTML='';
    status('Ładuję pętle do renderu…');
    preload(plan,null,function(d,n){status('Ładuję pętle '+d+'/'+n+'…')}).then(function(){
      return exportWav(plan,{cancel:st.cancel,onProg:function(w,tot,p,n){status('Renderuję '+fmtT(w)+' / '+fmtT(tot)+' (część '+p+'/'+n+')…')}})
    }).then(function(parts){
      var stamp=new Date().toISOString().slice(0,10);
      $('sgset-dl').innerHTML=parts.map(function(p){var nm='DaX-Set-'+plan.minutes+'min-seed'+plan.seed+(p.of>1?'-czesc'+p.part+'z'+p.of:'')+'-'+stamp+'.wav';
        return '<a class="sgset-wavlink" download="'+nm+'" href="'+URL.createObjectURL(p.blob)+'"><button type="button">⬇ '+nm+' ('+(p.blob.size/1048576).toFixed(0)+' MB · '+fmtT(p.sec)+')</button></a>'}).join('');
      st.lastParts=parts;
      status('Gotowe: '+parts.length+' plik(i) WAV. Szczyt '+Math.max.apply(null,parts.map(function(p){return p.stats.peak})).toFixed(2)+', clip '+parts.reduce(function(a,p){return a+p.stats.clipped},0)+' próbek.');
    }).catch(function(e){status('Eksport: '+e.message,true)}).then(function(){$('sgset-wav').disabled=false;$('sgset-cancel').style.display='none'});
  }
  function trackTxt(){var p=st.plan;return 'DJ DaX · Generator Set DJ · '+p.minutes+' min · seed '+p.seed+'\nStyle: '+p.styles.join(', ')+'\n\n'+p.tracklist.map(function(t){return fmtT(t.t)+'  '+t.label+'  '+t.bpm+' BPM  '+t.text}).join('\n')+'\n'}
  function openWin(){
    build();
    document.dispatchEvent(new KeyboardEvent('keydown',{key:'Escape',bubbles:true,cancelable:true}));
    var pay=document.getElementById('d7p-m');if(pay)pay.classList.remove('on');
    win.classList.add('sg-open');document.body.style.overflow='hidden';
    loadLoops().catch(function(e){status('Nie wczytano manifestu: '+e.message,true)});
    var g=$('sgset-gen');if(g)g.focus({preventScroll:true});
  }
  function closeWin(){
    if(!win||!win.classList.contains('sg-open'))return;
    if(document.fullscreenElement===win){try{document.exitFullscreen()}catch(e){}}
    stopPlay();st.cancel.on=true;
    win.classList.remove('sg-open','sg-fs');document.body.style.overflow='';
    if(location.hash==='#setdj'){try{history.replaceState(null,'',location.pathname+location.search)}catch(e){}}
  }
  function toggleFs(){
    if(document.fullscreenElement||document.webkitFullscreenElement){var x=document.exitFullscreen||document.webkitExitFullscreen;x&&x.call(document);win.classList.remove('sg-fs');return}
    win.classList.add('sg-fs');var f=win.requestFullscreen||win.webkitRequestFullscreen;if(f)try{var p=f.call(win);p&&p.catch&&p.catch(function(){})}catch(e){}
  }
  document.addEventListener('fullscreenchange',function(){if(win&&!document.fullscreenElement)win.classList.remove('sg-fs')});
  function wire(){
    win.addEventListener('click',function(e){
      var t=e.target.closest('button');if(!t)return;
      var a=t.getAttribute('data-set');
      if(a==='close'){closeWin();return}if(a==='fs'){toggleFs();return}
      if(a==='sun'){if(window.SGSunMoon)SGSunMoon.open();else status('Wizualizacja się ładuje — spróbuj za chwilę.',true);return}
      var m=t.getAttribute('data-min');
      if(m){st.minutes=+m;win.querySelectorAll('[data-min]').forEach(function(b){b.classList.toggle('on',b===t)});return}
      if(t.id==='sgset-dice'){st.seed=(st.seed*1103515245+12345)%2147483647;$('sgset-seed').textContent='seed '+st.seed;if(st.plan)genPlan().catch(function(e){status(e.message,true)});return}
      if(t.id==='sgset-gen'){genPlan().then(function(){status('Set zbudowany — kliknij ▶ Play, Eksport WAV lub nagraj na żywo.')}).catch(function(e){status('Błąd: '+e.message,true)});return}
      if(t.id==='sgset-play'){play(false);return}
      if(t.id==='sgset-stop'){stopPlay();return}
      if(t.id==='sgset-wav'){doExport();return}
      if(t.id==='sgset-cancel'){st.cancel.on=true;return}
      if(t.id==='sgset-live'){liveRecord();return}
      if(t.id==='sgset-rec'){SGBus.openPanel();return}
      if(t.id==='sgset-txt'){var b=new Blob([trackTxt()],{type:'text/plain;charset=utf-8'}),aEl=document.createElement('a');aEl.href=URL.createObjectURL(b);aEl.download='DaX-Set-tracklista-'+st.plan.minutes+'min.txt';document.body.appendChild(aEl);aEl.click();aEl.remove();return}
    });
    win.addEventListener('change',function(e){if(e.target.getAttribute&&e.target.getAttribute('data-style')){
      var sel=[].slice.call(win.querySelectorAll('[data-style]:checked')).map(function(c){return c.getAttribute('data-style')});
      var bp=(st.loops||[]).filter(function(l){return sel.indexOf(l.style)>=0}).map(function(l){return l.bpm}).sort(function(a,b){return a-b});
      if(bp.length){var med=bp[Math.floor(bp.length/2)],b0=+$('sgset-b0').value||120,b1=+$('sgset-b1').value||130;
        if(med<b0/1.17||med>b1/0.86){$('sgset-b0').value=Math.round(med-4);$('sgset-b1').value=Math.round(med+4);status('BPM dopasowane do wybranych paczek ('+Math.round(med-4)+'–'+Math.round(med+4)+'). Kliknij „Zbuduj set”.')}
        else if(st.plan)status('Zmieniono style — kliknij „Zbuduj set”.')}}});
  }
  function apply(opts){
    opts=opts||{};
    openWin();
    return loadLoops().then(function(){
      if(opts.minutes){st.minutes=+opts.minutes;win.querySelectorAll('[data-min]').forEach(function(b){b.classList.toggle('on',+b.getAttribute('data-min')===st.minutes)})}
      if(opts.bpmMin!=null){var e0=$('sgset-b0');if(e0)e0.value=opts.bpmMin}
      if(opts.bpmMax!=null){var e1=$('sgset-b1');if(e1)e1.value=opts.bpmMax}
      if(opts.styles&&opts.styles.length){st.sel=opts.styles.slice();renderStyles()}
      if(opts.seed!=null)st.seed=opts.seed;
      if(opts.build)return genPlan();
    });
  }
  function injectButton(){
    if(document.getElementById('sgset-btn'))return;
    var b=document.createElement('button');b.type='button';b.id='sgset-btn';b.className='g tool';b.textContent='🎛 Generator Set DJ';b.title='Generator Set DJ (#setdj)';
    var host=document.querySelector('.top .row')||document.querySelector('.top')||document.body;host.appendChild(b);
    var card=document.createElement('div');card.className='c';card.id='setdj';
    card.innerHTML='<h2>🎛 Generator Set DJ · 🔴 Nagrywaj LIVE</h2><p class="k">Wybierz 10 / 20 / 30 / 60 min, zakres BPM i style (domyślnie Genius Special Best Sound) — aplikacja sama układa set: intro, build, drop, break, outro, z przejściami zsynchronizowanymi do taktu i efektami z Loop FX, pokazuje listę utworów i eksportuje WAV albo nagrywa na żywo (opcjonalnie z mikrofonem).</p><div class="row"><button type="button" class="btn" id="sgset-open2">🎛 Otwórz Generator Set DJ</button><button type="button" class="g tool" id="sgset-rec2">🔴 Nagrywaj LIVE</button></div>';
    var lf=document.getElementById('loopfx'),main=document.querySelector('main');
    if(lf&&lf.parentNode)lf.parentNode.insertBefore(card,lf.nextSibling);else{var first=main&&main.querySelector('.c');if(first&&first.parentNode)first.parentNode.insertBefore(card,first.nextSibling);else document.body.appendChild(card)}
    var gear=document.getElementById('gear');if(gear)gear.addEventListener('click',function(){closeWin()},true);
  }
  injectButton();
  document.addEventListener('click',function(e){
    var r=e.target.closest&&e.target.closest('#sgset-rec2');if(r){SGBus.openPanel();return}
    var t=e.target.closest&&e.target.closest('#sgset-btn,#sgset-open2,[data-open-setdj]');if(!t)return;
    if(win&&win.classList.contains('sg-open')&&t.id==='sgset-btn'){closeWin();return}
    openWin();
  });
  document.addEventListener('keydown',function(e){if((e.key==='Escape'||e.key==='Esc')&&win&&win.classList.contains('sg-open'))closeWin()},true);
  function checkHash(){if(location.hash==='#setdj')openWin()}
  window.addEventListener('hashchange',checkHash);
  if(document.readyState==='complete')setTimeout(checkHash,350);else window.addEventListener('load',function(){setTimeout(checkHash,550)});
  return {open:openWin,close:closeWin,apply:apply,state:st,gen:genPlan,play:play,stop:stopPlay,exportWav:doExport};
}

window.SGSetDJ={version:VERSION,planSet:planSet,buildGraph:buildGraph,renderChunk:renderChunk,exportWav:exportWav,preload:preload,roleOf:roleOf,cache:cache,fetchBuf:fetchBuf};
function boot(){
  if(!window.SGLoopFX||!window.SGBus){setTimeout(boot,100);return}
  try{var u=UI();window.SGSetDJ.ui=u}catch(e){console.warn('SGSetDJ UI',e)}
}
if(document.body)boot();else document.addEventListener('DOMContentLoaded',boot);
})();
