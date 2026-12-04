const CACHE = 'fpl-training-v2';
const ASSETS = ['./', './index.html', './manifest.json', './apple-touch-icon.png', './favicon.ico', './favicon-32.png', './icon.svg', './icon-192.png', './icon-512.png', './icon-192-maskable.png', './icon-512-maskable.png', './screenshot-wide.png', './screenshot-narrow.png'];

self.addEventListener('install', e => {
  e.waitUntil(caches.open(CACHE).then(c => c.addAll(ASSETS)));
});

self.addEventListener('activate', e => {
  // Only touch this app's own caches: FPL Timesheet is served from the same origin and keeps its own cache.
  e.waitUntil(caches.keys().then(keys => Promise.all(keys.filter(k => k.startsWith('fpl-training-') && k !== CACHE).map(k => caches.delete(k)))));
});

self.addEventListener('fetch', e => {
  if (e.request.method !== 'GET') return;
  e.respondWith((async () => {
    const cache = await caches.open(CACHE);
    const cached = await cache.match(e.request);
    if (cached) return cached;
    const url = new URL(e.request.url);
    if (e.request.mode === 'navigate' || url.pathname.endsWith('/')) {
      const page = await cache.match('./index.html');
      if (page) return page;
    }
    return fetch(e.request);
  })());
});
