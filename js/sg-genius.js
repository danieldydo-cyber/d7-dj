/* Super G · Genius Builder (DaX) — one hub for all generators + exactly 77 ready presets.
   Opens the right tool with pre-filled style/BPM/FX/visual, or scrolls to a pack. Never autoplays.
   Window rules: one window at a time, ✕ ⛶ Esc. Hash: #genius (not #builder — that is App Builder). */
(function(){
'use strict';
if(window.SGGenius)return;
var VERSION='1.0.0';
var GROUPS=[
{id:"kali",e:"\ud83c\udfa4",n:"Hip-hop / Kali"},
{id:"berlin",e:"\ud83c\udfed",n:"Berlin techno"},
{id:"trance",e:"\ud83c\udf0c",n:"Trance ~120 BPM"},
{id:"xmas",e:"\ud83c\udf84",n:"Christmas techno"},
{id:"queen",e:"\ud83d\udc51",n:"Queen Vibe"},
{id:"neon",e:"\ud83c\udf06",n:"Neon Wave"},
{id:"genius",e:"\ud83e\udde0",n:"Genius Special"},
{id:"polrap",e:"\ud83c\udfa4",n:"Polski Rap Legenda"},
{id:"moje",e:"\ud83c\udfa7",n:"Moje Sample"},
{id:"street",e:"\ud83d\udea6",n:"Street Set"},
{id:"setmix",e:"\ud83c\udf9b",n:"Set DJ — miksy i długości"},
{id:"fx",e:"\ud83c\udf9a",n:"Loop FX — łańcuchy"},
{id:"viz",e:"\u2600\ufe0f",n:"Wygląd wizualizacji"}
];
var PRESETS=[
{id:"kali-set-10",g:"kali",e:"\ud83c\udf9b",n:"Kali boom-bap 10 min",h:"Generator Set DJ · 10 min · 88–96 BPM · Polski Rap Legenda",act:{"type":"setdj","styles":["polrap"],"bpmMin":88,"bpmMax":96,"minutes":10,"build":true}},
{id:"kali-set-20",g:"kali",e:"\ud83c\udf9b",n:"Kali boom-bap 20 min",h:"Generator Set DJ · 20 min · 88–96 BPM · Polski Rap Legenda",act:{"type":"setdj","styles":["polrap"],"bpmMin":88,"bpmMax":96,"minutes":20,"build":true}},
{id:"kali-set-30",g:"kali",e:"\ud83c\udf9b",n:"Kali energia 30 min",h:"Generator Set DJ · 30 min · 88–96 BPM · Polski Rap + Moje Sample",act:{"type":"setdj","styles":["polrap","moje"],"bpmMin":88,"bpmMax":100,"minutes":30,"build":true}},
{id:"kali-fx-trap",g:"kali",e:"\ud83c\udf9a",n:"Trap stutter Kali",h:"Loop FX · Queen Vibe · Trap Stutter 1/16",act:{"type":"loopfx","pack":"queen","preset":"trapstut"}},
{id:"kali-fx-lofi",g:"kali",e:"\ud83c\udf9a",n:"Lo-fi hip-hop",h:"Loop FX · Polski Rap · Lo-Fi Tape",act:{"type":"loopfx","pack":"polrap","preset":"lofi"}},
{id:"kali-fx-808",g:"kali",e:"\ud83c\udf9a",n:"808 crush",h:"Loop FX · Queen Vibe · 8-bit Crush",act:{"type":"loopfx","pack":"queen","preset":"crush8"}},
{id:"kali-pack-queen",g:"kali",e:"\ud83d\udc51",n:"Paczka Queen (hip-hop)",h:"Otwiera kartę Queen Vibe — pady bez autostartu",act:{"type":"pack","target":"queenVibeFeat"}},
{id:"kali-brain",g:"kali",e:"\ud83e\udde0",n:"Mózg Super G · Kali",h:"Czat Super G z podpowiedzią setu hip-hop 95 BPM (bez wysyłania)",act:{"type":"bot","mode":"g","who":"superg","prompt":"Zrób plan setu hip-hop Kali, 95 BPM, 20 minut, z Loop FX lo-fi."}},
{id:"berlin-set-10",g:"berlin",e:"\ud83c\udf9b",n:"Berlin warehouse 10 min",h:"Generator Set DJ · 10 min · 126–130 BPM · Genius + Street",act:{"type":"setdj","styles":["genius","street"],"bpmMin":126,"bpmMax":130,"minutes":10,"build":true}},
{id:"berlin-set-20",g:"berlin",e:"\ud83c\udf9b",n:"Berlin warehouse 20 min",h:"Generator Set DJ · 20 min · 126–130 BPM · Genius + Street",act:{"type":"setdj","styles":["genius","street"],"bpmMin":126,"bpmMax":130,"minutes":20,"build":true}},
{id:"berlin-set-30",g:"berlin",e:"\ud83c\udf9b",n:"Berlin night 30 min",h:"Generator Set DJ · 30 min · 126–130 BPM · Street Set",act:{"type":"setdj","styles":["street"],"bpmMin":126,"bpmMax":130,"minutes":30,"build":true}},
{id:"berlin-fx-warehouse",g:"berlin",e:"\ud83c\udf9a",n:"Berlin Warehouse FX",h:"Loop FX · Street Set · Berlin Warehouse",act:{"type":"loopfx","pack":"street","preset":"warehouse"}},
{id:"berlin-fx-sweep",g:"berlin",e:"\ud83c\udf9a",n:"Filter sweep Berlin",h:"Loop FX · Genius Special · Filter Sweep",act:{"type":"loopfx","pack":"genius","preset":"sweepdown"}},
{id:"berlin-fx-riser",g:"berlin",e:"\ud83c\udf9a",n:"Hi-pass riser",h:"Loop FX · Street Set · Hi-Pass Riser",act:{"type":"loopfx","pack":"street","preset":"riser"}},
{id:"berlin-pack",g:"berlin",e:"\ud83d\udea6",n:"Paczka Street Set",h:"Otwiera Loop FX z pakietem Street Set",act:{"type":"loopfx","pack":"street"}},
{id:"trance-set-10",g:"trance",e:"\ud83c\udf9b",n:"Trance 120 · 10 min",h:"Generator Set DJ · 10 min · 118–124 BPM · Neon + Genius",act:{"type":"setdj","styles":["neon","genius"],"bpmMin":118,"bpmMax":124,"minutes":10,"build":true}},
{id:"trance-set-20",g:"trance",e:"\ud83c\udf9b",n:"Trance 120 · 20 min",h:"Generator Set DJ · 20 min · 118–124 BPM · Neon + Genius",act:{"type":"setdj","styles":["neon","genius"],"bpmMin":118,"bpmMax":124,"minutes":20,"build":true}},
{id:"trance-set-60",g:"trance",e:"\ud83c\udf9b",n:"Trance 120 · 60 min",h:"Generator Set DJ · 60 min · 118–124 BPM · Neon Wave (nagraj LIVE całość)",act:{"type":"setdj","styles":["neon"],"bpmMin":118,"bpmMax":124,"minutes":60,"build":true}},
{id:"trance-fx-phase",g:"trance",e:"\ud83c\udf9a",n:"Phase dream trance",h:"Loop FX · Neon Wave · Phase Dream",act:{"type":"loopfx","pack":"neon","preset":"phaser"}},
{id:"trance-fx-space",g:"trance",e:"\ud83c\udf9a",n:"Space flanger trance",h:"Loop FX · Neon Wave · Space Flanger",act:{"type":"loopfx","pack":"neon","preset":"flanger"}},
{id:"trance-pack",g:"trance",e:"\ud83c\udf06",n:"Paczka Neon (trance glow)",h:"Otwiera kartę Neon Wave Pack",act:{"type":"pack","target":"neonPackFeat"}},
{id:"xmas-set-10",g:"xmas",e:"\ud83c\udf84",n:"Christmas techno 10 min",h:"Generator Set DJ · 10 min · 126–130 BPM · Berlin Christmas",act:{"type":"setdj","styles":["xmas"],"bpmMin":126,"bpmMax":130,"minutes":10,"build":true}},
{id:"xmas-set-20",g:"xmas",e:"\ud83c\udf84",n:"Christmas techno 20 min",h:"Generator Set DJ · 20 min · 126–130 BPM · Christmas + Genius",act:{"type":"setdj","styles":["xmas","genius"],"bpmMin":126,"bpmMax":130,"minutes":20,"build":true}},
{id:"xmas-set-30",g:"xmas",e:"\ud83c\udf84",n:"Christmas techno 30 min",h:"Generator Set DJ · 30 min · 126–130 BPM · Berlin Christmas",act:{"type":"setdj","styles":["xmas"],"bpmMin":126,"bpmMax":130,"minutes":30,"build":true}},
{id:"xmas-fx-queen",g:"xmas",e:"\ud83c\udf9a",n:"Carol FX (Queen Crown)",h:"Loop FX · Christmas · Queen Crown",act:{"type":"loopfx","pack":"xmas","preset":"queen"}},
{id:"xmas-fx-tape",g:"xmas",e:"\ud83c\udf9a",n:"Tape stop drop świąteczny",h:"Loop FX · Christmas · Tape Stop Drop",act:{"type":"loopfx","pack":"xmas","preset":"tapedrop"}},
{id:"xmas-pack",g:"xmas",e:"\ud83c\udf84",n:"Paczka Berlin Christmas",h:"Przewija do karty Berlin Christmas Techno",act:{"type":"pack","target":"berlinXmasFeat"}},
{id:"queen-set-10",g:"queen",e:"\ud83d\udc51",n:"Queen Vibe set 10 min",h:"Generator Set DJ · 10 min · 124–130 BPM · Queen Vibe",act:{"type":"setdj","styles":["queen"],"bpmMin":124,"bpmMax":130,"minutes":10,"build":true}},
{id:"queen-set-20",g:"queen",e:"\ud83d\udc51",n:"Queen Vibe set 20 min",h:"Generator Set DJ · 20 min · 124–130 BPM · Queen Vibe",act:{"type":"setdj","styles":["queen"],"bpmMin":124,"bpmMax":130,"minutes":20,"build":true}},
{id:"queen-fx-crown",g:"queen",e:"\ud83c\udf9a",n:"Queen Crown FX",h:"Loop FX · Queen Vibe · Queen Crown",act:{"type":"loopfx","pack":"queen","preset":"queen"}},
{id:"queen-fx-dub",g:"queen",e:"\ud83c\udf9a",n:"Queen Dub Echo",h:"Loop FX · Queen Vibe · Dub Echo",act:{"type":"loopfx","pack":"queen","preset":"dub"}},
{id:"queen-pack",g:"queen",e:"\ud83d\udc51",n:"Paczka Queen Vibe",h:"Przewija do karty Queen Vibe Pack",act:{"type":"pack","target":"queenVibeFeat"}},
{id:"neon-set-10",g:"neon",e:"\ud83c\udf06",n:"Neon Wave set 10 min",h:"Generator Set DJ · 10 min · 122–126 BPM · Neon Wave",act:{"type":"setdj","styles":["neon"],"bpmMin":122,"bpmMax":126,"minutes":10,"build":true}},
{id:"neon-set-20",g:"neon",e:"\ud83c\udf06",n:"Neon Wave set 20 min",h:"Generator Set DJ · 20 min · 122–126 BPM · Neon Wave",act:{"type":"setdj","styles":["neon"],"bpmMin":122,"bpmMax":126,"minutes":20,"build":true}},
{id:"neon-fx-glow",g:"neon",e:"\ud83c\udf9a",n:"Neon Phase Dream",h:"Loop FX · Neon Wave · Phase Dream",act:{"type":"loopfx","pack":"neon","preset":"phaser"}},
{id:"neon-fx-flanger",g:"neon",e:"\ud83c\udf9a",n:"Neon Space Flanger",h:"Loop FX · Neon Wave · Space Flanger",act:{"type":"loopfx","pack":"neon","preset":"flanger"}},
{id:"neon-pack",g:"neon",e:"\ud83c\udf06",n:"Paczka Neon Wave",h:"Przewija do karty Neon Wave Pack",act:{"type":"pack","target":"neonPackFeat"}},
{id:"genius-set-10",g:"genius",e:"\ud83e\udde0",n:"Genius Special 10 min",h:"Generator Set DJ · 10 min · 120–130 BPM · Genius Special (domyślny)",act:{"type":"setdj","styles":["genius"],"bpmMin":120,"bpmMax":130,"minutes":10,"build":true}},
{id:"genius-set-20",g:"genius",e:"\ud83e\udde0",n:"Genius Special 20 min",h:"Generator Set DJ · 20 min · 120–130 BPM · Genius Special",act:{"type":"setdj","styles":["genius"],"bpmMin":120,"bpmMax":130,"minutes":20,"build":true}},
{id:"genius-set-30",g:"genius",e:"\ud83e\udde0",n:"Genius Special 30 min",h:"Generator Set DJ · 30 min · 120–130 BPM · Genius Special",act:{"type":"setdj","styles":["genius"],"bpmMin":120,"bpmMax":130,"minutes":30,"build":true}},
{id:"genius-set-60",g:"genius",e:"\ud83e\udde0",n:"Genius Special 60 min",h:"Generator Set DJ · 60 min · 120–130 BPM · dłuższy set nagraj LIVE",act:{"type":"setdj","styles":["genius"],"bpmMin":120,"bpmMax":130,"minutes":60,"build":true}},
{id:"genius-fx-best",g:"genius",e:"\ud83c\udf9a",n:"Genius Warehouse",h:"Loop FX · Genius Special · Berlin Warehouse",act:{"type":"loopfx","pack":"genius","preset":"warehouse"}},
{id:"genius-fx-dub",g:"genius",e:"\ud83c\udf9a",n:"Genius Dub Echo",h:"Loop FX · Genius Special · Dub Echo",act:{"type":"loopfx","pack":"genius","preset":"dub"}},
{id:"genius-pack",g:"genius",e:"\ud83e\udde0",n:"Paczka Genius Special",h:"Przewija do karty Genius Special Best Sound",act:{"type":"pack","target":"geniusPackFeat"}},
{id:"polrap-set-10",g:"polrap",e:"\ud83c\udfa4",n:"Polski Rap Legenda 10 min",h:"Generator Set DJ · 10 min · 88–96 BPM · boom-bap 90.",act:{"type":"setdj","styles":["polrap"],"bpmMin":88,"bpmMax":96,"minutes":10,"build":true}},
{id:"polrap-set-20",g:"polrap",e:"\ud83c\udfa4",n:"Polski Rap Legenda 20 min",h:"Generator Set DJ · 20 min · 88–96 BPM · boom-bap 90.",act:{"type":"setdj","styles":["polrap"],"bpmMin":88,"bpmMax":96,"minutes":20,"build":true}},
{id:"polrap-fx-lofi",g:"polrap",e:"\ud83c\udf9a",n:"Winyl Lo-Fi Rap",h:"Loop FX · Polski Rap · Lo-Fi Tape",act:{"type":"loopfx","pack":"polrap","preset":"lofi"}},
{id:"polrap-fx-crush",g:"polrap",e:"\ud83c\udf9a",n:"Rap bitcrush",h:"Loop FX · Polski Rap · 8-bit Crush",act:{"type":"loopfx","pack":"polrap","preset":"crush8"}},
{id:"polrap-pack",g:"polrap",e:"\ud83c\udfa4",n:"Paczka Polski Rap Legenda",h:"Przewija do karty Polski Rap Legenda",act:{"type":"pack","target":"polrapPackFeat"}},
{id:"moje-set-10",g:"moje",e:"\ud83c\udfa7",n:"Moje Sample set 10 min",h:"Generator Set DJ · 10 min · Twoje MP3",act:{"type":"setdj","styles":["moje"],"bpmMin":90,"bpmMax":130,"minutes":10,"build":true}},
{id:"moje-set-20",g:"moje",e:"\ud83c\udfa7",n:"Moje Sample set 20 min",h:"Generator Set DJ · 20 min · Twoje MP3",act:{"type":"setdj","styles":["moje"],"bpmMin":90,"bpmMax":130,"minutes":20,"build":true}},
{id:"moje-fx-clean",g:"moje",e:"\ud83c\udf9a",n:"Moje Sample · Clean",h:"Loop FX · Moje Sample · Clean (reset)",act:{"type":"loopfx","pack":"moje","preset":"clean"}},
{id:"moje-pack",g:"moje",e:"\ud83c\udfa7",n:"Paczka DaX Moje Sample",h:"Przewija do karty DaX Moje Sample",act:{"type":"pack","target":"mojePackFeat"}},
{id:"street-set-10",g:"street",e:"\ud83d\udea6",n:"Street Set 10 min",h:"Generator Set DJ · 10 min · 120–130 BPM · Street Set",act:{"type":"setdj","styles":["street"],"bpmMin":120,"bpmMax":130,"minutes":10,"build":true}},
{id:"street-set-20",g:"street",e:"\ud83d\udea6",n:"Street Set 20 min",h:"Generator Set DJ · 20 min · 120–130 BPM · Street Set",act:{"type":"setdj","styles":["street"],"bpmMin":120,"bpmMax":130,"minutes":20,"build":true}},
{id:"street-fx-warehouse",g:"street",e:"\ud83c\udf9a",n:"Street Warehouse FX",h:"Loop FX · Street Set · Berlin Warehouse",act:{"type":"loopfx","pack":"street","preset":"warehouse"}},
{id:"street-pack",g:"street",e:"\ud83d\udea6",n:"Paczka Street Set (FX)",h:"Otwiera Loop FX z pakietem Street Set",act:{"type":"loopfx","pack":"street"}},
{id:"set-mix-gq-10",g:"setmix",e:"\ud83c\udf9b",n:"Mix Genius + Queen 10 min",h:"Generator Set DJ · 10 min · 120–130 BPM · Genius + Queen",act:{"type":"setdj","styles":["genius","queen"],"bpmMin":120,"bpmMax":130,"minutes":10,"build":true}},
{id:"set-mix-gn-20",g:"setmix",e:"\ud83c\udf9b",n:"Mix Genius + Neon 20 min",h:"Generator Set DJ · 20 min · 120–126 BPM · Genius + Neon",act:{"type":"setdj","styles":["genius","neon"],"bpmMin":120,"bpmMax":126,"minutes":20,"build":true}},
{id:"set-mix-all-30",g:"setmix",e:"\ud83c\udf9b",n:"Mix DaX 30 min",h:"Generator Set DJ · 30 min · 120–130 · Genius + Queen + Neon + Street",act:{"type":"setdj","styles":["genius","queen","neon","street"],"bpmMin":120,"bpmMax":130,"minutes":30,"build":true}},
{id:"set-mix-xg-20",g:"setmix",e:"\ud83c\udf9b",n:"Mix Christmas + Genius 20 min",h:"Generator Set DJ · 20 min · 126–130 BPM · Xmas + Genius",act:{"type":"setdj","styles":["xmas","genius"],"bpmMin":126,"bpmMax":130,"minutes":20,"build":true}},
{id:"set-mix-rap-10",g:"setmix",e:"\ud83c\udf9b",n:"Mix Rap + Moje 10 min",h:"Generator Set DJ · 10 min · 88–100 BPM · Polski Rap + Moje Sample",act:{"type":"setdj","styles":["polrap","moje"],"bpmMin":88,"bpmMax":100,"minutes":10,"build":true}},
{id:"set-mix-qs-20",g:"setmix",e:"\ud83c\udf9b",n:"Mix Queen + Street 20 min",h:"Generator Set DJ · 20 min · 124–130 BPM · Queen + Street",act:{"type":"setdj","styles":["queen","street"],"bpmMin":124,"bpmMax":130,"minutes":20,"build":true}},
{id:"set-mix-ns-30",g:"setmix",e:"\ud83c\udf9b",n:"Mix Neon + Street 30 min",h:"Generator Set DJ · 30 min · 120–126 BPM · Neon + Street",act:{"type":"setdj","styles":["neon","street"],"bpmMin":120,"bpmMax":126,"minutes":30,"build":true}},
{id:"set-mix-xs-20",g:"setmix",e:"\ud83c\udf9b",n:"Mix Christmas + Street 20 min",h:"Generator Set DJ · 20 min · 126–130 BPM · Xmas + Street",act:{"type":"setdj","styles":["xmas","street"],"bpmMin":126,"bpmMax":130,"minutes":20,"build":true}},
{id:"fx-glitch-queen",g:"fx",e:"\ud83c\udf9a",n:"Glitch 1/32 + Queen",h:"Loop FX · Queen Vibe · Glitch 1/32 + Crush",act:{"type":"loopfx","pack":"queen","preset":"glitch32"}},
{id:"fx-clean-genius",g:"fx",e:"\ud83c\udf9a",n:"Clean reset · Genius",h:"Loop FX · Genius Special · Clean (reset FX)",act:{"type":"loopfx","pack":"genius","preset":"clean"}},
{id:"fx-dub-moje",g:"fx",e:"\ud83c\udf9a",n:"Dub Echo · Moje Sample",h:"Loop FX · Moje Sample · Dub Echo",act:{"type":"loopfx","pack":"moje","preset":"dub"}},
{id:"fx-tape-street",g:"fx",e:"\ud83c\udf9a",n:"Tape stop · Street",h:"Loop FX · Street Set · Tape Stop Drop",act:{"type":"loopfx","pack":"street","preset":"tapedrop"}},
{id:"fx-crush-xmas",g:"fx",e:"\ud83c\udf9a",n:"8-bit Crush · Christmas",h:"Loop FX · Berlin Christmas · 8-bit Crush",act:{"type":"loopfx","pack":"xmas","preset":"crush8"}},
{id:"fx-reverse-queen",g:"fx",e:"\u23ea",n:"Reverse · Queen Vibe",h:"Loop FX · Queen Vibe · Clean + reverse (bez autostartu)",act:{"type":"loopfx","pack":"queen","preset":"clean","reverse":true}},
{id:"viz-sunmoon",g:"viz",e:"\u2600\ufe0f",n:"Słońce Księżyc Jeleń",h:"Otwiera wizualizację Słońce Księżyc Jeleń (reaguje na dźwięk)",act:{"type":"sunmoon"}},
{id:"viz-xmas",g:"viz",e:"\ud83c\udf84",n:"Motyw wizualizacji: Święta",h:"Ustawia motyw MilkDrop Święta (bez startu radia)",act:{"type":"viz","theme":"xmas"}},
{id:"viz-diablo",g:"viz",e:"\ud83d\ude08",n:"Motyw wizualizacji: Diablo",h:"Ustawia motyw MilkDrop Diablo (bez startu radia)",act:{"type":"viz","theme":"diablo"}},
{id:"viz-alien",g:"viz",e:"\ud83d\udc7d",n:"Motyw wizualizacji: Alien",h:"Ustawia motyw MilkDrop Alien (bez startu radia)",act:{"type":"viz","theme":"alien"}},
{id:"viz-mix",g:"viz",e:"\ud83d\udc32",n:"Motyw wizualizacji: 777 mix",h:"Ustawia motyw 777 mix (bez startu radia)",act:{"type":"viz","theme":"mix"}},
{id:"viz-clean",g:"viz",e:"\u2728",n:"Motyw wizualizacji: czysty",h:"Ustawia czysty MilkDrop, bez nakładek (bez startu radia)",act:{"type":"viz","theme":"none"}}
];
if(PRESETS.length!==77)try{console.warn('SGGenius: expected 77 presets, got '+PRESETS.length)}catch(e){}
var GBY={};GROUPS.forEach(function(g){GBY[g.id]=g});
var PBY={};PRESETS.forEach(function(p){PBY[p.id]=p});

var CSS=''+
'#sggen-win{display:none;position:fixed;inset:0;z-index:71;overflow:auto;padding:12px;color:#f1e3df;font:14px/1.4 "Segoe UI",system-ui,sans-serif;background:#0b0502}'+
'#sggen-win.sg-open{display:block}'+
'#sggen-win .in{position:relative;max-width:1100px;margin:0 auto;background:#140a0cf2;border:1px solid #ffc400;border-radius:14px;padding:14px;box-shadow:0 0 30px #ffc40044}'+
'#sggen-win.sg-fs .in{max-width:none;min-height:100%;border-radius:0}'+
'#sggen-win .bar{display:flex;gap:6px;align-items:center;margin:0 0 8px}'+
'#sggen-win .bar h2{margin:0;flex:1;font-size:15px;letter-spacing:2px;color:#ffc400;text-transform:uppercase}'+
'#sggen-win button,#sggen-win input[type=search]{font:inherit;background:#24100f;color:#f1e3df;border:1px solid #5a2a16;border-radius:9px;padding:7px 10px;cursor:pointer}'+
'#sggen-win input[type=search]{flex:1;min-width:160px;cursor:text}'+
'#sggen-win button.on{border-color:#ffc400;box-shadow:0 0 10px #ffc40077;background:#3a2408}'+
'#sggen-win .row{display:flex;gap:6px;flex-wrap:wrap;align-items:center;margin:7px 0}'+
'#sggen-win .k{opacity:.75;font-size:12px}'+
'#sggen-win .sggen-g{margin:12px 0 6px;color:#ffc400;letter-spacing:1px;font-size:12px;text-transform:uppercase}'+
'#sggen-grid{display:grid;grid-template-columns:repeat(auto-fill,minmax(210px,1fr));gap:8px}'+
'#sggen-grid button.sggen-p{text-align:left;padding:10px 12px;min-height:86px;display:flex;flex-direction:column;gap:4px}'+
'#sggen-grid button.sggen-p b{color:#ffe08a;font-size:13px}'+
'#sggen-grid button.sggen-p span{opacity:.75;font-size:11px;font-weight:400}'+
'#sggen-status{font-size:12px;color:#9fffc8;min-height:18px}'+
'#sggen-empty{display:none;padding:16px;opacity:.7}'+
'@media(max-width:600px){#sggen-win{padding:6px}#sggen-win .in{padding:9px}}';

function $(i){return document.getElementById(i)}
var win=null,st={q:'',g:'all',last:null};

function status(s,bad){var e=$('sggen-status');if(e){e.textContent=s||'';e.style.color=bad?'#ff8a80':'#9fffc8'}}

function closeOthers(){
  document.dispatchEvent(new KeyboardEvent('keydown',{key:'Escape',bubbles:true,cancelable:true}));
  var pay=$('d7p-m');if(pay)pay.classList.remove('on');
  var zp=$('d7zp-win');if(zp)zp.classList.remove('d7zp-open','d7zp-fs');
}

function build(){
  if(win)return;
  var s=document.createElement('style');s.textContent=CSS;document.head.appendChild(s);
  win=document.createElement('div');win.id='sggen-win';win.setAttribute('role','dialog');win.setAttribute('aria-label','Genius Builder');
  win.innerHTML='<div class="in"><div class="bar"><h2>🧠 Genius Builder · 77 presetów</h2>'+
    '<button type="button" data-gen="fs" title="Pełny ekran (⛶)">⛶</button>'+
    '<button type="button" data-gen="close" title="Zamknij (✕ / Esc)">✕</button></div>'+
    '<div class="k">Jedno miejsce na wszystkie generatory: paczki loopów, Generator Set DJ, Loop FX, wizualizacje (w tym Słońce Księżyc Jeleń), boty i mózgi. Kliknij preset — otworzy właściwe narzędzie z wypełnionym stylem, BPM albo FX. Nic nie gra samo; główny Play nadal startuje tylko 1 ścieżkę.</div>'+
    '<div class="row" id="sggen-hub">'+
      '<button type="button" data-hub="setdj">🎛 Generator Set DJ</button>'+
      '<button type="button" data-hub="loopfx">🎚 Loop FX</button>'+
      '<button type="button" data-hub="rec">🔴 Nagrywaj LIVE</button>'+
      '<button type="button" data-hub="sun">☀️ Słońce Księżyc Jeleń</button>'+
      '<button type="button" data-hub="zaplac">💛 Zapłać / Wesprzyj</button>'+
      '<a href="sklep.html"><button type="button">🛒 Sklep D7</button></a>'+
    '</div>'+
    '<div class="row"><input type="search" id="sggen-q" placeholder="Szukaj presetu (styl, BPM, FX, paczka…)" aria-label="Szukaj presetów">'+
      '<span class="k" id="sggen-count"></span></div>'+
    '<div class="row" id="sggen-filters"><button type="button" data-gg="all" class="on">Wszystkie</button></div>'+
    '<div id="sggen-status"></div>'+
    '<div id="sggen-list"></div>'+
    '<div id="sggen-empty">Brak presetów dla tego filtra.</div>'+
    '<div class="k">77 gotowych presetów. Długi set (np. 60 min) eksportuje się w częściach po 10 min albo nagrasz go przez Nagrywaj LIVE. Radio z internetu nie wchodzi do nagrania.</div></div>';
  document.body.appendChild(win);
  var f=$('sggen-filters');
  GROUPS.forEach(function(g){
    var b=document.createElement('button');b.type='button';b.setAttribute('data-gg',g.id);b.textContent=g.e+' '+g.n;f.appendChild(b);
  });
  win.addEventListener('click',onClick);
  $('sggen-q').addEventListener('input',function(){st.q=this.value||'';render()});
}

function render(){
  if(!win)return;
  var q=(st.q||'').toLowerCase().trim();
  var list=PRESETS.filter(function(p){
    if(st.g!=='all'&&p.g!==st.g)return false;
    if(!q)return true;
    var g=GBY[p.g];
    var hay=(p.id+' '+p.n+' '+p.h+' '+(g?g.n:'')+' '+(p.act.type||'')).toLowerCase();
    return hay.indexOf(q)>=0;
  });
  $('sggen-count').textContent=list.length+' / 77';
  var host=$('sggen-list');host.innerHTML='';
  $('sggen-empty').style.display=list.length?'none':'block';
  var last='';
  list.forEach(function(p){
    if(p.g!==last){
      last=p.g;var h=document.createElement('div');h.className='sggen-g';var g=GBY[p.g];h.textContent=(g?g.e+' '+g.n:p.g);host.appendChild(h);
      var grid=document.createElement('div');grid.id='sggen-grid-'+p.g;grid.className='';grid.style.cssText='display:grid;grid-template-columns:repeat(auto-fill,minmax(210px,1fr));gap:8px';host.appendChild(grid);
    }
    var grid=host.lastChild;
    var b=document.createElement('button');b.type='button';b.className='sggen-p'+(st.last===p.id?' on':'');b.setAttribute('data-preset',p.id);
    b.innerHTML='<b>'+p.e+' '+p.n+'</b><span>'+p.h+'</span>';
    grid.appendChild(b);
  });
}

function onClick(e){
  var t=e.target.closest('button');if(!t)return;
  var a=t.getAttribute('data-gen');
  if(a==='close'){closeWin();return}
  if(a==='fs'){toggleFs();return}
  var gg=t.getAttribute('data-gg');
  if(gg){st.g=gg;win.querySelectorAll('[data-gg]').forEach(function(b){b.classList.toggle('on',b===t)});render();return}
  var hub=t.getAttribute('data-hub');
  if(hub){hubOpen(hub);return}
  var id=t.getAttribute('data-preset');
  if(id)apply(id);
}

function hubOpen(hub){
  if(hub==='setdj'){closeWin();if(window.SGSetDJ&&SGSetDJ.ui)SGSetDJ.ui.open();else status('Generator Set DJ jeszcze się ładuje.',true);return}
  if(hub==='loopfx'){closeWin();if(window.SGLoopFX&&SGLoopFX.ui)SGLoopFX.ui.open();else status('Loop FX jeszcze się ładuje.',true);return}
  if(hub==='rec'){if(window.SGBus)SGBus.openPanel();status('Panel Nagrywaj LIVE jest na dole po lewej.');return}
  if(hub==='sun'){closeWin();if(window.SGSunMoon)SGSunMoon.open();else status('Wizualizacja się ładuje.',true);return}
  if(hub==='zaplac'){closeWin();if(window.D7Zaplac)D7Zaplac.open();else location.hash='#zaplac';return}
}

function apply(id){
  var p=typeof id==='string'?PBY[id]:id;if(!p){status('Nieznany preset.',true);return}
  st.last=p.id;render();
  var a=p.act||{};
  if(a.type==='setdj'){
    closeWin();
    if(!(window.SGSetDJ&&SGSetDJ.ui&&SGSetDJ.ui.apply)){status('Generator Set DJ jeszcze się ładuje — spróbuj za chwilę.',true);return}
    return SGSetDJ.ui.apply({styles:a.styles,bpmMin:a.bpmMin,bpmMax:a.bpmMax,minutes:a.minutes,build:!!a.build}).then(function(){
      /* plan is built, playback stays off until ▶ Play */
    }).catch(function(e){status((e&&e.message)||String(e),true)});
  }
  if(a.type==='loopfx'){
    closeWin();
    if(!(window.SGLoopFX&&SGLoopFX.ui&&SGLoopFX.ui.apply)){status('Loop FX jeszcze się ładuje — spróbuj za chwilę.',true);return}
    return SGLoopFX.ui.apply({pack:a.pack,preset:a.preset,reverse:!!a.reverse,bpm:a.bpm});
  }
  if(a.type==='sunmoon'){
    closeWin();
    if(window.SGSunMoon)SGSunMoon.open();else status('Wizualizacja Słońce Księżyc Jeleń jeszcze się ładuje.',true);
    return;
  }
  if(a.type==='viz'){
    closeWin();
    var btn=document.querySelector('[data-th="'+a.theme+'"]');
    if(btn)btn.click();
    var kali=$('kali')||$('mk-w');if(kali)kali.scrollIntoView({block:'start'});
    return;
  }
  if(a.type==='pack'){
    closeWin();
    var el=$(a.target);
    if(el){el.style.display='';el.scrollIntoView({block:'start'});try{el.style.outline='2px solid #ffc400';setTimeout(function(){el.style.outline=''},2400)}catch(e){}}
    else status('Karta paczki nie jest na tej stronie.',true);
    return;
  }
  if(a.type==='bot'){
    closeWin();
    if(a.mode==='g'&&$('m-g'))$('m-g').click();
    if(a.mode==='all'&&$('m-all'))$('m-all').click();
    var who=$('who');if(who&&a.who){who.value=a.who;try{who.dispatchEvent(new Event('change'))}catch(e){}}
    var q=$('q');if(q&&a.prompt){q.value=a.prompt;q.focus()}
    var chat=$('chat');if(chat)chat.scrollIntoView({block:'start'});
    return;
  }
  status('Ten preset nie ma akcji.',true);
}

function openWin(){
  build();
  closeOthers();
  win.classList.add('sg-open');document.body.style.overflow='hidden';
  render();
  var q=$('sggen-q');if(q)q.focus({preventScroll:true});
  status('77 presetów gotowych. Kliknięcie stosuje ustawienia — bez autoodtwarzania.');
}
function closeWin(){
  if(!win||!win.classList.contains('sg-open'))return;
  if(document.fullscreenElement===win){try{document.exitFullscreen()}catch(e){}}
  win.classList.remove('sg-open','sg-fs');document.body.style.overflow='';
  if(location.hash==='#genius'||location.hash==='#geniusbuilder'){try{history.replaceState(null,'',location.pathname+location.search)}catch(e){}}
}
function toggleFs(){
  if(!win)return;
  if(document.fullscreenElement||document.webkitFullscreenElement){var x=document.exitFullscreen||document.webkitExitFullscreen;x&&x.call(document);win.classList.remove('sg-fs');return}
  win.classList.add('sg-fs');var f=win.requestFullscreen||win.webkitRequestFullscreen;if(f)try{var p=f.call(win);p&&p.catch&&p.catch(function(){})}catch(e){}
}

function inject(){
  if($('sggen-btn'))return;
  var navStatic=$('genius-nav');
  var b=document.createElement('button');b.type='button';b.id='sggen-btn';b.className='g tool';b.textContent='Genius G 🧠';b.title='Genius Builder — 77 presetów (#genius)';
  if(!navStatic){var host=document.querySelector('.top .row')||document.querySelector('.top')||document.body;host.appendChild(b)}
  if(!$('genius')){
    var card=document.createElement('div');card.className='c';card.id='genius';
    card.innerHTML='<h2>🧠 Genius Builder · 77 presetów</h2><p class="k">Jedno okno na wszystkie generatory: paczki loopów, Generator Set DJ, Loop FX, wizualizacje (Słońce Księżyc Jeleń), boty i mózgi. 77 gotowych presetów — klik otwiera narzędzie z ustawionym stylem, BPM albo FX. Nic nie gra samo.</p><div class="row"><button type="button" class="btn" id="sggen-open2">🧠 Otwórz Genius Builder</button></div>';
    var after=$('setdj')||$('loopfx');var main=document.querySelector('main');
    if(after&&after.parentNode)after.parentNode.insertBefore(card,after.nextSibling);
    else{var first=main&&main.querySelector('.c');if(first&&first.parentNode)first.parentNode.insertBefore(card,first.nextSibling);else document.body.appendChild(card)}
  }
  var gear=$('gear');if(gear)gear.addEventListener('click',function(){closeWin()},true);
}

function boot(){
  inject();
  document.addEventListener('click',function(e){
    var t=e.target.closest&&e.target.closest('#sggen-btn,#sggen-open2,[data-open-genius]');if(!t)return;
    if(win&&win.classList.contains('sg-open')&&t.id==='sggen-btn'){closeWin();return}
    openWin();
  });
  document.addEventListener('keydown',function(e){if((e.key==='Escape'||e.key==='Esc')&&win&&win.classList.contains('sg-open'))closeWin()},true);
  document.addEventListener('fullscreenchange',function(){if(win&&!document.fullscreenElement)win.classList.remove('sg-fs')});
  function checkHash(){if(location.hash==='#genius'||location.hash==='#geniusbuilder')openWin()}
  window.addEventListener('hashchange',checkHash);
  if(document.readyState==='complete')setTimeout(checkHash,400);else window.addEventListener('load',function(){setTimeout(checkHash,600)});
}

window.SGGenius={version:VERSION,PRESETS:PRESETS,GROUPS:GROUPS,open:function(){build();openWin()},close:function(){closeWin()},apply:apply,count:PRESETS.length};
if(document.body)boot();else document.addEventListener('DOMContentLoaded',boot);
})();
