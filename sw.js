// Avval internetdan oladi, internet bo'lmasa saqlangan nusxani ko'rsatadi.
const FILES = ['./', 'index.html', 'data.js', 'logo.svg', 'manifest.json'];
self.addEventListener('install', e => {
  self.skipWaiting();
  e.waitUntil(caches.open('tarix-v3').then(c => c.addAll(FILES)));
});
self.addEventListener('fetch', e => {
  if (e.request.method !== 'GET') return;
  e.respondWith(fetch(e.request).then(r => {
    if (r.ok) { const copy = r.clone(); caches.open('tarix-v3').then(c => c.put(e.request, copy)); }
    return r;
  }).catch(() => caches.match(e.request)));
});
// Avval internetdan oladi, internet bo'lmasa saqlangan nusxani 
