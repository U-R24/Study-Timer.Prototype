/* ==========================================================================
   Study Timer — Offline Service Worker (PWA)
   ========================================================================== */

const CACHE_NAME = 'study-timer-offline-v7';

const CORE_ASSETS = [
  './',
  './index.html',
  './styles.css?v=7',
  './app.js?v=7',
  './manifest.webmanifest',
  './assets/hamu-idle.png',
  './assets/hamu-go.png',
  './assets/hamu-break.png',
  './assets/hamu-book.png',
  './assets/hamu-seed.png'
];

self.addEventListener('install', (event) => {
  event.waitUntil(
    caches.open(CACHE_NAME).then((cache) => cache.addAll(CORE_ASSETS))
  );
  self.skipWaiting();
});

self.addEventListener('activate', (event) => {
  event.waitUntil(
    caches.keys().then((keys) =>
      Promise.all(
        keys
          .filter((key) => key !== CACHE_NAME)
          .map((key) => caches.delete(key))
      )
    )
  );
  self.clients.claim();
});

self.addEventListener('fetch', (event) => {
  if (event.request.method !== 'GET') return;

  const url = new URL(event.request.url);
  if (url.origin !== self.location.origin) return;

  event.respondWith(
    caches.match(event.request, { ignoreSearch: false }).then((cached) => {
      if (cached) return cached;

      return fetch(event.request)
        .then((response) => {
          if (response && response.status === 200) {
            const copy = response.clone();
            caches.open(CACHE_NAME).then((cache) => cache.put(event.request, copy));
          }
          return response;
        })
        .catch(() => {
          if (event.request.mode === 'navigate') {
            return caches.match('./index.html');
          }
          return caches.match(event.request, { ignoreSearch: true });
        });
    })
  );
});
