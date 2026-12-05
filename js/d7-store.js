/* D7 Store: free downloads for all apps. Support banner is an optional voluntary donation (Wesprzyj dobrowolnie). */
(function(){var R=document.getElementById('d7-store');if(!R)return;var esc=s=>String(s==null?'':s).replace(/[&<>"]/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;'}[c]));
var cur=localStorage.getItem('d7.cur')||'PLN',D;
function price(p){return '<b style="color:#39ff88">FREE / 0 PLN</b> <span class="k">· otwarte dla wszystkich</span>'}
function render(){R.innerHTML='<div class="k" style="margin-bottom:8px">Wszystkie aplikacje D7 DJ są darmowe. Wesprzyj dobrowolnie — baner powyżej (200 PLN, BLIK, kod D7-ZWW3).</div><div style="display:grid;grid-template-columns:repeat(auto-fill,minmax(230px,1fr));gap:10px">'+
 D.products.map(p=>{
  var dl=p.file?`<a class="btn tool" href="${esc(p.file)}" download>⬇ Pobierz za darmo</a>`:(p.demo?`<a class="btn tool" href="${esc(p.demo)}">▶ Otwórz za darmo</a>`:'');
  var demo=p.demo&&p.file?`<a class="g tool" href="${esc(p.demo)}" target="_blank" rel="noopener">▶ Demo</a>`:'';
  return `<div class="c" style="margin:0;padding:10px"><img src="${esc(p.img)}" alt="" loading="lazy" style="width:100%;aspect-ratio:16/10;object-fit:cover;border-radius:8px;background:#000"><b style="display:block;margin-top:6px;color:#ffc400">${esc(p.name)}</b><div class="k" style="min-height:36px">${esc(p.desc)}</div><div style="margin:6px 0">${price(p)}</div><div class="row">${demo}${dl}</div></div>`;
 }).join('')+'</div>';
}
fetch('/store-products.json',{cache:'no-cache'}).then(r=>r.json()).then(j=>{D=j;render()}).catch(()=>R.textContent='⚠ Nie udało się wczytać produktów.')})();
