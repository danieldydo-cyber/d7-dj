/* D7 multi-tunnel failover (v4.6): the page keeps its own list of tunnel URLs (primary + backups) and, when the origin it was loaded from stops answering
   (530/502/timeout twice in a row), moves to the next working one IN ORDER: cached list (learned from /sync-manifest.json: liveUrl + backups) -> signed ntfy
   message (primary, then its backups, then older URLs). The cached last good URL stays as a fallback. Only active on tunnel hosts. */
(function(){if(window.__d7fo)return;window.__d7fo=1;
var H=location.hostname;if(!/(trycloudflare\.com|lhr\.life|serveousercontent\.com)$/.test(H))return;
var NTFY='https://ntfy.sh/d7dj-dydo-a6405ab14ae4/json?poll=1&since=all',PUB="MIIBIjANBgkqhkiG9w0BAQEFAAOCAQ8AMIIBCgKCAQEApkksDbwLwka/noKJhhTWkMskU5PlKLRNNIVqO8QefIsb6Q+RmclefKehB4RQTbgLRl83mienwVtRchgKmH80mHMPj3KpkmIgPUvs4SLGtEnEmAmDduMhI4XpZo73fW9CSZ3luNZ7BMUqKP2G/6dicaXTNKW4U0k0n+k17SjV3mrFYoVUoatKdgJDPJPA3hiCXX0CGGCpDzdU5gGq0ENvYuEgUibIImCsaSy2CTwPhOaPUR+H8/McI8DFE0geHGFx/dalUOL7Fmmk4jlkgl0pwXAzodrWLBkzHphpNbvtFZPVyQOo+w5YLyhJa818vQGY9aUDrzbYednJwZOhmtb8jwIDAQAB",KEY='d7.tunnels',O=location.origin,fails=0,busy=false;
function norm(u){return String(u||'').replace(/\/+$/,'')}
function lsGet(){try{return JSON.parse(localStorage.getItem(KEY)||'[]')}catch(e){return[]}}
function lsSet(a){try{localStorage.setItem(KEY,JSON.stringify(a.slice(0,8)))}catch(e){}}
function add(a,u){u=norm(u);if(/^https:\/\//.test(u)&&a.indexOf(u)<0)a.push(u)}
function tmo(ms){var c=new AbortController();setTimeout(function(){c.abort()},ms);return c.signal}
function ping(base,ms){return fetch(base+'/api/status',{cache:'no-store',signal:tmo(ms||6000)}).then(function(r){return r.ok&&/json/.test(r.headers.get('content-type')||'')}).catch(function(){return false})}
function learn(){return fetch('/sync-manifest.json',{cache:'no-store',signal:tmo(6000)}).then(function(r){return r.json()}).then(function(m){var a=[];add(a,O);add(a,m.liveUrl);(m.backups||[]).forEach(function(b){add(a,b)});lsGet().forEach(function(b){add(a,b)});lsSet(a)}).catch(function(){})}
function b64(s){var b=atob(s),a=new Uint8Array(b.length);for(var i=0;i<b.length;i++)a[i]=b.charCodeAt(i);return a}
function verify(p,s){try{return crypto.subtle.importKey('spki',b64(PUB),{name:'RSASSA-PKCS1-v1_5',hash:'SHA-256'},false,['verify']).then(function(k){return crypto.subtle.verify('RSASSA-PKCS1-v1_5',k,b64(s),new TextEncoder().encode(p))}).catch(function(){return false})}catch(e){return Promise.resolve(false)}}
function fromNtfy(){return fetch(NTFY,{cache:'no-store',signal:tmo(8000)}).then(function(r){return r.text()}).then(function(t){var ms=[];t.split('\n').forEach(function(l){l=l.trim();if(!l)return;try{var e=JSON.parse(l);if(e.event!=='message')return;var m=JSON.parse(e.message);ms.push(m)}catch(x){}});
  return Promise.all(ms.map(function(m){return verify(m.p,m.s).then(function(ok){return ok?JSON.parse(m.p):null})}))}).then(function(ps){var out=[];ps.filter(Boolean).reverse().slice(0,6).forEach(function(p){add(out,p.liveUrl);(p.backups||[]).forEach(function(b){add(out,b)})});return out}).catch(function(){return[]})}
function go(list,i){if(i>=list.length)return Promise.resolve(false);var u=list[i];if(u===O)return go(list,i+1);
  return ping(u,5000).then(function(ok){if(!ok)return go(list,i+1);var a=[];add(a,u);list.forEach(function(b){add(a,b)});lsSet(a);try{if(window.D7App&&D7App.setUrl)D7App.setUrl(u)}catch(e){}
    console.info('[d7-failover] '+O+' down -> '+u);location.replace(u+location.pathname+location.search+location.hash);return true})}
function failover(){if(busy)return;busy=true;var c=[];lsGet().forEach(function(u){add(c,u)});
  go(c,0).then(function(ok){if(ok)return;return fromNtfy().then(function(n){var all=c.slice();n.forEach(function(u){add(all,u)});return go(all,0)})}).then(function(ok){if(!ok){busy=false;fails=1}}).catch(function(){busy=false})}
function check(){if(busy||document.hidden)return;ping(O,6000).then(function(ok){if(ok){fails=0;learn();return}if(++fails>=2)failover()})}
learn();setInterval(check,20000);addEventListener('online',check);document.addEventListener('visibilitychange',function(){if(!document.hidden)check()});
window.D7Failover={check:check,failover:failover,list:lsGet};
})();
