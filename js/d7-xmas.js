/* D7 DJ Christmas edition — auto-on 1 Dec–6 Jan Europe/Warsaw, toggleable. Cheap snowfall, festive accents, Santa hat. */
(function(){
  if (window.__d7xmas) return; window.__d7xmas = 1;
  var KEY = 'd7.xmas';
  function warsawNow(){
    try {
      var p = new Intl.DateTimeFormat('en-GB', {timeZone:'Europe/Warsaw', year:'numeric', month:'2-digit', day:'2-digit'}).formatToParts(new Date());
      var g = {}; p.forEach(function(x){ if(x.type!=='literal') g[x.type]=+x.value; });
      return {y:g.year, m:g.month, d:g.day};
    } catch(e){
      var n=new Date(), t=n.getTime()+n.getTimezoneOffset()*60000+3600000;
      var w=new Date(t); return {y:w.getFullYear(), m:w.getMonth()+1, d:w.getDate()};
    }
  }
  function inSeason(){
    var w=warsawNow();
    return (w.m===12 && w.d>=1) || (w.m===1 && w.d<=6);
  }
  function pref(){ try{ return localStorage.getItem(KEY)||'auto'; }catch(e){ return 'auto'; } }
  function setPref(v){ try{ localStorage.setItem(KEY,v); }catch(e){} }
  function isOn(){ var p=pref(); return p==='on' || (p!=='off' && inSeason()); }

  var CSS = ''
    + 'html.d7-xmas{--f:#e31c23;--r:#c41e3a;--y:#ffd76a;--g:#1f8a4c;--n:#7dffb3}'
    + 'html.d7-xmas body{background:radial-gradient(ellipse at 50% -10%,#4a0a12,#0a0508 62%)!important}'
    + 'html.d7-xmas .top{border-bottom-color:#c9a227}'
    + 'html.d7-xmas .c{border-color:#5a1818;box-shadow:0 0 22px #c9a22722}'
    + 'html.d7-xmas h1,html.d7-xmas h2{filter:saturate(1.1)}'
    + 'html.d7-xmas .big{background:linear-gradient(90deg,#ffd76a,#e31c23,#1f8a4c);box-shadow:0 0 22px #e31c2399}'
    + 'html.d7-xmas .btn{background:linear-gradient(90deg,#e31c23,#c9a227)}'
    + 'html.d7-xmas #drag{filter:drop-shadow(0 0 14px #ffd76aaa)}'
    + '#d7-santa{display:none}'
    + 'html.d7-xmas #d7-santa{display:inline}'
    + '#d7-xmas-banner{display:none;margin:0;padding:8px 12px;background:linear-gradient(90deg,#1f8a4c,#7a0d12 42%,#5a3a00);border-bottom:1px solid #ffd76a;color:#fff8e7;font:700 14px/1.4 system-ui,sans-serif;position:relative;z-index:21;text-align:center}'
    + 'html.d7-xmas #d7-xmas-banner{display:block}'
    + '#d7-xmas-banner .d7xb-in{display:flex;flex-wrap:wrap;gap:8px 12px;align-items:center;justify-content:center;max-width:1300px;margin:auto}'
    + '#d7-xmas-banner button{background:#24100f;color:#fff8e7;border:1px solid #ffd76a;border-radius:8px;padding:4px 10px;cursor:pointer;font:700 12px system-ui}'
    + '#d7-xmas-banner button:hover{background:#3a1808;color:#ffd76a}'
    + '#d7-snow{position:fixed;inset:0;z-index:3;pointer-events:none;display:none}'
    + 'html.d7-xmas #d7-snow{display:block}'
    + 'html.d7-xmas .d7-support-banner{border-bottom-color:#ffd76a}';

  var reduced = false, snowOn = false, flakes = [], raf = 0, cnv, cx, last = 0;

  function reducedMotion(){
    try{ return !!(window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches); }catch(e){ return false; }
  }
  function flakeCount(){
    var q = (localStorage.getItem('sg.q')||'auto');
    var w = Math.max(document.documentElement.clientWidth||0, window.innerWidth||0);
    var n = w < 600 ? 16 : 28;
    if (q==='eco') n = Math.min(n, 12);
    if (q==='ultra') n = Math.min(36, n+8);
    return n;
  }
  function dprScale(){
    var q = (localStorage.getItem('sg.q')||'auto');
    var d = window.devicePixelRatio||1;
    if (q==='eco') return Math.min(1, d);
    if (q==='ultra') return Math.min(1.5, d);
    return Math.min(1.25, d);
  }
  function resizeSnow(){
    if (!cnv) return;
    var r = dprScale(), w = window.innerWidth||1, h = window.innerHeight||1;
    cnv.width = Math.max(1, w*r|0); cnv.height = Math.max(1, h*r|0);
    cnv.style.width = w+'px'; cnv.style.height = h+'px';
  }
  function seed(){
    var n = flakeCount(), w = cnv.width, h = cnv.height;
    flakes = [];
    for (var i=0;i<n;i++) flakes.push({x:Math.random()*w, y:Math.random()*h, r:0.6+Math.random()*1.8, s:0.15+Math.random()*0.55, a:0.25+Math.random()*0.5, ph:Math.random()*6.28, gold:Math.random()<0.12});
  }
  function drawStatic(){
    if (!cx || !cnv) return;
    cx.clearRect(0,0,cnv.width,cnv.height);
    flakes.forEach(function(f){
      cx.fillStyle = f.gold ? 'rgba(255,215,106,'+f.a.toFixed(2)+')' : 'rgba(255,255,255,'+f.a.toFixed(2)+')';
      cx.beginPath(); cx.arc(f.x, f.y, f.r*(dprScale()), 0, 7); cx.fill();
    });
  }
  function tick(t){
    if (!snowOn) return;
    raf = requestAnimationFrame(tick);
    if (document.hidden) return;
    if (t - last < 33) return;
    last = t;
    var w = cnv.width, h = cnv.height, sc = dprScale();
    cx.clearRect(0,0,w,h);
    for (var i=0;i<flakes.length;i++){
      var f=flakes[i];
      f.y += f.s * sc * 1.4;
      f.x += Math.sin((t/900)+f.ph)*0.35*sc;
      if (f.y>h+4){ f.y=-4; f.x=Math.random()*w; }
      if (f.x>w+4) f.x=0; else if (f.x<-4) f.x=w;
      cx.fillStyle = f.gold ? 'rgba(255,215,106,'+f.a.toFixed(2)+')' : 'rgba(255,255,255,'+f.a.toFixed(2)+')';
      cx.beginPath(); cx.arc(f.x, f.y, f.r*sc, 0, 7); cx.fill();
    }
  }
  function startSnow(){
    if (!cnv) return;
    snowOn = true; resizeSnow(); seed();
    if (reduced){ drawStatic(); return; }
    if (!raf) raf = requestAnimationFrame(tick);
  }
  function stopSnow(){
    snowOn = false;
    if (raf){ cancelAnimationFrame(raf); raf=0; }
    if (cx && cnv) cx.clearRect(0,0,cnv.width,cnv.height);
  }

  function ensureHat(){
    var d = document.getElementById('drag');
    if (!d || document.getElementById('d7-santa')) return;
    var ns = 'http://www.w3.org/2000/svg';
    var g = document.createElementNS(ns,'g'); g.id='d7-santa'; g.setAttribute('class','d7-santa');
    g.innerHTML = '<path d="M54 44 L80 6 L106 44 Z" fill="#e31c23" stroke="#7a0d12" stroke-width="1.2"/>'
      + '<ellipse cx="80" cy="44" rx="30" ry="7" fill="#f6f4ef" stroke="#ddd" stroke-width=".5"/>'
      + '<circle cx="80" cy="7" r="7" fill="#f8f6f0"/>'
      + '<circle cx="80" cy="7" r="3.2" fill="#e31c23"/>';
    d.appendChild(g);
  }

  function banner(){
    var el = document.getElementById('d7-xmas-banner');
    if (!el){
      el = document.createElement('div');
      el.id = 'd7-xmas-banner';
      el.setAttribute('role','region');
      el.setAttribute('aria-label','Wesołych Świąt od DJ DaX');
      el.innerHTML = '<div class="d7xb-in"><span>Wesołych Świąt od DJ DaX 🎄</span>'
        + '<button type="button" id="d7-xmas-toggle">Wyłącz motyw</button></div>';
      var support = document.getElementById('d7-support-banner');
      if (support && support.parentNode){
        support.parentNode.insertBefore(el, support.nextSibling);
      } else if (document.body){
        document.body.insertBefore(el, document.body.firstChild);
      }
    }
    var btn = document.getElementById('d7-xmas-toggle');
    if (btn && !btn.__d7x){
      btn.__d7x = 1;
      btn.addEventListener('click', function(){
        setPref(isOn() ? 'off' : 'on');
        apply();
      });
    }
    if (btn) btn.textContent = isOn() ? 'Wyłącz motyw' : 'Włącz motyw 🎄';
  }

  function ensureSnow(){
    cnv = document.getElementById('d7-snow');
    if (!cnv){
      cnv = document.createElement('canvas');
      cnv.id = 'd7-snow';
      cnv.setAttribute('aria-hidden','true');
      document.body.appendChild(cnv);
    }
    cx = cnv.getContext('2d', {alpha:true});
  }

  function apply(){
    var on = isOn();
    document.documentElement.classList.toggle('d7-xmas', on);
    if (document.body) document.body.classList.toggle('d7-xmas', on);
    banner();
    ensureHat();
    var tbtn = document.getElementById('d7-xmas-bar');
    if (tbtn) tbtn.classList.toggle('on', on);
    var tog = document.getElementById('d7-xmas-toggle');
    if (tog) tog.textContent = on ? 'Wyłącz motyw' : 'Włącz motyw 🎄';
    if (on){ ensureSnow(); startSnow(); }
    else stopSnow();
    try{ window.dispatchEvent(new CustomEvent('d7-xmas', {detail:{on:on}})); }catch(e){}
  }

  window.D7Xmas = {
    on: function(){ return isOn(); },
    season: inSeason,
    pref: pref,
    set: function(v){ setPref(v); apply(); },
    toggle: function(){ setPref(isOn()?'off':'on'); apply(); return isOn(); },
    apply: apply
  };

  function go(){
    reduced = reducedMotion();
    if (!document.getElementById('d7x-style')){
      var st=document.createElement('style'); st.id='d7x-style'; st.textContent=CSS; document.head.appendChild(st);
    }
    apply();
    var bar = document.getElementById('d7-xmas-bar');
    if (bar && !bar.__d7x){
      bar.__d7x=1;
      bar.addEventListener('click', function(){ window.D7Xmas.toggle(); });
    }
    var rz;
    addEventListener('resize', function(){
      clearTimeout(rz); rz=setTimeout(function(){ if(snowOn){ resizeSnow(); seed(); if(reduced) drawStatic(); } }, 160);
    });
    if (window.matchMedia){
      try{ window.matchMedia('(prefers-reduced-motion: reduce)').addEventListener('change', function(){ reduced=reducedMotion(); apply(); }); }catch(e){}
    }
    var x71 = document.getElementById('apk-x71');
    if (x71){
      fetch('/downloads/D7-DJ-X71.apk', {method:'HEAD'}).then(function(r){ if(!r.ok) x71.style.display='none'; }).catch(function(){});
    }
  }
  if (document.readyState==='loading') document.addEventListener('DOMContentLoaded', go); else go();
})();
