/* D7 Zapłać / Wesprzyj — additive payment window.
   Own window: ✕ ⛶ Esc, one window at a time. No checkout, no autoplay.
   Payment is voluntary and confirmed manually.
   QR is generated locally (inline SVG), no external API.
   The owner's Telegram contact QR (https://t.me/+48730377357) is shown only as Kontakt, never as a payment QR. */
(function(){
  if (window.__d7zaplac) return; window.__d7zaplac = 1;

  var PHONE_DISP = '730 377 357';
  var PHONE_DIGITS = '730377357';
  var PHONE_INTL = '+48730377357';
  var IBAN_DISP = 'PL45 1870 1045 2083 1058 7576 0001';
  var IBAN_COMPACT = 'PL45187010452083105875760001';
  var NAME = 'Daniel Dydo';
  var BIC = 'NESBPLPW';
  var BANK = 'Nest Bank';
  var WA = 'https://wa.me/48730377357';
  var TG = 'https://t.me/+48730377357';
  var AMOUNTS = [20, 50, 100, 200];
  var QR_PAYLOAD = PHONE_INTL + '\nBLIK na telefon · DJ DaX · Wesprzyj D7 DJ';
  var HASHES = { '#zaplac':1, '#wesprzyj':1, '#pay':1 };

  var BLIK_SVG = '<svg xmlns="http://www.w3.org/2000/svg" width="296" height="296" class="segno"><g transform="scale(8)"><path fill="#fff8f0" d="M0 0h37v37h-37z"/><path class="qrline" stroke="#1a0a14" d="M2 2.5h7m1 0h1m3 0h2m2 0h2m3 0h3m2 0h7m-33 1h1m5 0h1m1 0h3m2 0h3m3 0h3m2 0h1m1 0h1m5 0h1m-33 1h1m1 0h3m1 0h1m1 0h2m3 0h4m1 0h2m1 0h4m1 0h1m1 0h3m1 0h1m-33 1h1m1 0h3m1 0h1m3 0h1m1 0h1m1 0h1m1 0h1m3 0h2m1 0h1m2 0h1m1 0h3m1 0h1m-33 1h1m1 0h3m1 0h1m1 0h1m1 0h3m2 0h4m2 0h2m3 0h1m1 0h3m1 0h1m-33 1h1m5 0h1m2 0h2m1 0h6m3 0h4m1 0h1m5 0h1m-33 1h7m1 0h1m1 0h1m1 0h1m1 0h1m1 0h1m1 0h1m1 0h1m1 0h1m1 0h1m1 0h7m-24 1h1m1 0h1m1 0h1m1 0h2m1 0h3m3 0h1m-25 1h1m2 0h6m1 0h3m3 0h2m1 0h1m1 0h1m2 0h2m2 0h1m1 0h3m-31 1h1m1 0h1m3 0h2m1 0h1m1 0h10m1 0h2m2 0h3m-31 1h1m2 0h1m1 0h4m2 0h1m1 0h1m1 0h1m2 0h1m4 0h1m1 0h2m1 0h3m1 0h1m-33 1h2m2 0h2m3 0h1m1 0h1m1 0h1m1 0h1m1 0h2m3 0h1m2 0h2m1 0h3m1 0h1m-33 1h5m1 0h3m1 0h2m1 0h1m3 0h4m2 0h1m1 0h2m4 0h1m-32 1h3m5 0h2m3 0h2m3 0h1m1 0h4m1 0h1m2 0h1m1 0h1m-31 1h3m2 0h3m1 0h2m4 0h1m3 0h3m5 0h2m1 0h2m-31 1h1m3 0h1m2 0h3m1 0h1m3 0h1m2 0h1m2 0h4m2 0h4m-32 1h2m1 0h1m2 0h2m3 0h5m4 0h4m2 0h1m1 0h3m-27 1h2m3 0h4m2 0h1m1 0h6m1 0h3m1 0h2m-29 1h2m1 0h4m1 0h1m1 0h3m1 0h1m1 0h7m1 0h6m1 0h1m-33 1h2m1 0h3m2 0h2m1 0h6m1 0h1m3 0h1m2 0h2m3 0h3m-32 1h1m4 0h1m5 0h1m1 0h1m1 0h1m1 0h1m1 0h1m6 0h1m1 0h1m-30 1h3m5 0h4m1 0h1m3 0h7m1 0h2m1 0h3m-31 1h1m1 0h7m2 0h3m3 0h1m2 0h2m1 0h1m1 0h3m1 0h2m1 0h1m-33 1h1m1 0h1m5 0h2m1 0h3m1 0h1m1 0h2m1 0h1m2 0h1m1 0h2m3 0h1m1 0h1m-33 1h2m2 0h3m1 0h1m1 0h2m2 0h1m1 0h1m2 0h3m1 0h7m2 0h1m-25 1h3m1 0h1m1 0h5m2 0h1m1 0h2m3 0h5m-33 1h7m1 0h1m2 0h2m1 0h4m1 0h1m2 0h3m1 0h1m1 0h2m-30 1h1m5 0h1m1 0h1m4 0h1m1 0h1m1 0h2m1 0h1m1 0h1m1 0h1m3 0h1m1 0h1m1 0h1m-33 1h1m1 0h3m1 0h1m1 0h4m1 0h5m2 0h1m2 0h6m3 0h1m-33 1h1m1 0h3m1 0h1m1 0h1m3 0h1m1 0h1m1 0h3m1 0h3m4 0h1m1 0h4m-33 1h1m1 0h3m1 0h1m4 0h2m2 0h1m1 0h1m1 0h2m1 0h3m2 0h2m1 0h3m-33 1h1m5 0h1m2 0h3m1 0h2m4 0h2m1 0h1m3 0h7m-33 1h7m1 0h1m1 0h1m1 0h1m2 0h3m1 0h1m2 0h3m1 0h5"/></g></svg>';
  var TG_SVG = '<svg xmlns="http://www.w3.org/2000/svg" width="232" height="232" class="segno"><g transform="scale(8)"><path fill="#fff" d="M0 0h29v29h-29z"/><path class="qrline" stroke="#229ed9" d="M2 2.5h7m2 0h2m1 0h2m2 0h1m1 0h7m-25 1h1m5 0h1m1 0h1m1 0h1m2 0h1m2 0h1m1 0h1m5 0h1m-25 1h1m1 0h3m1 0h1m1 0h3m1 0h1m1 0h1m1 0h1m1 0h1m1 0h3m1 0h1m-25 1h1m1 0h3m1 0h1m1 0h2m1 0h1m1 0h2m3 0h1m1 0h3m1 0h1m-25 1h1m1 0h3m1 0h1m3 0h1m1 0h1m1 0h1m3 0h1m1 0h3m1 0h1m-25 1h1m5 0h1m2 0h3m6 0h1m5 0h1m-25 1h7m1 0h1m1 0h1m1 0h1m1 0h1m1 0h1m1 0h7m-17 1h3m-11 1h1m5 0h1m1 0h2m2 0h2m2 0h3m2 0h3m-20 1h2m2 0h3m4 0h2m3 0h4m-24 1h2m4 0h5m2 0h1m1 0h1m1 0h1m3 0h1m1 0h2m-25 1h1m3 0h2m1 0h1m2 0h2m2 0h1m1 0h1m2 0h1m1 0h1m2 0h1m-25 1h1m1 0h1m2 0h2m1 0h2m1 0h2m1 0h2m2 0h1m5 0h1m-25 1h1m1 0h1m2 0h1m1 0h1m1 0h1m2 0h1m1 0h2m3 0h1m3 0h1m-24 1h1m2 0h1m1 0h3m1 0h2m1 0h6m1 0h3m1 0h2m-25 1h1m1 0h1m2 0h1m2 0h1m3 0h1m2 0h5m1 0h2m1 0h1m-25 1h1m4 0h2m2 0h2m1 0h2m2 0h5m1 0h1m-15 1h2m2 0h1m1 0h1m1 0h1m3 0h1m-21 1h7m2 0h3m4 0h1m1 0h1m1 0h1m3 0h1m-25 1h1m5 0h1m2 0h1m1 0h1m2 0h1m1 0h1m3 0h1m2 0h2m-25 1h1m1 0h3m1 0h1m6 0h1m1 0h6m1 0h1m-23 1h1m1 0h3m1 0h1m2 0h4m2 0h1m1 0h2m4 0h2m-25 1h1m1 0h3m1 0h1m6 0h1m2 0h1m4 0h2m1 0h1m-25 1h1m5 0h1m2 0h2m3 0h1m1 0h5m3 0h1m-25 1h7m1 0h4m2 0h3m1 0h1m2 0h1m2 0h1"/></g></svg>';

  var CSS = ''
    + '#d7zp-fab{position:fixed;right:12px;bottom:12px;z-index:2147483647;background:linear-gradient(180deg,#ffc400,#ff4d00);color:#1a0a14;border:0;border-radius:999px;padding:10px 14px;font:800 13px/1 system-ui,sans-serif;cursor:pointer;box-shadow:0 4px 18px #ff4d0088}'
    + '#d7zp-fab:hover{filter:brightness(1.08)}'
    + '#d7zp-fab.d7zp-hide{display:none}'
    + '#d7zp-win{display:none;position:fixed;inset:0;z-index:2147483647;background:#050203f2;backdrop-filter:blur(5px);overflow:auto;padding:12px;color:#f1e3df;font:14px/1.45 "Segoe UI",system-ui,sans-serif}'
    + '#d7zp-win.d7zp-open{display:block}'
    + '#d7zp-win .d7zp-in{max-width:720px;margin:0 auto;background:#140a0ceb;border:1px solid #ff4d00;border-radius:14px;padding:16px 16px 22px;box-shadow:0 0 28px #ff4d0055}'
    + '#d7zp-win.d7zp-fs .d7zp-in{max-width:none;min-height:100%;border-radius:0}'
    + '#d7zp-win .d7zp-bar{display:flex;gap:6px;align-items:center;margin:0 0 10px}'
    + '#d7zp-win .d7zp-bar h2{margin:0;flex:1;font:800 16px/1.2 system-ui,sans-serif;letter-spacing:.3px;color:#ffc400;text-transform:none;overflow:visible}'
    + '#d7zp-win .d7zp-bar button{background:#24100f;color:#f1e3df;border:1px solid #4a1a16;border-radius:9px;padding:7px 12px;cursor:pointer;font:700 16px system-ui}'
    + '#d7zp-win .d7zp-bar button:hover{border-color:#ffc400;color:#ffc400}'
    + '#d7zp-win .d7zp-card{border:1px solid #3a1414;border-radius:12px;padding:12px;background:#0e0607;margin:10px 0}'
    + '#d7zp-win .d7zp-card h3{margin:0 0 8px;color:#ffc400;font-size:15px}'
    + '#d7zp-win .d7zp-num{font:800 22px/1.2 system-ui;letter-spacing:1px;color:#fff8f0}'
    + '#d7zp-win .d7zp-iban{font:700 15px/1.4 ui-monospace,monospace;color:#fff8f0;word-break:break-all}'
    + '#d7zp-win .d7zp-row{display:flex;gap:6px;flex-wrap:wrap;align-items:center;margin:8px 0 0}'
    + '#d7zp-win button.d7zp-cp, #d7zp-win .d7zp-amt{background:#24100f;color:#f1e3df;border:1px solid #ff4d00;border-radius:8px;padding:6px 10px;cursor:pointer;font:700 13px system-ui}'
    + '#d7zp-win button.d7zp-cp:hover, #d7zp-win .d7zp-amt:hover{border-color:#ffc400;color:#ffc400}'
    + '#d7zp-win .d7zp-ok{border-color:#39ff88!important;color:#39ff88!important}'
    + '#d7zp-win ol{margin:6px 0 0 18px;padding:0}'
    + '#d7zp-win .d7zp-qr{width:200px;height:200px;background:#fff8f0;border-radius:12px;padding:8px;box-sizing:border-box}'
    + '#d7zp-win .d7zp-qr svg{width:100%;height:100%;display:block}'
    + '#d7zp-win .d7zp-grid{display:flex;gap:14px;flex-wrap:wrap;align-items:flex-start}'
    + '#d7zp-win .d7zp-note{font-size:12px;opacity:.8;margin:8px 0 0}'
    + '#d7zp-win a.d7zp-wa{background:#25d366;color:#031;padding:7px 12px;border-radius:8px;font-weight:800;text-decoration:none;display:inline-block}'
    + '#d7zp-win a.d7zp-tg{background:#229ed9;color:#fff;padding:7px 12px;border-radius:8px;font-weight:800;text-decoration:none;display:inline-block}'
    + '#d7zp-win .d7zp-tag{display:inline-block;background:#1a2a14;color:#39ff88;font-weight:800;font-size:11px;padding:2px 8px;border-radius:999px;margin-left:6px}'
    + '@media(max-width:600px){#d7zp-win{padding:6px}#d7zp-win .d7zp-in{padding:10px}#d7zp-win .d7zp-qr{width:168px;height:168px}}';

  function copy(text, btn){
    function ok(){
      if(!btn) return;
      var o = btn.getAttribute('data-label') || btn.textContent;
      btn.classList.add('d7zp-ok');
      btn.textContent = '✓ Skopiowano';
      setTimeout(function(){ btn.classList.remove('d7zp-ok'); btn.textContent = o; }, 1600);
    }
    function fb(){
      var a = document.createElement('textarea');
      a.value = text; a.setAttribute('readonly',''); a.style.cssText='position:fixed;opacity:0;left:0;top:0';
      document.body.appendChild(a); a.select();
      try{ document.execCommand('copy'); }catch(e){}
      a.remove();
    }
    if (navigator.clipboard && window.isSecureContext){
      navigator.clipboard.writeText(text).then(ok, function(){ fb(); ok(); });
    } else { fb(); ok(); }
  }

  var win, fab, opening = false;

  function closeOthers(){
    try{ if (typeof closeWin === 'function') closeWin(); }catch(e){}
    try{ if (window.__DLOOP && typeof window.__DLOOP.close === 'function') window.__DLOOP.close(); }catch(e){}
    try{ if (window.__SUPERDJ && typeof window.__SUPERDJ.close === 'function') window.__SUPERDJ.close(); }catch(e){}
    try{
      document.dispatchEvent(new KeyboardEvent('keydown', {key:'Escape', bubbles:true, cancelable:true}));
    }catch(e){}
  }

  function build(){
    if (win) return;
    var st = document.createElement('style'); st.textContent = CSS; document.head.appendChild(st);
    win = document.createElement('div');
    win.id = 'd7zp-win';
    win.setAttribute('role', 'dialog');
    win.setAttribute('aria-modal', 'true');
    win.setAttribute('aria-label', 'Zapłać / Wesprzyj');
    var amts = AMOUNTS.map(function(n){
      return '<button type="button" class="d7zp-amt" data-c="'+n+'" data-label="'+n+' PLN">'+n+' PLN</button>';
    }).join('');
    win.innerHTML = ''
      + '<div class="d7zp-in">'
      + '<div class="d7zp-bar"><h2>💛 Zapłać / Wesprzyj</h2>'
      + '<button type="button" data-d7zp="fs" title="Pełny ekran (⛶)">⛶</button>'
      + '<button type="button" data-d7zp="close" title="Zamknij (✕ / Esc)">✕</button></div>'
      + '<p>Aplikacje DJ DaX są <b>darmowe</b>. Wsparcie jest <span style="color:#39ff88;font-weight:800">dobrowolne</span> i potwierdzane ręcznie — strona nie pobiera płatności automatycznie.</p>'
      + '<div class="d7zp-card"><h3>BLIK na telefon</h3>'
      + '<div class="d7zp-grid">'
      + '<div style="flex:1;min-width:220px">'
      + '<div class="d7zp-num">'+PHONE_DISP+'</div>'
      + '<div class="d7zp-note">+48 730 377 357</div>'
      + '<div class="d7zp-row">'
      + '<button type="button" class="d7zp-cp" data-c="'+PHONE_DIGITS+'" data-label="📋 Kopiuj numer">📋 Kopiuj numer</button>'
      + '<button type="button" class="d7zp-cp" data-c="'+PHONE_INTL+'" data-label="📋 Kopiuj +48">📋 Kopiuj +48</button>'
      + '</div>'
      + '<p class="d7zp-note"><b>Jak zapłacić:</b></p>'
      + '<ol>'
      + '<li>Otwórz aplikację swojego banku</li>'
      + '<li>Wybierz <b>BLIK</b></li>'
      + '<li>Wybierz <b>Przelew na telefon</b></li>'
      + '<li>Wpisz numer <b>730 377 357</b></li>'
      + '<li>Podaj kwotę i w tytule np. „Wesprzyj D7 DJ”</li>'
      + '</ol>'
      + '<p class="d7zp-note">To nie jest 6-cyfrowy kod BLIK (te wygasają). To stały numer telefonu do przelewu BLIK.</p>'
      + '</div>'
      + '<div>'
      + '<div class="d7zp-qr" title="Kod QR z numerem telefonu i opisem">'+BLIK_SVG+'</div>'
      + '<div class="d7zp-note">QR (lokalny): numer '+PHONE_INTL+' + opis BLIK. Po zeskanowaniu wpisz ten numer w przelewie na telefon.</div>'
      + '</div></div></div>'
      + '<div class="d7zp-card"><h3>Przelew tradycyjny · '+BANK+'</h3>'
      + '<div class="d7zp-iban">'+IBAN_DISP+'</div>'
      + '<div class="d7zp-note">Odbiorca: <b>'+NAME+'</b> · BIC/SWIFT: <b>'+BIC+'</b></div>'
      + '<div class="d7zp-row">'
      + '<button type="button" class="d7zp-cp" data-c="'+IBAN_COMPACT+'" data-label="📋 Kopiuj IBAN">📋 Kopiuj IBAN</button>'
      + '<button type="button" class="d7zp-cp" data-c="'+NAME+'" data-label="📋 Kopiuj odbiorcę">📋 Kopiuj odbiorcę</button>'
      + '</div></div>'
      + '<div class="d7zp-card"><h3>Kwota sugerowana <span class="d7zp-tag">dobrowolnie</span></h3>'
      + '<div class="d7zp-row">'+amts+'</div>'
      + '<p class="d7zp-note">Przycisk kopiuje kwotę. Możesz wpisać dowolną inną albo nic nie wpłacać — apka zostaje darmowa.</p></div>'
      + '<div class="d7zp-card"><h3>Kontakt <span class="d7zp-tag">to nie jest kod płatności</span></h3>'
      + '<div class="d7zp-grid">'
      + '<div class="d7zp-qr" title="Kontakt Telegram">'+TG_SVG+'</div>'
      + '<div style="flex:1;min-width:200px">'
      + '<p>Ten kod to <b>kontakt Telegram</b> na numer +48 730 377 357 — nie używaj go jako kodu BLIK ani przelewu.</p>'
      + '<div class="d7zp-row">'
      + '<a class="d7zp-tg" href="'+TG+'" target="_blank" rel="noopener">Telegram</a>'
      + '<a class="d7zp-wa" href="'+WA+'" target="_blank" rel="noopener">WhatsApp</a>'
      + '</div>'
      + '<p class="d7zp-note">Po przelewie możesz napisać, za co jest wsparcie. Potwierdzam ręcznie.</p>'
      + '</div></div></div>'
      + '</div>';
    document.body.appendChild(win);
    win.addEventListener('click', function(e){
      var t = e.target.closest('[data-d7zp],button.d7zp-cp,button.d7zp-amt');
      if (!t) return;
      var act = t.getAttribute('data-d7zp');
      if (act === 'close'){ closeWin(); return; }
      if (act === 'fs'){ toggleFs(); return; }
      var c = t.getAttribute('data-c');
      if (c) copy(c, t);
    });
  }

  function toggleFs(){
    if (!win) return;
    win.classList.toggle('d7zp-fs');
    var box = win.querySelector('.d7zp-in');
    if (!box) return;
    try{
      if (win.classList.contains('d7zp-fs')){
        if (box.requestFullscreen) box.requestFullscreen().catch(function(){});
        else if (box.webkitRequestFullscreen) box.webkitRequestFullscreen();
      } else if (document.fullscreenElement){
        document.exitFullscreen().catch(function(){});
      }
    }catch(e){}
  }

  function openWin(){
    build();
    if (win.classList.contains('d7zp-open')) return;
    opening = true;
    closeOthers();
    win.classList.add('d7zp-open');
    win.classList.remove('d7zp-fs');
    if (fab) fab.classList.add('d7zp-hide');
    var x = win.querySelector('[data-d7zp=close]');
    if (x) try{ x.focus(); }catch(e){}
    opening = false;
    if (HASHES[location.hash]){
      try{ history.replaceState(null, '', location.pathname + location.search); }catch(e){}
    }
  }

  function closeWin(){
    if (!win) return;
    win.classList.remove('d7zp-open', 'd7zp-fs');
    if (fab) fab.classList.remove('d7zp-hide');
    try{ if (document.fullscreenElement) document.exitFullscreen().catch(function(){}); }catch(e){}
  }

  function injectButtons(){
    var btn = document.createElement('button');
    btn.type = 'button';
    btn.id = 'd7zp-open';
    btn.className = 'btn';
    btn.textContent = '💛 Zapłać / Wesprzyj';
    btn.title = 'BLIK na telefon, przelew Nest Bank, QR (#zaplac)';
    btn.addEventListener('click', function(e){ e.preventDefault(); openWin(); });

    var placed = false;
    var blik = document.querySelector('button[data-w="blik"], button[data-act="open"][data-w="blik"]');
    if (blik && blik.parentNode){
      blik.parentNode.insertBefore(btn, blik.nextSibling);
      placed = true;
    }
    if (!placed){
      var bar = document.querySelector('#d7-support-banner .d7sb-in, .d7-support-banner .d7sb-in, #support');
      if (bar){ bar.appendChild(btn); placed = true; }
    }
    if (!placed){
      var row = document.querySelector('.row, header, #bar, nav, .toolbar');
      if (row){ row.appendChild(btn); placed = true; }
    }
    fab = document.createElement('button');
    fab.type = 'button';
    fab.id = 'd7zp-fab';
    fab.textContent = '💛 Zapłać';
    fab.title = 'Zapłać / Wesprzyj (#zaplac)';
    fab.addEventListener('click', function(e){ e.preventDefault(); openWin(); });
    document.body.appendChild(fab);
    /* If a toolbar button is already visible, keep the FAB as a backup on small/other pages too. */
  }

  document.addEventListener('keydown', function(e){
    if ((e.key === 'Escape' || e.key === 'Esc') && win && win.classList.contains('d7zp-open') && !opening){
      if (win.classList.contains('d7zp-fs')){
        win.classList.remove('d7zp-fs');
        try{ if (document.fullscreenElement) document.exitFullscreen().catch(function(){}); }catch(err){}
      } else {
        closeWin();
      }
      e.stopPropagation();
    }
  }, true);

  function checkHash(){
    if (HASHES[location.hash]) openWin();
  }

  function boot(){
    if (!document.body) return;
    build();
    injectButtons();
    checkHash();
  }
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', boot);
  else boot();
  window.addEventListener('hashchange', checkHash);
  window.addEventListener('load', function(){ setTimeout(checkHash, 300); });

  window.D7Zaplac = {
    open: openWin,
    close: closeWin,
    phone: PHONE_DISP,
    iban: IBAN_DISP,
    qrPayload: QR_PAYLOAD,
    telegram: TG
  };
})();
