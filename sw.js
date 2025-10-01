// Simple offline-first service worker
const CACHE_NAME = 'pwa-notes-cache-v1';
const ASSETS = [
  '/',
  '/index.html',
  '/styles.css',
  '/app.js',
  '/manifest.webmanifest',
  '/assets/icon-192.png',
  '/assets/icon-512.png',
  '/assets/icon-180.png'
];

self.addEventListener('install', (event) => {
  event.waitUntil(
    caches.open(CACHE_NAME).then((cache) => cache.addAll(ASSETS))
  );
  self.skipWaiting();
});

self.addEventListener('activate', (event) => {
  event.waitUntil(
    caches.keys().then(keys => Promise.all(
      keys.filter(k => k !== CACHE_NAME).map(k => caches.delete(k))
    ))
  );
  self.clients.claim();
});

self.addEventListener('fetch', (event) => {
  const url = new URL(event.request.url);
  // Network falling back to cache for non-GET requests
  if(event.request.method !== 'GET'){
    return;
  }
  // Serve cached assets first (offline-first)
  event.respondWith((async () => {
    const cache = await caches.open(CACHE_NAME);
    const cached = await cache.match(event.request);
    if (cached) return cached;
    try{
      const res = await fetch(event.request);
      // Cache same-origin GET requests
      if(url.origin === location.origin && res.status === 200){
        cache.put(event.request, res.clone());
      }
      return res;
    }catch(err){
      // Offline fallback: return index.html for navigation requests
      if(event.request.mode === 'navigate'){
        return cache.match('/index.html');
      }
      // Or a generic fallback response
      return new Response('Offline', { status: 503, statusText: 'Offline' });
    }
  })());
});
