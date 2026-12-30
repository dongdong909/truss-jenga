const CACHE_NAME = 'truss-jenga-v7';
const ASSETS = [
  './',
  './index.html',
  './styles.css?v=7',
  './manifest.json',
  './icons/icon.svg',
  './js/truss-solver.js?v=7',
  './js/levels.js?v=7',
  './js/renderer.js?v=7',
  './js/tutorial.js?v=7',
  './js/editor.js?v=7',
  './js/fbd-practice.js?v=7',
  './js/audio.js?v=7',
  './js/qrcode-lite.js?v=7',
  './js/network.js?v=7',
  './js/app.js?v=7'
];

self.addEventListener('install', (event) => {
  event.waitUntil(
    caches.open(CACHE_NAME).then((cache) => cache.addAll(ASSETS)).then(() => self.skipWaiting())
  );
});

self.addEventListener('activate', (event) => {
  event.waitUntil(
    caches.keys().then((keys) =>
      Promise.all(keys.filter((k) => k !== CACHE_NAME).map((k) => caches.delete(k)))
    ).then(() => self.clients.claim())
  );
});

self.addEventListener('fetch', (event) => {
  if (event.request.method !== 'GET') return;
  const url = new URL(event.request.url);
  if (url.origin !== location.origin) return;
  event.respondWith(
    fetch(event.request)
      .then((resp) => {
        const clone = resp.clone();
        caches.open(CACHE_NAME).then((cache) => cache.put(event.request, clone));
        return resp;
      })
      .catch(() => caches.match(event.request))
  );
});
