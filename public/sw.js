const CACHE_NAME = 'pharma-kreuztrainer-v28';
const CORE_ASSETS = [
  '/',
  '/index.html',
  '/styles.css?v=28',
  '/app.js?v=28',
  '/diagrams.js?v=28',
  '/favicon.svg',
  '/manifest.webmanifest',
  '/data/questions.json?v=28',
  '/data/drugs.json?v=28',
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
      Promise.all(keys.filter((k) => k !== CACHE_NAME).map((k) => caches.delete(k)))
    )
  );
  self.clients.claim();
});

self.addEventListener('fetch', (event) => {
  if (event.request.method !== 'GET') return;
  const url = new URL(event.request.url);
  if (url.origin !== self.location.origin) return;
  if (url.pathname.startsWith('/downloads/')) return;

  // Network-first with revalidation so HTML and JS never go out of sync
  event.respondWith(
    fetch(event.request, { cache: 'no-cache' })
      .then((response) => {
        if (response && response.ok) {
          const clone = response.clone();
          caches.open(CACHE_NAME).then((cache) => cache.put(event.request, clone));
        }
        return response;
      })
      .catch(() => caches.match(event.request).then((cached) => cached || caches.match('/index.html')))
  );
});
