/* Słońce Księżyc Jeleń — original procedural canvas visualizer (DaX). Gold rays, red crescent, sun face, stylized deer + antlers, poppies.
   Style reference only; everything is drawn with code here. Beat-reactive. API: SGSunMoon.draw(ctx,w,h,t,beat,bass,mid,hi), SGSunMoon.open(). */
(function(){
'use strict';
function rng(seed){return function(){seed|=0;seed=seed+0x6D2B79F5|0;var t=Math.imul(seed^seed>>>15,1|seed);t=t+Math.imul(t^t>>>7,61|t)^t;return((t^t>>>14)>>>0)/4294967296}}
var R=rng(20261205),TAU=Math.PI*2;
var blots=[],stars=[],poppies=[],cornf=[],dais=[],tree=[],petals=[];
for(var i=0;i<90;i++)blots.push({x:R(),y:R(),r:20+R()*90,d:R()<.5?1:0,a:.04+R()*.07});
for(i=0;i<22;i++)stars.push({x:R(),y:R()*.6,s:1+R()*2.5,p:R()*TAU});
/* poppies along the bottom (design space 600x800) */
for(i=0;i<26;i++){var x=12+i*23+(R()-.5)*14,sz=13+R()*20;poppies.push({x:x,y:735+R()*52+(sz>24?6:0),r:sz,ph:R()*TAU,rot:R()*TAU,h:30+R()*90});}
for(i=0;i<34;i++)cornf.push({x:R()*600,y:742+R()*55,r:3+R()*3.5,ph:R()*TAU,h:15+R()*60,c:R()<.5?'#3b4fc2':(R()<.5?'#f6f0d0':'#9b59b6')});
/* antler tree: each node {x,y,a,len,w,d,kids}, built once in local space, swayed per frame */
function build(x,y,a,len,w,d,out,ph){
  var n={x:x,y:y,a:a,len:len,w:w,d:d,ph:ph,kids:[]},ex=x+Math.cos(a)*len,ey=y+Math.sin(a)*len;out.push(n);
  if(d<3){var k=d===0?3:2;
    for(var j=0;j<k;j++){var da=(j-(k-1)/2)*(0.55+R()*.3)+(R()-.5)*.25,l2=len*(.62+R()*.18);n.kids.push(build(ex,ey,a+da-.12,l2,w*.66,d+1,[],ph+j));}}
  return n}
var antA=build(0,0,-1.35,72,8,0,[],0),antB=build(0,0,-0.85,66,7,0,[],2);
var lastBeat=0;
function lerp(a,b,t){return a+(b-a)*t}
function poppy(g,x,y,r,open,rot){
  var p=Math.max(.15,open);
  g.save();g.translate(x,y);g.rotate(rot);
  for(var k=0;k<5;k++){g.save();g.rotate(k/5*TAU);g.translate(r*.5*p,0);
    var gr=g.createRadialGradient(0,0,1,0,0,r*.8*p);gr.addColorStop(0,'#ff5a3c');gr.addColorStop(1,'#b3101b');g.fillStyle=gr;
    g.beginPath();g.ellipse(0,0,r*.62*p,r*.5*p,0,0,TAU);g.fill();g.restore()}
  g.fillStyle='#2a0b0b';g.beginPath();g.arc(0,0,r*.2*(.6+.4*p),0,TAU);g.fill();
  g.fillStyle='#e8d36a';for(k=0;k<8;k++){g.beginPath();g.arc(Math.cos(k)*r*.3,Math.sin(k)*r*.3,r*.04+.4,0,TAU);g.fill()}
  g.restore()}
function drawTree(g,n,ox,oy,sway,beat,depthLimit){
  var a=n.a+Math.sin(n.ph+n.d*.6+sway.t*1.1)*sway.m*.06;
  var x0=n.x,y0=n.y;
  (function seg(node,px,py,ang){
    var ex=px+Math.cos(ang)*node.len,ey=py+Math.sin(ang)*node.len;
    g.strokeStyle='#4a230d';g.lineWidth=Math.max(1,node.w);g.lineCap='round';
    g.beginPath();g.moveTo(px,py);g.quadraticCurveTo((px+ex)/2+Math.sin(ang)*5,(py+ey)/2-Math.cos(ang)*5,ex,ey);g.stroke();
    g.strokeStyle='#8a5a2b';g.lineWidth=Math.max(.5,node.w*.3);g.beginPath();g.moveTo(px,py);g.quadraticCurveTo((px+ex)/2+Math.sin(ang)*5,(py+ey)/2-Math.cos(ang)*5,ex,ey);g.stroke();
    if(node.kids.length){node.kids.forEach(function(k,i){var kang=ang+(k.a-node.a)+Math.sin(k.ph+k.d*.6+sway.t*1.1)*sway.m*.06;seg(k,ex,ey,kang)})}
    else{ /* bloom at the tip */
      poppy(g,ex,ey,5+3*Math.min(1,beat+.3),.55+beat*.7,ang)}
  })(n,x0,y0,a)}
function deer(g,t,beat,mid){
  g.save();
  /* body lying */
  var bg=g.createLinearGradient(0,600,0,700);bg.addColorStop(0,'#a8602a');bg.addColorStop(1,'#6e3814');
  g.fillStyle=bg;g.beginPath();g.ellipse(470,670,120,48,-0.06,0,TAU);g.fill();
  g.beginPath();g.ellipse(395,640,70,34,-0.5,0,TAU);g.fill(); /* neck base */
  /* neck + head */
  g.beginPath();g.moveTo(415,660);g.quadraticCurveTo(400,590,372,574);g.lineTo(330,606);g.quadraticCurveTo(318,622,300,630);
  g.quadraticCurveTo(292,640,305,646);g.quadraticCurveTo(335,652,360,628);g.quadraticCurveTo(395,640,440,690);g.closePath();g.fill();
  /* snout nose + ear */
  g.fillStyle='#2a1208';g.beginPath();g.ellipse(299,640,6,4.5,-.4,0,TAU);g.fill();
  g.fillStyle='#8c4a1c';g.beginPath();g.moveTo(364,578);g.quadraticCurveTo(352,552,336,556);g.quadraticCurveTo(338,576,352,590);g.closePath();g.fill();
  g.fillStyle='#e9b98a';g.beginPath();g.moveTo(357,579);g.quadraticCurveTo(349,563,342,564);g.quadraticCurveTo(344,576,352,584);g.closePath();g.fill();
  /* closed eye */
  g.strokeStyle='#1c0b04';g.lineWidth=2;g.beginPath();g.arc(338,603,6,.15*Math.PI,.85*Math.PI);g.stroke();
  /* spots */
  g.fillStyle='rgba(255,236,200,.75)';
  for(var i=0;i<26;i++){var sx=395+((i*53)%170),sy=640+((i*37)%50)-14;if((sx-470)*(sx-470)/14400+(sy-670)*(sy-670)/2304<.9){g.beginPath();g.arc(sx,sy,2.2+(i%3)*.5,0,TAU);g.fill()}}
  /* folded legs */
  g.fillStyle='#8c4a1c';g.beginPath();g.ellipse(430,712,70,16,.05,0,TAU);g.fill();
  /* flower crown line + antlers from the head */
  var sway={t:t,m:mid};
  drawTree(g,{x:360,y:572,a:antA.a,len:antA.len,w:antA.w,d:0,ph:0,kids:antA.kids},0,0,sway,beat);
  drawTree(g,{x:376,y:570,a:antB.a,len:antB.len,w:antB.w,d:0,ph:2,kids:antB.kids},0,0,sway,beat);
  g.restore()}
function drawFace(g,x,y,beat){
  g.strokeStyle='#6a2d0c';g.fillStyle='#6a2d0c';g.lineWidth=2.1;g.lineCap='round';
  g.beginPath();g.arc(x-17,y-4,9,.1*Math.PI,.9*Math.PI);g.stroke();
  g.beginPath();g.arc(x+17,y-4,9,.1*Math.PI,.9*Math.PI);g.stroke();
  g.lineWidth=1.8;g.beginPath();g.moveTo(x-27,y-16);g.quadraticCurveTo(x-17,y-22,x-8,y-17);g.stroke();
  g.beginPath();g.moveTo(x+27,y-16);g.quadraticCurveTo(x+17,y-22,x+8,y-17);g.stroke();
  g.beginPath();g.moveTo(x,y-10);g.quadraticCurveTo(x-4,y+6,x+3,y+10);g.stroke();
  g.fillStyle='#b3331c';g.beginPath();g.ellipse(x,y+24,8+beat*2,3+beat*2.5,0,0,TAU);g.fill()}
function star4(g,x,y,r,col){g.fillStyle=col;g.beginPath();for(var i=0;i<8;i++){var a=i/8*TAU,rr=i%2?r*.22:r;g.lineTo(x+Math.cos(a)*rr,y+Math.sin(a)*rr)}g.closePath();g.fill()}
var fbBeat=0;
function draw(g,w,h,t,beat,bass,mid,hi){
  if(beat==null){beat=Math.pow(1-((t*124/60)%1),3);bass=beat;mid=.5+.3*Math.sin(t*2);hi=.4+.3*Math.sin(t*5)}
  bass=bass||0;mid=mid||0;hi=hi||0;
  var s=Math.min(w/600,h/800),ox=(w-600*s)/2,oy=(h-800*s)/2;
  /* background */
  var bgr=g.createRadialGradient(w/2,h*.22,10,w/2,h*.4,Math.max(w,h)*.8);bgr.addColorStop(0,'#ffe04a');bgr.addColorStop(.5,'#f7bd10');bgr.addColorStop(1,'#cf8a00');
  g.fillStyle=bgr;g.fillRect(0,0,w,h);
  blots.forEach(function(b){g.fillStyle=b.d?'rgba(176,112,0,'+b.a+')':'rgba(255,244,160,'+b.a+')';g.beginPath();g.arc(b.x*w,b.y*h,b.r*s,0,TAU);g.fill()});
  g.save();g.translate(ox,oy);g.scale(s,s);
  /* rays from the sun */
  var cx=300,cy=158;
  g.save();g.translate(cx,cy);g.rotate(t*.025);
  g.strokeStyle='rgba(150,95,0,'+(.28+beat*.25)+')';g.lineWidth=.6+bass*1.4;
  var longest=Math.hypot(Math.max(cx,600-cx)+Math.abs(ox)/s,Math.max(cy,800-cy)+Math.abs(oy)/s)+40;
  for(var i=0;i<140;i++){var a=i/140*TAU;g.beginPath();g.moveTo(Math.cos(a)*215,Math.sin(a)*215);g.lineTo(Math.cos(a)*(i%3?longest*.55:longest),Math.sin(a)*(i%3?longest*.55:longest));g.stroke()}
  g.restore();
  g.strokeStyle='rgba(140,90,0,.5)';g.lineWidth=1.2;[232,246,262].forEach(function(r,k){g.beginPath();g.arc(cx,cy,r*(1+bass*.012*(k+1)),0,TAU);g.stroke()});
  g.fillStyle='rgba(120,70,0,.8)';for(i=0;i<36;i++){var a2=i/36*TAU+t*.05;g.beginPath();g.arc(cx+Math.cos(a2)*254,cy+Math.sin(a2)*254,1.8,0,TAU);g.fill()}
  /* stars */
  stars.forEach(function(st){var tw=.5+.5*Math.sin(t*2+st.p);star4(g,st.x*600,st.y*800,st.s*(2+tw*2+hi*2),'rgba(90,40,0,'+(.5+tw*.4)+')')});
  /* crescent (bowl opening up) with glow */
  g.save();g.shadowColor='rgba(255,40,30,'+(.5+beat*.5)+')';g.shadowBlur=14+beat*46;
  var cg=g.createLinearGradient(160,100,440,300);cg.addColorStop(0,'#d0262f');cg.addColorStop(.55,'#8f0f1a');cg.addColorStop(1,'#c21f2a');g.fillStyle=cg;
  g.beginPath();g.arc(300,185,152,0,TAU);g.moveTo(300+140,122);g.arc(300,122,140,0,TAU,true);g.fill('evenodd');g.restore();
  g.save();g.beginPath();g.arc(300,185,152,0,TAU);g.arc(300,122,140,0,TAU,true);g.clip('evenodd');
  for(i=0;i<60;i++){var rx=170+((i*79)%260),ry=190+((i*43)%150);g.fillStyle=i%2?'rgba(255,120,90,.10)':'rgba(60,0,10,.16)';g.beginPath();g.arc(rx,ry,5+(i%6)*3,0,TAU);g.fill()}g.restore();
  /* sun */
  g.save();g.translate(cx,cy);var sc=1+bass*.07;g.scale(sc,sc);
  g.save();g.rotate(-t*.12);
  for(i=0;i<28;i++){var aa=i/28*TAU,L=(i%2?58:78)+beat*16*(i%2?1:1.4);g.fillStyle=i%2?'#e4912a':'#d46a1b';g.strokeStyle='#8a3b0a';g.lineWidth=1;
    g.beginPath();g.moveTo(Math.cos(aa-.11)*52,Math.sin(aa-.11)*52);g.lineTo(Math.cos(aa)*(52+L-40+26),Math.sin(aa)*(52+L-40+26));g.lineTo(Math.cos(aa+.11)*52,Math.sin(aa+.11)*52);g.closePath();g.fill();g.stroke()}
  g.restore();
  var sg=g.createRadialGradient(-8,-10,4,0,0,56);sg.addColorStop(0,'#ffe9a0');sg.addColorStop(.6,'#f7b841');sg.addColorStop(1,'#d9822a');g.fillStyle=sg;g.beginPath();g.arc(0,0,54,0,TAU);g.fill();
  g.strokeStyle='#8a3b0a';g.lineWidth=1.5;g.stroke();
  drawFace(g,0,0,beat);g.restore();
  /* sparkle under the sun */
  star4(g,cx,246,10+hi*14+beat*8,'#fff7c2');
  /* arrows (left) */
  g.save();g.strokeStyle='#4a2410';g.lineWidth=2;
  for(i=0;i<3;i++){var ay=300+i*17,sw=Math.sin(t*1.5+i)*mid*3;g.beginPath();g.moveTo(30,ay+sw);g.lineTo(190,ay+60-i*8+sw);g.stroke();
    g.fillStyle='#6a3a1c';g.beginPath();g.moveTo(30,ay+sw);g.lineTo(58,ay-7+sw+8);g.lineTo(52,ay+8+sw+6);g.closePath();g.fill()}
  g.restore();
  /* ground flowers */
  cornf.forEach(function(c){var o=.6+.4*Math.sin(t*2+c.ph)+beat*.3;g.strokeStyle='#3d6b21';g.lineWidth=1.2;g.beginPath();g.moveTo(c.x,800);g.lineTo(c.x+Math.sin(t+c.ph)*2,c.y-c.h*.15);g.stroke();
    g.fillStyle=c.c;g.beginPath();g.arc(c.x+Math.sin(t+c.ph)*2,c.y-c.h*.15,c.r*o,0,TAU);g.fill()});
  deer(g,t,beat,mid);
  poppies.slice().sort(function(a,b){return a.y-b.y}).forEach(function(p){
    var sw=Math.sin(t*1.2+p.ph)*3;g.strokeStyle='#3d6b21';g.lineWidth=2.2;g.beginPath();g.moveTo(p.x,805);g.quadraticCurveTo(p.x+sw*2,p.y+p.h*.5,p.x+sw,p.y);g.stroke();
    var open=.62+.38*Math.sin(t*2.1+p.ph)+beat*.55;poppy(g,p.x+sw,p.y,p.r,open,p.rot+Math.sin(t+p.ph)*.1)});
  /* petals burst on the beat */
  if(beat>.62&&lastBeat<=.62){for(i=0;i<9;i++)petals.push({x:poppies[(i*3)%poppies.length].x,y:735,vx:(Math.random()-.5)*50,vy:-60-Math.random()*70,a:1,r:3+Math.random()*3})}
  lastBeat=beat;
  g.fillStyle='#c51622';
  for(i=petals.length-1;i>=0;i--){var q=petals[i];q.x+=q.vx*.016;q.y+=q.vy*.016;q.vy+=60*.016;q.a-=.012;if(q.a<=0||q.y>800){petals.splice(i,1);continue}
    g.globalAlpha=q.a;g.beginPath();g.ellipse(q.x,q.y,q.r*1.4,q.r,q.x,0,TAU);g.fill()}
  g.globalAlpha=1;
  /* motto (own words) */
  g.font='italic 700 22px Georgia,serif';g.textAlign='center';g.fillStyle='rgba(122,11,18,.92)';g.fillText('Graj · Kochaj · Twórz · Odkrywaj',300,792);
  g.restore()}

/* ------------- window (visualizer) ------------- */
var win=null,raf=0,startT=0;
function level(){
  var B=window.SGBus;if(!B||!B.analyser)return null;
  var a=B.analyser,d=B._fd||(B._fd=new Uint8Array(a.frequencyBinCount));a.getByteFrequencyData(d);
  var avg=function(a0,b0){var s=0;for(var i=a0;i<b0;i++)s+=d[i];return s/((b0-a0)*255)};
  var bass=avg(1,5),mid=avg(8,40),hi=avg(60,160);return {bass:Math.min(1,bass*1.6),mid:Math.min(1,mid*2),hi:Math.min(1,hi*3)}}
var env=0;
function frame(now){
  raf=requestAnimationFrame(frame);if(!win||!win.classList.contains('sg-open')||document.hidden)return;
  var c=win.querySelector('canvas'),r=c.getBoundingClientRect(),dpr=Math.min(2,window.devicePixelRatio||1);
  var W=Math.max(2,Math.round(r.width*dpr)),H=Math.max(2,Math.round(r.height*dpr));if(c.width!==W||c.height!==H){c.width=W;c.height=H}
  var t=(now-startT)/1000,lv=level(),beat,bass,mid,hi;
  if(lv&&(lv.bass>0.02||lv.mid>0.02)){env=Math.max(lv.bass*1.15,env*.9);beat=Math.min(1,env);bass=lv.bass;mid=lv.mid;hi=lv.hi;win.__src='audio'}
  else{beat=Math.pow(1-((t*124/60)%1),3);bass=beat;mid=.5+.3*Math.sin(t*2);hi=.4+.3*Math.sin(t*5);win.__src='demo'}
  win.__beat=beat;draw(c.getContext('2d'),W,H,t,beat,bass,mid,hi)}
function buildWin(){
  if(win)return;
  var st=document.createElement('style');st.textContent='#sgsun-win{display:none;position:fixed;inset:0;z-index:72;background:#1a0d00}#sgsun-win.sg-open{display:block}#sgsun-win canvas{width:100%;height:100%;display:block}#sgsun-win .sgsun-bar{position:absolute;right:10px;top:10px;display:flex;gap:6px;z-index:2}#sgsun-win button{background:#24100fcc;color:#ffe9a0;border:1px solid #c9a227;border-radius:9px;padding:7px 12px;font:700 15px system-ui;cursor:pointer}#sgsun-win .sgsun-t{position:absolute;left:12px;top:10px;color:#7a0b12;font:700 15px Georgia,serif;text-shadow:0 0 6px #ffe04a;z-index:2}';
  document.head.appendChild(st);
  win=document.createElement('div');win.id='sgsun-win';win.setAttribute('role','dialog');win.setAttribute('aria-label','Słońce Księżyc Jeleń');
  win.innerHTML='<div class="sgsun-t">☀️🌙🦌 Słońce Księżyc Jeleń · wizualizacja DaX (reaguje na dźwięk aplikacji)</div><div class="sgsun-bar"><button type="button" data-sun="fs" title="Pełny ekran (⛶)">⛶</button><button type="button" data-sun="close" title="Zamknij (✕ / Esc)">✕</button></div><canvas></canvas>';
  document.body.appendChild(win);
  win.addEventListener('click',function(e){var b=e.target.closest('[data-sun]');if(!b)return;if(b.getAttribute('data-sun')==='close')close();else fs()});
  document.addEventListener('keydown',function(e){if((e.key==='Escape'||e.key==='Esc')&&win.classList.contains('sg-open'))close()},true);
  document.addEventListener('fullscreenchange',function(){if(!document.fullscreenElement)win.classList.remove('sg-fs')});
}
function open(){buildWin();
  document.dispatchEvent(new KeyboardEvent('keydown',{key:'Escape',bubbles:true,cancelable:true}));
  win.classList.add('sg-open');startT=performance.now();document.body.style.overflow='hidden';if(!raf)raf=requestAnimationFrame(frame)}
function close(){if(!win)return;if(document.fullscreenElement===win){try{document.exitFullscreen()}catch(e){}}win.classList.remove('sg-open');document.body.style.overflow=''}
function fs(){if(document.fullscreenElement){document.exitFullscreen();return}var f=win.requestFullscreen||win.webkitRequestFullscreen;if(f)try{var p=f.call(win);p&&p.catch&&p.catch(function(){})}catch(e){}}
function inject(){
  if(!document.getElementById('kali')||document.getElementById('sgsun-btn'))return;
  var anchor=document.querySelector('[data-th="none"]');if(!anchor)return;
  var b=document.createElement('button');b.type='button';b.id='sgsun-btn';b.className='g tool';b.textContent='☀️ Słońce Księżyc Jeleń';b.title='Nowy preset wizualizacji (osobne okno, ✕ ⛶ Esc)';
  anchor.parentNode.insertBefore(b,anchor.nextSibling);
  b.addEventListener('click',function(){open()});
}
window.SGSunMoon={draw:draw,open:open,close:close};
if(document.readyState!=='loading')inject();else document.addEventListener('DOMContentLoaded',inject);
window.addEventListener('load',function(){setTimeout(inject,400)});
})();
