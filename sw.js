const prefix = 'garden:' + self.registration.scope + ':';
const key = prefix + '1798254614344';
self.oninstall = event => {
  const requests = ["./","./index.html","./icon-192.png","./icon-512.png","./manifest.webmanifest","./assets/index-Bzkun0d0.css","./assets/index-Dd-QtW9g.js","./assets/Mailbox-Bpu6Y6eX.js"].map(path => new Request(path, { cache: 'reload' }));
  event.waitUntil(caches.open(key).then(cache => cache.addAll(requests)).then(() => self.skipWaiting()));
};
self.onactivate = event => {
  event.waitUntil(caches.keys().then(keys => Promise.all(
    keys.filter(name => name.startsWith(prefix) && name !== key).map(name => caches.delete(name))
  )).then(() => clients.claim()));
};
self.onfetch = event => {
  const request = event.request;
  if (request.method !== 'GET' || !request.url.startsWith(self.registration.scope)) return;
  event.respondWith((async () => {
    const cache = await caches.open(key);
    if (request.mode === 'navigate') {
      const controller = new AbortController();
      const timeout = setTimeout(() => controller.abort(), 5000);
      try {
        const online = await fetch(request, { cache: 'no-cache', signal: controller.signal });
        if (online.ok || online.status < 500) return online;
      } catch {
        // The previously installed app remains available offline.
      } finally {
        clearTimeout(timeout);
      }
      return await cache.match('./index.html', { ignoreVary: true }) || Response.error();
    }
    return await cache.match(request, { ignoreSearch: true, ignoreVary: true }) || fetch(request);
  })());
};
self.onnotificationclick = event => {
  event.notification.close();
  event.waitUntil(clients.openWindow('./'));
};