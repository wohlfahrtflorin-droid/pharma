const CACHE_NAME = 'pharma-kreuztrainer-v114';
const CORE_ASSETS = [
  '/',
  '/index.html',
  '/styles.css?v=114',
  '/app.js?v=114',
  '/diagrams.js?v=114',
  '/drug-glossary.js',
  '/term-glossary.js',
  '/favicon.svg',
  '/manifest.webmanifest',
  '/data/questions.json?v=114',
  '/data/drugs.json?v=114',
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
  if (url.pathname.startsWith('/downloads/') || url.pathname.startsWith('/api/')) return;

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
