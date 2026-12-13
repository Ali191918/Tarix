// Avval internetdan oladi, internet bo'lmasa saqlangan nusxani ko'rsatadi.
const FILES = ['./', 'index.html', 'data.js', 'mock.js', 'logo.svg', 'manifest.json', 'icon-192.png', 'icon-512.png'];
self.addEventListener('install', e => {
  self.skipWaiting();
  e.waitUntil(caches.open('tarix-v19').then(c => c.addAll(FILES)));
});
self.addEventListener('fetch', e => {
  if (e.request.method !== 'GET') return;
  e.respondWith(fetch(e.request).then(r => {
    if (r.ok) { const copy = r.clone(); caches.open('tarix-v19').then(c => c.put(e.request, copy)); }
    return r;
  }).catch(() => caches.match(e.request)));
});

// Yangi kitob qo'shilganini fonda tekshirish (Android'da o'rnatilgan ilova uchun, brauzer o'zi belgilagan vaqtda)
async function checkBooks() {
  const r = await fetch('data.js', { cache: 'no-store' }); if (!r.ok) return;
  const BOOKS = new Function(await r.text() + ';return BOOKS')();
  const ids = BOOKS.filter(b => b.topics.length).map(b => b.id);
  const mk = await fetch('mock.js', { cache: 'no-store' }); if (mk.ok) ids.push('mock');
  const meta = await caches.open('meta'), prev = await meta.match('seen');
  await meta.put('seen', new Response(JSON.stringify(ids)));
  if (!prev) return;
  const old = await prev.json(), fresh = BOOKS.filter(b => b.topics.length && !old.includes(b.id));
  if (ids.includes('mock') && !old.includes('mock')) fresh.push({ grade: '', title: 'Mock test' });
  if (fresh.length) await self.registration.showNotification('Tarix testlari', { body: 'Yangi kitob qo‘shildi: ' + fresh.map(b => (b.grade ? `${b.grade}-sinf ${b.title}` : b.title)).join(', '), icon: 'icon-192.png', tag: 'new-book' });
}
self.addEventListener('periodicsync', e => { if (e.tag === 'new-books') e.waitUntil(checkBooks()); });
self.addEventListener('notificationclick', e => {
  e.notification.close();
  e.waitUntil(clients.matchAll({ type: 'window' }).then(l => l.length ? l[0].focus() : clients.openWindow('./')));
});
