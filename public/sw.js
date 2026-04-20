// Minimal Service Worker to satisfy PWA install requirements
self.addEventListener('install', (e) => {
  self.skipWaiting();
});

self.addEventListener('activate', (e) => {
  return self.clients.claim();
});

self.addEventListener('fetch', (e) => {
  // Just pass through requests without caching for MVP
  // In a real production app we'd cache the static assets here
  e.respondWith(fetch(e.request).catch(() => new Response("Offline mode not explicitly fully cached yet.")));
});
