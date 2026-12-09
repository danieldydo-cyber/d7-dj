// Cosmos Bandit D7 · service worker (scope /holo7/): network-first, cache fallback offline.
const C = 'cosmos-bandit-v2.3.0';
const FILES = [
  './',
  './index.html',
  './holo7.css',
  './manifest.webmanifest',
  './js/app.js',
  './js/engine.js',
  './js/data.js',
  './js/styles77.js',
  './js/vis.js',
  './js/setgen.js',
  './js/repair.js',
  './js/scenes.js',
  './js/clubset.js',
  './js/kosmos-sounds.js'
];
self.addEventListener('install', e => {
  e.waitUntil(caches.open(C).then(c => c.addAll(FILES)).then(() => self.skipWaiting()));
});
self.addEventListener('activate', e => {
  e.waitUntil(
    caches.keys().then(ks => Promise.all(ks.filter(k => k.startsWith('cosmos-bandit-') && k !== C).map(k => caches.delete(k))))
      .then(() => self.clients.claim())
  );
});
self.addEventListener('fetch', e => {
  const u = new URL(e.request.url);
  if (e.request.method !== 'GET' || u.origin !== location.origin) return;
  if (!u.pathname.includes('/holo7/')) return;
  e.respondWith(
    fetch(e.request).then(r => {
      if (r.ok) {
        const cp = r.clone();
        caches.open(C).then(c => c.put(e.request, cp));
      }
      return r;
    }).catch(() => caches.match(e.request).then(r => r || caches.match('./index.html')))
  );
});
