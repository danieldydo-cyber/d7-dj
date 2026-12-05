/* D7 DJ support banner — voluntary donation, injected on all front pages. No payment processing. */
(function(){
  if (window.__d7supportBanner) return; window.__d7supportBanner = 1;
  var FB = 'https://www.facebook.com/share/19odcEUtXX/';
  var WA = 'https://wa.me/48730377357';
  var MAIL = 'mailto:danieldydo@gmail.com';
  var TT_DAX = 'https://vm.tiktok.com/ZN8uqSuvJ/';
  var TT = 'https://vm.tiktok.com/ZN8x3MWE7/';
  var CSS = ''
    + '#d7-support-banner,.d7-support-banner{display:block;margin:0;padding:8px 12px;'
    + 'background:linear-gradient(90deg,#2a0608,#1a0418 45%,#12061a);border-bottom:1px solid #ff4d00;'
    + 'color:#f1e3df;font:13px/1.45 system-ui,sans-serif;position:relative;z-index:20}'
    + '.d7-support-banner .d7sb-in{display:flex;flex-wrap:wrap;gap:8px 12px;align-items:center;max-width:1300px;margin:auto}'
    + '.d7-support-banner b{color:#ffc400}'
    + '.d7-support-banner .d7sb-vol{color:#39ff88;font-weight:700}'
    + '.d7-support-banner a{color:#00f0ff;font-weight:700;text-decoration:none}'
    + '.d7-support-banner a.d7sb-fb{background:#1877f2;color:#fff!important;padding:5px 10px;border-radius:8px;display:inline-block}'
    + '.d7-support-banner a.d7sb-mail{background:#ffc400;color:#111!important;padding:5px 10px;border-radius:8px;display:inline-block}'
    + '.d7-support-banner a.d7sb-wa{background:#25d366;color:#031!important;padding:5px 10px;border-radius:8px;display:inline-block}'
    + '.d7-support-banner a.d7sb-ttdax{background:#fe2c55;color:#fff!important;padding:5px 10px;border-radius:8px;display:inline-block}'
    + '.d7-support-banner a.d7sb-tt{background:#010101;color:#fff!important;padding:5px 10px;border-radius:8px;display:inline-block;box-shadow:0 0 0 1px #25f4ee,0 0 0 2px #fe2c55}'
    + '.d7-support-banner button.d7sb-cp{background:#24100f;color:#f1e3df;border:1px solid #ff4d00;border-radius:8px;padding:4px 8px;cursor:pointer;font:700 12px system-ui}'
    + '.d7-support-banner button.d7sb-cp:hover{border-color:#ffc400;color:#ffc400}';
  var HTML = ''
    + '<div class="d7sb-in">'
    + '<b>Wesprzyj D7 DJ 200 PLN</b> <span class="d7sb-vol">· Wesprzyj dobrowolnie</span>'
    + '<span>BLIK na telefon <b>730 377 357</b></span>'
    + '<button type="button" class="d7sb-cp" data-d7cp="730377357" title="Kopiuj numer BLIK">📋 BLIK</button>'
    + '<span>tytuł/kod <b>D7-ZWW3</b></span>'
    + '<button type="button" class="d7sb-cp" data-d7cp="D7-ZWW3" title="Kopiuj kod">📋 kod</button>'
    + '<span>lub przelew Nest Bank IBAN <b>PL45 1870 1045 2083 1058 7576 0001</b>, odbiorca <b>Daniel Dydo</b>, BIC <b>NESBPLPW</b></span>'
    + '<a class="d7sb-wa" href="'+WA+'" target="_blank" rel="noopener">WhatsApp</a>'
    + '<a class="d7sb-fb" href="'+FB+'" target="_blank" rel="noopener">Facebook</a>'
    + '<a class="d7sb-mail" href="'+MAIL+'" title="Napisz do Daniela: danieldydo@gmail.com">✉ E-mail</a>'
    + '<a class="d7sb-ttdax" href="'+TT_DAX+'" target="_blank" rel="noopener">DJ DaX TikTok</a>'
    + '<a class="d7sb-tt" href="'+TT+'" target="_blank" rel="noopener">TikTok 🎵</a>'
    + '</div>';
  function cp(t, btn){
    var ok = function(){ if(!btn) return; var o=btn.textContent; btn.textContent='✅ Skopiowano'; setTimeout(function(){btn.textContent=o},1500); };
    (navigator.clipboard ? navigator.clipboard.writeText(t) : Promise.reject()).then(ok).catch(function(){
      var x=document.createElement('textarea'); x.value=t; document.body.appendChild(x); x.select();
      try{ document.execCommand('copy'); ok(); }catch(e){}
      x.remove();
    });
  }
  function bind(root){
    (root || document).querySelectorAll('[data-d7cp]').forEach(function(b){
      if (b.__d7cp) return; b.__d7cp = 1;
      b.addEventListener('click', function(){ cp(b.getAttribute('data-d7cp')||'', b); });
    });
  }
  function go(){
    if (!document.getElementById('d7sb-style')){
      var st=document.createElement('style'); st.id='d7sb-style'; st.textContent=CSS; document.head.appendChild(st);
    }
    var existing = document.getElementById('d7-support-banner');
    if (!existing){
      var mounts = document.querySelectorAll('[data-d7-support-mount]');
      if (mounts.length){
        mounts.forEach(function(m){ if(!m.innerHTML.trim()){ m.classList.add('d7-support-banner'); m.id=m.id||'d7-support-banner'; m.innerHTML=HTML; }});
      } else if (document.body){
        var el=document.createElement('aside');
        el.id='d7-support-banner'; el.className='d7-support-banner';
        el.setAttribute('role','region'); el.setAttribute('aria-label','Wesprzyj dobrowolnie D7 DJ');
        el.innerHTML=HTML;
        document.body.insertBefore(el, document.body.firstChild);
      }
    }
    bind(document);
    fit(); [400, 1200, 3000].forEach(function(t){ setTimeout(fit, t); }); addEventListener('resize', fit);
  }
  /* v4.5: floating chips (D Unit / Visions / MK3 / Studio) are position:fixed top-left and used to cover the banner buttons -> push the banner below them */
  function fit(){
    var b=document.getElementById('d7-support-banner'); if(!b) return;
    var h=0; ['x77-dlink','d7-mk3-link'].forEach(function(id){ var e=document.getElementById(id); if(e){ var r=e.getBoundingClientRect(); if(r.height>0) h=Math.max(h,r.bottom); }});
    var top=b.getBoundingClientRect().top + (window.pageYOffset||0) - (parseFloat(b.style.marginTop)||0);
    b.style.marginTop = (h>0 && top<h) ? Math.ceil(h-top+4)+'px' : '0px';
  }
  if (document.readyState==='loading') document.addEventListener('DOMContentLoaded', go); else go();
})();
