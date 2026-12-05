/* Super G · pack cards (DaX): Neon Wave, Genius Special Best Sound, DaX Moje Sample — generated from dloop/samples/manifest.json.
   One preview at a time, never autoplays, does not touch the radio unless a pad is pressed. */
(function(){
'use strict';
var DRIVE='https://drive.google.com/drive/folders/1FlUcz66hUqu34ATfAxroskZQ3Wh2cw0N';
var PACKS=[
 {id:'genius',emoji:'🧠',title:'Genius Special Best Sound (DaX)',dir:'genius-special',prev:'DJ_DaX_Genius_Special_Preview.mp3',hl:'genius',
  desc:'Najwyższa jakość: hip-hop (Kali) + Berlin techno + trance, 120–130 BPM, warstwowa synteza, szerokie stereo, sidechain i mastering −9 LUFS / −1 dBTP. To domyślny styl Generator Set DJ. Własna synteza — bez cudzych nagrań i bez płatnego AI.',cover:true},
 {id:'neon',emoji:'🌆',title:'Neon Wave Pack (DaX original)',dir:'neon-wave',prev:'DJ_DaX_Neon_Wave_Preview.mp3',hl:'neon',
  desc:'Melodyjny dance-pop / house 122–126 BPM: pulse kick, offbeat bass, hook pluck, chord stabs, disco hats i arp glow. Własna synteza, mastering −9 LUFS.'},
 {id:'polrap',emoji:'🎤',title:'Polski Rap Legenda (DaX)',dir:'polrap-legenda',prev:'DJ_DaX_Polski_Rap_Legenda_Preview.mp3',hl:'polrap',
  desc:'Oryginalny boom-bap w klimacie polskiego rapu lat 90., 88–96 BPM: zakurzone swingowane bębny, szum winylu, syntetyczne scratche DJ, głęboki bas, pianino i smyczki. Cała synteza — bez próbek, tekstów i nagrań jakichkolwiek wykonawców.'},
 {id:'moje',emoji:'🎧',title:'DaX Moje Sample (twoje MP3)',dir:'moje-sample',prev:'DJ_DaX_Hood_Black_Banger_Preview.mp3',hl:'moje',
  desc:'Twoje własne pliki MP3: 4 pętle + klip 8 taktów + 2 one-shoty; BPM i tonacja wykryte z audio, pętle przycięte do taktów. Podgląd 1:15 miksu „Hood Black Banger” (Maria 19 Urodzinki); pełny 27-min miks i WAV na Dysku.'}
];
var CSS='.sgpk{position:relative;overflow:hidden}.sgpk.cover{background:linear-gradient(180deg,#140a0cd9,#1a0b02e6),url(img/genius-special-cover.webp) center/cover no-repeat}'+
'.sgpk .sg-winbar{display:flex;gap:6px;justify-content:flex-end}.sgpk audio{width:100%;margin:6px 0}.sgpk .row{display:flex;flex-wrap:wrap;gap:6px;margin:8px 0}';
function mk(p,loops,shots){
  var c=document.createElement('div');c.className='c sgpk'+(p.cover?' cover':'');c.id=p.id+'PackFeat';
  var sh=function(n){return n.replace(/^DJ DaX (Neon Wave|Genius Special) |^DaX Moje Sample /,'')};
  c.innerHTML='<div class="sg-winbar"><button type="button" class="g tool" data-pk="fs" title="Pełny ekran">⛶</button><button type="button" class="g tool" data-pk="close" title="Zamknij">✕</button></div>'+
   '<h2>'+p.emoji+' '+p.title+'</h2><p class="k">'+p.desc+' '+loops.length+' pętli · '+shots.length+' one-shotów.</p>'+
   '<audio id="'+p.id+'Audio" controls preload="none" src="'+p.dir+'/'+p.prev+'"></audio>'+
   '<div class="row"><a href="'+p.dir+'/'+p.prev+'" download><button type="button" class="g tool">⬇️ Podgląd MP3 192k</button></a>'+
   '<button type="button" class="g tool" data-pk="fx">🎚 Loop FX</button><button type="button" class="g tool" data-pk="set">🎛 Generator Set DJ</button><button type="button" class="g tool" data-pk="rec">🔴 Nagrywaj LIVE</button>'+
   '<a href="dloop.html?hl='+p.hl+'#'+p.id+'Feat"><button type="button" class="g tool">🎨 Style Core / Ritmus / Mózg</button></a>'+
   '<a href="'+DRIVE+'" target="_blank" rel="noopener"><button type="button" class="g tool">⬇ WAV 24-bit (Dysk Google)</button></a></div>'+
   '<div class="k"><b>Pętle ('+loops.length+')</b> — klik = 1 podgląd (bez autostartu):</div><div class="sg-pads">'+
   loops.map(function(l){return '<button type="button" data-src="dloop/samples/'+l.file+'" title="'+l.name+' · '+Math.round(l.bpm)+' BPM · '+l.bars+'t">'+p.emoji+' '+sh(l.name)+'<br><span class="k">'+Math.round(l.bpm)+' BPM · '+l.bars+'t'+(l.key?' · '+l.key:'')+'</span></button>'}).join('')+'</div>'+
   '<div class="k"><b>One-shoty ('+shots.length+')</b></div><div class="sg-pads">'+
   shots.map(function(l){return '<button type="button" data-src="dloop/samples/'+l.file+'" title="'+l.name+' · '+l.kind+'">🥁 '+sh(l.name)+'<br><span class="k">'+l.kind+'</span></button>'}).join('')+'</div>';
  c.addEventListener('click',function(e){
    var q=e.target.closest('[data-pk]');
    if(q){var a=q.getAttribute('data-pk');
      if(a==='close')c.style.display='none';
      else if(a==='fs'){if(document.fullscreenElement)document.exitFullscreen();else if(c.requestFullscreen)c.requestFullscreen().catch(function(){})}
      else if(a==='fx'&&window.SGLoopFX&&SGLoopFX.openPack)SGLoopFX.openPack(p.id);
      else if(a==='set'&&window.SGSetDJ&&SGSetDJ.ui)SGSetDJ.ui.open();
      else if(a==='rec'&&window.SGBus)SGBus.openPanel();
      return}
    var b=e.target.closest('button[data-src]');if(!b)return;
    var au=document.getElementById(p.id+'Audio');if(!au)return;
    var r=document.getElementById('kr-a');if(r&&!r.paused){r.pause();var pb=document.getElementById('kr-p');if(pb)pb.textContent='▶'}
    document.querySelectorAll('audio').forEach(function(x){if(x!==au&&!x.paused)x.pause()});
    var fx=window.__sgfxEngine;if(fx&&fx.playing)fx.stop();
    au.src=b.getAttribute('data-src');au.play().catch(function(){});
  });
  return c;
}
function boot(){
  if(document.getElementById('genius'+'PackFeat'))return;
  var st=document.createElement('style');st.textContent=CSS;document.head.appendChild(st);
  fetch('dloop/samples/manifest.json',{cache:'no-cache'}).then(function(r){return r.json()}).then(function(m){
    var anchor=document.getElementById('store')||document.querySelector('main>div>.c:last-child');
    PACKS.forEach(function(p){
      var loops=(m.loops||[]).filter(function(l){return l.style===p.id}),shots=(m.oneshots||[]).filter(function(l){return l.style===p.id});
      if(!loops.length)return;
      var c=mk(p,loops,shots);
      if(anchor&&anchor.parentNode)anchor.parentNode.insertBefore(c,anchor);else document.body.appendChild(c);
    });
    if(location.hash&&/^#(genius|neon|moje|polrap)PackFeat$/.test(location.hash)){var t=document.querySelector(location.hash);if(t)t.scrollIntoView()}
  }).catch(function(){});
}
if(document.readyState!=='loading')boot();else document.addEventListener('DOMContentLoaded',boot);
})();
