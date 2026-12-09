// Super Studio 7 · service worker (scope /studio7/): network-first, cache fallback offline.
const C = 'studio7-v1.0.0', FILES = ['./', './index.html', './studio7.css', './manifest.webmanifest', './js/app.js', './js/engine.js', './js/params.js', './js/voices.js', './js/gen7.js', './js/presets.js', './js/jupiter.js', './js/midi.js', './js/gfx.js'];
self.addEventListener('install', e => { e.waitUntil(caches.open(C).then(c => c.addAll(FILES)).then(() => self.skipWaiting())); });
self.addEventListener('activate', e => { e.waitUntil(caches.keys().then(ks => Promise.all(ks.filter(k => k.startsWith('studio7-') && k !== C).map(k => caches.delete(k)))).then(() => self.clients.claim())); });
self.addEventListener('fetch', e => { const u = new URL(e.request.url); if (e.request.method !== 'GET' || u.origin !== location.origin || !u.pathname.includes('/studio7/')) return;
  e.respondWith(fetch(e.request).then(r => { if (r.ok) { const cp = r.clone(); caches.open(C).then(c => c.put(e.request, cp)); } return r; }).catch(() => caches.match(e.request).then(r => r || caches.match('./index.html')))); });
